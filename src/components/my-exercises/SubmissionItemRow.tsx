"use client";

import { CheckCircle, Calendar, Clock, HelpCircle, Loader2, ArrowRight } from "lucide-react";
import { useI18n } from "@/contexts/I18nContext";
import type { ExerciseSubmissionSummaryResponse } from "@/types/submission";

interface SubmissionItemRowProps {
  submission: ExerciseSubmissionSummaryResponse;
  loadingSubmissionId: string | null;
  formattedDate: string;
  onView: (submissionId: string) => void;
}

const getDifficultyBadge = (difficulty: string) => {
  switch (difficulty) {
    case "EASY":
      return "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/20";
    case "MEDIUM":
      return "bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-500/20";
    case "HARD":
      return "bg-rose-500/10 text-rose-600 dark:text-rose-400 border-rose-500/20";
    default:
      return "bg-muted text-muted-foreground border-border";
  }
};

export default function SubmissionItemRow({
  submission,
  loadingSubmissionId,
  formattedDate,
  onView,
}: SubmissionItemRowProps) {
  const { t } = useI18n();
  const scorePercentage = Math.round((submission.score / submission.maxScore) * 100);
  const isCurrentLoading = loadingSubmissionId === submission.submissionId;

  const getExerciseTypeLabel = (type: string) => {
    switch (type) {
      case "MULTIPLE_CHOICE":
        return t("exercisesPage.typeMultipleChoice");
      case "CODING":
        return t("exercisesPage.typeCoding");
      case "ESSAY":
        return t("exercisesPage.typeEssay");
      default:
        return type;
    }
  };

  const getDifficultyLabel = (difficulty: string) => {
    switch (difficulty) {
      case "EASY":
        return t("exercisesPage.filterEasy");
      case "MEDIUM":
        return t("exercisesPage.filterMedium");
      case "HARD":
        return t("exercisesPage.filterHard");
      default:
        return difficulty;
    }
  };

  return (
    <div
      onClick={() => onView(submission.submissionId)}
      className="p-4 sm:px-6 sm:py-4.5 hover:bg-background/60 transition-colors cursor-pointer group"
    >
      <div className="flex items-center gap-4 flex-wrap sm:flex-nowrap">
        <div className="shrink-0 relative w-14 h-14 sm:w-15 sm:h-15">
          <svg className="w-full h-full -rotate-90" viewBox="0 0 64 64">
            <circle
              cx="32"
              cy="32"
              r="27"
              stroke="currentColor"
              strokeWidth="4.5"
              fill="none"
              className="text-muted"
            />
            <circle
              cx="32"
              cy="32"
              r="27"
              stroke="currentColor"
              strokeWidth="4.5"
              fill="none"
              strokeDasharray={`${2 * Math.PI * 27}`}
              strokeDashoffset={`${2 * Math.PI * 27 * (1 - scorePercentage / 100)}`}
              className={`transition-all duration-500 ${
                scorePercentage >= 80
                  ? "text-emerald-500"
                  : scorePercentage >= 50
                    ? "text-amber-500"
                    : "text-rose-500"
              }`}
              strokeLinecap="round"
            />
          </svg>
          <div className="absolute inset-0 flex items-center justify-center">
            <span
              className={`text-xs font-extrabold tabular-nums ${
                scorePercentage >= 80
                  ? "text-emerald-600 dark:text-emerald-400"
                  : scorePercentage >= 50
                    ? "text-amber-600 dark:text-amber-400"
                    : "text-rose-600 dark:text-rose-400"
              }`}
            >
              {scorePercentage}%
            </span>
          </div>
        </div>

        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-1.5 mb-1.5 flex-wrap">
            <span
              className={`inline-flex items-center px-2.5 py-0.5 text-[11px] font-semibold rounded-full border ${getDifficultyBadge(
                submission.difficulty
              )}`}
            >
              {getDifficultyLabel(submission.difficulty)}
            </span>
            <span className="inline-flex items-center px-2.5 py-0.5 bg-background border border-border text-muted-foreground text-[11px] font-semibold rounded-full">
              {getExerciseTypeLabel(submission.exerciseType)}
            </span>
            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 bg-blue-500/10 border border-blue-500/20 text-blue-600 dark:text-blue-400 text-[11px] font-semibold rounded-full">
              <HelpCircle className="w-3 h-3" />
              {t("myExercisesPage.questionsCount").replace(
                "{count}",
                String(submission.totalQuestions)
              )}
            </span>
            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 bg-purple-500/10 border border-purple-500/20 text-purple-600 dark:text-purple-400 text-[11px] font-semibold rounded-full">
              <Clock className="w-3 h-3" />
              {t("myExercisesPage.durationMinutes").replace("{count}", String(submission.timeLimit))}
            </span>
          </div>

          <h3 className="text-sm sm:text-base font-bold text-foreground group-hover:text-primary transition-colors line-clamp-1">
            {submission.exerciseTitle}
          </h3>

          <div className="mt-1.5 flex items-center gap-4 text-xs text-muted-foreground flex-wrap">
            <span className="inline-flex items-center gap-1.5 tabular-nums">
              <Calendar className="w-3.5 h-3.5 text-muted-foreground/80" />
              {formattedDate}
            </span>
            <span className="inline-flex items-center gap-1.5 font-medium text-foreground/80">
              <CheckCircle className="w-3.5 h-3.5 text-emerald-500" />
              {t("myExercisesPage.correctCount")
                .replace("{correct}", String(submission.correctCount))
                .replace("{total}", String(submission.totalQuestions))}
            </span>
          </div>
        </div>

        <div className="shrink-0 w-full sm:w-auto text-right">
          <button
            type="button"
            disabled={loadingSubmissionId !== null}
            onClick={(e) => {
              e.stopPropagation();
              onView(submission.submissionId);
            }}
            className={`inline-flex w-full sm:w-auto items-center justify-center gap-1.5 rounded-full border px-4 py-2 text-xs font-semibold transition cursor-pointer active:scale-95 ${
              isCurrentLoading
                ? "border-primary/30 bg-primary-soft text-primary cursor-wait"
                : "border-border bg-background text-foreground group-hover:border-primary/40 group-hover:bg-primary-soft group-hover:text-primary"
            } ${
              loadingSubmissionId !== null && !isCurrentLoading
                ? "opacity-50 cursor-not-allowed"
                : ""
            }`}
          >
            {isCurrentLoading ? (
              <>
                <Loader2 className="w-3.5 h-3.5 animate-spin text-primary shrink-0" />
                <span>Đang tải...</span>
              </>
            ) : (
              <>
                <span>{t("myExercisesPage.btnView")}</span>
                <ArrowRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-0.5" />
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
