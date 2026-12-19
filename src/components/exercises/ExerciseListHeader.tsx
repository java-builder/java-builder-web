"use client";

import { useI18n } from "@/contexts/I18nContext";
import { CountUp } from "@/components/ui/count-up";

interface ExerciseListHeaderProps {
  totalExercises: number;
  quote?: {
    quote: string;
    author: string;
  };
}

export default function ExerciseListHeader({
  totalExercises,
  quote,
}: ExerciseListHeaderProps) {
  const { t } = useI18n();

  return (
    <section className="relative overflow-hidden border-b border-border bg-surface">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(#d0d7de_1px,transparent_1px)] dark:bg-[radial-gradient(#30363d_1px,transparent_1px)] [background-size:22px_22px] [mask-image:linear-gradient(to_bottom,#000_20%,transparent_100%)] opacity-55"
      />

      <div className="relative mx-auto max-w-7xl px-4 py-8 sm:px-6 sm:py-10 lg:px-8">
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-center">
          {/* Left */}
          <div className="lg:col-span-7 space-y-3">
            <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-primary">
              Luyện tập &amp; Thực hành
            </p>

            <h1 className="text-2xl font-extrabold tracking-tight text-foreground sm:text-3xl lg:text-4xl">
              Kho Bài Tập <span className="text-primary">Java Thực Chiến</span>
            </h1>

            <p className="max-w-xl text-sm leading-relaxed text-muted-foreground">
              {t("exercisesPage.headerSubtitle")}. {t("exercisesPage.headerDesc")}
            </p>
          </div>

          {/* Right: Balanced Metrics Card */}
          <div className="lg:col-span-5">
            <div className="rounded-2xl border border-border bg-background/80 backdrop-blur-xs p-5 shadow-2xs space-y-4">
              <div className="grid grid-cols-3 divide-x divide-border text-center">
                <div className="px-2">
                  <div className="text-2xl font-extrabold tabular-nums text-foreground">
                    <CountUp value={totalExercises} suffix="+" />
                  </div>
                  <div className="mt-1 text-xs font-medium text-muted-foreground">
                    {t("exercisesPage.exerciseItemName")}
                  </div>
                </div>

                <div className="px-2">
                  <div className="text-2xl font-extrabold tabular-nums text-foreground">
                    <CountUp value={3} />
                  </div>
                  <div className="mt-1 text-xs font-medium text-muted-foreground">
                    {t("exercisesPage.statsDifficulty")}
                  </div>
                </div>

                <div className="px-2">
                  <div className="text-2xl font-extrabold tabular-nums text-foreground">
                    <CountUp value={100} suffix="%" />
                  </div>
                  <div className="mt-1 text-xs font-medium text-muted-foreground">
                    {t("exercisesPage.statsAutoGrading")}
                  </div>
                </div>
              </div>

              {quote && (
                <div className="pt-3.5 border-t border-border">
                  <p className="text-xs italic leading-relaxed text-muted-foreground line-clamp-2">
                    &ldquo;{quote.quote}&rdquo; —{" "}
                    <span className="not-italic font-semibold text-foreground">
                      {quote.author}
                    </span>
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
