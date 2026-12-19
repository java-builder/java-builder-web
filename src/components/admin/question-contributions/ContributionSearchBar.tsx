"use client";

import { RotateCw, LayoutGrid, List, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { FilterSelect, FilterOption } from "@/components/ui/select";
import { useI18n } from "@/contexts/I18nContext";

interface ContributionSearchBarProps {
  filterStatus: string;
  onStatusChange: (status: string) => void;
  viewMode: "table" | "grid";
  onViewModeChange: (mode: "table" | "grid") => void;
  isLoading: boolean;
  onRefresh: () => void;
  stats: {
    total: number;
    pending: number;
    approved: number;
    rejected: number;
  };
}

export const ContributionSearchBar = ({
  filterStatus,
  onStatusChange,
  viewMode,
  onViewModeChange,
  isLoading,
  onRefresh,
  stats,
}: ContributionSearchBarProps) => {
  const { t } = useI18n();

  const statusOptions: FilterOption[] = [
    { value: "ALL", label: `${t("admin.questionContributions.tabAll")} (${stats.total})` },
    {
      value: "PENDING",
      label: `${t("admin.questionContributions.tabPending")} (${stats.pending})`,
      badge: <span className="h-2 w-2 rounded-full bg-amber-500" />,
    },
    {
      value: "APPROVED",
      label: `${t("admin.questionContributions.tabApproved")} (${stats.approved})`,
      badge: <span className="h-2 w-2 rounded-full bg-emerald-500" />,
    },
    {
      value: "REJECTED",
      label: `${t("admin.questionContributions.tabRejected")} (${stats.rejected})`,
      badge: <span className="h-2 w-2 rounded-full bg-rose-500" />,
    },
  ];

  return (
    <div className="relative z-20 flex flex-wrap items-center justify-between gap-2.5">
      {/* Left: Status Filter Dropdown */}
      <div className="flex flex-wrap items-center gap-2">
        <div className="w-full sm:w-52">
          <FilterSelect
            value={filterStatus}
            onChange={(val) => onStatusChange(String(val))}
            options={statusOptions}
            placeholder={t("admin.questionContributions.tabAll")}
            size="sm"
            className="!block"
            triggerClassName="!h-9 rounded-xl text-xs bg-surface border-border"
          />
        </div>

        {filterStatus !== "ALL" && (
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => onStatusChange("ALL")}
            className="h-9 gap-1.5 rounded-xl border-border bg-surface text-xs text-muted-foreground hover:bg-muted hover:text-foreground cursor-pointer"
          >
            <X className="h-3.5 w-3.5" />
            <span>{t("admin.payments.clearFilters")}</span>
          </Button>
        )}
      </div>

      {/* Right: View Mode Toggle & Refresh Button */}
      <div className="flex items-center gap-2 ml-auto">
        <div className="inline-flex h-9 items-center rounded-xl border border-border bg-surface p-0.5">
          <button
            type="button"
            onClick={() => onViewModeChange("table")}
            title={t("admin.questionContributions.viewModeTable")}
            className={`inline-flex h-full items-center justify-center rounded-lg px-2.5 transition-colors cursor-pointer ${
              viewMode === "table"
                ? "bg-muted text-foreground"
                : "text-muted-foreground hover:text-foreground"
            }`}
          >
            <List className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            onClick={() => onViewModeChange("grid")}
            title={t("admin.questionContributions.viewModeGrid")}
            className={`inline-flex h-full items-center justify-center rounded-lg px-2.5 transition-colors cursor-pointer ${
              viewMode === "grid"
                ? "bg-muted text-foreground"
                : "text-muted-foreground hover:text-foreground"
            }`}
          >
            <LayoutGrid className="h-3.5 w-3.5" />
          </button>
        </div>

        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={onRefresh}
          disabled={isLoading}
          className="h-9 gap-1.5 rounded-xl border-border bg-surface text-xs cursor-pointer"
        >
          <RotateCw className={`h-3.5 w-3.5 ${isLoading ? "animate-spin" : ""}`} />
          <span>{t("admin.questionContributions.refreshBtn")}</span>
        </Button>
      </div>
    </div>
  );
};
