"use client";

import { ExerciseType, Difficulty } from "@/types/exercise";
import { useI18n } from "@/contexts/I18nContext";

interface ExerciseTypeBadgeProps {
  type: ExerciseType;
}

export const ExerciseTypeBadge = ({ type }: ExerciseTypeBadgeProps) => {
  const { t } = useI18n();

  const labels = {
    [ExerciseType.MULTIPLE_CHOICE]: t("exercisesPage.typeMultipleChoice"),
    [ExerciseType.ESSAY]: t("exercisesPage.typeEssay"),
    [ExerciseType.CODING]: t("exercisesPage.typeCoding"),
  };

  return (
    <span className="inline-flex items-center rounded-md border border-border bg-background px-2 py-0.5 text-[11px] font-medium text-muted-foreground">
      {labels[type]}
    </span>
  );
};

interface DifficultyBadgeProps {
  difficulty: Difficulty;
}

export const DifficultyBadge = ({ difficulty }: DifficultyBadgeProps) => {
  const { t } = useI18n();

  const colors = {
    [Difficulty.EASY]:
      "bg-emerald-500/10 text-emerald-700 border-emerald-500/20 dark:text-emerald-400",
    [Difficulty.MEDIUM]:
      "bg-amber-500/10 text-amber-700 border-amber-500/20 dark:text-amber-400",
    [Difficulty.HARD]:
      "bg-rose-500/10 text-rose-700 border-rose-500/20 dark:text-rose-400",
  };

  const labels = {
    [Difficulty.EASY]: t("exercisesPage.filterEasy"),
    [Difficulty.MEDIUM]: t("exercisesPage.filterMedium"),
    [Difficulty.HARD]: t("exercisesPage.filterHard"),
  };

  return (
    <span
      className={`inline-flex items-center rounded-md border px-2 py-0.5 text-[11px] font-semibold ${colors[difficulty]}`}
    >
      {labels[difficulty]}
    </span>
  );
};
