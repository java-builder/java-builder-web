"use client";

import Link from "next/link";
import { BarChart3 } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import { RefreshButton } from "@/components/ui/refresh-button";
import { useI18n } from "@/contexts/I18nContext";

interface SessionsHeaderProps {
  totalCount: number;
  onRefresh?: () => void;
  isLoading?: boolean;
}

export const SessionsHeader = ({ totalCount, onRefresh, isLoading }: SessionsHeaderProps) => {
  const { t } = useI18n();

  return (
    <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
          {t("admin.sessions.pageTitle")}
        </h1>
        <p className="mt-1.5 text-sm text-muted-foreground">
          {t("admin.sessions.pageSubtitle")}
        </p>
      </div>
      <div className="flex flex-wrap items-center gap-2.5">
        {totalCount > 0 && (
          <span className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-full bg-primary-soft px-3 py-1 text-xs font-medium text-primary dark:bg-orange-950/40 dark:text-orange-400">
            {t("admin.sessionsAnalytics.totalSessions")}:{" "}
            <span className="font-bold tabular-nums">
              {totalCount.toLocaleString()}
            </span>
          </span>
        )}
        {onRefresh && (
          <RefreshButton onClick={onRefresh} isLoading={isLoading} />
        )}
        <Link
          href="/admin/sessions/analytics"
          className={buttonVariants({ variant: "outline", size: "sm", className: "rounded-full h-9" })}
        >
          <BarChart3 className="h-4 w-4 mr-1.5" />
          {t("admin.sessions.analyticsBtn")}
        </Link>
      </div>
    </div>
  );
};
