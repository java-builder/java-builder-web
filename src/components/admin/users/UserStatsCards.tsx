"use client";

import { UserStatisticsResponse, UserDetailResponse } from "@/types/user";
import { PageResponse } from "@/types/api";
import { Users, CheckCircle2, AlertTriangle, Trash2 } from "lucide-react";
import { AdminStatsGrid } from "@/components/admin/shared/AdminStatsGrid";
import { useI18n } from "@/contexts/I18nContext";

interface UserStatsCardsProps {
  stats: UserStatisticsResponse | null;
  response: PageResponse<UserDetailResponse> | null;
  hasFilter?: boolean;
}

export const UserStatsCards = ({
  stats,
  response,
  hasFilter = false,
}: UserStatsCardsProps) => {
  const { t } = useI18n();

  const total = hasFilter
    ? response?.totalElements ?? 0
    : stats?.totalUsers ?? response?.totalElements ?? 0;

  const active = hasFilter
    ? response?.data?.filter((u) => u.userStatus === "ACTIVE").length ?? 0
    : stats?.activeUsers ??
      response?.data?.filter((u) => u.userStatus === "ACTIVE").length ??
      0;

  const inactive = hasFilter
    ? response?.data?.filter((u) => u.userStatus === "INACTIVE").length ?? 0
    : stats?.inactiveUsers ??
      response?.data?.filter((u) => u.userStatus === "INACTIVE").length ??
      0;

  const deleted = hasFilter
    ? response?.data?.filter((u) => u.userStatus === "DELETED").length ?? 0
    : stats?.deletedUsers ??
      response?.data?.filter((u) => u.userStatus === "DELETED").length ??
      0;

  return (
    <AdminStatsGrid
      items={[
        {
          label: t("admin.users.totalUsers"),
          value: total,
          icon: Users,
          accent: "sky",
        },
        {
          label: t("admin.users.activeUsers"),
          value: active,
          icon: CheckCircle2,
          accent: "emerald",
        },
        {
          label: t("admin.common.inactive"),
          value: inactive,
          icon: AlertTriangle,
          accent: "amber",
        },
        {
          label: t("admin.common.delete"),
          value: deleted,
          icon: Trash2,
          accent: "rose",
        },
      ]}
    />
  );
};
