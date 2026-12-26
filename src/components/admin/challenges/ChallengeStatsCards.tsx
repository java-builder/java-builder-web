"use client";

import { Layers, CheckCircle2, EyeOff, CalendarDays } from "lucide-react";
import { AdminStatsGrid } from "@/components/admin/shared/AdminStatsGrid";
import { ChallengeStatus } from "@/types/challenge";

interface ChallengeStatsCardsProps {
  total: number;
  active: number;
  inactive: number;
  totalDays: number;
  activeStatus?: ChallengeStatus | "";
  onStatusSelect?: (status: ChallengeStatus | "") => void;
  isLoading?: boolean;
}

export default function ChallengeStatsCards({
  total,
  active,
  inactive,
  totalDays,
  activeStatus = "",
  onStatusSelect,
  isLoading = false,
}: ChallengeStatsCardsProps) {
  return (
    <AdminStatsGrid
      isLoading={isLoading}
      items={[
        {
          label: "Tổng thử thách",
          value: total,
          icon: Layers,
          accent: "sky",
          active: activeStatus === "",
          onClick: onStatusSelect ? () => onStatusSelect("") : undefined,
        },
        {
          label: "Đang mở",
          value: active,
          icon: CheckCircle2,
          accent: "emerald",
          active: activeStatus === "ACTIVE",
          onClick: onStatusSelect
            ? () => onStatusSelect(activeStatus === "ACTIVE" ? "" : "ACTIVE")
            : undefined,
        },
        {
          label: "Tạm ẩn",
          value: inactive,
          icon: EyeOff,
          accent: "amber",
          active: activeStatus === "INACTIVE",
          onClick: onStatusSelect
            ? () => onStatusSelect(activeStatus === "INACTIVE" ? "" : "INACTIVE")
            : undefined,
        },
        {
          label: "Tổng ngày học",
          value: totalDays,
          icon: CalendarDays,
          accent: "primary",
        },
      ]}
    />
  );
}
