"use client";

import { FileText, CheckCircle2, FileEdit, Archive } from "lucide-react";
import { AdminStatsGrid } from "@/components/admin/shared/AdminStatsGrid";

interface ExerciseSummarySectionProps {
  summary: {
    total: number;
    published: number;
    draft: number;
    archived: number;
  };
}

export const ExerciseSummarySection = ({ summary }: ExerciseSummarySectionProps) => {
  return (
    <AdminStatsGrid
      items={[
        {
          label: "Tổng bài tập",
          value: summary.total,
          subtext: "Số lượng bài tập trong hệ thống",
          icon: FileText,
          accent: "neutral",
        },
        {
          label: "Đã xuất bản",
          value: summary.published,
          subtext: "Sẵn sàng cho học viên",
          icon: CheckCircle2,
          accent: "emerald",
        },
        {
          label: "Bản nháp",
          value: summary.draft,
          subtext: "Đang chờ hoàn thiện",
          icon: FileEdit,
          accent: "amber",
        },
        {
          label: "Đã lưu trữ",
          value: summary.archived,
          subtext: "Không hiển thị cho học viên",
          icon: Archive,
          accent: "neutral",
        },
      ]}
    />
  );
};
