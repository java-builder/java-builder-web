"use client";

import { Users, Flame, AlertTriangle, Trophy } from "lucide-react";
import { UserStreakStats } from "@/types/user-streak";
import { AdminStatsGrid } from "@/components/admin/shared/AdminStatsGrid";

interface UserStreakStatsCardsProps {
  stats: UserStreakStats | null;
}

export const UserStreakStatsCards = ({ stats }: UserStreakStatsCardsProps) => {
  const total = stats?.totalStreakUsers ?? 0;
  const activeToday = stats?.activeTodayCount ?? 0;
  const atRisk = stats?.atRiskCount ?? 0;
  const topStreak = stats?.topCurrentStreak ?? 0;
  const avgStreak = stats?.avgCurrentStreak ?? 0;

  return (
    <AdminStatsGrid
      items={[
        {
          label: "Tổng người dùng streak",
          value: total,
          subtext: "Đã ghi nhận hoạt động",
          icon: Users,
          accent: "neutral",
        },
        {
          label: "Đã duy trì hôm nay",
          value: activeToday,
          subtext: "Hoàn thành mục tiêu ngày",
          icon: Flame,
          accent: "emerald",
        },
        {
          label: "Nguy cơ đứt chuỗi",
          value: atRisk,
          subtext: "Cần gửi thông báo nhắc",
          icon: AlertTriangle,
          accent: "amber",
        },
        {
          label: "Kỷ lục streak cao nhất",
          value: `${topStreak.toLocaleString("vi-VN")} ngày`,
          subtext: `Trung bình: ${avgStreak} ngày`,
          icon: Trophy,
          accent: "primary",
        },
      ]}
    />
  );
};
