"use client";

import { useState, useMemo, useEffect, useCallback } from "react";
import { useParams, useSearchParams } from "next/navigation";
import toast from "react-hot-toast";
import { FilterOption } from "@/components/ui/select";
import { Challenge } from "../types";
import { adaptChallengeDetailResponseToUi } from "../data/challengeAdapter";
import { useChallengeBySlug } from "@/hooks/useChallenges";
import { useCurrentUser } from "@/hooks/useCurrentUser";
import { usePaymentWebSocket } from "@/hooks/usePaymentWebSocket";
import { useBackToTop } from "@/hooks/useBackToTop";
import { useChallengeProgress } from "@/hooks/useChallengeProgress";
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
import {
  ChallengeFloatingActions,
  ChallengeNotFound,
} from "@/components/challenges/ChallengeFloatingActions";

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

  const {
    days,
    completedCount,
    progressPercent,
    activeDay,
    isDayForbidden,
    setIsDayForbidden,
    isDayDetailLoading,
    handleToggleTask,
    handleCompleteDay,
    handleResetProgress,
  } = useChallengeProgress({
    challenge,
    slug,
    currentUser,
    selectedDayNumber,
    setSelectedDayNumber,
    handleSelectDay,
    isEnrolled,
    isUnlockedAll,
    setIsUnlockedAll,
  });

  useEffect(() => {
    if (challenge?.isEnrolled) {
      setIsEnrolled(true);
      setIsCheckingEnrollment(false);
    }
  }, [challenge?.isEnrolled]);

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

  useEffect(() => {
    const handlePaymentSuccess = () => {
      setIsEnrolled(true);
      setIsUnlockedAll(true);
      setIsDayForbidden(false);
      setPaymentModal({ isOpen: false, isLoading: false, data: null });
    };

    window.addEventListener("payment:success", handlePaymentSuccess);
    return () => window.removeEventListener("payment:success", handlePaymentSuccess);
  }, [setIsDayForbidden]);

  useEffect(() => {
    if (challenge && challenge.totalDays > 0 && selectedDayNumber > challenge.totalDays) {
      handleSelectDay(challenge.totalDays);
    }
  }, [challenge, selectedDayNumber, handleSelectDay]);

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
        description:
          p.daysNumber && p.daysNumber.length > 0 ? `${p.daysNumber.length} ngày học` : undefined,
      })),
    ];
  }, [challenge, days.length]);

  const filteredDays = useMemo(() => {
    return days.filter((d) => activePhaseFilter === "all" || d.phaseId === activePhaseFilter);
  }, [days, activePhaseFilter]);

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
    return <ChallengeNotFound />;
  }

  const isUserAdminOrPremium =
    Boolean(challenge?.isPremium) ||
    Boolean(challengeData?.isPremium) ||
    (currentUser?.authorities || []).some(
      (role) => role === "ADMIN" || role.toUpperCase().includes("PREMIUM")
    );

  const hasFullAccess =
    isEnrolled || isUserAdminOrPremium || isUnlockedAll || Boolean(challenge.isFree);

  const isActiveDayFree = Boolean(challenge.isFree) || Boolean(activeDay?.isFreePreview);

  const isLockedByPaywall =
    !hasFullAccess && !isUnlockedAll && (isDayForbidden || !isActiveDayFree);

  const isContentLoading =
    isDayDetailLoading || (isFetching && (!activeDay || !activeDay.content));

  const hasFloatingTasks = Boolean(
    activeDay && !isLockedByPaywall && activeDay.tasks && activeDay.tasks.length > 0
  );

  const roadmapCard = (enrolledFlag: boolean) => (
    <div className="relative z-20 rounded-xl border border-[#E8E8E8] bg-white shadow-xs dark:border-border dark:bg-surface">
      <ChallengeToolbar
        challenge={challenge}
        activePhaseFilter={activePhaseFilter}
        setActivePhaseFilter={handlePhaseFilterChange}
        onResetProgress={handleResetProgress}
        phaseOptions={phaseOptions}
        filteredCount={filteredDays.length}
        isEnrolled={enrolledFlag}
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
  );

  return (
    <main className="min-h-screen bg-[#F8F8F8] dark:bg-background transition-colors duration-300">
      <ChallengeHeader
        challenge={challenge}
        completedCount={completedCount}
        progressPercent={progressPercent}
        isEnrolled={isEnrolled}
        onEnroll={handleEnroll}
        isEnrolling={isEnrolling}
      />

      <div className="mx-auto max-w-7xl p-4 sm:p-6 lg:px-8 space-y-6">
        {!hasFullAccess ? (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
            <div className="lg:col-span-2 space-y-6">
              {roadmapCard(false)}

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
          <>
            {roadmapCard(isEnrolled)}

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

      <ChallengeFloatingActions
        activeDay={activeDay}
        hasFloatingTasks={hasFloatingTasks}
        showBackToTop={showBackToTop}
        onOpenDrawer={() => setIsSideDrawerOpen(true)}
        onScrollToTop={scrollToTop}
      />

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

      <PaymentModal
        isOpen={paymentModal.isOpen}
        isLoading={paymentModal.isLoading}
        data={paymentModal.data}
        courseTitle={challenge.title}
        onClose={() => setPaymentModal({ isOpen: false, isLoading: false, data: null })}
      />

      <PremiumUpgradeModal
        isOpen={premiumUpgradeModalOpen}
        onClose={() => setPremiumUpgradeModalOpen(false)}
      />

      <AuthRequiredModal
        isOpen={isAuthModalOpen}
        onClose={() => setIsAuthModalOpen(false)}
        title="Đăng nhập để tham gia thử thách"
        message="Vui lòng đăng nhập tài khoản JavaBuilder để mở khóa lộ trình và lưu tiến độ thực chiến của bạn."
      />
    </main>
  );
}
