"use client";

import { useState, useMemo } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useQueryClient } from "@tanstack/react-query";
import { exerciseSubmissionApi } from "@/services/exercise-submission.service";
import {
  CheckCircle,
  XCircle,
  Trophy,
  Target,
  FileCheck,
  Percent,
  CheckCheck,
  ClipboardCheck,
  Quote,
  Search,
} from "lucide-react";
import { getRandomQuote } from "@/utils/motivationalQuotes";
import { useMyExercises } from "@/hooks/useMyExercises";
import { useI18n } from "@/contexts/I18nContext";
import MyExercisesSkeleton from "@/components/my-exercises/MyExercisesSkeleton";
import MyExercisesCharts from "@/components/my-exercises/MyExercisesCharts";
import SubmissionItemRow from "@/components/my-exercises/SubmissionItemRow";

type DifficultyFilter = "ALL" | "EASY" | "MEDIUM" | "HARD";

export default function MyExercisesClient() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const { t, locale } = useI18n();
  const quote = useMemo(() => getRandomQuote(), []);
  const { submissions, statistics, loading, error } = useMyExercises(1);
  const [loadingSubmissionId, setLoadingSubmissionId] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [difficultyFilter, setDifficultyFilter] = useState<DifficultyFilter>("ALL");

  const handleViewSubmission = async (submissionId: string) => {
    if (loadingSubmissionId) return;
    setLoadingSubmissionId(submissionId);
    try {
      await queryClient.prefetchQuery({
        queryKey: ["submission", submissionId],
        queryFn: () => exerciseSubmissionApi.getSubmissionById(submissionId),
      });
    } catch {
      // Ignored: review page will fetch if prefetch fails
    } finally {
      router.push(`/my-exercises/review/${submissionId}`);
    }
  };

  const stats = useMemo(() => {
    if (!statistics) {
      return {
        total: 0,
        totalQuestions: 0,
        totalCorrect: 0,
        avgScore: 0,
        perfectScores: 0,
        accuracy: 0,
      };
    }

    return {
      total: statistics.totalSubmissions,
      totalQuestions: statistics.totalQuestions,
      totalCorrect: statistics.totalCorrect,
      avgScore: statistics.avgScore,
      perfectScores: statistics.perfectScores,
      accuracy: statistics.accuracy,
    };
  }, [statistics]);

  const filteredSubmissions = useMemo(() => {
    return submissions.filter((sub) => {
      const matchesDifficulty =
        difficultyFilter === "ALL" || sub.difficulty === difficultyFilter;
      const matchesSearch =
        !searchQuery.trim() ||
        sub.exerciseTitle.toLowerCase().includes(searchQuery.trim().toLowerCase());
      return matchesDifficulty && matchesSearch;
    });
  }, [submissions, difficultyFilter, searchQuery]);

  const formatDate = (dateString: string) => {
    const localeMap: Record<string, string> = {
      vi: "vi-VN",
      en: "en-US",
      ja: "ja-JP",
      ko: "ko-KR",
    };
    const date = new Date(dateString);
    return date.toLocaleDateString(localeMap[locale] || "vi-VN", {
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  if (loading) {
    return <MyExercisesSkeleton />;
  }

  if (error) {
    return (
      <div className="min-h-screen bg-background text-foreground flex items-center justify-center p-4">
        <div className="text-center max-w-md rounded-2xl border border-border bg-surface p-8 shadow-xs">
          <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-2xl bg-rose-500/10 text-rose-500">
            <XCircle className="w-6 h-6" />
          </div>
          <h3 className="text-lg font-bold text-foreground mb-2">
            {t("coursesPage.errorTitle")}
          </h3>
          <p className="text-sm text-muted-foreground mb-6">{error}</p>
          <button
            onClick={() => window.location.reload()}
            className="px-6 py-2.5 bg-primary hover:bg-primary-hover text-primary-foreground text-sm rounded-full transition-colors font-semibold shadow-xs cursor-pointer"
          >
            {t("coursesPage.retryBtn")}
          </button>
        </div>
      </div>
    );
  }

  const statCards = [
    {
      label: t("myExercisesPage.statsTotal"),
      value: stats.total,
      icon: FileCheck,
      tone: "bg-blue-500/10 text-blue-600 dark:text-blue-400 border-blue-500/20",
    },
    {
      label: t("myExercisesPage.statsAvgScore"),
      value: `${stats.avgScore}%`,
      icon: Percent,
      tone: "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/20",
    },
    {
      label: t("myExercisesPage.statsAccuracy"),
      value: `${stats.accuracy}%`,
      icon: Target,
      tone: "bg-purple-500/10 text-purple-600 dark:text-purple-400 border-purple-500/20",
    },
    {
      label: t("myExercisesPage.statsPerfect"),
      value: stats.perfectScores,
      icon: Trophy,
      tone: "bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-500/20",
    },
    {
      label: t("myExercisesPage.statsCorrect"),
      value: stats.totalCorrect,
      icon: CheckCheck,
      tone: "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/20",
    },
    {
      label: t("myExercisesPage.statsIncorrect"),
      value: Math.max(0, stats.totalQuestions - stats.totalCorrect),
      icon: XCircle,
      tone: "bg-rose-500/10 text-rose-600 dark:text-rose-400 border-rose-500/20",
    },
  ];

  return (
    <div className="min-h-screen bg-background text-foreground">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 space-y-6">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div className="min-w-0 flex-1">
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-foreground">
              {t("myExercisesPage.title")}
            </h1>
            <p className="text-sm text-muted-foreground mt-1 leading-relaxed">
              {t("myExercisesPage.subtitle")}
            </p>
          </div>

          <div className="flex max-w-md items-start gap-3 rounded-2xl border border-border bg-surface px-4 py-3 shadow-xs">
            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-primary-soft text-primary border border-primary/15">
              <Quote className="h-4 w-4" />
            </span>
            <div className="min-w-0">
              <p className="line-clamp-2 text-xs italic leading-relaxed text-foreground/90 font-medium">
                &ldquo;{quote.quote}&rdquo;
              </p>
              <p className="mt-1 text-[11px] font-semibold text-primary">
                — {quote.author}
              </p>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3.5">
          {statCards.map((item, idx) => {
            const Icon = item.icon;
            return (
              <div
                key={idx}
                className="rounded-2xl border border-border bg-surface p-4 shadow-xs transition-all hover:border-primary/30 flex flex-col justify-between"
              >
                <div className="flex items-center justify-between gap-2">
                  <span
                    className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border ${item.tone}`}
                  >
                    <Icon className="w-4 h-4" />
                  </span>
                  <span className="text-2xl font-extrabold tabular-nums text-foreground">
                    {item.value}
                  </span>
                </div>
                <p className="mt-3 text-xs font-semibold text-muted-foreground truncate">
                  {item.label}
                </p>
              </div>
            );
          })}
        </div>

        {stats.total > 0 && <MyExercisesCharts stats={stats} />}

        <div className="rounded-2xl border border-border bg-surface shadow-xs overflow-hidden">
          <div className="flex flex-col gap-3.5 border-b border-border p-4 sm:px-6 sm:py-4 lg:flex-row lg:items-center lg:justify-between">
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-primary-soft border border-primary/15 text-primary">
                  <ClipboardCheck className="h-3.5 w-3.5" />
                </span>
                <h2 className="text-sm font-bold text-foreground">Lịch sử bài làm</h2>
                <span className="inline-flex items-center rounded-full bg-primary-soft border border-primary/15 px-2.5 py-0.5 text-xs font-bold text-primary tabular-nums">
                  {filteredSubmissions.length}
                </span>
              </div>

              {submissions.length > 0 && (
                <Link
                  href="/exercises"
                  className="inline-flex lg:hidden items-center gap-1.5 rounded-full bg-primary hover:bg-primary-hover px-3.5 py-1.5 text-xs font-semibold text-primary-foreground transition shadow-xs"
                >
                  <Trophy className="w-3.5 h-3.5" />
                  <span>{t("myExercisesPage.btnSolveMore")}</span>
                </Link>
              )}
            </div>

            {submissions.length > 0 && (
              <div className="flex flex-wrap items-center gap-2.5">
                <div className="relative flex-1 sm:flex-initial sm:w-60">
                  <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted-foreground" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Tìm tên bài tập..."
                    className="h-9 w-full rounded-full border border-border bg-background pl-8 pr-3.5 text-xs text-foreground placeholder:text-muted-foreground focus:border-primary focus:outline-none"
                  />
                </div>

                <div className="flex items-center gap-1.5">
                  {(
                    [
                      { id: "ALL", label: "Tất cả" },
                      { id: "EASY", label: t("exercisesPage.filterEasy") },
                      { id: "MEDIUM", label: t("exercisesPage.filterMedium") },
                      { id: "HARD", label: t("exercisesPage.filterHard") },
                    ] as const
                  ).map((tab) => {
                    const active = difficultyFilter === tab.id;
                    return (
                      <button
                        key={tab.id}
                        type="button"
                        onClick={() => setDifficultyFilter(tab.id)}
                        className={`rounded-full px-3 py-1.5 text-xs font-semibold transition cursor-pointer ${
                          active
                            ? "bg-primary text-primary-foreground shadow-xs"
                            : "border border-border bg-background text-muted-foreground hover:border-primary/40 hover:text-foreground"
                        }`}
                      >
                        {tab.label}
                      </button>
                    );
                  })}
                </div>

                <Link
                  href="/exercises"
                  className="hidden lg:inline-flex items-center gap-1.5 rounded-full bg-primary hover:bg-primary-hover px-4 py-1.5 text-xs font-semibold text-primary-foreground transition shadow-xs"
                >
                  <Trophy className="w-3.5 h-3.5" />
                  <span>{t("myExercisesPage.btnSolveMore")}</span>
                </Link>
              </div>
            )}
          </div>

          {submissions.length === 0 ? (
            <div className="p-10 sm:p-14 text-center">
              <div className="w-14 h-14 mx-auto mb-4 bg-primary-soft border border-primary/15 text-primary rounded-2xl flex items-center justify-center">
                <CheckCircle className="w-7 h-7" />
              </div>
              <h3 className="text-lg font-bold text-foreground mb-1.5">
                {t("myExercisesPage.emptyTitle")}
              </h3>
              <p className="text-sm text-muted-foreground max-w-md mx-auto mb-6">
                {t("myExercisesPage.emptyDesc")}
              </p>
              <Link
                href="/exercises"
                className="inline-flex items-center gap-2 px-6 py-2.5 bg-primary hover:bg-primary-hover text-primary-foreground text-sm rounded-full transition font-semibold shadow-xs"
              >
                {t("myExercisesPage.btnSolveNew")}
              </Link>
            </div>
          ) : filteredSubmissions.length === 0 ? (
            <div className="p-10 text-center">
              <p className="text-sm font-medium text-muted-foreground">
                Không tìm thấy bài làm nào phù hợp với bộ lọc hiện tại.
              </p>
            </div>
          ) : (
            <div className="divide-y divide-border">
              {filteredSubmissions.map((submission) => (
                <SubmissionItemRow
                  key={submission.submissionId}
                  submission={submission}
                  loadingSubmissionId={loadingSubmissionId}
                  formattedDate={formatDate(submission.submittedAt)}
                  onView={handleViewSubmission}
                />
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
