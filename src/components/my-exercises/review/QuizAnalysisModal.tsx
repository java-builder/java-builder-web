"use client";

import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import {
  ArrowRight,
  Check,
  ChevronDown,
  ChevronUp,
  Eye,
  EyeOff,
  Loader2,
  X,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import type { ScoreTone } from "./helpers";
import type { QuestionCounts, QuestionFilter } from "./types";
import type { QuizAnalysisResponse } from "@/types/chatbot";

type Status = "idle" | "loading" | "done" | "error";
type ModalTab = "overview" | "roadmap" | "practice";

interface QuizAnalysisModalProps {
  isOpen: boolean;
  onClose: () => void;
  status: Status;
  analysis: QuizAnalysisResponse | null;
  errorMessage: string | null;
  scorePercentage: number;
  counts: QuestionCounts;
  tone: ScoreTone;
  onRunAnalysis: () => void;
  onJumpToFilter: (filter: QuestionFilter) => void;
}

export default function QuizAnalysisModal({
  isOpen,
  onClose,
  status,
  analysis,
  errorMessage,
  scorePercentage,
  counts,
  tone,
  onRunAnalysis,
  onJumpToFilter,
}: QuizAnalysisModalProps) {
  const [mounted, setMounted] = useState(false);
  const [activeTab, setActiveTab] = useState<ModalTab>("overview");

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (!isOpen) return;
    setActiveTab("overview");
    const original = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = original;
    };
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [isOpen, onClose]);

  if (!mounted || !isOpen) return null;

  const handleJumpToFilter = (filter: QuestionFilter) => {
    onJumpToFilter(filter);
    onClose();
  };

  const needsImprovement = counts.incorrect + counts.skipped > 0;

  const tabs: Array<{ id: ModalTab; label: string; count?: number }> = [
    { id: "overview", label: "Tổng quan" },
    ...(analysis && analysis.studySuggestions.length > 0
      ? [
          {
            id: "roadmap" as const,
            label: "Lộ trình ôn tập",
            count: analysis.studySuggestions.length,
          },
        ]
      : []),
    ...(analysis && analysis.practiceExercises.length > 0
      ? [
          {
            id: "practice" as const,
            label: "Bài tập gợi ý",
            count: analysis.practiceExercises.length,
          },
        ]
      : []),
  ];

  const content = (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-3 sm:p-6">
      <div
        className="fixed inset-0 bg-black/50 backdrop-blur-[2px]"
        onClick={onClose}
      />

      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="quiz-analysis-modal-title"
        className="relative z-10 flex max-h-[86vh] w-full max-w-3xl flex-col overflow-hidden rounded-2xl border border-border bg-surface shadow-2xl"
      >
        {/* Fixed Header */}
        <div className="shrink-0 border-b border-border bg-surface px-5 pt-5 sm:px-6">
          <div className="flex items-start justify-between gap-4 pb-4">
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2.5">
                <h2
                  id="quiz-analysis-modal-title"
                  className="text-lg font-bold tracking-tight text-foreground"
                >
                  Báo cáo phân tích bài làm
                </h2>
                {status === "done" && (
                  <span
                    className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${tone.chip}`}
                  >
                    {tone.label}
                  </span>
                )}
              </div>
              <p className="mt-1 text-xs text-muted-foreground">
                Đánh giá năng lực theo từng chủ đề, lỗ hổng kiến thức và bài tập củng cố
              </p>
            </div>

            <button
              type="button"
              onClick={onClose}
              aria-label="Đóng"
              className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-muted-foreground hover:bg-muted hover:text-foreground transition-colors cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          {/* Interactive Tabs */}
          {status === "done" && analysis && (
            <div className="flex items-center gap-6 -mb-px overflow-x-auto">
              {tabs.map((tab) => {
                const isActive = activeTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setActiveTab(tab.id)}
                    className={`relative inline-flex shrink-0 items-center gap-2 pb-3 text-[13px] font-semibold transition-colors cursor-pointer ${
                      isActive
                        ? "text-primary after:absolute after:inset-x-0 after:bottom-0 after:h-[2px] after:bg-primary after:rounded-full"
                        : "text-muted-foreground hover:text-foreground"
                    }`}
                  >
                    <span>{tab.label}</span>
                    {typeof tab.count === "number" && (
                      <span
                        className={`inline-flex h-5 min-w-5 items-center justify-center rounded-full px-1.5 text-[11px] font-semibold tabular-nums ${
                          isActive
                            ? "bg-primary-soft text-primary"
                            : "bg-muted text-muted-foreground"
                        }`}
                      >
                        {tab.count}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* Scrollable Body */}
        <div className="flex-1 overflow-y-auto px-5 py-5 sm:px-6">
          {status === "loading" && <LoadingState />}
          {status === "error" && (
            <ErrorState message={errorMessage} onRetry={onRunAnalysis} />
          )}
          {status === "idle" && analysis === null && (
            <IdleState onRun={onRunAnalysis} />
          )}
          {status === "done" && analysis && (
            <>
              {activeTab === "overview" && (
                <OverviewTab
                  analysis={analysis}
                  scorePercentage={scorePercentage}
                  counts={counts}
                  tone={tone}
                />
              )}
              {activeTab === "roadmap" && (
                <RoadmapTab analysis={analysis} />
              )}
              {activeTab === "practice" && (
                <PracticeTab exercises={analysis.practiceExercises} />
              )}
            </>
          )}
        </div>

        {/* Fixed Footer */}
        {status === "done" && (
          <div className="shrink-0 flex flex-wrap items-center justify-between gap-2 border-t border-border bg-background/50 px-5 py-3 sm:px-6">
            <div>
              {needsImprovement && (
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={() => handleJumpToFilter("incorrect")}
                  className="text-primary hover:text-primary"
                >
                  Xem lại {counts.incorrect + counts.skipped} câu chưa đạt
                  <ArrowRight className="h-3.5 w-3.5" />
                </Button>
              )}
            </div>
            <Button type="button" variant="secondary" size="sm" onClick={onClose}>
              Đóng
            </Button>
          </div>
        )}
      </div>
    </div>
  );

  return createPortal(content, document.body);
}

/* ─── Tabs ────────────────────────────────────────────────────────────────── */

function OverviewTab({
  analysis,
  scorePercentage,
  counts,
  tone,
}: {
  analysis: QuizAnalysisResponse;
  scorePercentage: number;
  counts: QuestionCounts;
  tone: ScoreTone;
}) {
  const hasStrong = analysis.strongPoints.length > 0;
  const hasWeak = analysis.weakPoints.length > 0;

  return (
    <div className="space-y-5">
      {/* KPI Strip */}
      <div className="grid grid-cols-3 gap-3">
        <div className="rounded-xl border border-border bg-background/60 px-4 py-3">
          <p className="text-[11px] font-medium text-muted-foreground">Điểm tổng</p>
          <p className={`mt-1 text-xl font-bold tabular-nums ${tone.text}`}>
            {scorePercentage}%
          </p>
          <div className="mt-2 h-1 w-full overflow-hidden rounded-full bg-muted">
            <div
              className={`h-full rounded-full ${tone.bgFromRing}`}
              style={{ width: `${Math.min(100, Math.max(0, scorePercentage))}%` }}
            />
          </div>
        </div>

        <div className="rounded-xl border border-border bg-background/60 px-4 py-3">
          <p className="text-[11px] font-medium text-muted-foreground">Câu trả lời đúng</p>
          <p className="mt-1 text-xl font-bold text-foreground tabular-nums">
            {counts.correct}
            <span className="text-xs font-normal text-muted-foreground">
              {" "}/ {counts.all}
            </span>
          </p>
          <p className="mt-1 text-[11px] text-emerald-600 dark:text-emerald-400 font-medium">
            Nắm vững kiến thức
          </p>
        </div>

        <div className="rounded-xl border border-border bg-background/60 px-4 py-3">
          <p className="text-[11px] font-medium text-muted-foreground">Sai / Bỏ qua</p>
          <p className="mt-1 text-xl font-bold text-foreground tabular-nums">
            {counts.incorrect + counts.skipped}
            <span className="text-xs font-normal text-muted-foreground">
              {" "}câu
            </span>
          </p>
          <p className="mt-1 text-[11px] text-muted-foreground">
            {counts.incorrect + counts.skipped === 0
              ? "Không có câu sai"
              : `${counts.incorrect} sai · ${counts.skipped} bỏ qua`}
          </p>
        </div>
      </div>

      {/* Overall Feedback */}
      <div className="rounded-xl border-l-3 border-l-primary border border-border bg-primary-soft/30 dark:bg-primary/5 p-4">
        <p className="text-xs font-semibold text-primary mb-1">
          Nhận xét tổng quan
        </p>
        <p className="text-sm leading-relaxed text-foreground">
          {analysis.overallFeedback}
        </p>
      </div>

      {/* Strong & Weak Points */}
      <div
        className={`grid grid-cols-1 gap-4 ${
          hasStrong && hasWeak ? "md:grid-cols-2" : ""
        }`}
      >
        {hasStrong && (
          <div className="rounded-xl border border-border bg-background/40 p-4">
            <div className="flex items-center justify-between pb-2.5 mb-3 border-b border-border/70">
              <h3 className="text-sm font-semibold text-foreground">Điểm mạnh</h3>
              <span className="rounded-md bg-emerald-500/10 px-2 py-0.5 text-xs font-semibold text-emerald-700 dark:text-emerald-400 tabular-nums">
                {analysis.strongPoints.length}
              </span>
            </div>
            <ul className="space-y-2.5">
              {analysis.strongPoints.map((item, idx) => (
                <li
                  key={idx}
                  className="flex items-start gap-2.5 text-[13.5px] leading-relaxed text-foreground/90"
                >
                  <span className="mt-1 flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-emerald-500/15 text-emerald-600 dark:text-emerald-400">
                    <Check className="h-2.5 w-2.5 stroke-[3]" />
                  </span>
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>
        )}

        {hasWeak && (
          <div className="rounded-xl border border-border bg-background/40 p-4">
            <div className="flex items-center justify-between pb-2.5 mb-3 border-b border-border/70">
              <h3 className="text-sm font-semibold text-foreground">
                Cần củng cố
              </h3>
              <span className="rounded-md bg-rose-500/10 px-2 py-0.5 text-xs font-semibold text-rose-700 dark:text-rose-400 tabular-nums">
                {analysis.weakPoints.length}
              </span>
            </div>
            <ul className="space-y-2.5">
              {analysis.weakPoints.map((item, idx) => (
                <li
                  key={idx}
                  className="flex items-start gap-2.5 text-[13.5px] leading-relaxed text-foreground/90"
                >
                  <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-rose-500" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>
    </div>
  );
}

function RoadmapTab({ analysis }: { analysis: QuizAnalysisResponse }) {
  return (
    <div className="space-y-5">
      <div className="relative pl-6 space-y-4 before:absolute before:left-[11px] before:top-2 before:bottom-2 before:w-px before:bg-border">
        {analysis.studySuggestions.map((step, idx) => (
          <div key={idx} className="relative">
            <span className="absolute -left-6 top-0.5 flex h-6 w-6 items-center justify-center rounded-full border border-border bg-surface text-[11px] font-bold text-primary tabular-nums shadow-2xs">
              {idx + 1}
            </span>
            <div className="rounded-xl border border-border bg-background/40 px-4 py-3">
              <p className="text-sm leading-relaxed text-foreground/90">{step}</p>
            </div>
          </div>
        ))}
      </div>

      {analysis.encouragement && (
        <div className="rounded-xl border border-border bg-muted/40 px-4 py-3.5">
          <p className="text-xs font-semibold text-muted-foreground mb-1">
            Ghi chú thêm
          </p>
          <p className="text-sm leading-relaxed text-foreground/90">
            {analysis.encouragement}
          </p>
        </div>
      )}
    </div>
  );
}

function PracticeTab({
  exercises,
}: {
  exercises: QuizAnalysisResponse["practiceExercises"];
}) {
  return (
    <div className="space-y-3">
      {exercises.map((ex, idx) => (
        <PracticeCard key={idx} index={idx + 1} exercise={ex} />
      ))}
    </div>
  );
}

function PracticeCard({
  index,
  exercise,
}: {
  index: number;
  exercise: QuizAnalysisResponse["practiceExercises"][number];
}) {
  const [open, setOpen] = useState(index === 1);
  const [showHint, setShowHint] = useState(false);

  return (
    <div className="overflow-hidden rounded-xl border border-border bg-background/40">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className="flex w-full items-center justify-between gap-3 px-4 py-3.5 text-left hover:bg-muted/40 transition-colors cursor-pointer"
      >
        <div className="flex items-center gap-3 min-w-0">
          <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-md bg-muted text-xs font-bold text-foreground tabular-nums">
            {String(index).padStart(2, "0")}
          </span>
          <div className="min-w-0">
            <p className="text-sm font-semibold text-foreground truncate">
              {exercise.topic}
            </p>
            {!open && (
              <p className="mt-0.5 line-clamp-1 text-xs text-muted-foreground">
                {exercise.exercise}
              </p>
            )}
          </div>
        </div>
        <span className="shrink-0 text-muted-foreground">
          {open ? (
            <ChevronUp className="h-4 w-4" />
          ) : (
            <ChevronDown className="h-4 w-4" />
          )}
        </span>
      </button>

      {open && (
        <div className="space-y-3 border-t border-border bg-surface px-4 py-4">
          <div>
            <p className="text-xs font-semibold text-muted-foreground mb-1">
              Yêu cầu thực hành
            </p>
            <p className="text-sm leading-relaxed text-foreground">
              {exercise.exercise}
            </p>
          </div>

          {exercise.hint && (
            <div className="pt-1">
              <button
                type="button"
                onClick={() => setShowHint((v) => !v)}
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-primary hover:underline cursor-pointer"
              >
                {showHint ? (
                  <>
                    <EyeOff className="h-3.5 w-3.5" />
                    Ẩn gợi ý
                  </>
                ) : (
                  <>
                    <Eye className="h-3.5 w-3.5" />
                    Xem gợi ý
                  </>
                )}
              </button>

              {showHint && (
                <div className="mt-2 rounded-lg border border-border bg-muted/40 px-3.5 py-2.5 text-sm leading-relaxed text-foreground/90">
                  {exercise.hint}
                </div>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
}

/* ─── States ──────────────────────────────────────────────────────────────── */

function IdleState({ onRun }: { onRun: () => void }) {
  return (
    <div className="flex flex-col items-center justify-center py-12 text-center">
      <h4 className="text-sm font-semibold text-foreground">
        Bắt đầu phân tích bài làm
      </h4>
      <p className="mt-1.5 max-w-sm text-xs text-muted-foreground leading-relaxed">
        Hệ thống sẽ đối chiếu từng câu trả lời để tổng hợp điểm mạnh, lỗ hổng kiến thức và bài tập củng cố.
      </p>
      <Button
        type="button"
        variant="primary"
        size="sm"
        onClick={onRun}
        className="mt-5"
      >
        Phân tích ngay
      </Button>
    </div>
  );
}

function LoadingState() {
  return (
    <div className="flex flex-col items-center justify-center py-14 text-center">
      <Loader2 className="h-5 w-5 animate-spin text-primary" />
      <p className="mt-3 text-sm font-semibold text-foreground">
        Đang phân tích bài làm...
      </p>
      <p className="mt-1 text-xs text-muted-foreground">
        Đang tổng hợp nhận xét và đề xuất ôn tập theo kết quả của bạn.
      </p>
    </div>
  );
}

function ErrorState({
  message,
  onRetry,
}: {
  message: string | null;
  onRetry: () => void;
}) {
  return (
    <div className="flex flex-col items-center justify-center py-12 text-center">
      <h4 className="text-sm font-semibold text-foreground">
        Không thể phân tích bài làm
      </h4>
      <p className="mt-1.5 max-w-sm text-xs text-muted-foreground">
        {message || "Đã xảy ra lỗi. Vui lòng thử lại sau."}
      </p>
      <Button
        type="button"
        variant="secondary"
        size="sm"
        onClick={onRetry}
        className="mt-4"
      >
        Thử lại
      </Button>
    </div>
  );
}
