"use client";

import { useMemo } from "react";
import { Search, X, Tag } from "lucide-react";
import { CategoryDetailResponse } from "@/types/category";
import { FilterSelect } from "@/components/ui/select";

interface BlogsFilterBarProps {
  searchText: string;
  onSearchTextChange: (v: string) => void;
  onSearchSubmit: () => void;
  categorySlug: string | "ALL";
  onCategoryChange: (slug: string | "ALL") => void;
  categories: CategoryDetailResponse[];
  totalElements: number;
  filterLabel: string;
  searchPlaceholder: string;
  totalLabel: string;
  allLabel: string;
}

export default function BlogsFilterBar({
  searchText,
  onSearchTextChange,
  onSearchSubmit,
  categorySlug,
  onCategoryChange,
  categories,
  totalElements,
  searchPlaceholder,
  totalLabel,
  allLabel,
}: BlogsFilterBarProps) {
  const hasFilter = Boolean(searchText) || categorySlug !== "ALL";

  const handleClear = () => {
    onSearchTextChange("");
    onCategoryChange("ALL");
    onSearchSubmit();
  };

  const categoryOptions = useMemo(() => {
    return [
      { value: "", label: allLabel || "Tất cả danh mục" },
      ...categories.map((cat) => ({
        value: cat.slug,
        label: cat.name,
      })),
    ];
  }, [categories, allLabel]);

  return (
    <div className="relative z-20 flex flex-col gap-3 pb-4 border-b border-border sm:flex-row sm:items-center sm:justify-between">
      {/* Left: Search + Category */}
      <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center flex-1">
        <form
          className="w-full sm:max-w-sm"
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
              className="block h-10 w-full rounded-xl border border-border bg-surface pl-9 pr-8 text-sm text-foreground placeholder:text-muted-foreground focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/15 transition-all"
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

        <div className="w-full sm:w-56 shrink-0">
          <FilterSelect
            value={categorySlug === "ALL" ? "" : categorySlug}
            onChange={(val) => onCategoryChange(val ? String(val) : "ALL")}
            options={categoryOptions}
            placeholder={allLabel || "Tất cả danh mục"}
            icon={<Tag className="h-3.5 w-3.5 text-muted-foreground shrink-0" />}
            searchable={true}
            searchPlaceholder="Tìm kiếm danh mục..."
            clearable={categorySlug !== "ALL"}
            size="md"
            triggerClassName="h-10 rounded-xl border-border bg-surface"
            align="left"
          />
        </div>
      </div>

      {/* Right: Count + Reset */}
      <div className="flex items-center justify-between sm:justify-end gap-3 shrink-0 text-xs text-muted-foreground">
        <span className="tabular-nums font-medium">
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
  );
}
