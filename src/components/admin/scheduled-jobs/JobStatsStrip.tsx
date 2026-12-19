"use client";

import {
  Layers,
  Clock,
  PlayCircle,
  CheckCircle2,
  XCircle,
  Ban,
} from "lucide-react";
import type { JobStatus, ScheduledJobResponse } from "@/types/scheduled-job";
import { STATUS_LABELS } from "./helpers";
import {
  AdminStatsGrid,
  type AdminStatAccent,
} from "@/components/admin/shared/AdminStatsGrid";

interface JobStatsStripProps {
  jobs: ScheduledJobResponse[];
  totalElements: number;
  activeStatus: JobStatus | "";
  onStatusToggle: (status: JobStatus) => void;
}

const STATUS_META: Record<
  JobStatus,
  { icon: typeof Clock; accent: AdminStatAccent }
> = {
  PENDING: { icon: Clock, accent: "amber" },
  RUNNING: { icon: PlayCircle, accent: "sky" },
  COMPLETED: { icon: CheckCircle2, accent: "emerald" },
  FAILED: { icon: XCircle, accent: "rose" },
  CANCELLED: { icon: Ban, accent: "neutral" },
};

const STATUS_ORDER: JobStatus[] = [
  "PENDING",
  "RUNNING",
  "COMPLETED",
  "FAILED",
  "CANCELLED",
];

export default function JobStatsStrip({
  jobs,
  totalElements,
  activeStatus,
  onStatusToggle,
}: JobStatsStripProps) {
  return (
    <AdminStatsGrid
      columns={6}
      items={[
        {
          label: "Tổng job",
          value: totalElements,
          icon: Layers,
          accent: "neutral",
        },
        ...STATUS_ORDER.map((status) => ({
          label: STATUS_LABELS[status],
          value: jobs.filter((j) => j.jobStatus === status).length,
          icon: STATUS_META[status].icon,
          accent: STATUS_META[status].accent,
          active: activeStatus === status,
          onClick: () => onStatusToggle(status),
        })),
      ]}
    />
  );
}
