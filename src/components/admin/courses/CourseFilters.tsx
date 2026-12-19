"use client";

import { Search, X } from "lucide-react";
import { CourseFormat } from "@/types/course";
import { FilterSelect, FilterOption } from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { useI18n } from "@/contexts/I18nContext";

export type CourseFormatFilterType = CourseFormat | "ALL";

interface CourseFiltersProps {
  search: string;
  levelFilter: string;
  formatFilter: CourseFormatFilterType;
  onSearchChange: (value: string) => void;
  onLevelChange: (value: string) => void;
  onFormatChange: (value: CourseFormatFilterType) => void;
  onClearFilters: () => void;
}

export const CourseFilters = ({
  search,
  levelFilter,
  formatFilter,
  onSearchChange,
  onLevelChange,
  onFormatChange,
  onClearFilters,
}: CourseFiltersProps) => {
  const { t } = useI18n();
  const hasActiveFilters = Boolean(search.trim() || levelFilter !== "all" || formatFilter !== "ALL");

  const levelOptions: FilterOption[] = [
    { value: "all", label: t("admin.courses.filterAllLevels") },
    { value: "BEGINNER", label: "Cơ bản" },
    { value: "INTERMEDIATE", label: "Trung cấp" },
    { value: "ADVANCED", label: "Nâng cao" },
    { value: "EXPERT", label: "Chuyên gia" },
  ];

  const formatOptions: FilterOption[] = [
    { value: "ALL", label: "Tất cả định dạng" },
    { value: CourseFormat.VIDEO, label: "Video" },
    { value: CourseFormat.TEXT, label: "Văn bản" },
    { value: CourseFormat.MIXED, label: "Hỗn hợp" },
  ];

  return (
    <div className="relative z-20 flex flex-wrap items-center gap-2">
      {/* Search Box */}
      <div className="relative w-full sm:w-72">
        <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted-foreground" />
        <input
          type="text"
          placeholder={t("admin.courses.searchPlaceholder")}
          value={search}
          onChange={(e) => onSearchChange(e.target.value)}
          className="h-9 w-full rounded-xl border border-border bg-surface pl-8.5 pr-8 text-xs text-foreground placeholder:text-muted-foreground transition-colors focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/15"
        />
        {search && (
          <button
            type="button"
            onClick={() => onSearchChange("")}
            className="absolute right-2.5 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground cursor-pointer"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        )}
      </div>

      {/* Format Filter, Level Filter & Clear */}
      <div className="w-full sm:w-44">
        <FilterSelect
          value={formatFilter}
          onChange={(val) => onFormatChange(val as CourseFormatFilterType)}
          options={formatOptions}
          placeholder="Tất cả định dạng"
          size="sm"
          className="!block"
          triggerClassName="!h-9 rounded-xl text-xs bg-surface border-border"
        />
      </div>

      <div className="w-full sm:w-44">
        <FilterSelect
          value={levelFilter}
          onChange={onLevelChange}
          options={levelOptions}
          placeholder={t("admin.courses.filterAllLevels")}
          size="sm"
          className="!block"
          triggerClassName="!h-9 rounded-xl text-xs bg-surface border-border"
        />
      </div>

      {hasActiveFilters && (
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={onClearFilters}
          className="h-9 gap-1.5 rounded-xl border-border bg-surface text-xs text-muted-foreground hover:bg-muted hover:text-foreground cursor-pointer shrink-0"
        >
          <X className="h-3.5 w-3.5" />
          <span className="hidden sm:inline">{t("admin.payments.clearFilters")}</span>
        </Button>
      )}
    </div>
  );
};
