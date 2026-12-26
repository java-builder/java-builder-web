"use client";

import { Search, X, LayoutList, LayoutGrid } from "lucide-react";
import { FilterSelect, FilterOption } from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { ChallengeLevel, ChallengeStatus } from "@/types/challenge";

interface ChallengeFiltersProps {
  search: string;
  onSearchChange: (val: string) => void;
  status: ChallengeStatus | "";
  onStatusChange: (val: ChallengeStatus | "") => void;
  level: ChallengeLevel | "";
  onLevelChange: (val: ChallengeLevel | "") => void;
  onReset: () => void;
  filteredCount?: number;
  viewMode?: "table" | "grid";
  onViewModeChange?: (mode: "table" | "grid") => void;
}

const STATUS_OPTIONS: FilterOption<ChallengeStatus | "">[] = [
  { value: "", label: "Tất cả trạng thái" },
  {
    value: "ACTIVE",
    label: "Đang mở",
    badge: <span className="h-2 w-2 rounded-full bg-emerald-500" />,
  },
  {
    value: "INACTIVE",
    label: "Tạm ẩn",
    badge: <span className="h-2 w-2 rounded-full bg-amber-500" />,
  },
];

const LEVEL_OPTIONS: FilterOption<ChallengeLevel | "">[] = [
  { value: "", label: "Tất cả cấp độ" },
  { value: "INTERN", label: "Intern" },
  { value: "FRESHER", label: "Fresher" },
  { value: "JUNIOR", label: "Junior" },
  { value: "MIDDLE", label: "Middle" },
  { value: "SENIOR", label: "Senior" },
];

export default function ChallengeFilters({
  search,
  onSearchChange,
  status,
  onStatusChange,
  level,
  onLevelChange,
  onReset,
  viewMode = "table",
  onViewModeChange,
}: ChallengeFiltersProps) {
  const hasFilter = Boolean(search.trim()) || Boolean(status) || Boolean(level);

  return (
    <div className="relative z-20 flex flex-wrap items-center justify-between gap-2">
      <div className="flex flex-wrap items-center gap-2 flex-1">
        {/* Search Box */}
        <div className="relative w-full sm:w-72">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted-foreground" />
          <input
            type="text"
            value={search}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Tìm theo tên thử thách, slug..."
            className="h-9 w-full rounded-xl border border-border bg-surface pl-8.5 pr-8 text-xs text-foreground placeholder:text-muted-foreground transition-colors focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/15"
          />
          {search && (
            <button
              type="button"
              onClick={() => onSearchChange("")}
              className="absolute right-2.5 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground cursor-pointer"
              title="Xóa từ khóa"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          )}
        </div>

        {/* Status Filter */}
        <div className="w-full sm:w-44">
          <FilterSelect
            value={status}
            options={STATUS_OPTIONS}
            onChange={onStatusChange}
            placeholder="Tất cả trạng thái"
            size="sm"
            className="!block"
            triggerClassName="!h-9 rounded-xl text-xs bg-surface border-border"
          />
        </div>

        {/* Level Filter */}
        <div className="w-full sm:w-40">
          <FilterSelect
            value={level}
            options={LEVEL_OPTIONS}
            onChange={onLevelChange}
            placeholder="Tất cả cấp độ"
            size="sm"
            className="!block"
            triggerClassName="!h-9 rounded-xl text-xs bg-surface border-border"
          />
        </div>

        {hasFilter && (
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={onReset}
            className="h-9 gap-1.5 rounded-xl border-border bg-surface text-xs text-muted-foreground hover:bg-muted hover:text-foreground cursor-pointer shrink-0"
          >
            <X className="h-3.5 w-3.5" />
            <span>Xóa lọc</span>
          </Button>
        )}
      </div>

      {/* View Mode Switcher */}
      {onViewModeChange && (
        <div className="inline-flex h-9 items-center rounded-xl border border-border bg-surface p-0.5 shrink-0">
          <button
            type="button"
            onClick={() => onViewModeChange("table")}
            className={`inline-flex h-full items-center gap-1.5 rounded-lg px-2.5 text-xs font-medium transition-colors cursor-pointer ${
              viewMode === "table"
                ? "bg-muted text-foreground font-semibold"
                : "text-muted-foreground hover:text-foreground"
            }`}
            title="Danh sách"
          >
            <LayoutList className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">Danh sách</span>
          </button>
          <button
            type="button"
            onClick={() => onViewModeChange("grid")}
            className={`inline-flex h-full items-center gap-1.5 rounded-lg px-2.5 text-xs font-medium transition-colors cursor-pointer ${
              viewMode === "grid"
                ? "bg-muted text-foreground font-semibold"
                : "text-muted-foreground hover:text-foreground"
            }`}
            title="Lưới thẻ"
          >
            <LayoutGrid className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">Thẻ</span>
          </button>
        </div>
      )}
    </div>
  );
}
