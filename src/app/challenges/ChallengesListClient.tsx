"use client";

import { useState, useMemo, useEffect } from "react";
import {
  X,
  Search,
  BookOpen,
  GraduationCap,
  Target,
} from "lucide-react";
import { FilterSelect, FilterOption } from "@/components/ui/select";
import { CountUp } from "@/components/ui/count-up";
import { ChallengeCard } from "@/components/challenges";
import { useChallenges } from "@/hooks/useChallenges";
import { categoryService } from "@/services/category.service";
import { CategoryDetailResponse, CategoryType } from "@/types/category";
import { adaptChallengeResponseToUi } from "./data/challengeAdapter";
import { Challenge } from "./types";

export default function ChallengesListClient() {
  const [selectedCategory, setSelectedCategory] = useState<string>("");
  const [selectedLevel, setSelectedLevel] = useState<string>("");
  const [searchText, setSearchText] = useState<string>("");
  const [userProgressMap, setUserProgressMap] = useState<Record<string, { completedCount: number; currentDay: number }>>({});
  const [challengeCategories, setChallengeCategories] = useState<CategoryDetailResponse[]>([]);

  const { data: apiChallengesData, isLoading: isLoadingApi } = useChallenges("ACTIVE", 1, 50);

  useEffect(() => {
    categoryService
      .getAll(CategoryType.CHALLENGE)
      .then((res) => {
        if (res.data) setChallengeCategories(res.data);
      })
      .catch(() => {});
  }, []);

  const challengesList: Challenge[] = useMemo(() => {
    const apiList = apiChallengesData?.data || [];
    return apiList.map((c) => adaptChallengeResponseToUi(c));
  }, [apiChallengesData]);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const progressMap: Record<string, { completedCount: number; currentDay: number }> = {};

    challengesList.forEach((c) => {
      try {
        const saved = localStorage.getItem(`jb_challenge_${c.slug}`);
        if (saved) {
          const days = JSON.parse(saved);
          if (Array.isArray(days)) {
            const completedCount = days.filter((d: { status: string }) => d.status === "completed").length;
            const currentDay = days.find((d: { status: string }) => d.status === "in_progress")?.day || 1;
            progressMap[c.slug] = { completedCount, currentDay };
          }
        }
      } catch {
        // Ignore
      }
    });

    setUserProgressMap(progressMap);
  }, [challengesList]);

  const categoryOptions: FilterOption<string>[] = useMemo(() => {
    const catSet = new Set<string>();

    challengeCategories.forEach((c) => {
      if (c.name) catSet.add(c.name);
    });

    challengesList.forEach((c) => {
      if (c.category) catSet.add(c.category);
    });

    return Array.from(catSet).map((cat) => ({
      value: cat,
      label: cat,
    }));
  }, [challengeCategories, challengesList]);

  const levelOptions: FilterOption<string>[] = [
    {
      value: "INTERN",
      label: "Intern",
      badge: <span className="h-2 w-2 rounded-full bg-slate-400 mr-1.5" />,
    },
    {
      value: "FRESHER",
      label: "Fresher",
      badge: <span className="h-2 w-2 rounded-full bg-emerald-500 mr-1.5" />,
    },
    {
      value: "JUNIOR",
      label: "Junior",
      badge: <span className="h-2 w-2 rounded-full bg-sky-500 mr-1.5" />,
    },
    {
      value: "MIDDLE",
      label: "Middle",
      badge: <span className="h-2 w-2 rounded-full bg-[#FF5A1F] mr-1.5" />,
    },
    {
      value: "SENIOR",
      label: "Senior",
      badge: <span className="h-2 w-2 rounded-full bg-[#FF9900] mr-1.5" />,
    },
  ];

  const filteredChallenges = useMemo(() => {
    return challengesList.filter((c) => {
      const matchCat = !selectedCategory || c.category === selectedCategory;
      const matchLvl = !selectedLevel || c.level === selectedLevel;
      const matchQuery =
        !searchText.trim() ||
        c.title.toLowerCase().includes(searchText.toLowerCase()) ||
        c.subtitle.toLowerCase().includes(searchText.toLowerCase()) ||
        c.description.toLowerCase().includes(searchText.toLowerCase()) ||
        c.category.toLowerCase().includes(searchText.toLowerCase());
      return matchCat && matchLvl && matchQuery;
    });
  }, [challengesList, selectedCategory, selectedLevel, searchText]);

  const hasFilter = Boolean(searchText) || Boolean(selectedCategory) || Boolean(selectedLevel);

  const handleClearFilter = () => {
    setSelectedCategory("");
    setSelectedLevel("");
    setSearchText("");
  };

  return (
    <main className="min-h-screen bg-[#F8F8F8] dark:bg-background transition-colors duration-300 pb-16">
      {/* 1. HERO SECTION */}
      <section className="relative overflow-hidden border-b border-border bg-surface">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(#d0d7de_1px,transparent_1px)] dark:bg-[radial-gradient(#30363d_1px,transparent_1px)] [background-size:22px_22px] [mask-image:linear-gradient(to_bottom,#000_20%,transparent_100%)] opacity-55"
        />

        <div className="relative mx-auto max-w-7xl px-4 py-8 sm:px-6 sm:py-10 lg:px-8">
          <div className="grid grid-cols-1 items-center gap-8 lg:grid-cols-12">
            {/* Left Content */}
            <div className="lg:col-span-7 space-y-3">
              <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-primary">
                Thử Thách Định Hướng Theo Ngày
              </p>

              <h1 className="text-2xl font-extrabold tracking-tight text-foreground sm:text-3xl lg:text-4xl">
                Thử Thách Lập Trình{" "}
                <span className="text-primary">Java &amp; Spring Boot</span>
              </h1>

              <p className="max-w-xl text-sm leading-relaxed text-muted-foreground">
                Lộ trình định hướng theo từng ngày, giúp bạn không còn mất phương hướng khi tự học. Biết chính xác hôm nay học gì, làm gì và cần nắm vững những kiến thức nào.
              </p>
            </div>

            {/* Right Metrics Card */}
            <div className="lg:col-span-5">
              <div className="rounded-2xl border border-border bg-background/80 backdrop-blur-xs p-5 shadow-2xs">
                <div className="grid grid-cols-3 divide-x divide-border text-center">
                  <div className="px-2">
                    <div className="text-2xl font-extrabold tabular-nums text-foreground">
                      <CountUp value={challengesList.length} />
                    </div>
                    <div className="mt-1 text-xs font-medium text-muted-foreground">
                      Thử thách
                    </div>
                  </div>

                  <div className="px-2">
                    <div className="text-2xl font-extrabold tabular-nums text-foreground">
                      <CountUp value={categoryOptions.length} />
                    </div>
                    <div className="mt-1 text-xs font-medium text-muted-foreground">
                      Chủ đề
                    </div>
                  </div>

                  <div className="px-2">
                    <div className="text-2xl font-extrabold tabular-nums text-foreground">
                      <CountUp value={5} />
                    </div>
                    <div className="mt-1 text-xs font-medium text-muted-foreground">
                      Cấp độ
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. FILTER BAR */}
      <section id="challenges-list" className="relative z-20 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 pt-6 space-y-6">
        <div className="flex flex-col gap-3 pb-4 border-b border-border lg:flex-row lg:items-center lg:justify-between">
          <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center flex-1">
            {/* Search Input */}
            <div className="relative w-full sm:flex-1 lg:max-w-sm">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <input
                type="text"
                placeholder="Tìm kiếm thử thách..."
                value={searchText}
                onChange={(e) => setSearchText(e.target.value)}
                className="h-10 w-full rounded-xl border border-border bg-surface pl-9 pr-8 text-sm text-foreground placeholder:text-muted-foreground focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/15 transition-all"
              />
              {searchText && (
                <button
                  type="button"
                  onClick={() => setSearchText("")}
                  aria-label="Xóa tìm kiếm"
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 rounded-md text-muted-foreground hover:text-foreground cursor-pointer"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              )}
            </div>

            {/* Category Dropdown */}
            <div className="w-full sm:w-48 shrink-0">
              <FilterSelect
                value={selectedCategory}
                onChange={(val) => setSelectedCategory(String(val))}
                options={categoryOptions}
                placeholder="Chủ đề: Tất cả"
                icon={<BookOpen className="h-3.5 w-3.5 text-muted-foreground shrink-0" />}
                clearable={Boolean(selectedCategory)}
                size="md"
                triggerClassName="h-10 rounded-xl border-border bg-surface text-xs sm:text-sm"
              />
            </div>

            {/* Level Dropdown */}
            <div className="w-full sm:w-44 shrink-0">
              <FilterSelect
                value={selectedLevel}
                onChange={(val) => setSelectedLevel(String(val))}
                options={levelOptions}
                placeholder="Cấp độ: Tất cả"
                icon={<GraduationCap className="h-3.5 w-3.5 text-muted-foreground shrink-0" />}
                clearable={Boolean(selectedLevel)}
                size="md"
                triggerClassName="h-10 rounded-xl border-border bg-surface text-xs sm:text-sm"
              />
            </div>
          </div>

          <div className="flex items-center justify-between lg:justify-end gap-3 shrink-0 text-xs text-muted-foreground">
            <span className="tabular-nums font-medium">
              {isLoadingApi ? (
                "Đang tải..."
              ) : (
                <>
                  <strong className="font-semibold text-foreground">
                    {filteredChallenges.length}
                  </strong>{" "}
                  thử thách
                </>
              )}
            </span>

            {hasFilter && (
              <button
                type="button"
                onClick={handleClearFilter}
                className="inline-flex items-center gap-1 font-medium text-muted-foreground hover:text-foreground transition-colors cursor-pointer"
              >
                <X className="h-3.5 w-3.5" />
                <span>Đặt lại</span>
              </button>
            )}
          </div>
        </div>

        {/* 3. CHALLENGES GRID */}
        {isLoadingApi ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[1, 2, 3, 4, 5, 6].map((i) => (
              <div
                key={i}
                className="h-80 rounded-2xl border border-[#E8E8E8] dark:border-border bg-white dark:bg-surface p-6 space-y-4 animate-pulse"
              >
                <div className="aspect-video bg-slate-100 dark:bg-muted rounded-xl w-full" />
                <div className="h-5 bg-slate-100 dark:bg-muted rounded w-2/3" />
                <div className="h-4 bg-slate-100 dark:bg-muted rounded w-full" />
              </div>
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredChallenges.map((challenge) => (
              <ChallengeCard
                key={challenge.id}
                challenge={challenge}
                userProgress={userProgressMap[challenge.slug]}
              />
            ))}
          </div>
        )}

        {/* Empty State */}
        {!isLoadingApi && filteredChallenges.length === 0 && (
          <div className="rounded-2xl border border-[#E8E8E8] dark:border-border bg-white dark:bg-surface p-12 text-center shadow-xs space-y-3">
            <Target className="mx-auto h-12 w-12 text-[#64748B] opacity-40" />
            <h3 className="text-base font-bold text-[#171717] dark:text-white">
              Không tìm thấy thử thách phù hợp
            </h3>
            <p className="mx-auto max-w-sm text-xs text-[#64748B] dark:text-slate-400">
              {challengesList.length === 0
                ? "Hệ thống chưa có thử thách nào được kích hoạt."
                : "Không có thử thách nào khớp với bộ lọc hiện tại. Hãy thử chọn thể loại khác."}
            </p>
            {hasFilter && (
              <button
                type="button"
                onClick={handleClearFilter}
                className="mt-2 inline-flex items-center gap-2 rounded-full bg-[#FF5A1F] px-5 py-2 text-xs font-semibold text-white transition hover:bg-[#e04b16] cursor-pointer shadow-xs active:scale-95"
              >
                Xem tất cả thử thách
              </button>
            )}
          </div>
        )}
      </section>
    </main>
  );
}
