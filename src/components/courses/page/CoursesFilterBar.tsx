"use client";

import { Search, X } from "lucide-react";
import { CourseLevel } from "@/types/course";

interface CoursesFilterBarProps {
  searchText: string;
  onSearchTextChange: (v: string) => void;
  onSearchSubmit: () => void;
  level: CourseLevel | "";
  onLevelChange: (level: CourseLevel | "") => void;
  totalElements: number;
  filterLabel: string;
  searchPlaceholder: string;
  totalLabel: string;
  labels: {
    all: string;
    beginner: string;
    intermediate: string;
    advanced: string;
    expert: string;
  };
}

interface ChipOption {
  id: CourseLevel | "";
  label: string;
}

export default function CoursesFilterBar({
  searchText,
  onSearchTextChange,
  onSearchSubmit,
  level,
  onLevelChange,
  totalElements,
  searchPlaceholder,
  totalLabel,
  labels,
}: CoursesFilterBarProps) {
  const options: ChipOption[] = [
    { id: "", label: labels.all },
    { id: CourseLevel.BEGINNER, label: labels.beginner },
    { id: CourseLevel.INTERMEDIATE, label: labels.intermediate },
    { id: CourseLevel.ADVANCED, label: labels.advanced },
    { id: CourseLevel.EXPERT, label: labels.expert },
  ];

  const hasFilter = Boolean(searchText) || level !== "";

  const handleClear = () => {
    onSearchTextChange("");
    onLevelChange("");
    onSearchSubmit();
  };

  return (
    <div className="flex flex-col gap-3 pb-4 border-b border-border lg:flex-row lg:items-center lg:justify-between">
      {/* Left: Level Chips */}
      <div className="flex flex-wrap items-center gap-1.5">
        {options.map((option) => {
          const isActive = level === option.id;
          return (
            <button
              key={option.id || "all"}
              type="button"
              onClick={() => onLevelChange(option.id)}
              className={`inline-flex items-center rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
                isActive
                  ? "bg-primary text-primary-foreground shadow-2xs"
                  : "border border-border bg-surface text-muted-foreground hover:text-foreground hover:border-foreground/30"
              }`}
            >
              {option.label}
            </button>
          );
        })}
      </div>

      {/* Right: Search + Count + Reset */}
      <div className="flex flex-col sm:flex-row sm:items-center gap-2.5 lg:justify-end">
        <form
          className="w-full sm:w-64"
          onSubmit={(e) => {
            e.preventDefault();
            onSearchSubmit();
          }}
        >
          <label className="relative block">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <input
              type="text"
              value={searchText}
              onChange={(e) => onSearchTextChange(e.target.value)}
              placeholder={searchPlaceholder}
              className="block h-9.5 w-full rounded-xl border border-border bg-surface pl-9 pr-8 text-sm text-foreground placeholder:text-muted-foreground focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/15 transition-all"
            />
            {searchText && (
              <button
                type="button"
                onClick={() => onSearchTextChange("")}
                aria-label="Xóa tìm kiếm"
                className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 rounded-md text-muted-foreground hover:text-foreground cursor-pointer"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            )}
          </label>
        </form>

        <div className="flex items-center gap-3 shrink-0 text-xs text-muted-foreground">
          <span className="tabular-nums font-medium whitespace-nowrap">
            <strong className="font-semibold text-foreground">
              {totalElements.toLocaleString("vi-VN")}
            </strong>{" "}
            {totalLabel}
          </span>
          {hasFilter && (
            <button
              type="button"
              onClick={handleClear}
              className="inline-flex items-center gap-1 font-medium text-muted-foreground hover:text-foreground transition-colors cursor-pointer"
            >
              <X className="h-3.5 w-3.5" />
              <span>Đặt lại</span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
