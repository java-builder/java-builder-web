"use client";

import { Layers, CheckCircle2, EyeOff, CalendarDays } from "lucide-react";
import { AdminStatsGrid } from "@/components/admin/shared/AdminStatsGrid";

interface ChallengeStatsCardsProps {
  total: number;
  active: number;
  inactive: number;
  totalDays: number;
  isLoading?: boolean;
}

export default function ChallengeStatsCards({
  total,
  active,
  inactive,
  totalDays,
  isLoading = false,
}: ChallengeStatsCardsProps) {
  return (
    <AdminStatsGrid
      isLoading={isLoading}
      items={[
        {
          label: "Tổng lộ trình",
          value: total,
          subtext: "Thử thách trong hệ thống",
          icon: Layers,
          accent: "neutral",
        },
        {
          label: "Đang hoạt động",
          value: active,
          subtext: "Công khai cho học viên",
          icon: CheckCircle2,
          accent: "emerald",
        },
        {
          label: "Đang tạm ẩn",
          value: inactive,
          subtext: "Bản nháp / Chưa mở",
          icon: EyeOff,
          accent: "amber",
        },
        {
          label: "Tổng số ngày học",
          value: totalDays,
          subtext: "Ngày bài học đã thiết kế",
          icon: CalendarDays,
          accent: "primary",
        },
      ]}
    />
  );
}
