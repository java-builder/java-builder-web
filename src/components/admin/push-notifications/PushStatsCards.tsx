"use client";

import { Send, ExternalLink, Monitor } from "lucide-react";
import { AdminStatsGrid } from "@/components/admin/shared/AdminStatsGrid";

interface PushStatsCardsProps {
  totalSent: number;
  totalClicks: number;
  avgCtr: string;
  activeDevicesCount?: number;
}

export default function PushStatsCards({
  totalSent,
  totalClicks,
  avgCtr,
  activeDevicesCount = 3850,
}: PushStatsCardsProps) {
  return (
    <AdminStatsGrid
      columns={3}
      items={[
        {
          label: "Tổng Push đã phát",
          value: totalSent,
          icon: Send,
          accent: "primary",
        },
        {
          label: "Lượt click quay lại web",
          value: totalClicks,
          subtext: `CTR trung bình: ${avgCtr}%`,
          icon: ExternalLink,
          accent: "emerald",
        },
        {
          label: "Trình duyệt đã đăng ký",
          value: activeDevicesCount,
          icon: Monitor,
          accent: "sky",
        },
      ]}
    />
  );
}
