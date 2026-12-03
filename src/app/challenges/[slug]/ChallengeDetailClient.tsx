"use client";

import { useState, useMemo, useEffect, useCallback } from "react";
import { useParams, useSearchParams } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, ArrowUp, AlertCircle, ListTodo, Check } from "lucide-react";
import toast from "react-hot-toast";
import { FilterOption } from "@/components/ui/select";
import { Challenge, DayChallenge } from "../types";
import { adaptChallengeDetailResponseToUi } from "../data/challengeAdapter";
import { useChallengeBySlug } from "@/hooks/useChallenges";
import { useCurrentUser } from "@/hooks/useCurrentUser";
import { usePaymentWebSocket } from "@/hooks/usePaymentWebSocket";
import { useBackToTop } from "@/hooks/useBackToTop";
import { challengeService } from "@/services/challenge.service";
import { paymentApi } from "@/services/payment.service";
import { CreatePaymentResponse } from "@/types/payment";
import PaymentModal from "@/components/courses/PaymentModal";
import AuthRequiredModal from "@/components/ui/auth-required-modal";
import {
  ChallengeHeader,
  ChallengeToolbar,
  ChallengeDaysGrid,
  ChallengeDayDetail,
  ChallengeDayDetailSkeleton,
  ChallengePageSkeleton,
  ChallengePaywallCard,
  ChallengeSideDrawer,
  ChallengePurchaseSidebar,
  ChallengeCurriculum,
  PremiumUpgradeModal,
} from "@/components/challenges";

interface Props {
  challenge?: Challenge;
}

