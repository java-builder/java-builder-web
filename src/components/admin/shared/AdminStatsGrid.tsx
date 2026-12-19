"use client";

import type { LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";

export type AdminStatAccent =
  | "neutral"
  | "primary"
  | "emerald"
  | "amber"
  | "rose"
  | "sky"
  | "violet";

export interface AdminStatItem {
  label: string;
  value: string | number;
  subtext?: string;
  icon: LucideIcon;
  accent?: AdminStatAccent;
  active?: boolean;
  onClick?: () => void;
}

interface AdminStatsGridProps {
  items: AdminStatItem[];
  columns?: 2 | 3 | 4 | 5 | 6;
  isLoading?: boolean;
  className?: string;
}

const ACCENT_STYLES: Record<AdminStatAccent, string> = {
  neutral: "bg-muted/60 text-foreground border-border",
  primary: "bg-primary/10 text-primary border-primary/20",
  emerald:
    "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/20",
  amber:
    "bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-500/20",
  rose: "bg-rose-500/10 text-rose-600 dark:text-rose-400 border-rose-500/20",
  sky: "bg-sky-500/10 text-sky-600 dark:text-sky-400 border-sky-500/20",
  violet:
    "bg-violet-500/10 text-violet-600 dark:text-violet-400 border-violet-500/20",
};

const GRID_COLS: Record<number, string> = {
  2: "grid-cols-1 sm:grid-cols-2",
  3: "grid-cols-1 sm:grid-cols-3",
  4: "grid-cols-2 lg:grid-cols-4",
  5: "grid-cols-2 sm:grid-cols-3 lg:grid-cols-5",
  6: "grid-cols-2 sm:grid-cols-3 lg:grid-cols-6",
};

export function AdminStatsGrid({
  items,
  columns,
  isLoading = false,
  className,
}: AdminStatsGridProps) {
  const colCount =
    columns ??
    (items.length <= 2
      ? 2
      : items.length === 3
        ? 3
        : items.length === 5
          ? 5
          : items.length >= 6
            ? 6
            : 4);
  const gridClass = GRID_COLS[colCount] ?? GRID_COLS[4];

  if (isLoading) {
    return (
      <div className={cn("grid gap-3", gridClass, className)}>
        {Array.from({ length: items.length || colCount }).map((_, idx) => (
          <div
            key={idx}
            className="flex items-center justify-between gap-3 rounded-xl border border-border bg-surface p-4"
          >
            <div className="min-w-0 flex-1 space-y-2">
              <div className="h-3.5 w-24 animate-pulse rounded bg-muted" />
              <div className="h-6 w-16 animate-pulse rounded bg-muted" />
            </div>
            <div className="h-9 w-9 shrink-0 animate-pulse rounded-lg bg-muted" />
          </div>
        ))}
      </div>
    );
  }

  return (
    <div className={cn("grid gap-3", gridClass, className)}>
      {items.map((item) => {
        const Icon = item.icon;
        const accentClass = ACCENT_STYLES[item.accent ?? "neutral"];
        const isInteractive = typeof item.onClick === "function";

        const content = (
          <>
            <div className="min-w-0 flex-1">
              <p className="truncate text-xs font-medium text-muted-foreground">
                {item.label}
              </p>
              <p className="mt-1 truncate text-xl font-bold tracking-tight text-foreground tabular-nums sm:text-2xl">
                {typeof item.value === "number"
                  ? item.value.toLocaleString("vi-VN")
                  : item.value}
              </p>
              {item.subtext && (
                <p className="mt-0.5 truncate text-[11px] text-muted-foreground">
                  {item.subtext}
                </p>
              )}
            </div>
            <div
              className={cn(
                "flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border",
                accentClass
              )}
            >
              <Icon className="h-4 w-4" />
            </div>
          </>
        );

        if (isInteractive) {
          return (
            <button
              key={item.label}
              type="button"
              onClick={item.onClick}
              className={cn(
                "flex items-center justify-between gap-3 rounded-xl border bg-surface p-4 text-left transition-colors cursor-pointer",
                item.active
                  ? "border-primary ring-1 ring-primary/20 bg-primary/5"
                  : "border-border hover:border-primary/40 hover:bg-muted/30"
              )}
            >
              {content}
            </button>
          );
        }

        return (
          <div
            key={item.label}
            className="flex items-center justify-between gap-3 rounded-xl border border-border bg-surface p-4"
          >
            {content}
          </div>
        );
      })}
    </div>
  );
}
