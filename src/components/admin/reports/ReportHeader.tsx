"use client";

import { useRef, useEffect, useState } from "react";
import { RefreshButton } from "@/components/ui/refresh-button";
import { ChevronDown } from "lucide-react";

export const TIME_RANGE_OPTIONS = [
  { value: "", label: "Tháng này" },
  { value: "7days", label: "7 ngày qua" },
  { value: "30days", label: "30 ngày qua" },
  { value: "3months", label: "3 tháng qua" },
  { value: "6months", label: "6 tháng qua" },
  { value: "1year", label: "1 năm qua" },
] as const;

export type TimeRangeValue = (typeof TIME_RANGE_OPTIONS)[number]["value"];

interface ReportHeaderProps {
  timeRange: string;
  onTimeRangeChange: (value: string) => void;
  onRefresh: () => void;
  isLoading: boolean;
}

export const ReportHeader = ({
  timeRange,
  onTimeRangeChange,
  onRefresh,
  isLoading,
}: ReportHeaderProps) => {
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsDropdownOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const currentOption = TIME_RANGE_OPTIONS.find((o) => o.value === timeRange);

  return (
    <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
      <div>
        <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-foreground">
          Báo cáo &amp; Thống kê
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Theo dõi hiệu suất và phân tích dữ liệu hệ thống
        </p>
      </div>
      <div className="flex flex-wrap items-center gap-2.5">
        {/* Custom Select Dropdown */}
        <div className="relative" ref={dropdownRef}>
          <button
            type="button"
            onClick={() => setIsDropdownOpen(!isDropdownOpen)}
            disabled={isLoading}
            className="flex h-9 items-center justify-between gap-2 px-3.5 border border-border rounded-lg text-xs sm:text-sm bg-surface hover:bg-muted/50 font-medium transition-colors shadow-xs focus:outline-none focus-visible:ring-1 focus-visible:ring-primary min-w-[140px] text-foreground text-left cursor-pointer disabled:opacity-50"
          >
            <span>{currentOption?.label || timeRange}</span>
            <ChevronDown
              className={`w-4 h-4 text-muted-foreground transition-transform duration-200 ${
                isDropdownOpen ? "rotate-180" : ""
              }`}
            />
          </button>

          {isDropdownOpen && (
            <div className="absolute right-0 mt-1.5 w-full min-w-[150px] bg-surface text-foreground border border-border rounded-lg shadow-lg py-1 z-50 animate-in fade-in slide-in-from-top-1 duration-100">
              {TIME_RANGE_OPTIONS.map((option) => (
                <button
                  key={option.value}
                  type="button"
                  onClick={() => {
                    onTimeRangeChange(option.value);
                    setIsDropdownOpen(false);
                  }}
                  className={`w-full text-left px-3.5 py-2 text-sm transition-colors hover:bg-muted/60 cursor-pointer ${
                    timeRange === option.value
                      ? "bg-primary/10 font-semibold text-primary"
                      : "text-foreground font-normal"
                  }`}
                >
                  {option.label}
                </button>
              ))}
            </div>
          )}
        </div>

        <RefreshButton
          onClick={onRefresh}
          isLoading={isLoading}
          label="Làm mới"
        />
      </div>
    </div>
  );
};

