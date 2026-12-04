"use client";

import React from "react";
import { Radio, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { RefreshButton } from "@/components/ui/refresh-button";
import { useI18n } from "@/contexts/I18nContext";

interface PushHeaderProps {
  totalCount: number;
  onOpenCreate: () => void;
  onRefresh?: () => void;
  isLoading?: boolean;
}

export default function PushHeader({
  totalCount,
  onOpenCreate,
  onRefresh,
  isLoading,
}: PushHeaderProps) {
  const { t } = useI18n();

  return (
    <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl flex items-center gap-2.5">
          <Radio className="h-7 w-7 text-primary" />
          {t("admin.pushNotifications.pageTitle")}
        </h1>
        <p className="mt-1.5 text-sm text-muted-foreground">
          {t("admin.pushNotifications.pageSubtitle")}
        </p>
      </div>

      <div className="flex items-center gap-2 sm:gap-3 flex-wrap">
        <span className="whitespace-nowrap rounded-full bg-primary-soft border border-primary/20 px-3 py-1 text-xs font-semibold text-primary dark:bg-orange-950/40 dark:text-orange-400">
          {totalCount} {t("admin.pushNotifications.colTitle")}
        </span>

        {onRefresh && (
          <RefreshButton onClick={onRefresh} isLoading={isLoading} />
        )}

        <Button
          type="button"
          variant="accent"
          onClick={onOpenCreate}
          className="gap-1.5 cursor-pointer"
        >
          <Plus className="h-4 w-4" />
          {t("admin.pushNotifications.sendPushBtn")}
        </Button>
      </div>
    </div>
  );
}
