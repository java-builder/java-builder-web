"use client";

import { useState, useMemo } from "react";
import {
  BookOpen,
  ChevronDown,
  CheckCircle2,
  Search,
  X,
} from "lucide-react";

interface Topic {
  id: string;
  title: string;
  slug: string;
  completed?: boolean;
}

interface Category {
  id: string;
  title: string;
  topics: Topic[];
}

interface DocsSidebarProps {
  categories: Category[];
  openCategories: string[];
  onCategoryToggle: (categoryId: string) => void;
  onOverviewClick?: () => void;
  onLessonClick?: (lessonId: string) => void;
  onBackClick?: () => void;
  isOpen: boolean;
  loadedChapters?: Set<string>;
  selectedLessonId?: string | null;
  showOverview?: boolean;
}

export default function DocsSidebar({
  categories,
  openCategories,
  onCategoryToggle,
  onOverviewClick,
  onLessonClick,
  isOpen,
  loadedChapters = new Set(),
  selectedLessonId = null,
  showOverview = false,
}: DocsSidebarProps) {
  const [searchQuery, setSearchQuery] = useState("");
  const isOverviewActive = showOverview || !selectedLessonId;

  const filteredCategories = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return categories;
    return categories
      .map((cat) => {
        if (cat.id === "overview") return cat;
        const matchedTopics = cat.topics.filter((t) =>
          t.title.toLowerCase().includes(q)
        );
        if (
          cat.title.toLowerCase().includes(q) ||
          matchedTopics.length > 0
        ) {
          return {
            ...cat,
            topics: matchedTopics.length > 0 ? matchedTopics : cat.topics,
          };
        }
        return null;
      })
      .filter(Boolean) as Category[];
  }, [categories, searchQuery]);

  const handleCategoryClick = (categoryId: string) => {
    if (categoryId === "overview" && onOverviewClick) {
      onOverviewClick();
    } else {
      onCategoryToggle(categoryId);
    }
  };

  const handleTopicClick = (e: React.MouseEvent, topicId: string) => {
    if (onLessonClick) {
      e.preventDefault();
      onLessonClick(topicId);
    }
  };

  return (
    <aside
      className={`fixed lg:sticky top-15 left-0 h-[calc(100vh-3.75rem)] w-80 xl:w-84 shrink-0 bg-surface border-r border-border transition-transform duration-300 z-40 flex flex-col ${
        isOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0"
      }`}
    >
      {/* Top Search Box */}
      <div className="p-3.5 border-b border-border bg-surface">
        <div className="relative">
          <Search className="w-4 h-4 text-text-muted absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Tìm kiếm bài học..."
            className="w-full h-9 pl-9 pr-8 rounded-xl bg-background border border-border text-xs font-medium text-foreground placeholder:text-text-muted focus:outline-none focus:border-primary transition-colors"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => setSearchQuery("")}
              className="absolute right-2.5 top-1/2 -translate-y-1/2 text-text-muted hover:text-foreground cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      </div>

      {/* Syllabus List */}
      <div className="flex-1 overflow-y-auto p-3 scrollbar-thin">
        <nav className="space-y-1.5">
          {filteredCategories.map((category, categoryIndex) => {
            const isOverview = category.id === "overview";

            const isExpanded =
              Boolean(searchQuery.trim()) ||
              openCategories.includes(category.id);

            const cleanTitle = isOverview
              ? category.title
                  .replace(
                    /[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}\u{FE00}-\u{FE0F}]/gu,
                    ""
                  )
                  .trim()
              : category.title.replace(/^Chương\s+\d+\s*[:.-]\s*/i, "");

            if (isOverview) {
              return (
                <button
                  key={category.id}
                  type="button"
                  onClick={() => handleCategoryClick(category.id)}
                  className={`w-full flex items-center gap-2 px-2.5 py-2 rounded-lg text-[13px] transition-colors cursor-pointer ${
                    isOverviewActive
                      ? "bg-muted/80 text-foreground font-semibold border-l-2 border-[#FF5A1F] rounded-l-none"
                      : "text-text-muted hover:bg-muted/50 hover:text-foreground font-medium"
                  }`}
                >
                  <BookOpen
                    className={`w-3.5 h-3.5 shrink-0 ${
                      isOverviewActive ? "text-[#FF5A1F]" : "text-text-muted"
                    }`}
                  />
                  <span className="truncate">
                    {cleanTitle || "Tổng quan khóa học"}
                  </span>
                </button>
              );
            }

            const completedInChapter = category.topics.filter(
              (t) => t.completed
            ).length;

            return (
              <div
                key={category.id}
                className="pt-2 first:pt-0 border-t border-border/60 first:border-t-0 space-y-1"
              >
                {/* Chapter Group Header */}
                <button
                  type="button"
                  onClick={() => handleCategoryClick(category.id)}
                  title={cleanTitle}
                  className="group w-full flex items-start justify-between gap-2.5 px-2.5 py-2 rounded-xl text-left hover:bg-muted/70 transition-colors cursor-pointer"
                >
                  <div className="flex items-start gap-2 min-w-0 flex-1">
                    <span className="text-[13px] font-bold text-foreground group-hover:text-primary transition-colors leading-snug shrink-0">
                      {categoryIndex}.
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="text-[13px] font-bold text-foreground group-hover:text-primary transition-colors leading-snug line-clamp-2">
                        {cleanTitle}
                      </p>
                      {category.topics.length > 0 && (
                        <p className="text-[11px] font-medium text-text-muted mt-0.5">
                          Đã học {completedInChapter}/{category.topics.length} bài
                        </p>
                      )}
                    </div>
                  </div>

                  <ChevronDown
                    className={`w-4 h-4 text-text-muted group-hover:text-primary transition-transform duration-200 shrink-0 mt-1 ${
                      isExpanded ? "rotate-180" : ""
                    }`}
                  />
                </button>

                {/* Chapter Lessons */}
                {isExpanded && (
                  <ul className="ml-3 border-l border-border/80 space-y-0.5 py-0.5">
                    {!loadedChapters.has(category.id) ? (
                      <li className="px-3 py-1.5 text-xs text-text-muted flex items-center gap-2">
                        <div className="h-3 w-3 rounded-full border-2 border-primary border-t-transparent animate-spin" />
                        <span>Đang tải bài học...</span>
                      </li>
                    ) : category.topics.length > 0 ? (
                      category.topics.map((topic, index) => {
                        const isTopicActive = selectedLessonId === topic.id;
                        const strippedTitle = topic.title.replace(
                          /^\s*\d+[\.\)]\s*/,
                          ""
                        );

                        return (
                          <li key={topic.id} id={`lesson-${topic.id}`}>
                            <button
                              type="button"
                              onClick={(e) => handleTopicClick(e, topic.id)}
                              title={topic.title}
                              className={`-ml-px w-full text-left pl-3 pr-2.5 py-1.5 rounded-r-lg border-l-2 text-[12.5px] transition-colors flex items-start gap-2 cursor-pointer group/item ${
                                isTopicActive
                                  ? "border-[#FF5A1F] bg-muted/70 text-foreground font-semibold"
                                  : "border-transparent text-text-muted hover:border-border hover:bg-muted/40 hover:text-foreground font-normal"
                              }`}
                            >
                              {topic.completed ? (
                                <CheckCircle2 className="w-3.5 h-3.5 shrink-0 mt-[2px] text-emerald-500" />
                              ) : (
                                <span
                                  className={`text-[11px] font-mono tabular-nums shrink-0 mt-[1px] w-4 text-right ${
                                    isTopicActive
                                      ? "text-[#FF5A1F] font-semibold"
                                      : "text-text-muted/70 group-hover/item:text-foreground/70"
                                  }`}
                                >
                                  {index + 1}.
                                </span>
                              )}
                              <span className="flex-1 leading-snug break-words min-w-0">
                                {strippedTitle}
                              </span>
                            </button>
                          </li>
                        );
                      })
                    ) : (
                      <li className="px-3 py-1.5 text-xs text-text-muted italic">
                        Chưa có bài học nào
                      </li>
                    )}
                  </ul>
                )}
              </div>
            );
          })}
        </nav>
      </div>
    </aside>
  );
}
