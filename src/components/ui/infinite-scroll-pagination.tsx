"use client";

import { useEffect, useRef } from "react";
import { Loader2, RotateCw } from "lucide-react";
import { useI18n } from "@/contexts/I18nContext";
import { cn } from "@/lib/utils";

export interface InfiniteScrollPaginationProps {
  hasMore: boolean;
  isLoading: boolean;
  onLoadMore: () => void;
  currentCount: number;
  totalElements?: number;
  itemName?: string;
  loadingText?: string;
  loadMoreText?: string;
  endText?: string;
  error?: string | null;
  onRetry?: () => void;
  rootMargin?: string;
  className?: string;
}

export function InfiniteScrollPagination({
  hasMore,
  isLoading,
  onLoadMore,
  currentCount,
  totalElements,
  itemName,
  loadingText,
  loadMoreText,
  endText,
  error,
  onRetry,
  rootMargin = "250px",
  className,
}: InfiniteScrollPaginationProps) {
  const { locale } = useI18n();
  const sentinelRef = useRef<HTMLDivElement>(null);

  const stateRef = useRef({ hasMore, isLoading, error, onLoadMore });
  stateRef.current = { hasMore, isLoading, error, onLoadMore };

  useEffect(() => {
    const el = sentinelRef.current;
    if (!el || !hasMore || isLoading || error) return;
    if (typeof window === "undefined" || !("IntersectionObserver" in window)) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (
          entry?.isIntersecting &&
          stateRef.current.hasMore &&
          !stateRef.current.isLoading &&
          !stateRef.current.error
        ) {
          stateRef.current.onLoadMore();
        }
      },
      { root: null, rootMargin, threshold: 0.05 }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, [hasMore, isLoading, error, currentCount, rootMargin]);

  if (currentCount === 0 && !isLoading) return null;

  const defaultItemsMap: Record<string, string> = {
    vi: "mục",
    en: "items",
    ja: "件",
    ko: "개",
  };
  const resolvedItemName = itemName || defaultItemsMap[locale] || "mục";
  const resolvedLoadingText =
    loadingText ||
    (locale === "en"
      ? "Loading more..."
      : locale === "ja"
        ? "さらに読み込み中..."
        : locale === "ko"
          ? "더 불러오는 중..."
          : "Đang tải thêm...");
  const resolvedLoadMoreText =
    loadMoreText ||
    (locale === "en"
      ? "Load more"
      : locale === "ja"
        ? "さらに読み込む"
        : locale === "ko"
          ? "더 보기"
          : "Tải thêm");

  const displayTotal = totalElements ?? currentCount;
  const resolvedEndText =
    endText ||
    (locale === "en"
      ? `Showing all ${displayTotal} ${resolvedItemName}`
      : locale === "ja"
        ? `全 ${displayTotal} ${resolvedItemName}を表示しました`
        : locale === "ko"
          ? `전체 ${displayTotal} ${resolvedItemName} 표시 완료`
          : `Đã hiển thị tất cả ${displayTotal} ${resolvedItemName}`);

  return (
    <div className={cn("pt-6", className)}>
      {/* IntersectionObserver sentinel */}
      <div ref={sentinelRef} className="h-1 w-full" aria-hidden="true" />

      {error && hasMore ? (
        <div className="flex flex-col items-center justify-center gap-2.5 py-4 text-center">
          <p className="text-xs text-error">{error}</p>
          {onRetry && (
            <button
              type="button"
              onClick={onRetry}
              className="inline-flex items-center gap-1.5 rounded-full border border-border bg-surface px-4 py-1.5 text-xs font-semibold text-foreground hover:border-primary/40 hover:text-primary transition cursor-pointer shadow-xs"
            >
              <RotateCw className="h-3.5 w-3.5" />
              <span>Thử lại</span>
            </button>
          )}
        </div>
      ) : isLoading ? (
        <div className="flex items-center justify-center py-4">
          <div className="inline-flex items-center gap-2 rounded-full border border-border bg-surface px-4 py-2 text-xs font-medium text-text-muted shadow-xs">
            <Loader2 className="h-3.5 w-3.5 animate-spin text-primary" />
            <span>{resolvedLoadingText}</span>
          </div>
        </div>
      ) : hasMore ? (
        <div className="flex flex-col sm:flex-row items-center justify-center gap-3 py-3">
          {totalElements !== undefined && totalElements > 0 && (
            <span className="text-xs text-text-muted tabular-nums">
              {currentCount.toLocaleString("vi-VN")} / {totalElements.toLocaleString("vi-VN")} {resolvedItemName}
            </span>
          )}
          <button
            type="button"
            onClick={onLoadMore}
            className="inline-flex items-center gap-1.5 rounded-full border border-border bg-surface px-4 py-1.5 text-xs font-semibold text-foreground hover:border-primary/40 hover:text-primary transition cursor-pointer shadow-xs active:scale-95"
          >
            <span>{resolvedLoadMoreText}</span>
          </button>
        </div>
      ) : (
        <div className="flex items-center gap-4 py-3">
          <div className="h-px flex-1 bg-border" />
          <span className="text-xs font-medium text-text-muted whitespace-nowrap">
            {resolvedEndText}
          </span>
          <div className="h-px flex-1 bg-border" />
        </div>
      )}
    </div>
  );
}

export default InfiniteScrollPagination;
