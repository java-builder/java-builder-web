"use client";

import { Bell } from "lucide-react";
import { Button } from "@/components/ui/button";
import { RefreshButton } from "@/components/ui/refresh-button";
import { useI18n } from "@/contexts/I18nContext";

interface UserStreakHeaderProps {
  onOpenReminder: () => void;
  onRefresh: () => void;
  isRefreshing: boolean;
}

export const UserStreakHeader = ({
  onOpenReminder,
  onRefresh,
  isRefreshing,
}: UserStreakHeaderProps) => {
  const { t } = useI18n();

  return (
    <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
      <div>
        <h1 className="text-xl font-bold tracking-tight text-foreground sm:text-2xl">
          {t("admin.userStreaks.pageTitle")}
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">
          {t("admin.userStreaks.pageSubtitle")}
        </p>
      </div>

      <div className="flex items-center gap-2">
        <RefreshButton onClick={onRefresh} isLoading={isRefreshing} />
        <Button
          type="button"
          size="sm"
          onClick={onOpenReminder}
          className="h-9 gap-1.5"
        >
          <Bell className="h-3.5 w-3.5" />
          <span>{t("admin.userStreaks.sendReminderBtn")}</span>
        </Button>
      </div>
    </div>
  );
};
