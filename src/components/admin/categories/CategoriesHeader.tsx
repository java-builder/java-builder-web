"use client";

import { Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { RefreshButton } from "@/components/ui/refresh-button";
import { useI18n } from "@/contexts/I18nContext";

interface CategoriesHeaderProps {
  totalCount: number;
  onCreate: () => void;
  onRefresh?: () => void;
  isLoading?: boolean;
}

export default function CategoriesHeader({
  totalCount,
  onCreate,
  onRefresh,
  isLoading,
}: CategoriesHeaderProps) {
  const { t, locale } = useI18n();

  return (
    <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
      <div>
        <div className="flex items-center gap-2.5 flex-wrap">
          <h1 className="text-xl font-bold tracking-tight text-foreground sm:text-2xl">
            {t("admin.categories.pageTitle")}
          </h1>
          <span className="inline-flex items-center rounded-md border border-border bg-surface px-2 py-0.5 text-xs font-semibold tabular-nums text-muted-foreground">
            {t("admin.categories.totalCount").replace(
              "{count}",
              totalCount.toLocaleString(locale === "vi" ? "vi-VN" : "en-US")
            )}
          </span>
        </div>
        <p className="mt-1 text-sm text-muted-foreground">
          {t("admin.categories.pageSubtitle")}
        </p>
      </div>
      <div className="flex items-center gap-2 shrink-0 flex-wrap">
        {onRefresh && (
          <RefreshButton onClick={onRefresh} isLoading={isLoading} />
        )}
        <Button type="button" size="sm" onClick={onCreate} className="h-9 gap-1.5">
          <Plus className="h-3.5 w-3.5" />
          <span>{t("admin.categories.createButton")}</span>
        </Button>
      </div>
    </div>
  );
}
