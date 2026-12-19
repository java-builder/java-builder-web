"use client";

import { Search, RotateCcw, X, LayoutList, LayoutGrid } from "lucide-react";
import { FilterSelect, FilterOption } from "@/components/ui/select";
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

export default function ChallengeFilters({
  search,
  onSearchChange,
  status,
  onStatusChange,
  level,
  onLevelChange,
  onReset,
  filteredCount,
  viewMode = "table",
  onViewModeChange,
}: ChallengeFiltersProps) {
  const statusOptions: FilterOption<ChallengeStatus | "">[] = [
    { value: "", label: "Tất cả trạng thái" },
    { value: "ACTIVE", label: "Đang mở (Active)" },
    { value: "INACTIVE", label: "Tạm ẩn (Inactive)" },
  ];

  const levelOptions: FilterOption<ChallengeLevel | "">[] = [
    { value: "", label: "Tất cả cấp độ" },
    { value: "INTERN", label: "Intern" },
    { value: "FRESHER", label: "Fresher" },
    { value: "JUNIOR", label: "Junior" },
    { value: "MIDDLE", label: "Middle" },
    { value: "SENIOR", label: "Senior" },
  ];

  const hasFilter = Boolean(search.trim()) || Boolean(status) || Boolean(level);

  return (
    <div className="relative z-20 flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
      {/* Left: Search Input */}
      <div className="relative flex-1 lg:max-w-sm">
        <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted-foreground" />
        <input
          type="text"
          value={search}
          onChange={(e) => onSearchChange(e.target.value)}
          placeholder="Tìm theo tên thử thách, slug hoặc mô tả..."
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

      {/* Right: Filters + Reset + View Mode Toggle */}
      <div className="flex flex-wrap items-center gap-2">
        <div className="w-full sm:w-44">
          <FilterSelect
            value={status}
            options={statusOptions}
            onChange={onStatusChange}
            placeholder="Trạng thái"
            size="sm"
            className="!block"
            triggerClassName="!h-9 rounded-xl text-xs bg-surface border-border"
          />
        </div>

        <div className="w-full sm:w-38">
          <FilterSelect
            value={level}
            options={levelOptions}
            onChange={onLevelChange}
            placeholder="Cấp độ"
            size="sm"
            className="!block"
            triggerClassName="!h-9 rounded-xl text-xs bg-surface border-border"
          />
        </div>

        {hasFilter && (
          <button
            type="button"
            onClick={onReset}
            className="inline-flex h-9 items-center gap-1.5 rounded-xl border border-border bg-surface px-3 text-xs font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground cursor-pointer"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span>Đặt lại</span>
          </button>
        )}

        {typeof filteredCount === "number" && (
          <span className="hidden xl:inline-flex items-center px-1.5 text-xs text-muted-foreground tabular-nums">
            <strong className="mr-1 font-semibold text-foreground">{filteredCount}</strong> kết quả
          </span>
        )}

        {onViewModeChange && (
          <div className="inline-flex h-9 items-center rounded-xl border border-border bg-surface p-0.5 ml-auto sm:ml-0">
            <button
              type="button"
              onClick={() => onViewModeChange("table")}
              className={`inline-flex h-full items-center gap-1.5 rounded-lg px-2.5 text-xs font-medium transition-colors cursor-pointer ${
                viewMode === "table"
                  ? "bg-muted text-foreground font-semibold"
                  : "text-muted-foreground hover:text-foreground"
              }`}
              title="Chế độ bảng"
            >
              <LayoutList className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Bảng</span>
            </button>
            <button
              type="button"
              onClick={() => onViewModeChange("grid")}
              className={`inline-flex h-full items-center gap-1.5 rounded-lg px-2.5 text-xs font-medium transition-colors cursor-pointer ${
                viewMode === "grid"
                  ? "bg-muted text-foreground font-semibold"
                  : "text-muted-foreground hover:text-foreground"
              }`}
              title="Chế độ thẻ lưới"
            >
              <LayoutGrid className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Thẻ</span>
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
