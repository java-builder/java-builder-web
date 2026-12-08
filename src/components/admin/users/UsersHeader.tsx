"use client";

import { Download, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useI18n } from "@/contexts/I18nContext";

interface UsersHeaderProps {
  totalCount: number;
  searchTerm?: string;
  isExporting?: boolean;
  onExport: () => void;
  onCreate: () => void;
}

export const UsersHeader = ({
  totalCount,
  searchTerm,
  isExporting = false,
  onExport,
  onCreate,
}: UsersHeaderProps) => {
  const { t } = useI18n();
  return (
    <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
          {t("admin.users.pageTitle")}
        </h1>
        <p className="mt-1.5 text-sm text-muted-foreground">
          {searchTerm ? (
            <>
              Tìm thấy{" "}
              <span className="font-semibold text-foreground tabular-nums">
                {totalCount.toLocaleString()}
              </span>{" "}
              kết quả cho{" "}
              <span className="font-semibold text-foreground">&ldquo;{searchTerm}&rdquo;</span>
            </>
          ) : (
            t("admin.users.pageSubtitle")
          )}
        </p>
      </div>
      <div className="flex flex-wrap items-center gap-2.5">
        {!searchTerm && totalCount > 0 && (
          <span className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-full bg-primary-soft border border-primary/20 px-3 py-1 text-xs font-medium text-primary dark:bg-orange-950/40 dark:text-orange-400">
            {t("admin.users.totalUsers")}:{" "}
            <span className="font-bold tabular-nums">
              {totalCount.toLocaleString()}
            </span>
          </span>
        )}
        <Button
          type="button"
          variant="outline"
          onClick={onExport}
          loading={isExporting}
          className="gap-1.5"
        >
          {!isExporting && <Download className="h-4 w-4" />}
          {t("admin.users.exportExcelBtn")}
        </Button>
        <Button
          type="button"
          variant="accent"
          onClick={onCreate}
          className="gap-1.5"
        >
          <Plus className="h-4 w-4" />
          {t("admin.users.createUserBtn")}
        </Button>
      </div>
    </div>
  );
};
