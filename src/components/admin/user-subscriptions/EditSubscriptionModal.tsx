"use client";

import { useEffect, useMemo } from "react";
import { Calendar, X } from "lucide-react";
import type { UserSubscription } from "@/types/user-subscription";
import { Button } from "@/components/ui/button";
import { FilterSelect } from "@/components/ui/select";
import type { SubscriptionStatus } from "./helpers";

interface EditSubscriptionModalProps {
  subscription: UserSubscription | null;
  startDate: string;
  endDate: string;
  status: SubscriptionStatus;
  isSaving: boolean;
  onStartDateChange: (value: string) => void;
  onEndDateChange: (value: string) => void;
  onStatusChange: (value: SubscriptionStatus) => void;
  onSubmit: () => void;
  onClose: () => void;
}

const STATUS_OPTIONS: { value: SubscriptionStatus; label: string }[] = [
  { value: "ACTIVE", label: "Đang hoạt động" },
  { value: "EXPIRED", label: "Hết hạn" },
  { value: "CANCELLED", label: "Đã hủy" },
];

export default function EditSubscriptionModal({
  subscription,
  startDate,
  endDate,
  status,
  isSaving,
  onStartDateChange,
  onEndDateChange,
  onStatusChange,
  onSubmit,
  onClose,
}: EditSubscriptionModalProps) {
  const isOpen = Boolean(subscription);

  useEffect(() => {
    if (!isOpen) return;
    const original = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = original;
    };
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen) return;
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === "Escape" && !isSaving) onClose();
    };
    window.addEventListener("keydown", handleEsc);
    return () => window.removeEventListener("keydown", handleEsc);
  }, [isOpen, onClose, isSaving]);

  const dateRangeError = useMemo(() => {
    if (!startDate || !endDate) return null;
    const start = new Date(startDate);
    const end = new Date(endDate);
    if (isNaN(start.getTime()) || isNaN(end.getTime())) {
      return "Định dạng ngày không hợp lệ";
    }
    if (end.getTime() <= start.getTime()) {
      return "Ngày kết thúc phải sau ngày bắt đầu";
    }
    return null;
  }, [startDate, endDate]);

  if (!subscription) return null;

  const isDisabled = !startDate || !endDate || Boolean(dateRangeError) || isSaving;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-gray-900/40 p-4 backdrop-blur-sm"
      onClick={() => {
        if (!isSaving) onClose();
      }}
    >
      <div
        className="relative w-full max-w-md"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="overflow-hidden rounded-2xl border border-border bg-surface shadow-2xl">
          {/* Header */}
          <div className="flex items-start justify-between gap-4 border-b border-border px-5 py-4">
            <div className="min-w-0">
              <h2 className="text-base font-semibold text-foreground">
                Cập nhật Subscription
              </h2>
              <p className="mt-0.5 truncate text-xs text-muted-foreground">
                {subscription.username} ({subscription.email}) — {subscription.planName}
              </p>
            </div>
            <button
              type="button"
              onClick={onClose}
              disabled={isSaving}
              aria-label="Đóng"
              className="-mr-1 -mt-1 flex h-7 w-7 flex-shrink-0 items-center justify-center rounded-lg text-muted-foreground transition hover:bg-muted hover:text-foreground disabled:opacity-50"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          {/* Body */}
          <div className="space-y-4 px-5 py-5">
            <div>
              <label className="mb-1.5 block text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                Ngày bắt đầu
              </label>
              <div className="relative">
                <Calendar className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-gray-400" />
                <input
                  type="datetime-local"
                  value={startDate}
                  onChange={(e) => onStartDateChange(e.target.value)}
                  className="block w-full rounded-xl border border-border bg-background py-2 pl-8 pr-3 text-sm text-foreground transition focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
                />
              </div>
            </div>

            <div>
              <label className="mb-1.5 block text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                Ngày kết thúc
              </label>
              <div className="relative">
                <Calendar className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-gray-400" />
                <input
                  type="datetime-local"
                  value={endDate}
                  onChange={(e) => onEndDateChange(e.target.value)}
                  className="block w-full rounded-xl border border-border bg-background py-2 pl-8 pr-3 text-sm text-foreground transition focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
                />
              </div>
              {dateRangeError && (
                <p className="mt-1.5 text-xs font-medium text-rose-600 dark:text-rose-400">
                  {dateRangeError}
                </p>
              )}
            </div>

            <div>
              <label className="mb-1.5 block text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                Trạng thái
              </label>
              <FilterSelect
                value={status}
                onChange={(val) => onStatusChange(val as SubscriptionStatus)}
                options={STATUS_OPTIONS}
                placeholder="Chọn trạng thái..."
              />
            </div>
          </div>

          {/* Footer */}
          <div className="flex items-center justify-end gap-2 border-t border-border bg-muted/20 dark:bg-surface px-5 py-3">
            <Button
              type="button"
              variant="outline"
              onClick={onClose}
              disabled={isSaving}
              className="rounded-full cursor-pointer"
            >
              Hủy
            </Button>
            <Button
              type="button"
              variant="accent"
              onClick={onSubmit}
              disabled={isDisabled}
              className="rounded-full cursor-pointer"
            >
              {isSaving ? "Đang lưu..." : "Lưu thay đổi"}
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
