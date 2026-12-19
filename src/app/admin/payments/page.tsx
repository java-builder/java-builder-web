"use client";

import { useState } from "react";
import {
  useAllPayments,
  useDeleteExpiredPayment,
  useDeleteAllExpiredPayments,
} from "@/hooks/usePayment";
import { PaymentSearchBar } from "@/components/admin/payments/PaymentSearchBar";
import { PaymentTableRow } from "@/components/admin/payments/PaymentTableRow";
import { PaymentMobileCard } from "@/components/admin/payments/PaymentMobileCard";
import { PaymentDetailModal } from "@/components/admin/payments/PaymentDetailModal";
import { AdminStatsGrid } from "@/components/admin/shared/AdminStatsGrid";
import { Pagination } from "@/components/ui/pagination";
import ConfirmModal from "@/components/ui/confirm-modal";
import { Button } from "@/components/ui/button";
import { PaymentDetailResponse, PaymentStatus } from "@/types/payment";
import {
  Trash2,
  CreditCard,
  RotateCcw,
  Download,
  Receipt,
  CheckCircle2,
  Clock,
  XCircle,
} from "lucide-react";
import { useResizableColumns, ResizableColumn } from "@/hooks/useResizableColumns";
import { toast } from "react-hot-toast";
import { isAxiosError } from "axios";
import { useI18n } from "@/contexts/I18nContext";
import { paymentApi } from "@/services/payment.service";
import { extractBlobErrorMessage } from "@/utils/fileDownload";

