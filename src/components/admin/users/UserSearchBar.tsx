"use client";

import { Loader2, RotateCw, Search, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { DateTimePicker } from "@/components/ui/date-time-picker";
import { useI18n } from "@/contexts/I18nContext";

interface UserSearchBarProps {
  search: string;
  startDate: string;
  endDate: string;
  debouncedSearch: string;
  isLoading: boolean;
  onSearchChange: (value: string) => void;
  onStartDateChange: (value: string) => void;
  onEndDateChange: (value: string) => void;
  onRefresh: () => void;
  onClearFilters: () => void;
}

export const UserSearchBar = ({
  search,
  startDate,
  endDate,
  debouncedSearch,
  isLoading,
  onSearchChange,
  onStartDateChange,
  onEndDateChange,
  onRefresh,
  onClearFilters,
}: UserSearchBarProps) => {
  const isDebouncing = search !== debouncedSearch;
  const hasFilters = Boolean(search || startDate || endDate);

  const handleQuickRange = (range: "today" | "yesterday" | "7days" | "thisMonth" | "lastMonth") => {
    const now = new Date();
    const formatDate = (d: Date) => {
      const year = d.getFullYear();
      const month = String(d.getMonth() + 1).padStart(2, "0");
      const day = String(d.getDate()).padStart(2, "0");
      const hours = String(d.getHours()).padStart(2, "0");
      const minutes = String(d.getMinutes()).padStart(2, "0");
      return `${year}-${month}-${day}T${hours}:${minutes}`;
    };

    let start = new Date();
    let end = new Date();

    if (range === "today") {
      start.setHours(0, 0, 0, 0);
      end.setHours(23, 59, 0, 0);
    } else if (range === "yesterday") {
      start.setDate(now.getDate() - 1);
      start.setHours(0, 0, 0, 0);
      end.setDate(now.getDate() - 1);
      end.setHours(23, 59, 0, 0);
    } else if (range === "7days") {
      start.setDate(now.getDate() - 6);
      start.setHours(0, 0, 0, 0);
      end.setHours(23, 59, 0, 0);
    } else if (range === "thisMonth") {
      start = new Date(now.getFullYear(), now.getMonth(), 1, 0, 0, 0, 0);
      end.setHours(23, 59, 0, 0);
    } else if (range === "lastMonth") {
      start = new Date(now.getFullYear(), now.getMonth() - 1, 1, 0, 0, 0, 0);
      end = new Date(now.getFullYear(), now.getMonth(), 0, 23, 59, 0, 0);
    }

    onStartDateChange(formatDate(start));
    onEndDateChange(formatDate(end));
  };

  const { t } = useI18n();

  return (
    <div className="relative z-20 flex flex-wrap items-center gap-2">
      {/* Search input */}
      <div className="relative flex-1 min-w-[220px] lg:max-w-sm">
        <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted-foreground" />
        <input
          type="text"
          value={search}
          onChange={(e) => onSearchChange(e.target.value)}
          placeholder={t("admin.users.searchPlaceholder")}
          className="h-9 w-full rounded-xl border border-border bg-surface pl-8.5 pr-8 text-xs text-foreground placeholder:text-muted-foreground transition-colors focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/15"
        />
        {isDebouncing ? (
          <Loader2 className="pointer-events-none absolute right-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 animate-spin text-primary" />
        ) : search ? (
          <button
            type="button"
            onClick={() => onSearchChange("")}
            className="absolute right-2.5 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground cursor-pointer"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        ) : null}
      </div>

      {/* Start Date */}
      <div className="w-full sm:w-44">
        <DateTimePicker
          value={startDate}
          onChange={onStartDateChange}
          placeholder={t("admin.users.dateFrom")}
          presetType="start"
        />
      </div>

      {/* End Date */}
      <div className="w-full sm:w-44">
        <DateTimePicker
          value={endDate}
          onChange={onEndDateChange}
          placeholder={t("admin.users.dateTo")}
          align="right"
          presetType="end"
        />
      </div>

      {/* Quick Date Shortcuts */}
      <div className="hidden xl:flex items-center gap-1.5">
        <button
          type="button"
          onClick={() => handleQuickRange("today")}
          className="inline-flex h-9 items-center rounded-xl border border-border bg-surface px-3 text-xs font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground cursor-pointer"
        >
          Hôm nay
        </button>
        <button
          type="button"
          onClick={() => handleQuickRange("7days")}
          className="inline-flex h-9 items-center rounded-xl border border-border bg-surface px-3 text-xs font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground cursor-pointer"
        >
          {t("admin.userSubscriptions.timeRange7days")}
        </button>
        <button
          type="button"
          onClick={() => handleQuickRange("thisMonth")}
          className="inline-flex h-9 items-center rounded-xl border border-border bg-surface px-3 text-xs font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground cursor-pointer"
        >
          {t("admin.userSubscriptions.timeRange30days")}
        </button>
      </div>

      {/* Actions */}
      <div className="flex items-center gap-2 ml-auto">
        {hasFilters && (
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={onClearFilters}
            className="h-9 gap-1.5 rounded-xl border-border bg-surface text-xs text-muted-foreground hover:bg-muted hover:text-foreground cursor-pointer"
          >
            <X className="h-3.5 w-3.5" />
            {t("admin.users.clearFilter")}
          </Button>
        )}
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={onRefresh}
          disabled={isLoading}
          className="h-9 gap-1.5 rounded-xl border-border bg-surface text-xs cursor-pointer"
        >
          <RotateCw className={`h-3.5 w-3.5 ${isLoading ? "animate-spin" : ""}`} />
          {t("admin.questionContributions.refreshBtn")}
        </Button>
      </div>
    </div>
  );
};
