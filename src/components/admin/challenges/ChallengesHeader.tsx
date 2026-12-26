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
    <div className="flex flex-wrap items-start justify-between gap-3">
      <div>
        <div className="flex items-center gap-2.5 flex-wrap">
          <h1 className="text-xl font-bold tracking-tight text-foreground sm:text-2xl">
            Quản lý thử thách
          </h1>
          <span className="inline-flex items-center rounded-full border border-border bg-surface px-2.5 py-0.5 text-xs font-semibold tabular-nums text-muted-foreground">
            {totalCount.toLocaleString("vi-VN")} lộ trình
          </span>
        </div>
        <p className="mt-1 text-sm text-muted-foreground">
          Quản lý lộ trình rèn luyện theo ngày, ảnh bìa, học phí và học viên tham gia
        </p>
      </div>

      <div className="flex items-center gap-2 shrink-0">
        {onRefresh && (
          <RefreshButton onClick={onRefresh} isLoading={isRefreshing} />
        )}
        <Button
          type="button"
          size="sm"
          onClick={onCreate}
          className="h-9 rounded-xl bg-[#FF5A1F] hover:bg-[#e04b16] text-white gap-1.5 shadow-xs cursor-pointer"
        >
          <Plus className="h-4 w-4" />
          <span>Tạo thử thách</span>
        </Button>
      </div>
    </div>
  );
}
