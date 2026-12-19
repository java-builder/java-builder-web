"use client";

import { useState, useEffect, useMemo, useCallback } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import { useInterviewQuestionsByQuestionSetSlug } from "@/hooks/useInterviewQuestions";
import { useQuestionSets } from "@/hooks/useQuestionSets";
import {
  pickInterviewQuestionTranslation,
  pickQuestionSetTranslation,
} from "@/types/interview";
import PublicMarkdownRenderer from "@/components/blogs/PublicMarkdownRenderer";
import { Button } from "@/components/ui/button";
import { useI18n } from "@/contexts/I18nContext";
import {
  ArrowLeft,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Circle,
  Crown,
  Gem,
  HelpCircle,
  Lightbulb,
  ListFilter,
  Lock,
  Plus,
  Search,
  X,
} from "lucide-react";

const COMPLETED_STORAGE_KEY = "interview_completed_questions";

function cleanAnswerMarkdown(raw: string, questionTitle: string): string {
  if (!raw) return "";
  let cleaned = raw.trim();

  // 1. Strip leading H1 (# ...) that duplicates the question title
  cleaned = cleaned.replace(/^\s*#\s+[^\n]+\n*/, "").trim();

  // 2. Strip leading "### Câu hỏi / Question" section that repeats the question
  cleaned = cleaned
    .replace(
      /^\s*#{1,4}\s*(?:Câu hỏi|Question)\s*\n+([^\n]+\n+){1,2}/i,
      ""
    )
    .trim();

  // 3. If the first line still literally repeats questionTitle, strip it
  if (
    questionTitle &&
    cleaned.toLowerCase().startsWith(questionTitle.trim().toLowerCase())
  ) {
    cleaned = cleaned.slice(questionTitle.trim().length).trim();
  }

  // 4. Strip redundant leading "### Trả lời / Answer" heading if it's at the very top
  cleaned = cleaned
    .replace(/^\s*#{1,4}\s*(?:Trả lời|Câu trả lời|Answer)\s*\n+/i, "")
    .trim();

  return cleaned;
}

export default function InterviewSetPage() {
  const params = useParams();
  const router = useRouter();
  const topicSlug = params.slug as string;
  const setSlug = params.setSlug as string;
  const { t, locale } = useI18n();

  const { questions, isLoading: isLoadingQuestions } =
    useInterviewQuestionsByQuestionSetSlug(setSlug);
  const { questionSets, isLoading: isLoadingSets } = useQuestionSets(topicSlug);

  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [searchText, setSearchText] = useState("");
  const [filterMode, setFilterMode] = useState<
    "ALL" | "EASY" | "MEDIUM" | "HARD" | "UNLEARNED"
  >("ALL");
  const [completedIds, setCompletedIds] = useState<Set<string>>(new Set());
  const [isMobileListOpen, setIsMobileListOpen] = useState(false);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(`${COMPLETED_STORAGE_KEY}_${setSlug}`);
      if (raw) setCompletedIds(new Set(JSON.parse(raw)));
    } catch {}
  }, [setSlug]);

  useEffect(() => {
    if (isMobileListOpen) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }
    return () => {
      document.body.style.overflow = "";
    };
  }, [isMobileListOpen]);

  const persistCompleted = useCallback(
    (next: Set<string>) => {
      try {
        localStorage.setItem(
          `${COMPLETED_STORAGE_KEY}_${setSlug}`,
          JSON.stringify(Array.from(next))
        );
      } catch {}
    },
    [setSlug]
  );

  const toggleCompleted = useCallback(
    (id: string) => {
      setCompletedIds((prev) => {
        const next = new Set(prev);
        if (next.has(id)) next.delete(id);
        else next.add(id);
        persistCompleted(next);
        return next;
      });
    },
    [persistCompleted]
  );

  const questionSet = useMemo(
    () => questionSets.find((s) => s.slug === setSlug) || null,
    [questionSets, setSlug]
  );

  const setTitle = useMemo(
    () =>
      pickQuestionSetTranslation(questionSet?.translations, locale)?.title ||
      questionSet?.slug ||
      "",
    [questionSet, locale]
  );

  const questionsView = useMemo(
    () =>
      questions.map((q) => {
        const tr = pickInterviewQuestionTranslation(q.translations, locale);
        return {
          ...q,
          displayQuestion: tr?.question || q.slug,
          displayAnswer: tr?.answer || "",
          displayTips: tr?.tips || "",
        };
      }),
    [questions, locale]
  );

  const filteredQuestions = useMemo(() => {
    const q = searchText.trim().toLowerCase();
    return questionsView.filter((item) => {
      if (filterMode === "UNLEARNED" && completedIds.has(item.id)) return false;
      if (
        (filterMode === "EASY" ||
          filterMode === "MEDIUM" ||
          filterMode === "HARD") &&
        item.difficulty !== filterMode
      )
        return false;
      if (q && !item.displayQuestion.toLowerCase().includes(q)) return false;
      return true;
    });
  }, [questionsView, searchText, filterMode, completedIds]);

  useEffect(() => {
    if (questionsView.length > 0 && !selectedId) {
      setSelectedId(questionsView[0].id);
    }
  }, [questionsView, selectedId]);

  const selectedQuestion = useMemo(
    () =>
      questionsView.find((q) => q.id === selectedId) ||
      questionsView[0] ||
      null,
    [questionsView, selectedId]
  );

  const selectedIndex = useMemo(
    () =>
      selectedQuestion
        ? questionsView.findIndex((q) => q.id === selectedQuestion.id)
        : -1,
    [questionsView, selectedQuestion]
  );

  const prevQuestion =
    selectedIndex > 0 ? questionsView[selectedIndex - 1] : null;
  const nextQuestion =
    selectedIndex >= 0 && selectedIndex < questionsView.length - 1
      ? questionsView[selectedIndex + 1]
      : null;

  const cleanedAnswer = useMemo(
    () =>
      selectedQuestion
        ? cleanAnswerMarkdown(
            selectedQuestion.displayAnswer,
            selectedQuestion.displayQuestion
          )
        : "",
    [selectedQuestion]
  );

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (
        e.target instanceof HTMLInputElement ||
        e.target instanceof HTMLTextAreaElement
      )
        return;
      if (questionsView.length === 0) return;
      if (e.key === "j" || e.key === "ArrowDown") {
        e.preventDefault();
        const next = (selectedIndex + 1) % questionsView.length;
        setSelectedId(questionsView[next].id);
      } else if (e.key === "k" || e.key === "ArrowUp") {
        e.preventDefault();
        const prev =
          (selectedIndex - 1 + questionsView.length) % questionsView.length;
        setSelectedId(questionsView[prev].id);
      } else if (e.key === " " && selectedQuestion) {
        e.preventDefault();
        toggleCompleted(selectedQuestion.id);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [selectedIndex, questionsView, selectedQuestion, toggleCompleted]);

  const completedCount = useMemo(
    () => questionsView.filter((q) => completedIds.has(q.id)).length,
    [questionsView, completedIds]
  );
  const progressPct = questionsView.length
    ? Math.round((completedCount / questionsView.length) * 100)
    : 0;

  const isLoading = isLoadingQuestions || isLoadingSets;

  const difficultyDotColor = (difficulty: string) => {
    switch (difficulty) {
      case "EASY":
        return "bg-emerald-500";
      case "MEDIUM":
        return "bg-amber-500";
      case "HARD":
        return "bg-rose-500";
      default:
        return "bg-muted-foreground";
    }
  };

  const difficultyBadge = (difficulty: string) => {
    const labelMap: Record<string, string> = {
      EASY: t("exercisesPage.filterEasy"),
      MEDIUM: t("exercisesPage.filterMedium"),
      HARD: t("exercisesPage.filterHard"),
    };
    return (
      <span className="inline-flex items-center gap-1.5 rounded-md border border-border bg-surface px-2 py-0.5 text-xs font-medium text-foreground">
        <span
          className={`h-1.5 w-1.5 rounded-full ${difficultyDotColor(difficulty)}`}
        />
        <span>{labelMap[difficulty] || difficulty}</span>
      </span>
    );
  };

  const premiumBadge = (isPremium?: boolean, isAccess?: boolean) => {
    if (!isPremium) return null;
    if (isAccess === false) {
      return (
        <span className="inline-flex items-center gap-1 rounded-md border border-error/25 bg-error/10 px-2 py-0.5 text-[11px] font-semibold text-error">
          <Lock className="w-2.5 h-2.5 shrink-0" />
          <span>{t("interviewPage.lockedBadge") || "Locked"}</span>
        </span>
      );
    }
    return (
      <span className="inline-flex items-center gap-1 rounded-md border border-warning/30 bg-warning/10 px-2 py-0.5 text-[11px] font-semibold text-warning">
        <Gem className="w-2.5 h-2.5 shrink-0" />
        <span>{t("interviewPage.premiumBadge") || "Premium"}</span>
      </span>
    );
  };

  const handlePrev = () => {
    if (prevQuestion) setSelectedId(prevQuestion.id);
  };
  const handleNext = () => {
    if (nextQuestion) setSelectedId(nextQuestion.id);
  };

  const renderSidebarContent = (onSelectExtra?: () => void) => (
    <div className="flex flex-col h-full bg-surface">
      {/* Search & Filter */}
      <div className="p-3.5 border-b border-border space-y-2.5 shrink-0">
        <div className="relative">
          <Search className="w-3.5 h-3.5 text-muted-foreground absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={searchText}
            onChange={(e) => setSearchText(e.target.value)}
            placeholder="Tìm kiếm câu hỏi..."
            className="w-full h-9 pl-8.5 pr-8 rounded-lg bg-background border border-border text-xs text-foreground placeholder:text-muted-foreground focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/15 transition-colors"
          />
          {searchText && (
            <button
              type="button"
              onClick={() => setSearchText("")}
              className="absolute right-2.5 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>

        <div className="flex items-center gap-1 overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
          {(
            [
              { id: "ALL", label: "Tất cả" },
              { id: "EASY", label: "Dễ" },
              { id: "MEDIUM", label: "TB" },
              { id: "HARD", label: "Khó" },
              { id: "UNLEARNED", label: "Chưa học" },
            ] as const
          ).map((tab) => {
            const active = filterMode === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setFilterMode(tab.id)}
                className={`px-2.5 py-1 text-[11px] font-medium rounded-md transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                  active
                    ? "bg-primary text-white"
                    : "text-muted-foreground hover:text-foreground hover:bg-muted"
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Questions List */}
      <div className="flex-1 overflow-y-auto p-2.5 scrollbar-thin">
        {filteredQuestions.length === 0 ? (
          <div className="px-4 py-10 text-center text-xs text-muted-foreground">
            Không tìm thấy câu hỏi phù hợp
          </div>
        ) : (
          <ul className="space-y-1">
            {filteredQuestions.map((q) => {
              const isActive = selectedQuestion?.id === q.id;
              const isDone = completedIds.has(q.id);
              const realIndex = questionsView.findIndex((x) => x.id === q.id);

              return (
                <li key={q.id}>
                  <div
                    role="button"
                    tabIndex={0}
                    onClick={() => {
                      setSelectedId(q.id);
                      onSelectExtra?.();
                    }}
                    onKeyDown={(e) => {
                      if (e.key === "Enter" || e.key === " ") {
                        e.preventDefault();
                        setSelectedId(q.id);
                        onSelectExtra?.();
                      }
                    }}
                    className={`w-full text-left px-3 py-2.5 rounded-lg text-[13px] transition-colors flex items-start gap-2.5 cursor-pointer group ${
                      isActive
                        ? "bg-primary-soft/80 text-primary font-semibold"
                        : "text-foreground/85 hover:bg-muted/70 hover:text-foreground font-normal"
                    }`}
                  >
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        toggleCompleted(q.id);
                      }}
                      className="mt-0.5 shrink-0 cursor-pointer"
                      title={isDone ? "Đã học" : "Đánh dấu đã học"}
                    >
                      {isDone ? (
                        <CheckCircle2
                          className={`w-4 h-4 ${
                            isActive ? "text-primary" : "text-emerald-500"
                          }`}
                        />
                      ) : (
                        <Circle
                          className={`w-3.5 h-3.5 ${
                            isActive
                              ? "text-primary"
                              : "text-muted-foreground/50 group-hover:text-foreground"
                          }`}
                        />
                      )}
                    </button>

                    <div className="flex-1 min-w-0">
                      <p className="leading-snug break-words">
                        <span className="font-mono text-[11px] opacity-65 mr-1">
                          {String(realIndex + 1).padStart(2, "0")}.
                        </span>
                        {q.displayQuestion}
                      </p>
                      <div className="mt-1.5 flex items-center gap-2 flex-wrap">
                        <span className="inline-flex items-center gap-1 text-[10px] font-medium text-muted-foreground">
                          <span
                            className={`h-1.5 w-1.5 rounded-full ${difficultyDotColor(q.difficulty)}`}
                          />
                          {q.difficulty === "EASY"
                            ? t("exercisesPage.filterEasy")
                            : q.difficulty === "MEDIUM"
                              ? t("exercisesPage.filterMedium")
                              : t("exercisesPage.filterHard")}
                        </span>
                        {q.isPremium && premiumBadge(q.isPremium, q.isAccess)}
                      </div>
                    </div>
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </div>

      {/* Keyboard Shortcut Footer */}
      <div className="hidden lg:flex items-center justify-between border-t border-border px-3.5 py-2.5 text-[11px] text-muted-foreground shrink-0">
        <span>
          <kbd className="rounded border border-border bg-background px-1.5 py-0.5 font-mono text-[10px]">
            ↑
          </kbd>{" "}
          <kbd className="rounded border border-border bg-background px-1.5 py-0.5 font-mono text-[10px]">
            ↓
          </kbd>{" "}
          chuyển câu
        </span>
        <span>
          <kbd className="rounded border border-border bg-background px-1.5 py-0.5 font-mono text-[10px]">
            Space
          </kbd>{" "}
          đã học
        </span>
      </div>
    </div>
  );

  if (isLoading) {
    return (
      <div className="min-h-[calc(100vh-4rem)] bg-background flex items-center justify-center">
        <div className="flex items-center gap-3 text-sm font-medium text-muted-foreground">
          <div className="h-5 w-5 rounded-full border-2 border-primary border-t-transparent animate-spin" />
          <span>{t("common.loading")}</span>
        </div>
      </div>
    );
  }

  if (!questionSet) {
    return (
      <div className="min-h-[calc(100vh-4rem)] bg-background flex items-center justify-center px-4">
        <div className="text-center p-8 rounded-2xl border border-border bg-surface max-w-md w-full">
          <h1 className="text-lg font-bold text-foreground mb-4">
            {t("interviewPage.noQuestionSetTitle")}
          </h1>
          <Button type="button" size="sm" onClick={() => router.back()}>
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>{t("interviewPage.back")}</span>
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-[calc(100vh-3.5rem)] bg-background text-foreground flex flex-col">
      {/* Sticky Top Sub-Header */}
      <div className="sticky top-14 lg:top-16 z-20 bg-surface/95 backdrop-blur-md border-b border-border">
        <div className="w-full px-4 sm:px-6 h-13 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <Link
              href={`/interview/${topicSlug}`}
              className="inline-flex items-center gap-1.5 text-xs font-medium text-muted-foreground hover:text-foreground transition-colors shrink-0"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">{t("interviewPage.back")}</span>
            </Link>

            <span className="h-4 w-px bg-border shrink-0" />

            <h1
              className="text-sm sm:text-base font-bold text-foreground truncate"
              title={setTitle}
            >
              {setTitle}
            </h1>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            {questionsView.length > 0 && (
              <div className="hidden sm:flex items-center gap-2.5 text-xs text-muted-foreground">
                <span className="tabular-nums font-semibold text-foreground">
                  {completedCount}/{questionsView.length}
                </span>
                <div className="w-20 h-1.5 rounded-full bg-muted overflow-hidden">
                  <div
                    className="h-full rounded-full bg-emerald-500 transition-all duration-300"
                    style={{ width: `${progressPct}%` }}
                  />
                </div>
                <span className="tabular-nums text-[11px]">{progressPct}%</span>
              </div>
            )}

            <Button asChild size="sm" variant="outline">
              <Link
                href={`/interview/contribute?questionSetId=${questionSet.id}&questionSetTitle=${encodeURIComponent(setTitle)}`}
              >
                <Plus className="w-3.5 h-3.5" />
                <span>{t("interviewPage.addQuestion")}</span>
              </Link>
            </Button>

            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => setIsMobileListOpen(true)}
              className="lg:hidden"
            >
              <ListFilter className="w-3.5 h-3.5" />
              <span>
                {completedCount}/{questionsView.length}
              </span>
            </Button>
          </div>
        </div>
      </div>

      {/* Full-Height Split Workspace */}
      <div className="flex-1 flex w-full">
        {/* Left Sidebar: Integrated Full-Height Panel */}
        <aside className="hidden lg:flex lg:w-80 xl:w-[340px] shrink-0 lg:sticky lg:top-[7.25rem] lg:h-[calc(100vh-7.25rem)] border-r border-border bg-surface flex-col">
          {renderSidebarContent()}
        </aside>

        {/* Right Reading Canvas */}
        <main className="flex-1 min-w-0 bg-background">
          {selectedQuestion ? (
            <article className="mx-auto max-w-4xl px-4 py-7 sm:px-8 sm:py-9 lg:px-12 lg:py-10">
              {/* Question Header */}
              <header className="mb-7 pb-6 border-b border-border">
                <div className="flex items-center justify-between gap-3 flex-wrap mb-4">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="font-mono text-xs font-semibold text-muted-foreground">
                      Câu {selectedIndex + 1} / {questionsView.length}
                    </span>
                    <span className="text-border">·</span>
                    {difficultyBadge(selectedQuestion.difficulty)}
                    {premiumBadge(
                      selectedQuestion.isPremium,
                      selectedQuestion.isAccess
                    )}
                  </div>

                  <button
                    type="button"
                    onClick={() => toggleCompleted(selectedQuestion.id)}
                    className={`inline-flex items-center gap-1.5 h-8 px-3 text-xs font-medium rounded-lg border transition-colors cursor-pointer ${
                      completedIds.has(selectedQuestion.id)
                        ? "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/30 hover:bg-emerald-500/15"
                        : "bg-surface text-muted-foreground hover:text-foreground hover:bg-muted border-border"
                    }`}
                  >
                    {completedIds.has(selectedQuestion.id) ? (
                      <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                    ) : (
                      <Circle className="w-3.5 h-3.5 shrink-0" />
                    )}
                    <span>
                      {completedIds.has(selectedQuestion.id)
                        ? "Đã học"
                        : "Đánh dấu đã học"}
                    </span>
                  </button>
                </div>

                <h2 className="text-xl sm:text-2xl md:text-[26px] font-extrabold text-foreground tracking-tight leading-snug">
                  {selectedQuestion.displayQuestion}
                </h2>
              </header>

              {/* Question Answer / Locked State */}
              {selectedQuestion.isPremium &&
              selectedQuestion.isAccess === false ? (
                <div className="my-6 rounded-2xl border border-border bg-surface p-8 sm:p-12 text-center">
                  <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl border border-border bg-muted/50 text-foreground">
                    <Crown className="h-5 w-5" />
                  </div>

                  <h3 className="mt-4 text-base sm:text-lg font-bold text-foreground">
                    {t("interviewPage.premiumRequiredTitle") ||
                      "Nội dung dành cho tài khoản Premium"}
                  </h3>

                  <p className="mx-auto mt-2 max-w-md text-sm text-muted-foreground">
                    {t("interviewPage.premiumRequiredDesc") ||
                      "Vui lòng nâng cấp tài khoản để xem câu trả lời mẫu và mẹo phỏng vấn chuyên sâu."}
                  </p>

                  <Button asChild className="mt-5">
                    <Link href="/pricing">
                      {t("interviewPage.upgradeNowBtn") || "Nâng cấp ngay"}
                    </Link>
                  </Button>
                </div>
              ) : (
                <div className="space-y-7">
                  <PublicMarkdownRenderer
                    content={cleanedAnswer}
                    className="prose prose-slate dark:prose-invert max-w-none"
                  />

                  {selectedQuestion.displayTips && (
                    <section className="rounded-xl border border-border border-l-4 border-l-amber-500 bg-surface p-5">
                      <div className="flex items-center gap-2 mb-2.5">
                        <Lightbulb className="w-4 h-4 text-amber-500 shrink-0" />
                        <h3 className="text-xs font-bold uppercase tracking-wider text-foreground">
                          {t("interviewPage.goodTips")}
                        </h3>
                      </div>
                      <PublicMarkdownRenderer
                        content={selectedQuestion.displayTips}
                        className="prose prose-sm dark:prose-invert max-w-none"
                      />
                    </section>
                  )}
                </div>
              )}

              {/* Doc-Style Prev / Next Navigation */}
              <nav className="mt-10 pt-6 border-t border-border grid grid-cols-1 sm:grid-cols-2 gap-3">
                {prevQuestion ? (
                  <button
                    type="button"
                    onClick={handlePrev}
                    className="group flex flex-col items-start gap-1 rounded-xl border border-border bg-surface p-4 text-left transition-colors hover:border-primary/40 cursor-pointer"
                  >
                    <span className="inline-flex items-center gap-1 text-[11px] font-medium text-muted-foreground group-hover:text-primary">
                      <ChevronLeft className="w-3.5 h-3.5" />
                      Câu trước
                    </span>
                    <span className="text-sm font-semibold text-foreground line-clamp-1">
                      {prevQuestion.displayQuestion}
                    </span>
                  </button>
                ) : (
                  <div className="hidden sm:block" />
                )}

                {nextQuestion && (
                  <button
                    type="button"
                    onClick={handleNext}
                    className="group flex flex-col items-end gap-1 rounded-xl border border-border bg-surface p-4 text-right transition-colors hover:border-primary/40 cursor-pointer"
                  >
                    <span className="inline-flex items-center gap-1 text-[11px] font-medium text-muted-foreground group-hover:text-primary">
                      Câu tiếp theo
                      <ChevronRight className="w-3.5 h-3.5" />
                    </span>
                    <span className="text-sm font-semibold text-foreground line-clamp-1">
                      {nextQuestion.displayQuestion}
                    </span>
                  </button>
                )}
              </nav>
            </article>
          ) : (
            <div className="mx-auto max-w-xl px-4 py-16 text-center">
              <div className="w-12 h-12 mx-auto mb-4 rounded-xl bg-surface border border-border flex items-center justify-center text-muted-foreground">
                <HelpCircle className="w-6 h-6" />
              </div>
              <h3 className="text-base font-bold text-foreground mb-1.5">
                {t("interviewPage.noQuestions")}
              </h3>
              <p className="text-sm text-muted-foreground">
                {t("interviewPage.emptySetDesc")}
              </p>
            </div>
          )}
        </main>
      </div>

      {/* Mobile Question List Drawer */}
      <div
        className={`lg:hidden fixed inset-0 z-50 transition-opacity ${
          isMobileListOpen
            ? "opacity-100 pointer-events-auto"
            : "opacity-0 pointer-events-none"
        }`}
      >
        <div
          className="absolute inset-0 bg-black/50 backdrop-blur-xs"
          onClick={() => setIsMobileListOpen(false)}
        />
        <div
          className={`absolute right-0 top-0 bottom-0 w-[85%] max-w-sm bg-surface border-l border-border shadow-2xl transform transition-transform ${
            isMobileListOpen ? "translate-x-0" : "translate-x-full"
          }`}
        >
          <div className="flex items-center justify-between px-4 py-3 border-b border-border">
            <div>
              <h3 className="text-sm font-bold text-foreground">
                Danh sách câu hỏi
              </h3>
              <p className="text-[11px] text-text-muted">
                Đã học {completedCount}/{questionsView.length} ({progressPct}%)
              </p>
            </div>
            <button
              type="button"
              onClick={() => setIsMobileListOpen(false)}
              className="p-1.5 text-text-muted hover:text-foreground hover:bg-muted rounded-lg transition-colors cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
          <div className="h-[calc(100%-57px)]">
            {renderSidebarContent(() => setIsMobileListOpen(false))}
          </div>
        </div>
      </div>
    </div>
  );
}
