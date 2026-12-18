"use client";

import { ExerciseSummaryResponse } from "@/types/exercise";
import { ExerciseTypeBadge, DifficultyBadge } from "./ExerciseBadges";
import { formatReadableDate } from "@/utils/dateUtils";
import { useI18n } from "@/contexts/I18nContext";
import { Clock, Award, ArrowRight } from "lucide-react";

interface ExerciseCardProps {
  exercise: ExerciseSummaryResponse;
  onClick: (slug: string) => void;
}

export default function ExerciseCard({ exercise, onClick }: ExerciseCardProps) {
  const { t } = useI18n();

  return (
    <article
      onClick={() => onClick(exercise.slug)}
      className="group flex flex-col justify-between rounded-xl border border-border bg-surface p-5 shadow-2xs transition-all duration-200 hover:border-primary/40 hover:shadow-md cursor-pointer"
    >
      <div>
        {/* Top Meta Row */}
        <div className="flex items-center justify-between gap-2 mb-3">
          <ExerciseTypeBadge type={exercise.exerciseType} />
          <DifficultyBadge difficulty={exercise.difficulty} />
        </div>

        {/* Title */}
        <h3 className="text-[15px] font-bold text-foreground line-clamp-2 leading-snug group-hover:text-primary transition-colors">
          {exercise.title}
        </h3>

        {/* Description */}
        {exercise.description && (
          <p className="mt-1.5 text-xs text-muted-foreground line-clamp-2 leading-relaxed">
            {exercise.description}
          </p>
        )}

        {/* Inline Metrics */}
        <div className="mt-4 flex items-center gap-4 text-xs font-medium text-muted-foreground tabular-nums">
          <span className="inline-flex items-center gap-1.5">
            <Clock className="w-3.5 h-3.5 text-muted-foreground/80" />
            {exercise.timeLimit} {t("exercisesPage.timeSuffix")}
          </span>
          <span className="inline-flex items-center gap-1.5">
            <Award className="w-3.5 h-3.5 text-muted-foreground/80" />
            {exercise.maxScore} {t("exercisesPage.pointsSuffix")}
          </span>
        </div>
      </div>

      {/* Footer */}
      <div className="mt-4 pt-3 border-t border-border/70 flex items-center justify-between gap-2">
        <span className="text-[11px] text-muted-foreground tabular-nums">
          {formatReadableDate(exercise.publishedAt)}
        </span>

        <span className="inline-flex items-center gap-1 text-xs font-semibold text-primary whitespace-nowrap">
          <span>{t("exercisesPage.btnSolve")}</span>
          <ArrowRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-0.5" />
        </span>
      </div>
    </article>
  );
}
