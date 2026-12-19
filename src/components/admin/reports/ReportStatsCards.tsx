"use client";

import { Banknote, Users, BookOpen, GraduationCap } from "lucide-react";
import { AdminStatsGrid } from "@/components/admin/shared/AdminStatsGrid";
import { formatPrice } from "./reportUtils";

interface ReportStatsCardsProps {
  totalRevenue: number;
  totalUsers: number;
  totalCourses: number;
  totalEnrollments: number;
}

export const ReportStatsCards = ({
  totalRevenue,
  totalUsers,
  totalCourses,
  totalEnrollments,
}: ReportStatsCardsProps) => {
  return (
    <AdminStatsGrid
      items={[
        {
          label: "Tổng doanh thu",
          value: formatPrice(totalRevenue),
          subtext: "Trong khoảng thời gian đã chọn",
          icon: Banknote,
          accent: "emerald",
        },
        {
          label: "Tổng người dùng",
          value: totalUsers,
          subtext: "Tổng số tài khoản",
          icon: Users,
          accent: "sky",
        },
        {
          label: "Tổng khóa học",
          value: totalCourses,
          subtext: "Tổng số khóa học",
          icon: BookOpen,
          accent: "violet",
        },
        {
          label: "Tổng đăng ký",
          value: totalEnrollments,
          subtext: "Tổng lượt đăng ký khóa học",
          icon: GraduationCap,
          accent: "primary",
        },
      ]}
    />
  );
};
