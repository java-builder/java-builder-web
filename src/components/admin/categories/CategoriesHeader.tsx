"use client";

import { Plus, FolderOpen } from "lucide-react";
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
    <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between bg-surface border border-border p-6 rounded-2xl shadow-xs">
      <div>
        <h1 className="text-xl font-bold tracking-tight text-foreground sm:text-2xl flex items-center gap-2">
          <FolderOpen className="h-6 w-6 text-primary" />
          <span>{t("admin.categories.pageTitle")}</span>
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">
          {t("admin.categories.pageSubtitle")}
        </p>
      </div>
      <div className="flex items-center gap-2 sm:gap-3 shrink-0 flex-wrap">
        <span className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-full bg-primary-soft border border-primary/20 px-3 py-1 text-xs font-mono font-medium text-primary dark:bg-orange-950/40">
          {t("admin.categories.totalCount").replace("{count}", totalCount.toLocaleString(locale === "vi" ? "vi-VN" : "en-US"))}
        </span>
        {onRefresh && (
          <RefreshButton onClick={onRefresh} isLoading={isLoading} />
        )}
        <Button
          onClick={onCreate}
          variant="accent"
          className="gap-1.5 h-9 font-semibold rounded-full"
        >
          <Plus className="h-4 w-4" />
          <span>{t("admin.categories.createButton")}</span>
        </Button>
      </div>
    </div>
  );
}
