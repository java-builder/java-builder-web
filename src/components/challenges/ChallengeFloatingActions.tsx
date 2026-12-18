"use client";

import Link from "next/link";
import { ArrowLeft, ArrowUp, AlertCircle, ListTodo, Check } from "lucide-react";
import { DayChallenge } from "@/app/challenges/types";

export function ChallengeNotFound() {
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

interface ChallengeFloatingActionsProps {
  activeDay?: DayChallenge;
  hasFloatingTasks: boolean;
  showBackToTop: boolean;
  onOpenDrawer: () => void;
  onScrollToTop: () => void;
}

export function ChallengeFloatingActions({
  activeDay,
  hasFloatingTasks,
  showBackToTop,
  onOpenDrawer,
  onScrollToTop,
}: ChallengeFloatingActionsProps) {
  const doneTasks = activeDay ? activeDay.tasks.filter((t) => t.isCompleted).length : 0;
  const totalTasks = activeDay ? activeDay.tasks.length : 0;
  const allDone = totalTasks > 0 && doneTasks === totalTasks;

  return (
    <>
      {hasFloatingTasks && activeDay && (
        <button
          type="button"
          onClick={onOpenDrawer}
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
      )}

      {showBackToTop && (
        <button
          type="button"
          onClick={onScrollToTop}
          className={`fixed right-6 z-40 w-10 h-10 rounded-full bg-surface/95 backdrop-blur-md text-foreground border border-border hover:border-primary/50 hover:text-primary shadow-md hover:shadow-lg flex items-center justify-center transition-all cursor-pointer active:scale-95 ${
            hasFloatingTasks ? "bottom-20" : "bottom-6"
          }`}
          aria-label="Lên đầu trang"
        >
          <ArrowUp className="w-4 h-4" />
        </button>
      )}
    </>
  );
}
