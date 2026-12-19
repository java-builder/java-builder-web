"use client";

import { Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { RefreshButton } from "@/components/ui/refresh-button";

interface ChallengesHeaderProps {
  totalCount: number;
  onCreate: () => void;
  onRefresh?: () => void;
  isRefreshing?: boolean;
}

export default function ChallengesHeader({
  totalCount,
  onCreate,
  onRefresh,
  isRefreshing = false,
}: ChallengesHeaderProps) {
  return (
    <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
      <div>
        <div className="flex items-center gap-2.5 flex-wrap">
          <h1 className="text-xl font-bold tracking-tight text-foreground sm:text-2xl">
            Quản lý Thử thách
          </h1>
          <span className="inline-flex items-center rounded-md border border-border bg-surface px-2 py-0.5 text-xs font-semibold tabular-nums text-muted-foreground">
            {totalCount.toLocaleString("vi-VN")} lộ trình
          </span>
        </div>
        <p className="mt-1 text-sm text-muted-foreground">
          Thiết lập lộ trình rèn luyện theo ngày, quản lý giai đoạn (Phase), bài học và học viên tham gia
        </p>
      </div>

      <div className="flex flex-wrap items-center gap-2 shrink-0">
        {onRefresh && (
          <RefreshButton onClick={onRefresh} isLoading={isRefreshing} />
        )}
        <Button
          type="button"
          size="sm"
          onClick={onCreate}
          className="h-9 gap-1.5"
        >
          <Plus className="h-3.5 w-3.5" />
          <span>Tạo thử thách mới</span>
        </Button>
      </div>
    </div>
  );
}