export default function ChallengeDetailClient({ challenge: initialChallenge }: Props) {
  const params = useParams();
  const searchParams = useSearchParams();
  const slug = (params?.slug as string) || initialChallenge?.slug || "";

  const dayParam = searchParams?.get("day");
  const initialDayNumber = dayParam ? parseInt(dayParam, 10) : 1;
  const [selectedDayNumber, setSelectedDayNumber] = useState<number>(
    !isNaN(initialDayNumber) && initialDayNumber > 0 ? initialDayNumber : 1
  );

  const { data: currentUser, isLoading: isUserLoading } = useCurrentUser();
  const { showBackToTop, scrollToTop } = useBackToTop();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  // Sync with browser back/forward buttons
  useEffect(() => {
    const handlePopState = () => {
      const urlParams = new URLSearchParams(window.location.search);
      const urlDay = Number(urlParams.get("day"));
      if (urlDay && urlDay > 0) {
        setSelectedDayNumber(urlDay);
      }
    };
    window.addEventListener("popstate", handlePopState);
    return () => window.removeEventListener("popstate", handlePopState);
  }, []);

  const [days, setDays] = useState<DayChallenge[]>([]);

  const { data: challengeData, isLoading, isFetching, error } = useChallengeBySlug(
    initialChallenge ? "" : slug,
    selectedDayNumber
  );

  const challenge: Challenge | null = useMemo(() => {
    if (initialChallenge) return initialChallenge;
    if (challengeData) return adaptChallengeDetailResponseToUi(challengeData);
    return null;
  }, [initialChallenge, challengeData]);

  usePaymentWebSocket(challenge?.id);

  const [activePhaseFilter, setActivePhaseFilter] = useState<number | "all">("all");
  const [isUnlockedAll, setIsUnlockedAll] = useState<boolean>(false);
  const [isSideDrawerOpen, setIsSideDrawerOpen] = useState<boolean>(false);
  const [isEnrolled, setIsEnrolled] = useState<boolean>(false);
  const [isCheckingEnrollment, setIsCheckingEnrollment] = useState<boolean>(true);
  const [isEnrolling, setIsEnrolling] = useState<boolean>(false);
  const [isAuthModalOpen, setIsAuthModalOpen] = useState<boolean>(false);
  const [isDayForbidden, setIsDayForbidden] = useState<boolean>(false);
  const [isDayDetailLoading, setIsDayDetailLoading] = useState<boolean>(false);
  const [premiumUpgradeModalOpen, setPremiumUpgradeModalOpen] = useState<boolean>(false);
  const [paymentModal, setPaymentModal] = useState<{
    isOpen: boolean;
    isLoading: boolean;
    data: CreatePaymentResponse | null;
  }>({
    isOpen: false,
    isLoading: false,
    data: null,
  });

  // Sync days when challenge loads & merge current day details
  useEffect(() => {
    if (challenge) {
      setDays((prevDays) => {
        if (prevDays.length === 0 || prevDays.length !== challenge.days.length) {
          const prevMap = new Map(prevDays.map((d) => [d.day, d]));
          return challenge.days.map((cd) => {
            const prev = prevMap.get(cd.day);
            if (!prev) return cd;
            return {
              ...cd,
              content: cd.content || prev.content,
              hasSolution: Boolean(cd.hasSolution || prev.hasSolution),
              contentSolution: prev.contentSolution,
              videoUrl: cd.videoUrl || prev.videoUrl,
              status: prev.status,
              tasks: cd.tasks.map((ft) => {
                const prevTask = prev.tasks.find((pt) => pt.id === ft.id);
                return {
                  ...ft,
                  isCompleted: prevTask ? prevTask.isCompleted : ft.isCompleted,
                };
              }),
            };
          });
        }
        // Merge cập nhật thông tin bài học từ challenge mới fetch
        return prevDays.map((d) => {
          const freshDay = challenge.days.find((cd) => cd.day === d.day);
          if (freshDay && freshDay.content) {
            return {
              ...d,
              ...freshDay,
              hasSolution: Boolean(freshDay.hasSolution || d.hasSolution),
              contentSolution: d.contentSolution,
              videoUrl: freshDay.videoUrl || d.videoUrl,
              phaseId: d.phaseId ?? freshDay.phaseId,
              status: d.status,
              tasks: freshDay.tasks.map((ft) => {
                const prevTask = d.tasks.find((pt) => pt.id === ft.id);
                return {
                  ...ft,
                  isCompleted: prevTask ? prevTask.isCompleted : ft.isCompleted,
                };
              }),
            };
          }
          return d;
        });
      });
    }
  }, [challenge]);

  // Sync enrollment status from challenge data when loaded
  useEffect(() => {
    if (challenge?.isEnrolled !== undefined) {
      if (challenge.isEnrolled) {
        setIsEnrolled(true);
        setIsCheckingEnrollment(false);
      }
    }
  }, [challenge?.isEnrolled]);

  // Check enrollment status (never auto-enroll on load)
  useEffect(() => {
    if (!currentUser) {
      setIsCheckingEnrollment(false);
      setIsEnrolled(false);
      return;
    }
    if (!challenge?.id) return;

    if (challenge.isEnrolled) {
      setIsEnrolled(true);
      setIsCheckingEnrollment(false);
      return;
    }

    let isMounted = true;
    setIsCheckingEnrollment(true);
    challengeService
      .checkEnrollment(challenge.id)
      .then((res) => {
        if (!isMounted) return;
        setIsEnrolled(Boolean(res.data));
      })
      .catch(() => {
        if (!isMounted) return;
      })
      .finally(() => {
        if (isMounted) setIsCheckingEnrollment(false);
      });

    return () => {
      isMounted = false;
    };
  }, [currentUser, challenge?.id, challenge?.isEnrolled]);

  // Listen to WebSocket payment success
  useEffect(() => {
    const handlePaymentSuccess = () => {
      setIsEnrolled(true);
      setIsUnlockedAll(true);
      setIsDayForbidden(false);
      setPaymentModal({ isOpen: false, isLoading: false, data: null });
    };

    window.addEventListener("payment:success", handlePaymentSuccess);
    return () => window.removeEventListener("payment:success", handlePaymentSuccess);
  }, []);

  // Load progress from DB when user and challenge are ready and enrolled
  useEffect(() => {
    if (!currentUser || !slug || !isEnrolled) return;
    let isMounted = true;

    challengeService
      .getProgress(slug)
      .then((res) => {
        if (!isMounted || !res.data) return;
        const { completedTaskIds, completedDayNumbers } = res.data;
        const taskSet = new Set(completedTaskIds || []);
        const daySet = new Set(completedDayNumbers || []);

        setDays((prevDays) =>
          prevDays.map((d) => {
            const isDayCompleted = daySet.has(d.day);
            const updatedTasks = d.tasks.map((t) => ({
              ...t,
              isCompleted: isDayCompleted || taskSet.has(t.id),
            }));
            const freeDays = challenge?.freePreviewDays ?? 0;
            const prevDayCompleted = daySet.has(d.day - 1);
            const isUnlocked = d.day === 1 || d.day <= freeDays || Boolean(d.isFreePreview) || prevDayCompleted;

            return {
              ...d,
              status: isDayCompleted
                ? ("completed" as const)
                : isUnlocked
                  ? ("in_progress" as const)
                  : ("locked" as const),
              tasks: updatedTasks,
            };
          })
        );

        // If no day specified in URL, automatically navigate to the latest in-progress day from API
        if (typeof window !== "undefined") {
          const urlParams = new URLSearchParams(window.location.search);
          if (!urlParams.get("day") && completedDayNumbers && completedDayNumbers.length > 0) {
            const nextDay = Math.max(...completedDayNumbers) + 1;
            setSelectedDayNumber(nextDay);
          }
        }
      })
      .catch((err) => {
        console.error("Failed to load challenge progress from DB:", err);
      });

    return () => {
      isMounted = false;
    };
  }, [currentUser, slug, challenge, isEnrolled]);

  // Stats
  const completedCount = useMemo(() => {
    return days.filter((d) => d.status === "completed").length;
  }, [days]);

  const progressPercent = useMemo(() => {
    if (!challenge || challenge.totalDays === 0) return 0;
    return Math.round((completedCount / challenge.totalDays) * 100);
  }, [completedCount, challenge]);

  const activeDay = useMemo(() => {
    const list = days.length > 0 ? days : challenge?.days || [];
    return list.find((d) => d.day === selectedDayNumber) || list[0];
  }, [days, challenge?.days, selectedDayNumber]);

  const phaseOptions: FilterOption<string | number>[] = useMemo(() => {
    if (!challenge) return [];
    return [
      {
        value: "all",
        label: `Tất cả (${days.length} ngày)`,
        description: `Hiển thị toàn bộ ${days.length} ngày học đã có`,
      },
      ...challenge.phases.map((p) => ({
        value: p.id,
        label: `${p.badge}: ${p.title}`,
        description: p.daysNumber && p.daysNumber.length > 0 ? `${p.daysNumber.length} ngày học` : undefined,
      })),
    ];
  }, [challenge, days.length]);

  // Filtered days list
  const filteredDays = useMemo(() => {
    return days.filter((d) => {
      return activePhaseFilter === "all" || d.phaseId === activePhaseFilter;
    });
  }, [days, activePhaseFilter]);

  const handleSelectDay = useCallback((dayNum: number) => {
    setSelectedDayNumber(dayNum);
    if (typeof window !== "undefined") {
      try {
        const url = new URL(window.location.href);
        url.searchParams.set("day", String(dayNum));
        window.history.replaceState(null, "", url.toString());
      } catch {
        // ignore
      }
    }
  }, []);

  // Khi chuyển phase filter, lọc trực tiếp trên dữ liệu days có sẵn mà không cần gọi thêm API
  const handlePhaseFilterChange = useCallback(
    (newPhaseFilter: number | "all") => {
      if (newPhaseFilter === activePhaseFilter) return;

      setActivePhaseFilter(newPhaseFilter);

      if (newPhaseFilter === "all") {
        if (days.length > 0 && !days.some((d) => d.day === selectedDayNumber)) {
          handleSelectDay(days[0].day);
        }
      } else {
        const phaseDays = days.filter((d) => d.phaseId === newPhaseFilter);
        if (phaseDays.length > 0 && !phaseDays.some((d) => d.day === selectedDayNumber)) {
          handleSelectDay(phaseDays[0].day);
        }
      }
    },
    [activePhaseFilter, days, selectedDayNumber, handleSelectDay]
  );

  // Toggle single task & persist to DB immediately
  const handleToggleTask = async (taskId: string) => {
    if (!activeDay) return;
    if (!currentUser) {
      toast.error("Vui lòng đăng nhập để lưu tiến độ nhiệm vụ!");
      return;
    }

    // Optimistic UI update
    setDays((prevDays) =>
      prevDays.map((d) => {
        if (d.day === activeDay.day) {
          const updatedTasks = d.tasks.map((t) =>
            t.id === taskId ? { ...t, isCompleted: !t.isCompleted } : t
          );
          const hasUncompleted = updatedTasks.some((t) => !t.isCompleted);
          return {
            ...d,
            status: hasUncompleted && d.status === "completed" ? ("in_progress" as const) : d.status,
            tasks: updatedTasks,
          };
        }
        return d;
      })
    );

    try {
      await challengeService.toggleTask(taskId);
    } catch {
      toast.error("Không thể lưu trạng thái nhiệm vụ. Vui lòng thử lại!");
      // Revert optimistic update
      setDays((prevDays) =>
        prevDays.map((d) => {
          if (d.day === activeDay.day) {
            const updatedTasks = d.tasks.map((t) =>
              t.id === taskId ? { ...t, isCompleted: !t.isCompleted } : t
            );
            return { ...d, tasks: updatedTasks };
          }
          return d;
        })
      );
    }
  };

  // Toggle day complete status & unlock next in DB
  const handleCompleteDay = async (dayNum: number) => {
    if (!challenge) return;
    if (!currentUser) {
      toast.error("Vui lòng đăng nhập để lưu tiến độ hoàn thành!");
      return;
    }

    const targetDay = days.find((d) => d.day === dayNum);
    const isCurrentlyCompleted = targetDay?.status === "completed";
    const nextStatus = isCurrentlyCompleted ? ("in_progress" as const) : ("completed" as const);
    const nextTaskCompletedState = !isCurrentlyCompleted;

    // Optimistic UI update
    setDays((prevDays) =>
      prevDays.map((d) => {
        if (d.day === dayNum) {
          return {
            ...d,
            status: nextStatus,
            tasks: d.tasks.map((t) => ({ ...t, isCompleted: nextTaskCompletedState })),
          };
        }
        if (!isCurrentlyCompleted && d.day === dayNum + 1 && d.status === "locked") {
          return { ...d, status: "in_progress" as const };
        }
        return d;
      })
    );

    try {
      await challengeService.completeDay(slug, dayNum, !isCurrentlyCompleted);
    } catch {
      toast.error("Không thể lưu tiến độ ngày vào cơ sở dữ liệu.");
      // Revert if error
      setDays((prevDays) =>
        prevDays.map((d) => {
          if (d.day === dayNum) {
            return {
              ...d,
              status: isCurrentlyCompleted ? ("completed" as const) : ("in_progress" as const),
              tasks: d.tasks.map((t) => ({ ...t, isCompleted: isCurrentlyCompleted })),
            };
          }
          return d;
        })
      );
    }
  };


  const handleResetProgress = () => {
    if (!challenge) return;
    setDays(challenge.days);
    handleSelectDay(1);
    toast.success("Đã làm mới hiển thị tiến độ!");
  };

  // Clamp selected day if it exceeds totalDays once challenge loads
  useEffect(() => {
    if (challenge && challenge.totalDays > 0 && selectedDayNumber > challenge.totalDays) {
      handleSelectDay(challenge.totalDays);
    }
  }, [challenge, selectedDayNumber, handleSelectDay]);

  // Fetch full day details by ID with authorization check on demand (for both free preview & enrolled users)
  useEffect(() => {
    if (!activeDay?.id) return;
    if (activeDay.content) {
      setIsDayForbidden(false);
      return;
    }
    let isMounted = true;
    setIsDayDetailLoading(true);

    challengeService
      .getDayDetailById(activeDay.id)
      .then((res) => {
        if (!isMounted || !res.data) return;
        const detail = res.data;
        setIsDayForbidden(false);

        if (!activeDay.isFreePreview && !challenge?.isFree) {
          setIsUnlockedAll(true);
        }

        setDays((prevDays) =>
          prevDays.map((d) => {
            if (d.day === detail.dayNumber) {
              const taskMap = new Map(d.tasks.map((t) => [t.id, t.isCompleted]));
              return {
                ...d,
                title: detail.title,
                content: detail.content || "",
                hasSolution: Boolean(detail.hasSolution ?? d.hasSolution),
                videoUrl: detail.videoUrl || d.videoUrl,
                tagline: detail.coreMission || "",
                coreMission: detail.coreMission || "",
                whyLearn: detail.whyLearn || "",
                keyConcepts:
                  detail.keyConcepts && detail.keyConcepts.length > 0
                    ? detail.keyConcepts
                    : [],
                tasks:
                  detail.tasks && detail.tasks.length > 0
                    ? detail.tasks.map((t) => ({
                      id: t.id,
                      title: t.title,
                      isCompleted: Boolean(taskMap.get(t.id)),
                      resourceLinks: t.resourceLinks || [],
                    }))
                    : d.tasks,
              };
            }
            return d;
          })
        );
      })
      .catch((err) => {
        if (!isMounted) return;
        if (err?.response?.status === 403 || err?.response?.status === 401) {
          setIsDayForbidden(true);
        }
      })
      .finally(() => {
        if (isMounted) {
          setIsDayDetailLoading(false);
        }
      });

    return () => {
      isMounted = false;
    };
  }, [activeDay?.id, activeDay?.content, activeDay?.isFreePreview, challenge?.isFree, isUnlockedAll, isEnrolled]);

  const handleUnlockStandalone = async () => {
    if (!challenge) return;
    if (!currentUser) {
      setIsAuthModalOpen(true);
      return;
    }

    setPaymentModal({ isOpen: true, isLoading: true, data: null });
    try {
      const res = await paymentApi.createChallengePaymentLink(challenge.id);
      if (res.code === 200 || res.code === 201) {
        setPaymentModal({ isOpen: true, isLoading: false, data: res.data ?? null });
      } else {
        toast.error("Không thể tạo liên kết thanh toán. Vui lòng thử lại!");
        setPaymentModal({ isOpen: false, isLoading: false, data: null });
      }
    } catch (err: unknown) {
      console.error("Payment error:", err);
      const errorResponse = err as { response?: { data?: { message?: string } } };
      const msg =
        errorResponse?.response?.data?.message ||
        "Lỗi khi kết nối đến cổng thanh toán PayOS.";
      toast.error(msg);
      setPaymentModal({ isOpen: false, isLoading: false, data: null });
    }
  };

  const handleOpenPremiumModal = () => {
    if (!currentUser) {
      setIsAuthModalOpen(true);
      return;
    }
    setPremiumUpgradeModalOpen(true);
  };

  const handleEnroll = async () => {
    if (!challenge) return;

    if (!currentUser) {
      setIsAuthModalOpen(true);
      return;
    }

    if (isEnrolled) return;

    const isUserAdminOrPremium = (currentUser?.authorities || []).some(
      (role) => role === "ADMIN" || role.toUpperCase().includes("PREMIUM")
    );

    if (challenge.isFree || isUserAdminOrPremium) {
      setIsEnrolling(true);
      try {
        await challengeService.enrollFree(challenge.id);
        setIsEnrolled(true);
        setIsUnlockedAll(true);
        setIsDayForbidden(false);
      } catch (err: unknown) {
        const errorResponse = err as { response?: { data?: { message?: string } } };
        const msg =
          errorResponse?.response?.data?.message ||
          "Không thể đăng ký tham gia thử thách. Vui lòng thử lại!";
        toast.error(msg);
      } finally {
        setIsEnrolling(false);
      }
      return;
    }

    handleUnlockStandalone();
  };

  if (!mounted || isUserLoading || (isLoading && !challenge)) {
    return <ChallengePageSkeleton />;
  }

  if (!challenge || error) {
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center p-6 text-center">
        <AlertCircle className="w-12 h-12 text-muted-foreground mb-4 opacity-50" />
        <h2 className="text-xl font-bold text-foreground">Không tìm thấy thử thách</h2>
        <p className="text-sm text-muted-foreground mt-1 max-w-md">
          Thử thách này không tồn tại hoặc đã bị ẩn. Vui lòng quay lại danh sách thử thách.
        </p>
        <Link
          href="/challenges"
          className="mt-6 inline-flex items-center gap-2 px-4 py-2 rounded-full bg-[#FF5A1F] text-white text-sm font-semibold hover:bg-[#e04b16] shadow-md shadow-[#FF5A1F]/25 transition-colors"
        >
          <ArrowLeft className="w-4 h-4" /> Quay lại danh sách
        </Link>
      </div>
    );
  }

  const isUserAdminOrPremium =
    Boolean(challenge?.isPremium) ||
    Boolean(challengeData?.isPremium) ||
    (currentUser?.authorities || []).some(
      (role) => role === "ADMIN" || role.toUpperCase().includes("PREMIUM")
    );

  const hasFullAccess =
    isEnrolled ||
    isUserAdminOrPremium ||
    isUnlockedAll ||
    Boolean(challenge.isFree);

  const isActiveDayFree =
    Boolean(challenge.isFree) || Boolean(activeDay?.isFreePreview);

  const isLockedByPaywall =
    !hasFullAccess &&
    !isUnlockedAll &&
    (isDayForbidden || !isActiveDayFree);

  const isContentLoading =
    isDayDetailLoading ||
    (isFetching && (!activeDay || !activeDay.content));

  const hasFloatingTasks = Boolean(
    activeDay && !isLockedByPaywall && activeDay.tasks && activeDay.tasks.length > 0
  );

  return (
    <main className="min-h-screen bg-[#F8F8F8] dark:bg-background transition-colors duration-300">
      {/* 1. Header (Breadcrumb, Hero, Progress or CTA) */}
      <ChallengeHeader
        challenge={challenge}
        completedCount={completedCount}
        progressPercent={progressPercent}
        isEnrolled={isEnrolled}
        onEnroll={handleEnroll}
        isEnrolling={isEnrolling}
      />

      {/* 2. Main Workspace */}
      <div className="mx-auto max-w-7xl p-4 sm:p-6 lg:px-8 space-y-6">
        {!hasFullAccess ? (
          /* PREVIEW MODE FOR GUEST / NON-PRO USERS: 2-COLUMN LAYOUT */
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
            {/* LEFT COLUMN (2 COLS): Bản đồ n ngày học + Lộ trình chi tiết theo Phase */}
            <div className="lg:col-span-2 space-y-6">
              {/* 1. Bản đồ N ngày học (Roadmap Navigator Card chuẩn style hệ thống) */}
              <div className="relative z-20 rounded-xl border border-[#E8E8E8] bg-white shadow-xs dark:border-border dark:bg-surface">
                <ChallengeToolbar
                  challenge={challenge}
                  activePhaseFilter={activePhaseFilter}
                  setActivePhaseFilter={handlePhaseFilterChange}
                  onResetProgress={handleResetProgress}
                  phaseOptions={phaseOptions}
                  filteredCount={filteredDays.length}
                  isEnrolled={false}
                />

                <ChallengeDaysGrid
                  days={filteredDays}
                  totalDays={challenge.totalDays}
                  selectedDayNumber={selectedDayNumber}
                  onSelectDay={handleSelectDay}
                  isUnlockedAll={hasFullAccess || isUnlockedAll}
                  isChallengeFree={challenge.isFree}
                  isEnrolled={hasFullAccess || isEnrolled}
                />
              </div>

              {/* 2. Nội dung bài học ngày đang chọn (Trực tiếp trên trang) */}
              <div className="w-full">
                {isContentLoading || !activeDay ? (
                  <ChallengeDayDetailSkeleton />
                ) : isLockedByPaywall ? (
                  <ChallengePaywallCard
                    challenge={challenge}
                    activeDay={activeDay}
                    onUnlockStandalone={handleUnlockStandalone}
                    onOpenPremiumModal={handleOpenPremiumModal}
                  />
                ) : (
                  <ChallengeDayDetail
                    activeDay={activeDay}
                    totalDays={challenge.totalDays}
                    isChallengeFree={challenge.isFree}
                    isEnrolled={false}
                    onToggleTask={handleToggleTask}
                    onCompleteDay={handleCompleteDay}
                    onSelectDay={handleSelectDay}
                    onOpenDrawer={() => setIsSideDrawerOpen(true)}
                  />
                )}
              </div>
            </div>

            {/* RIGHT COLUMN (1 COL): Phần tham gia khóa học + Lộ trình nội dung */}
            <div className="lg:col-span-1 space-y-6">
              <ChallengePurchaseSidebar
                challenge={challenge}
                onUnlockStandalone={handleUnlockStandalone}
                onOpenPremiumModal={handleOpenPremiumModal}
              />

              <ChallengeCurriculum
                challenge={challenge}
                selectedDayNumber={selectedDayNumber}
                onSelectDay={handleSelectDay}
                isUnlockedAll={hasFullAccess || isUnlockedAll}
              />
            </div>
          </div>
        ) : (
          /* ENROLLED / FULL ACCESS LEARNING WORKSPACE */
          <>
            {/* Roadmap Navigator (Unified Single Card) */}
            <div className="relative z-20 rounded-xl border border-[#E8E8E8] bg-white shadow-xs dark:border-border dark:bg-surface">
              <ChallengeToolbar
                challenge={challenge}
                activePhaseFilter={activePhaseFilter}
                setActivePhaseFilter={handlePhaseFilterChange}
                onResetProgress={handleResetProgress}
                phaseOptions={phaseOptions}
                filteredCount={filteredDays.length}
                isEnrolled={isEnrolled}
              />

              <ChallengeDaysGrid
                days={filteredDays}
                totalDays={challenge.totalDays}
                selectedDayNumber={selectedDayNumber}
                onSelectDay={handleSelectDay}
                isUnlockedAll={hasFullAccess || isUnlockedAll}
                isChallengeFree={challenge.isFree}
                isEnrolled={hasFullAccess || isEnrolled}
              />
            </div>

            {/* Bottom Workspace: Day Content / Paywall */}
            <div className="w-full">
              {isContentLoading || (isCheckingEnrollment && currentUser) || !activeDay ? (
                <ChallengeDayDetailSkeleton />
              ) : isLockedByPaywall ? (
                <ChallengePaywallCard
                  challenge={challenge}
                  activeDay={activeDay}
                  onUnlockStandalone={handleUnlockStandalone}
                />
              ) : (
                <ChallengeDayDetail
                  activeDay={activeDay}
                  totalDays={challenge.totalDays}
                  isChallengeFree={challenge.isFree}
                  isEnrolled={true}
                  onToggleTask={handleToggleTask}
                  onCompleteDay={handleCompleteDay}
                  onSelectDay={handleSelectDay}
                  onOpenDrawer={() => setIsSideDrawerOpen(true)}
                />
              )}
            </div>
          </>
        )}
      </div>

      {/* Floating Pill Button to Open Task Drawer */}
      {hasFloatingTasks && activeDay && (() => {
        const doneTasks = activeDay.tasks.filter((t) => t.isCompleted).length;
        const totalTasks = activeDay.tasks.length;
        const allDone = doneTasks === totalTasks;
        return (
          <button
            type="button"
            onClick={() => setIsSideDrawerOpen(true)}
            className="fixed bottom-6 right-6 z-40 inline-flex items-center gap-2.5 h-10 pl-1.5 pr-3.5 rounded-full bg-surface/95 backdrop-blur-md text-foreground border border-border hover:border-primary/50 shadow-lg hover:shadow-xl transition-all cursor-pointer group active:scale-95"
            title={`Mở danh sách nhiệm vụ (${doneTasks}/${totalTasks})`}
          >
            <span
              className={`w-7 h-7 rounded-full flex items-center justify-center text-white transition-transform group-hover:scale-105 ${
                allDone ? "bg-success" : "bg-primary"
              }`}
            >
              {allDone ? (
                <Check className="w-3.5 h-3.5 stroke-[2.5]" />
              ) : (
                <ListTodo className="w-3.5 h-3.5" />
              )}
            </span>
            <span className="text-xs font-semibold text-foreground whitespace-nowrap">
              Nhiệm vụ
            </span>
            <span
              className={`text-[11px] font-bold tabular-nums px-2 py-0.5 rounded-full border ${
                allDone
                  ? "bg-success-soft text-success border-success-border"
                  : "bg-primary-soft text-primary border-primary-soft-border"
              }`}
            >
              {doneTasks}/{totalTasks}
            </span>
          </button>
        );
      })()}

      {/* Side-over Right Drawer (Roadmap.sh Style) */}
      {activeDay && (
        <ChallengeSideDrawer
          isOpen={isSideDrawerOpen}
          onClose={() => setIsSideDrawerOpen(false)}
          activeDay={activeDay}
          totalDays={challenge.totalDays}
          onToggleTask={handleToggleTask}
          onCompleteDay={handleCompleteDay}
          onSelectDay={handleSelectDay}
        />
      )}

      {/* Payment Modal (PayOS QR) */}
      <PaymentModal
        isOpen={paymentModal.isOpen}
        isLoading={paymentModal.isLoading}
        data={paymentModal.data}
        courseTitle={challenge.title}
        onClose={() => setPaymentModal({ isOpen: false, isLoading: false, data: null })}
      />

      {/* Premium Upgrade Modal */}
      <PremiumUpgradeModal
        isOpen={premiumUpgradeModalOpen}
        onClose={() => setPremiumUpgradeModalOpen(false)}
      />

      {/* Auth Required Modal */}
      <AuthRequiredModal
        isOpen={isAuthModalOpen}
        onClose={() => setIsAuthModalOpen(false)}
        title="Đăng nhập để tham gia thử thách"
        message="Vui lòng đăng nhập tài khoản JavaBuilder để mở khóa lộ trình và lưu tiến độ thực chiến của bạn."
      />

      {/* Back to top button */}
      {showBackToTop && (
        <button
          type="button"
          onClick={scrollToTop}
          className={`fixed right-6 z-40 w-10 h-10 rounded-full bg-surface/95 backdrop-blur-md text-foreground border border-border hover:border-primary/50 hover:text-primary shadow-md hover:shadow-lg flex items-center justify-center transition-all cursor-pointer active:scale-95 ${
            hasFloatingTasks ? "bottom-20" : "bottom-6"
          }`}
          aria-label="Lên đầu trang"
        >
          <ArrowUp className="w-4 h-4" />
        </button>
      )}
    </main>
  );
}
