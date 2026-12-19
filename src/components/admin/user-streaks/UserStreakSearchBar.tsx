"use client";

import { Loader2, Search, X } from "lucide-react";
import { StreakStatus } from "@/types/user-streak";
import { FilterSelect, FilterOption } from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { useI18n } from "@/contexts/I18nContext";

interface UserStreakSearchBarProps {
  search: string;
  debouncedSearch: string;
  selectedStatus: StreakStatus | "ALL";
  onSearch: (value: string) => void;
  onStatusChange: (status: StreakStatus | "ALL") => void;
}

export const UserStreakSearchBar = ({
  search,
  debouncedSearch,
  selectedStatus,
  onSearch,
  onStatusChange,
}: UserStreakSearchBarProps) => {
  const { t } = useI18n();
  const isDebouncing = search !== debouncedSearch;
  const hasFilters = Boolean(search.trim() || selectedStatus !== "ALL");

  const statusOptions: FilterOption[] = [
    { value: "ALL", label: t("admin.documents.filterAllTypes") },
    {
      value: "ACTIVE_TODAY",
      label: t("admin.userStreaks.statActiveStreaks"),
      badge: <span className="h-2 w-2 rounded-full bg-emerald-500" />,
    },
    {
      value: "AT_RISK",
      label: t("admin.userStreaks.statAtRisk"),
      badge: <span className="h-2 w-2 rounded-full bg-amber-500" />,
    },
    {
      value: "BROKEN",
      label: "Đã đứt chuỗi",
      badge: <span className="h-2 w-2 rounded-full bg-rose-500" />,
    },
  ];

  return (
    <div className="relative z-20 flex flex-wrap items-center gap-2">
      <div className="relative w-full sm:w-72">
        <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted-foreground" />
        <input
          type="text"
          value={search}
          onChange={(e) => onSearch(e.target.value)}
          placeholder={t("admin.userStreaks.searchPlaceholder")}
          className="h-9 w-full rounded-xl border border-border bg-surface pl-8.5 pr-8 text-xs text-foreground placeholder:text-muted-foreground focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/15 transition-colors"
        />
        {isDebouncing ? (
          <Loader2 className="pointer-events-none absolute right-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 animate-spin text-primary" />
        ) : search ? (
          <button
            type="button"
            onClick={() => onSearch("")}
            className="absolute right-2.5 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground cursor-pointer"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        ) : null}
      </div>

      <div className="w-full sm:w-52">
        <FilterSelect
          value={selectedStatus}
          onChange={(val) => onStatusChange(val as StreakStatus | "ALL")}
          options={statusOptions}
          placeholder={t("admin.documents.filterAllTypes")}
          size="sm"
          className="!block"
          triggerClassName="!h-9 rounded-xl text-xs bg-surface border-border"
        />
      </div>

      {hasFilters && (
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={() => {
            onSearch("");
            onStatusChange("ALL");
          }}
          className="h-9 gap-1.5 rounded-xl border-border bg-surface text-xs text-muted-foreground hover:bg-muted hover:text-foreground cursor-pointer shrink-0"
        >
          <X className="h-3.5 w-3.5" />
          <span className="hidden sm:inline">{t("admin.payments.clearFilters")}</span>
        </Button>
      )}
    </div>
  );
};
