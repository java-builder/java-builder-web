"use client";

import { Search, X } from "lucide-react";
import { CountUp } from "@/components/ui/count-up";

interface InterviewHeroNewProps {
  badgeLabel: string;
  titleStart: string;
  titleAccent: string;
  description: string;
  searchPlaceholder: string;
  searchText: string;
  onSearchChange: (v: string) => void;
  totalQuestions: number;
  totalCategories: number;
  statQuestionsLabel: string;
  statTopicsLabel: string;
  statLevelsLabel: string;
}

export default function InterviewHeroNew({
  badgeLabel,
  titleStart,
  titleAccent,
  description,
  searchPlaceholder,
  searchText,
  onSearchChange,
  totalQuestions,
  totalCategories,
  statQuestionsLabel,
  statTopicsLabel,
  statLevelsLabel,
}: InterviewHeroNewProps) {
  return (
    <section className="relative overflow-hidden border-b border-border bg-surface">
      {/* Subtle architectural dot grid */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(#d0d7de_1px,transparent_1px)] dark:bg-[radial-gradient(#30363d_1px,transparent_1px)] [background-size:22px_22px] [mask-image:linear-gradient(to_bottom,#000_20%,transparent_100%)] opacity-55"
      />

      <div className="relative mx-auto max-w-7xl px-4 py-8 sm:px-6 sm:py-10 lg:px-8">
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-center">
          {/* Left: Eyebrow, Headline, Subtitle, Search */}
          <div className="lg:col-span-7 space-y-3">
            <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-primary">
              {badgeLabel}
            </p>

            <h1 className="text-2xl font-extrabold tracking-tight text-foreground sm:text-3xl lg:text-4xl">
              {titleStart}{" "}
              <span className="text-primary">{titleAccent}</span>
            </h1>

            <p className="max-w-xl text-sm leading-relaxed text-muted-foreground">
              {description}
            </p>

            <div className="pt-1 max-w-md">
              <label className="relative block">
                <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                <input
                  type="text"
                  value={searchText}
                  onChange={(e) => onSearchChange(e.target.value)}
                  placeholder={searchPlaceholder}
                  className="block h-10 w-full rounded-xl border border-border bg-background pl-10 pr-9 text-sm text-foreground placeholder:text-muted-foreground shadow-2xs focus:border-primary focus:bg-surface focus:outline-none focus:ring-2 focus:ring-primary/15 transition-all"
                />
                {searchText && (
                  <button
                    type="button"
                    onClick={() => onSearchChange("")}
                    aria-label="Xóa tìm kiếm"
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 rounded-md text-muted-foreground hover:text-foreground transition-colors cursor-pointer"
                  >
                    <X className="h-4 w-4" />
                  </button>
                )}
              </label>
            </div>
          </div>

          {/* Right: Balanced Metrics Card aligned with the 3-column grid */}
          <div className="lg:col-span-5">
            <div className="rounded-2xl border border-border bg-background/80 backdrop-blur-xs p-5 shadow-2xs">
              <div className="grid grid-cols-3 divide-x divide-border text-center">
                <div className="px-2">
                  <div className="text-2xl font-extrabold tabular-nums text-foreground">
                    <CountUp value={totalQuestions} suffix="+" />
                  </div>
                  <div className="mt-1 text-xs font-medium text-muted-foreground">
                    {statQuestionsLabel}
                  </div>
                </div>

                <div className="px-2">
                  <div className="text-2xl font-extrabold tabular-nums text-foreground">
                    <CountUp value={totalCategories} />
                  </div>
                  <div className="mt-1 text-xs font-medium text-muted-foreground">
                    {statTopicsLabel}
                  </div>
                </div>

                <div className="px-2">
                  <div className="text-2xl font-extrabold tabular-nums text-foreground">
                    <CountUp value={3} />
                  </div>
                  <div className="mt-1 text-xs font-medium text-muted-foreground">
                    {statLevelsLabel}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
