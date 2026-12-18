"use client";

import { useState, useEffect, useMemo, useCallback } from "react";
import toast from "react-hot-toast";
import { Challenge, DayChallenge } from "@/app/challenges/types";
import { challengeService } from "@/services/challenge.service";

interface UseChallengeProgressParams {
  challenge: Challenge | null;
  slug: string;
  currentUser: unknown;
  selectedDayNumber: number;
  setSelectedDayNumber: (day: number) => void;
  handleSelectDay: (day: number) => void;
  isEnrolled: boolean;
  isUnlockedAll: boolean;
  setIsUnlockedAll: (unlocked: boolean) => void;
}

export function useChallengeProgress({
  challenge,
  slug,
  currentUser,
  selectedDayNumber,
  setSelectedDayNumber,
  handleSelectDay,
  isEnrolled,
  isUnlockedAll,
  setIsUnlockedAll,
}: UseChallengeProgressParams) {
  const [days, setDays] = useState<DayChallenge[]>([]);
  const [isDayForbidden, setIsDayForbidden] = useState<boolean>(false);
  const [isDayDetailLoading, setIsDayDetailLoading] = useState<boolean>(false);

  // Sync days when challenge loads & merge current day details
  useEffect(() => {
    if (!challenge) return;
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
  }, [challenge]);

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
            const isUnlocked =
              d.day === 1 || d.day <= freeDays || Boolean(d.isFreePreview) || prevDayCompleted;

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
  }, [currentUser, slug, challenge, isEnrolled, setSelectedDayNumber]);

  const completedCount = useMemo(
    () => days.filter((d) => d.status === "completed").length,
    [days]
  );

  const progressPercent = useMemo(() => {
    if (!challenge || challenge.totalDays === 0) return 0;
    return Math.round((completedCount / challenge.totalDays) * 100);
  }, [completedCount, challenge]);

  const activeDay = useMemo(() => {
    const list = days.length > 0 ? days : challenge?.days || [];
    return list.find((d) => d.day === selectedDayNumber) || list[0];
  }, [days, challenge?.days, selectedDayNumber]);

  // Fetch full day details by ID with authorization check on demand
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
  }, [
    activeDay?.id,
    activeDay?.content,
    activeDay?.isFreePreview,
    challenge?.isFree,
    isUnlockedAll,
    isEnrolled,
    setIsUnlockedAll,
  ]);

  const handleToggleTask = useCallback(
    async (taskId: string) => {
      if (!activeDay) return;
      if (!currentUser) {
        toast.error("Vui lòng đăng nhập để lưu tiến độ nhiệm vụ!");
        return;
      }

      setDays((prevDays) =>
        prevDays.map((d) => {
          if (d.day === activeDay.day) {
            const updatedTasks = d.tasks.map((t) =>
              t.id === taskId ? { ...t, isCompleted: !t.isCompleted } : t
            );
            const hasUncompleted = updatedTasks.some((t) => !t.isCompleted);
            return {
              ...d,
              status:
                hasUncompleted && d.status === "completed" ? ("in_progress" as const) : d.status,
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
    },
    [activeDay, currentUser]
  );

  const handleCompleteDay = useCallback(
    async (dayNum: number) => {
      if (!challenge) return;
      if (!currentUser) {
        toast.error("Vui lòng đăng nhập để lưu tiến độ hoàn thành!");
        return;
      }

      const targetDay = days.find((d) => d.day === dayNum);
      const isCurrentlyCompleted = targetDay?.status === "completed";
      const nextStatus = isCurrentlyCompleted ? ("in_progress" as const) : ("completed" as const);
      const nextTaskCompletedState = !isCurrentlyCompleted;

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
    },
    [challenge, currentUser, days, slug]
  );

  const handleResetProgress = useCallback(() => {
    if (!challenge) return;
    setDays(challenge.days);
    handleSelectDay(1);
    toast.success("Đã làm mới hiển thị tiến độ!");
  }, [challenge, handleSelectDay]);

  return {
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
  };
}
