"use client";

import { HelpCircle, Clock, CheckCircle2, XCircle } from "lucide-react";
import { AdminStatsGrid } from "@/components/admin/shared/AdminStatsGrid";
import { useI18n } from "@/contexts/I18nContext";

interface ContributionStatsCardsProps {
  stats: {
    total: number;
    pending: number;
    approved: number;
    rejected: number;
  };
  isLoading?: boolean;
  onSelectStatus?: (status: string) => void;
  activeStatus?: string;
}

export const ContributionStatsCards = ({
  stats,
  isLoading = false,
  onSelectStatus,
  activeStatus,
}: ContributionStatsCardsProps) => {
  const { t } = useI18n();

  return (
    <AdminStatsGrid
      isLoading={isLoading}
      items={[
        {
          label: t("admin.questionContributions.tabAll"),
          value: stats.total,
          icon: HelpCircle,
          accent: "sky",
          active: activeStatus === "ALL",
          onClick: onSelectStatus ? () => onSelectStatus("ALL") : undefined,
        },
        {
          label: t("admin.questionContributions.tabPending"),
          value: stats.pending,
          icon: Clock,
          accent: "amber",
          active: activeStatus === "PENDING",
          onClick: onSelectStatus ? () => onSelectStatus("PENDING") : undefined,
        },
        {
          label: t("admin.questionContributions.tabApproved"),
          value: stats.approved,
          icon: CheckCircle2,
          accent: "emerald",
          active: activeStatus === "APPROVED",
          onClick: onSelectStatus ? () => onSelectStatus("APPROVED") : undefined,
        },
        {
          label: t("admin.questionContributions.tabRejected"),
          value: stats.rejected,
          icon: XCircle,
          accent: "rose",
          active: activeStatus === "REJECTED",
          onClick: onSelectStatus ? () => onSelectStatus("REJECTED") : undefined,
        },
      ]}
    />
  );
};
