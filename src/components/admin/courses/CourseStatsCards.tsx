"use client";

import { CourseStats } from "@/types/admin";
import { BookOpen, GraduationCap, Banknote } from "lucide-react";
import { AdminStatsGrid } from "@/components/admin/shared/AdminStatsGrid";

interface CourseStatsCardsProps {
  stats: CourseStats;
  formatRevenue: (revenue: number) => string;
  isLoading?: boolean;
}

export const CourseStatsCards = ({
  stats,
  formatRevenue,
  isLoading = false,
}: CourseStatsCardsProps) => {
  return (
    <AdminStatsGrid
      columns={3}
      isLoading={isLoading}
      items={[
        {
          label: "Tổng khóa học",
          value: stats.total,
          icon: BookOpen,
          accent: "sky",
        },
        {
          label: "Học viên",
          value: stats.totalStudents,
          icon: GraduationCap,
          accent: "primary",
        },
        {
          label: "Doanh thu",
          value: formatRevenue(stats.totalRevenue),
          icon: Banknote,
          accent: "emerald",
        },
      ]}
    />
  );
};
