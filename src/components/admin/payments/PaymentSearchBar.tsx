"use client";

import { Hash, RotateCw, X } from "lucide-react";
import { PaymentStatus } from "@/types/payment";
import { Button } from "@/components/ui/button";
import { DateTimePicker } from "@/components/ui/date-time-picker";
import { FilterSelect, FilterOption } from "@/components/ui/select";
import { useI18n } from "@/contexts/I18nContext";

interface PaymentSearchBarProps {
  orderCode: string;
  startDate: string;
  endDate: string;
  status: string;
  isLoading: boolean;
  onOrderCodeChange: (value: string) => void;
  onStartDateChange: (value: string) => void;
  onEndDateChange: (value: string) => void;
  onStatusChange: (value: string) => void;
  onRefresh: () => void;
  onClearFilters: () => void;
}

export const PaymentSearchBar = ({
  orderCode,
  startDate,
  endDate,
  status,
  isLoading,
  onOrderCodeChange,
  onStartDateChange,
  onEndDateChange,
  onStatusChange,
  onRefresh,
  onClearFilters,
}: PaymentSearchBarProps) => {
  const { t } = useI18n();

  const statusOptions: FilterOption[] = [
    { value: "", label: t("admin.documents.filterAllTypes") },
    {
      value: PaymentStatus.SUCCESS,
      label: t("admin.payments.statusSuccess"),
      badge: <span className="h-2 w-2 rounded-full bg-emerald-500" />,
    },
    {
      value: PaymentStatus.PENDING,
      label: t("admin.payments.statusPending"),
      badge: <span className="h-2 w-2 rounded-full bg-amber-500" />,
    },
    {
      value: PaymentStatus.FAILED,
      label: t("admin.payments.statusFailed"),
      badge: <span className="h-2 w-2 rounded-full bg-rose-500" />,
    },
    {
      value: PaymentStatus.CANCELLED,
      label: t("admin.payments.statusCancelled"),
      badge: <span className="h-2 w-2 rounded-full bg-gray-400" />,
    },
    {
      value: PaymentStatus.EXPIRED,
      label: t("admin.payments.statusExpired"),
      badge: <span className="h-2 w-2 rounded-full bg-orange-500" />,
    },
  ];

  const hasFilters = Boolean(orderCode || startDate || endDate || status);

  return (
    <div className="relative z-20 flex flex-wrap items-center gap-2">
      {/* Order code */}
      <div className="relative w-full sm:w-44">
        <Hash className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted-foreground" />
        <input
          type="number"
          placeholder="Nhập mã đơn..."
          value={orderCode}
          onChange={(e) => onOrderCodeChange(e.target.value)}
          className="h-9 w-full rounded-xl border border-border bg-surface pl-8.5 pr-3 text-xs text-foreground placeholder:text-muted-foreground transition-colors focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/15"
        />
      </div>

      {/* Status */}
      <div className="w-full sm:w-44">
        <FilterSelect
          value={status}
          onChange={(val) => onStatusChange(String(val))}
          options={statusOptions}
          placeholder="Trạng thái"
          size="sm"
          className="!block"
          triggerClassName="!h-9 rounded-xl text-xs bg-surface border-border"
        />
      </div>

      {/* Start date */}
      <div className="w-full sm:w-44">
        <DateTimePicker
          value={startDate}
          onChange={onStartDateChange}
          placeholder="Từ ngày..."
          presetType="start"
        />
      </div>

      {/* End date */}
      <div className="w-full sm:w-44">
        <DateTimePicker
          value={endDate}
          onChange={onEndDateChange}
          placeholder="Đến ngày..."
          align="right"
          presetType="end"
        />
      </div>

      {/* Actions */}
      <div className="flex items-center gap-2 ml-auto">
        {hasFilters && (
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={onClearFilters}
            className="h-9 gap-1.5 rounded-xl border-border bg-surface text-xs text-muted-foreground hover:bg-muted hover:text-foreground cursor-pointer"
          >
            <X className="h-3.5 w-3.5" />
            {t("admin.payments.clearFilters")}
          </Button>
        )}
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={onRefresh}
          disabled={isLoading}
          className="h-9 gap-1.5 rounded-xl border-border bg-surface text-xs cursor-pointer"
        >
          <RotateCw className={`h-3.5 w-3.5 ${isLoading ? "animate-spin" : ""}`} />
          {t("admin.questionContributions.refreshBtn")}
        </Button>
      </div>
    </div>
  );
};
