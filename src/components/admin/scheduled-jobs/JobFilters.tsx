"use client";

import { RotateCw, X } from "lucide-react";
import type { JobType } from "@/types/scheduled-job";
import { JOB_TYPES } from "./helpers";
import { Button } from "@/components/ui/button";
import { FilterSelect } from "@/components/ui/select";

interface JobFiltersProps {
  jobType: JobType | "";
  hasActiveFilters: boolean;
  isLoading: boolean;
  onJobTypeChange: (value: JobType | "") => void;
  onClear: () => void;
  onRefresh: () => void;
}

export default function JobFilters({
  jobType,
  hasActiveFilters,
  isLoading,
  onJobTypeChange,
  onClear,
  onRefresh,
}: JobFiltersProps) {
  return (
    <div className="relative z-20 flex flex-wrap items-center justify-between gap-2.5">
      <div className="flex flex-wrap items-center gap-2">
        <div className="w-full sm:w-56">
          <FilterSelect
            value={jobType}
            onChange={(val) => onJobTypeChange(val as JobType | "")}
            options={JOB_TYPES}
            placeholder="Tất cả loại job"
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
            onClick={onClear}
            className="h-9 gap-1.5 rounded-xl border-border bg-surface text-xs text-muted-foreground hover:bg-muted hover:text-foreground cursor-pointer"
          >
            <X className="h-3.5 w-3.5" />
            Xóa lọc
          </Button>
        )}
      </div>

      <Button
        type="button"
        variant="outline"
        size="sm"
        onClick={onRefresh}
        disabled={isLoading}
        className="h-9 gap-1.5 rounded-xl border-border bg-surface text-xs cursor-pointer ml-auto"
      >
        <RotateCw className={`h-3.5 w-3.5 ${isLoading ? "animate-spin" : ""}`} />
        Làm mới
      </Button>
    </div>
  );
}