export default function PaymentsPage() {
  const { t } = useI18n();
  const [currentPage, setCurrentPage] = useState(1);
  const [orderCode, setOrderCode] = useState("");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [status, setStatus] = useState<PaymentStatus | "">("");
  const [selectedPayment, setSelectedPayment] = useState<PaymentDetailResponse | null>(null);
  const [isExporting, setIsExporting] = useState(false);

  // Delete modal state
  const [singleDeleteModal, setSingleDeleteModal] = useState<{
    isOpen: boolean;
    payment: PaymentDetailResponse | null;
  }>({
    isOpen: false,
    payment: null,
  });
  const [isBulkDeleteModalOpen, setIsBulkDeleteModalOpen] = useState(false);

  const { data, isLoading, refetch } = useAllPayments({
    page: currentPage,
    size: 10,
    orderCode: orderCode ? Number(orderCode) : undefined,
    startDate: startDate || undefined,
    endDate: endDate || undefined,
    status: status || undefined,
  });

  const { data: allCountData } = useAllPayments({ page: 1, size: 1 });
  const { data: successCountData } = useAllPayments({
    page: 1,
    size: 1,
    status: PaymentStatus.SUCCESS,
  });
  const { data: pendingCountData } = useAllPayments({
    page: 1,
    size: 1,
    status: PaymentStatus.PENDING,
  });
  const { data: expiredCountData } = useAllPayments({
    page: 1,
    size: 1,
    status: PaymentStatus.EXPIRED,
  });

  const deleteExpiredMutation = useDeleteExpiredPayment();
  const deleteAllExpiredMutation = useDeleteAllExpiredPayments();

  const handleClearFilters = () => {
    setOrderCode("");
    setStartDate("");
    setEndDate("");
    setStatus("");
    setCurrentPage(1);
  };

  const handleExportPayments = async () => {
    setIsExporting(true);
    try {
      await paymentApi.exportExcel({
        orderCode: orderCode ? Number(orderCode) : undefined,
        startDate: startDate || undefined,
        endDate: endDate || undefined,
        status: status || undefined,
      });
      toast.success(t("admin.payments.exportSuccess"));
    } catch (error: unknown) {
      const message = await extractBlobErrorMessage(error, t("admin.payments.exportError"));
      toast.error(message);
    } finally {
      setIsExporting(false);
    }
  };

  const handleConfirmSingleDelete = async () => {
    if (!singleDeleteModal.payment) return;
    try {
      await deleteExpiredMutation.mutateAsync(singleDeleteModal.payment.id);
      toast.success(t("admin.payments.deleteSuccess"));
      setSingleDeleteModal({ isOpen: false, payment: null });
      if (selectedPayment?.id === singleDeleteModal.payment.id) {
        setSelectedPayment(null);
      }
    } catch (error: unknown) {
      const message =
        isAxiosError<{ message?: string }>(error) && error.response?.data?.message
          ? error.response.data.message
          : "Xóa giao dịch thất bại";
      toast.error(message);
    }
  };

  const handleConfirmBulkDelete = async () => {
    try {
      const res = await deleteAllExpiredMutation.mutateAsync();
      const count = res.data ?? 0;
      toast.success(
        t("admin.payments.deleteAllSuccess").replace("{count}", String(count))
      );
      setIsBulkDeleteModalOpen(false);
    } catch (error: unknown) {
      const message =
        isAxiosError<{ message?: string }>(error) && error.response?.data?.message
          ? error.response.data.message
          : "Xóa toàn bộ giao dịch thất bại";
      toast.error(message);
    }
  };

  const payments = data?.data ?? [];
  const hasData = payments.length > 0;

  const columns: ResizableColumn[] = [
    { id: "orderCode", label: t("admin.payments.colOrderCode"), defaultWidth: 130, minWidth: 100 },
    { id: "user", label: t("admin.payments.colUser"), defaultWidth: 200, minWidth: 150 },
    { id: "product", label: t("admin.payments.colProduct"), defaultWidth: 220, minWidth: 150 },
    { id: "type", label: t("admin.payments.colType"), defaultWidth: 130, minWidth: 100 },
    { id: "amount", label: t("admin.payments.colAmount"), align: "right", defaultWidth: 140, minWidth: 110 },
    { id: "status", label: t("admin.payments.colStatus"), defaultWidth: 140, minWidth: 110 },
    { id: "createdAt", label: t("admin.payments.colCreatedAt"), defaultWidth: 160, minWidth: 130 },
    { id: "actions", label: t("admin.payments.colActions"), align: "right", defaultWidth: 90, minWidth: 80 },
  ];

  const {
    columnWidths,
    resizingColId,
    handleMouseDown,
    handleDoubleClick,
    resetAllWidths,
    isCustomized,
    totalTableWidth,
  } = useResizableColumns({
    storageKey: "admin_payments_table_column_widths_v1",
    columns,
  });

  return (
    <div className="space-y-4 p-4 sm:space-y-6 sm:p-6">
      {/* Header */}
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold text-foreground sm:text-2xl">
            {t("admin.payments.pageTitle")}
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            {t("admin.payments.pageSubtitle")}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          {isCustomized && (
            <button
              type="button"
              onClick={resetAllWidths}
              className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-dashed border-border px-2.5 text-xs font-medium text-muted-foreground hover:bg-muted/60 hover:text-foreground transition-colors cursor-pointer"
              title="Đặt lại độ rộng các cột về mặc định"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Đặt lại cột</span>
            </button>
          )}
          <Button
            variant="outline"
            size="sm"
            onClick={handleExportPayments}
            loading={isExporting}
            className="gap-1.5 h-9 rounded-lg cursor-pointer"
          >
            {!isExporting && <Download className="h-3.5 w-3.5" />}
            {t("admin.payments.exportExcelBtn")}
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={() => setIsBulkDeleteModalOpen(true)}
            className="gap-1.5 h-9 border-rose-200 text-rose-600 hover:bg-rose-50 hover:text-rose-700 dark:border-rose-900/40 dark:bg-rose-950/20 dark:text-rose-400 dark:hover:bg-rose-950/40 rounded-lg cursor-pointer"
          >
            <Trash2 className="h-3.5 w-3.5" />
            {t("admin.payments.deleteAllBtn")}
          </Button>
        </div>
      </div>

      {/* Unified KPI Stats */}
      <AdminStatsGrid
        isLoading={isLoading && !allCountData}
        items={[
          {
            label: "Tổng giao dịch",
            value: allCountData?.totalElements ?? data?.totalElements ?? 0,
            icon: Receipt,
            accent: "neutral",
            active: status === "",
            onClick: () => {
              setStatus("");
              setCurrentPage(1);
            },
          },
          {
            label: t("admin.payments.statusSuccess"),
            value: successCountData?.totalElements ?? 0,
            icon: CheckCircle2,
            accent: "emerald",
            active: status === PaymentStatus.SUCCESS,
            onClick: () => {
              setStatus(status === PaymentStatus.SUCCESS ? "" : PaymentStatus.SUCCESS);
              setCurrentPage(1);
            },
          },
          {
            label: t("admin.payments.statusPending"),
            value: pendingCountData?.totalElements ?? 0,
            icon: Clock,
            accent: "amber",
            active: status === PaymentStatus.PENDING,
            onClick: () => {
              setStatus(status === PaymentStatus.PENDING ? "" : PaymentStatus.PENDING);
              setCurrentPage(1);
            },
          },
          {
            label: t("admin.payments.statusExpired"),
            value: expiredCountData?.totalElements ?? 0,
            icon: XCircle,
            accent: "rose",
            active: status === PaymentStatus.EXPIRED,
            onClick: () => {
              setStatus(status === PaymentStatus.EXPIRED ? "" : PaymentStatus.EXPIRED);
              setCurrentPage(1);
            },
          },
        ]}
      />

      <PaymentSearchBar
        orderCode={orderCode}
        startDate={startDate}
        endDate={endDate}
        status={status}
        isLoading={isLoading}
        onOrderCodeChange={setOrderCode}
        onStartDateChange={setStartDate}
        onEndDateChange={setEndDate}
        onStatusChange={(value) => setStatus(value as PaymentStatus | "")}
        onRefresh={refetch}
        onClearFilters={handleClearFilters}
      />

      {/* Loading inline notice */}
      {isLoading && data && (
        <div className="flex items-center gap-2 rounded-xl border border-primary/15 bg-primary-soft px-3 py-2 text-sm text-primary dark:bg-orange-950/40 dark:text-orange-400">
          Đang cập nhật dữ liệu...
        </div>
      )}

      {/* Initial loading */}
      {isLoading && !data && (
        <div className="overflow-x-auto rounded-2xl border border-border bg-surface shadow-sm">
          <table className="w-full divide-y divide-border">
            <thead className="bg-background dark:bg-surface/60">
              <tr>
                {[1, 2, 3, 4, 5, 6].map((i) => (
                  <th key={i} className="px-6 py-3 text-left">
                    <div className="h-4 bg-muted rounded-md w-16" />
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-border bg-transparent">
              {[1, 2, 3, 4, 5].map((i) => (
                <tr key={i}>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="h-4 bg-muted rounded-md w-16" />
                  </td>
                  <td className="px-6 py-4">
                    <div className="h-4 bg-muted rounded-md w-36 mb-2" />
                    <div className="h-3 bg-muted rounded-md w-24" />
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="h-4 bg-muted rounded-md w-16" />
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="h-4 bg-muted rounded-md w-20" />
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="h-5 bg-muted rounded-md w-16" />
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="h-4 bg-muted rounded-md w-28" />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Empty state */}
      {!isLoading && !hasData && (
        <div className="rounded-2xl border border-border bg-surface p-10 text-center">
          <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-muted">
            <CreditCard className="h-6 w-6 text-muted-foreground" />
          </div>
          <p className="text-base font-semibold text-foreground">
            Không có giao dịch nào
          </p>
          <p className="mt-1 text-sm text-muted-foreground">
            Chưa có giao dịch thanh toán phù hợp với bộ lọc
          </p>
        </div>
      )}

      {/* Mobile cards (hiển thị < md) */}
      {hasData && (
        <div className="space-y-3 md:hidden">
          {payments.map((payment) => (
            <PaymentMobileCard
              key={payment.id}
              payment={payment}
              onClick={setSelectedPayment}
              onDelete={(p) => setSingleDeleteModal({ isOpen: true, payment: p })}
            />
          ))}
        </div>
      )}

      {/* Desktop table (hiển thị >= md) */}
      {hasData && (
        <div className="hidden overflow-hidden rounded-2xl border border-border bg-surface shadow-sm md:block">
          <div className="overflow-x-auto">
            <table
              className="w-full divide-y divide-border border-collapse text-left"
              style={{
                tableLayout: "fixed",
                minWidth: `${totalTableWidth}px`,
                width: "100%",
              }}
            >
              <colgroup>
                {columns.map((col) => (
                  <col
                    key={col.id}
                    style={{ width: `${columnWidths[col.id] || col.defaultWidth}px` }}
                  />
                ))}
              </colgroup>
              <thead className="bg-background dark:bg-surface/60">
                <tr>
                  {columns.map((col) => (
                    <th
                      key={col.id}
                      style={{ width: `${columnWidths[col.id] || col.defaultWidth}px` }}
                      className={`relative px-4 py-2.5 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground select-none overflow-visible ${
                        col.align === "right" ? "text-right" : "text-left"
                      }`}
                    >
                      <div className="truncate pr-2">{col.label}</div>

                      {/* Resizer handle (Excel-like drag bar) */}
                      <div
                        onMouseDown={(e) => handleMouseDown(col.id, e)}
                        onDoubleClick={() => handleDoubleClick(col.id)}
                        title="Kéo sang trái/phải để chỉnh độ rộng cột, nhấp đúp để đặt lại"
                        className={`absolute top-0 right-0 bottom-0 w-2.5 cursor-col-resize select-none touch-none z-10 flex items-center justify-center group/resizer hover:bg-accent/15 ${
                          resizingColId === col.id ? "bg-accent/20" : ""
                        }`}
                      >
                        <div
                          className={`h-4 w-[1px] transition-all duration-150 ${
                            resizingColId === col.id
                              ? "h-full bg-accent w-[2px]"
                              : "bg-border group-hover/resizer:h-full group-hover/resizer:bg-accent group-hover/resizer:w-[2px]"
                          }`}
                        />
                      </div>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-border bg-transparent">
                {payments.map((payment) => (
                  <PaymentTableRow
                    key={payment.id}
                    payment={payment}
                    onClick={setSelectedPayment}
                    onDelete={(p) => setSingleDeleteModal({ isOpen: true, payment: p })}
                  />
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Pagination */}
      {data && data.totalPages > 0 && hasData && (
        <Pagination
          currentPage={data.currentPage}
          totalPages={data.totalPages}
          totalElements={data.totalElements}
          pageSize={data.pageSize}
          onPageChange={setCurrentPage}
          itemName="giao dịch"
        />
      )}

      {selectedPayment && (
        <PaymentDetailModal
          payment={selectedPayment}
          onClose={() => setSelectedPayment(null)}
          onDelete={(p) => setSingleDeleteModal({ isOpen: true, payment: p })}
        />
      )}

      {/* Modal xác nhận xóa 1 giao dịch hết hạn */}
      <ConfirmModal
        isOpen={singleDeleteModal.isOpen}
        onClose={() => setSingleDeleteModal({ isOpen: false, payment: null })}
        onConfirm={handleConfirmSingleDelete}
        title={t("admin.payments.deleteSingleTitle")}
        message={t("admin.payments.deleteSingleConfirm").replace(
          "{code}",
          String(singleDeleteModal.payment?.paymentCode || "")
        )}
        confirmText="Xóa vĩnh viễn"
        cancelText="Hủy"
        type="danger"
        isLoading={deleteExpiredMutation.isPending}
      />

      {/* Modal xác nhận xóa toàn bộ giao dịch hết hạn */}
      <ConfirmModal
        isOpen={isBulkDeleteModalOpen}
        onClose={() => setIsBulkDeleteModalOpen(false)}
        onConfirm={handleConfirmBulkDelete}
        title={t("admin.payments.deleteAllTitle")}
        message={t("admin.payments.deleteAllConfirm")}
        confirmText="Xóa tất cả hết hạn"
        cancelText="Hủy"
        type="danger"
        isLoading={deleteAllExpiredMutation.isPending}
      />
    </div>
  );
}
