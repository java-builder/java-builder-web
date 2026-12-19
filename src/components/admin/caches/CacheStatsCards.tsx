"use client";

import { useI18n } from "@/contexts/I18nContext";
import { Database, KeyRound, Activity } from "lucide-react";
import { AdminStatsGrid } from "@/components/admin/shared/AdminStatsGrid";

interface CacheStatsCardsProps {
  totalCaches: number;
  totalKeys: number;
  isLoading: boolean;
}

export function CacheStatsCards({
  totalCaches,
  totalKeys,
  isLoading,
}: CacheStatsCardsProps) {
  const { t } = useI18n();

  return (
    <AdminStatsGrid
      columns={3}
      isLoading={isLoading}
      className="mb-6"
      items={[
        {
          label: t("admin.caches.totalCaches"),
          value: totalCaches,
          icon: Database,
          accent: "emerald",
        },
        {
          label: t("admin.caches.activeKeys"),
          value: totalKeys,
          icon: KeyRound,
          accent: "primary",
        },
        {
          label: t("admin.caches.redisStatus"),
          value: t("admin.caches.statusConnected"),
          icon: Activity,
          accent: "emerald",
        },
      ]}
    />
  );
}
