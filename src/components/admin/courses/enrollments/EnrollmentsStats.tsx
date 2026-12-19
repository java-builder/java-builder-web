"use client";

import type { EnrolledStudentResponse } from "@/types/enrollment";
import { Users, CheckCircle2, PlayCircle, Clock } from "lucide-react";
import { AdminStatsGrid } from "@/components/admin/shared/AdminStatsGrid";

interface EnrollmentsStatsProps {
  totalElements: number;
  enrollments: EnrolledStudentResponse[];
}

export default function EnrollmentsStats({
  totalElements,
  enrollments,
}: EnrollmentsStatsProps) {
  const completed = enrollments.filter((e) => e.completed).length;
  const inProgress = enrollments.filter((e) => !e.completed && e.progress > 0).length;
  const notStarted = enrollments.filter((e) => e.progress === 0).length;

  return (
    <AdminStatsGrid
      items={[
        {
          label: "Tổng học viên",
          value: totalElements,
          icon: Users,
          accent: "sky",
        },
        {
          label: "Đã hoàn thành",
          value: completed,
          icon: CheckCircle2,
          accent: "emerald",
        },
        {
          label: "Đang học",
          value: inProgress,
          icon: PlayCircle,
          accent: "primary",
        },
        {
          label: "Chưa bắt đầu",
          value: notStarted,
          icon: Clock,
          accent: "amber",
        },
      ]}
    />
  );
}
