"use client";

import { Search, X } from "lucide-react";
import { FilterSelect, FilterOption } from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { useI18n } from "@/contexts/I18nContext";

interface CommentFilterProps {
  statusFilter: "ACTIVE" | "DELETED" | "ALL";
  onStatusChange: (status: "ACTIVE" | "DELETED" | "ALL") => void;
  searchQuery: string;
  onSearchChange: (query: string) => void;
}

export default function CommentFilter({
  statusFilter,
  onStatusChange,
  searchQuery,
  onSearchChange,
}: CommentFilterProps) {
  const { t } = useI18n();
  const hasFilters = Boolean(searchQuery.trim() || statusFilter !== "ALL");

  const statusOptions: FilterOption[] = [
    { value: "ALL", label: t("admin.comments.filterAll") },
    {
      value: "ACTIVE",
      label: t("admin.comments.filterActive"),
      badge: <span className="h-2 w-2 rounded-full bg-emerald-500" />,
    },
    {
      value: "DELETED",
      label: t("admin.comments.filterDeleted"),
      badge: <span className="h-2 w-2 rounded-full bg-rose-500" />,
    },
  ];

  return (
    <div className="relative z-20 mb-5 flex flex-wrap items-center gap-2">
      {/* Search */}
      <div className="relative w-full sm:w-72">
        <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted-foreground" />
        <input
          type="text"
          placeholder={t("admin.comments.searchPlaceholder")}
          value={searchQuery}
          onChange={(e) => onSearchChange(e.target.value)}
          className="h-9 w-full rounded-xl border border-border bg-surface pl-8.5 pr-8 text-xs text-foreground placeholder:text-muted-foreground transition-colors focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/15"
        />
        {searchQuery && (
          <button
            type="button"
            onClick={() => onSearchChange("")}
            className="absolute right-2.5 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground cursor-pointer"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        )}
      </div>

      {/* Status Dropdown & Clear */}
      <div className="w-full sm:w-44">
        <FilterSelect
          value={statusFilter}
          onChange={(val) => onStatusChange(val as "ACTIVE" | "DELETED" | "ALL")}
          options={statusOptions}
          placeholder={t("admin.comments.filterAll")}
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
            onSearchChange("");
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
}
