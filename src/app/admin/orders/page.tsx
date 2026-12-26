"use client";

import { useState } from "react";
import Image from "next/image";
import {
  ReceiptText,
  Hash,
  Eye,
  CheckCircle2,
  Clock,
  XCircle,
  RotateCw,
  Tag,
  X,
  BookOpen,
  Flame,
  Crown,
  Trash2,
} from "lucide-react";
import { toast } from "react-hot-toast";
import {
  useAllOrders,
  useCleanupInactiveOrders,
  useDeleteInactiveOrder,
} from "@/hooks/useOrder";
import { useConfirm } from "@/hooks/useConfirm";
import { getErrorMessage } from "@/utils/apiError";
import { OrderDetailResponse, OrderItemType, OrderStatus } from "@/types/order";
import { AdminStatsGrid } from "@/components/admin/shared/AdminStatsGrid";
import { Pagination } from "@/components/ui/pagination";
import { Button } from "@/components/ui/button";
import { FilterSelect, FilterOption } from "@/components/ui/select";

const formatVnd = (amount: number) =>
  new Intl.NumberFormat("vi-VN").format(Math.round(amount)) + "đ";

const formatDateTime = (iso?: string | null) => {
  if (!iso) return "—";
  return new Date(iso).toLocaleString("vi-VN", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
};

const ITEM_TYPE_LABEL: Record<OrderItemType, string> = {
  [OrderItemType.COURSE]: "Khóa học",
  [OrderItemType.CHALLENGE]: "Thử thách",
  [OrderItemType.SUBSCRIPTION]: "Gói hội viên",
};

const STATUS_CONFIG: Record<
  OrderStatus,
  { label: string; badgeClass: string; dotClass: string }
> = {
  [OrderStatus.PAID]: {
    label: "Đã thanh toán",
    badgeClass:
      "bg-emerald-50 text-emerald-700 ring-emerald-200 dark:bg-emerald-900/30 dark:text-emerald-400 dark:ring-emerald-800",
    dotClass: "bg-emerald-500",
  },
  [OrderStatus.PENDING]: {
    label: "Chờ thanh toán",
    badgeClass:
      "bg-amber-50 text-amber-700 ring-amber-200 dark:bg-amber-900/30 dark:text-amber-400 dark:ring-amber-800",
    dotClass: "bg-amber-500",
  },
  [OrderStatus.CANCELLED]: {
    label: "Đã hủy",
    badgeClass:
      "bg-gray-100 text-gray-600 ring-gray-200 dark:bg-gray-800 dark:text-gray-400 dark:ring-gray-700",
    dotClass: "bg-gray-400",
  },
  [OrderStatus.EXPIRED]: {
    label: "Hết hạn",
    badgeClass:
      "bg-rose-50 text-rose-700 ring-rose-200 dark:bg-rose-900/30 dark:text-rose-400 dark:ring-rose-800",
    dotClass: "bg-rose-500",
  },
  [OrderStatus.REFUNDED]: {
    label: "Đã hoàn tiền",
    badgeClass:
      "bg-sky-50 text-sky-700 ring-sky-200 dark:bg-sky-900/30 dark:text-sky-400 dark:ring-sky-800",
    dotClass: "bg-sky-500",
  },
};

const STATUS_OPTIONS: FilterOption[] = [
  { value: "", label: "Tất cả trạng thái" },
  {
    value: OrderStatus.PAID,
    label: "Đã thanh toán",
    badge: <span className="h-2 w-2 rounded-full bg-emerald-500" />,
  },
  {
    value: OrderStatus.PENDING,
    label: "Chờ thanh toán",
    badge: <span className="h-2 w-2 rounded-full bg-amber-500" />,
  },
  {
    value: OrderStatus.CANCELLED,
    label: "Đã hủy",
    badge: <span className="h-2 w-2 rounded-full bg-gray-400" />,
  },
  {
    value: OrderStatus.EXPIRED,
    label: "Hết hạn",
    badge: <span className="h-2 w-2 rounded-full bg-rose-500" />,
  },
  {
    value: OrderStatus.REFUNDED,
    label: "Đã hoàn tiền",
    badge: <span className="h-2 w-2 rounded-full bg-sky-500" />,
  },
];

export default function AdminOrdersPage() {
  const [page, setPage] = useState(1);
  const [orderCode, setOrderCode] = useState("");
  const [status, setStatus] = useState<OrderStatus | "">("");
  const [selectedOrder, setSelectedOrder] = useState<OrderDetailResponse | null>(null);
  const { confirm } = useConfirm();
  const cleanupMutation = useCleanupInactiveOrders();
  const deleteOrderMutation = useDeleteInactiveOrder();

  const { data, isLoading, refetch } = useAllOrders({
    page,
    size: 10,
    orderCode: orderCode.trim() || undefined,
    status: status || undefined,
  });

  const { data: allCountData } = useAllOrders({ page: 1, size: 1 });
  const { data: paidCountData } = useAllOrders({
    page: 1,
    size: 1,
    status: OrderStatus.PAID,
  });
  const { data: pendingCountData } = useAllOrders({
    page: 1,
    size: 1,
    status: OrderStatus.PENDING,
  });
  const { data: expiredCountData } = useAllOrders({
    page: 1,
    size: 1,
    status: OrderStatus.EXPIRED,
  });

  const handleClearFilters = () => {
    setOrderCode("");
    setStatus("");
    setPage(1);
  };

  const handleCleanupInactive = () => {
    confirm(
      async () => {
        try {
          const res = await cleanupMutation.mutateAsync();
          const count = res.data ?? 0;
          toast.success(
            count > 0
              ? `Đã dọn dẹp ${count} đơn hàng hết hạn / đã hủy`
              : "Không có đơn hàng nào cần dọn dẹp"
          );
          refetch();
        } catch (error) {
          toast.error(getErrorMessage(error, "Không thể dọn dẹp đơn hàng"));
        }
      },
      {
        title: "Dọn dẹp đơn hàng hết hạn & đã hủy",
        message:
          "Thao tác này sẽ xóa vĩnh viễn toàn bộ đơn hàng có trạng thái Hết hạn hoặc Đã hủy cùng các giao dịch liên kết. Không ảnh hưởng đến đơn Đã thanh toán.",
        confirmText: "Dọn dẹp ngay",
        type: "danger",
      }
    );
  };

  const handleDeleteOrder = (order: OrderDetailResponse) => {
    confirm(
      async () => {
        try {
          await deleteOrderMutation.mutateAsync(order.id);
          toast.success(`Đã xóa đơn hàng ${order.orderCode}`);
          refetch();
        } catch (error) {
          toast.error(getErrorMessage(error, "Không thể xóa đơn hàng"));
        }
      },
      {
        title: `Xóa đơn hàng ${order.orderCode}`,
        message: "Đơn hàng này và giao dịch liên kết sẽ bị xóa vĩnh viễn.",
        confirmText: "Xóa đơn",
        type: "danger",
      }
    );
  };

  const orders = data?.data ?? [];
  const hasData = orders.length > 0;
  const hasFilters = Boolean(orderCode || status);

  return (
    <div className="space-y-4 p-4 sm:space-y-6 sm:p-6">
      {/* Header */}
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold text-foreground sm:text-2xl">
            Quản lý đơn hàng
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Theo dõi toàn bộ đơn hàng, sản phẩm đã mua và mã giảm giá đã áp dụng
          </p>
        </div>

        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={handleCleanupInactive}
          disabled={cleanupMutation.isPending}
          className="h-9 rounded-xl border-rose-200 text-rose-600 hover:bg-rose-50 hover:text-rose-700 dark:border-rose-900/50 dark:text-rose-400 dark:hover:bg-rose-950/30 gap-1.5 cursor-pointer"
        >
          <Trash2 className="w-3.5 h-3.5" />
          <span>Dọn dẹp đơn hết hạn / đã hủy</span>
        </Button>
      </div>

      {/* Unified KPI Stats */}
      <AdminStatsGrid
        isLoading={isLoading && !allCountData}
        items={[
          {
            label: "Tổng đơn hàng",
            value: allCountData?.totalElements ?? data?.totalElements ?? 0,
            icon: ReceiptText,
            accent: "neutral",
            active: status === "",
            onClick: () => {
              setStatus("");
              setPage(1);
            },
          },
          {
            label: "Đã thanh toán",
            value: paidCountData?.totalElements ?? 0,
            icon: CheckCircle2,
            accent: "emerald",
            active: status === OrderStatus.PAID,
            onClick: () => {
              setStatus(status === OrderStatus.PAID ? "" : OrderStatus.PAID);
              setPage(1);
            },
          },
          {
            label: "Chờ thanh toán",
            value: pendingCountData?.totalElements ?? 0,
            icon: Clock,
            accent: "amber",
            active: status === OrderStatus.PENDING,
            onClick: () => {
              setStatus(status === OrderStatus.PENDING ? "" : OrderStatus.PENDING);
              setPage(1);
            },
          },
          {
            label: "Hết hạn",
            value: expiredCountData?.totalElements ?? 0,
            icon: XCircle,
            accent: "rose",
            active: status === OrderStatus.EXPIRED,
            onClick: () => {
              setStatus(status === OrderStatus.EXPIRED ? "" : OrderStatus.EXPIRED);
              setPage(1);
            },
          },
        ]}
      />

      {/* Filter Bar (matches PaymentSearchBar) */}
      <search className="relative z-20 flex flex-wrap items-center gap-2">
        <div className="relative w-full sm:w-56">
          <Hash className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted-foreground" />
          <input
            type="search"
            value={orderCode}
            onChange={(e) => {
              setOrderCode(e.target.value);
              setPage(1);
            }}
            placeholder="Nhập mã đơn (ORD-...)..."
            aria-label="Tìm theo mã đơn hàng"
            className="h-9 w-full rounded-xl border border-border bg-surface pl-8.5 pr-3 text-xs text-foreground placeholder:text-muted-foreground transition-colors focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/15"
          />
        </div>

        <div className="w-full sm:w-44">
          <FilterSelect
            value={status}
            onChange={(val) => {
              setStatus(String(val) as OrderStatus | "");
              setPage(1);
            }}
            options={STATUS_OPTIONS}
            placeholder="Trạng thái"
            size="sm"
            className="!block"
            triggerClassName="!h-9 rounded-xl text-xs bg-surface border-border"
          />
        </div>

        <div className="flex items-center gap-2 ml-auto">
          {hasFilters && (
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={handleClearFilters}
              className="h-9 gap-1.5 rounded-xl border-border bg-surface text-xs text-muted-foreground hover:bg-muted hover:text-foreground cursor-pointer"
            >
              <X className="h-3.5 w-3.5" />
              Xóa lọc
            </Button>
          )}
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => refetch()}
            disabled={isLoading}
            className="h-9 gap-1.5 rounded-xl border-border bg-surface text-xs cursor-pointer"
          >
            <RotateCw className={`h-3.5 w-3.5 ${isLoading ? "animate-spin" : ""}`} />
            Làm mới
          </Button>
        </div>
      </search>

      {/* Loading inline notice */}
      {isLoading && data && (
        <div className="flex items-center gap-2 rounded-xl border border-primary/15 bg-primary-soft px-3 py-2 text-sm text-primary dark:bg-orange-950/40 dark:text-orange-400">
          Đang cập nhật dữ liệu...
        </div>
      )}

      {/* Initial loading skeleton */}
      {isLoading && !data && (
        <div className="overflow-x-auto rounded-2xl border border-border bg-surface shadow-sm">
          <table className="w-full divide-y divide-border">
            <thead className="bg-background dark:bg-surface/60">
              <tr>
                {[1, 2, 3, 4, 5, 6].map((i) => (
                  <th key={i} className="px-4 py-3 text-left">
                    <div className="h-3.5 bg-muted rounded-md w-20" />
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-border bg-transparent">
              {[1, 2, 3, 4, 5].map((i) => (
                <tr key={i}>
                  <td className="px-4 py-3.5"><div className="h-4 bg-muted rounded-md w-28" /></td>
                  <td className="px-4 py-3.5">
                    <div className="h-4 bg-muted rounded-md w-28 mb-1.5" />
                    <div className="h-3 bg-muted rounded-md w-36" />
                  </td>
                  <td className="px-4 py-3.5"><div className="h-4 bg-muted rounded-md w-36" /></td>
                  <td className="px-4 py-3.5"><div className="h-4 bg-muted rounded-md w-20" /></td>
                  <td className="px-4 py-3.5"><div className="h-5 bg-muted rounded-full w-24" /></td>
                  <td className="px-4 py-3.5"><div className="h-4 bg-muted rounded-md w-28" /></td>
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
            <ReceiptText className="h-6 w-6 text-muted-foreground" />
          </div>
          <p className="text-base font-semibold text-foreground">
            Không có đơn hàng nào
          </p>
          <p className="mt-1 text-sm text-muted-foreground">
            Chưa có đơn hàng phù hợp với bộ lọc hiện tại
          </p>
        </div>
      )}

      {/* Mobile cards (< md) */}
      {hasData && (
        <div className="space-y-3 md:hidden">
          {orders.map((order) => {
            const cfg = STATUS_CONFIG[order.status] || STATUS_CONFIG[OrderStatus.PENDING];
            return (
              <div
                key={order.id}
                onClick={() => setSelectedOrder(order)}
                className="rounded-2xl border border-border bg-surface p-4 shadow-xs space-y-2.5 cursor-pointer hover:border-primary/40 transition-colors"
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <p className="font-mono text-xs font-bold text-foreground">{order.orderCode}</p>
                    <p className="text-xs text-muted-foreground">{order.username} • {order.userEmail}</p>
                  </div>
                  <span
                    className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-medium ring-1 ring-inset ${cfg.badgeClass}`}
                  >
                    <span className={`h-1.5 w-1.5 rounded-full ${cfg.dotClass}`} />
                    {cfg.label}
                  </span>
                </div>

                <p className="text-xs font-medium text-foreground line-clamp-1">
                  {order.items[0]?.itemTitle || "—"}
                  {order.items.length > 1 ? ` (+${order.items.length - 1})` : ""}
                </p>

                <div className="flex items-center justify-between pt-2 border-t border-border/60 text-xs">
                  <span className="text-muted-foreground">{formatDateTime(order.createdAt)}</span>
                  <span className="font-bold tabular-nums text-primary">
                    {formatVnd(order.finalAmount)}
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Desktop Table (>= md, matches admin/payments) */}
      {hasData && (
        <div className="hidden overflow-hidden rounded-2xl border border-border bg-surface shadow-sm md:block">
          <div tabIndex={0} role="region" aria-label="Danh sách đơn hàng" className="overflow-x-auto">
            <table className="w-full divide-y divide-border border-collapse text-left">
              <thead className="bg-background dark:bg-surface/60">
                <tr>
                  <th scope="col" className="px-4 py-2.5 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                    Mã đơn
                  </th>
                  <th scope="col" className="px-4 py-2.5 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                    Học viên
                  </th>
                  <th scope="col" className="px-4 py-2.5 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                    Sản phẩm
                  </th>
                  <th scope="col" className="px-4 py-2.5 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                    Coupon
                  </th>
                  <th scope="col" className="px-4 py-2.5 text-right text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                    Thành tiền
                  </th>
                  <th scope="col" className="px-4 py-2.5 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                    Trạng thái
                  </th>
                  <th scope="col" className="px-4 py-2.5 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                    Ngày tạo
                  </th>
                  <th scope="col" className="px-4 py-2.5 text-right text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                    Chi tiết
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border bg-transparent">
                {orders.map((order) => {
                  const cfg = STATUS_CONFIG[order.status] || STATUS_CONFIG[OrderStatus.PENDING];
                  return (
                    <tr
                      key={order.id}
                      onClick={() => setSelectedOrder(order)}
                      className="cursor-pointer transition-colors hover:bg-muted/40"
                    >
                      <td className="px-4 py-3 whitespace-nowrap">
                        <span className="font-mono text-xs font-semibold text-foreground">
                          {order.orderCode}
                        </span>
                      </td>
                      <td className="px-4 py-3">
                        <p className="text-xs font-medium text-foreground">{order.username}</p>
                        <p className="text-[11px] text-muted-foreground">{order.userEmail}</p>
                      </td>
                      <td className="px-4 py-3">
                        <p className="text-xs font-medium text-foreground line-clamp-1 max-w-[220px]">
                          {order.items[0]?.itemTitle || "—"}
                        </p>
                        {order.items.length > 1 && (
                          <span className="text-[11px] text-muted-foreground">
                            +{order.items.length - 1} sản phẩm khác
                          </span>
                        )}
                      </td>
                      <td className="px-4 py-3 whitespace-nowrap">
                        {order.couponCode ? (
                          <span className="inline-flex items-center gap-1 rounded-md bg-emerald-50 px-2 py-0.5 font-mono text-[11px] font-semibold text-emerald-700 ring-1 ring-inset ring-emerald-200 dark:bg-emerald-900/30 dark:text-emerald-400 dark:ring-emerald-800">
                            <Tag className="w-3 h-3" />
                            {order.couponCode}
                          </span>
                        ) : (
                          <span className="text-xs text-muted-foreground">—</span>
                        )}
                      </td>
                      <td className="px-4 py-3 whitespace-nowrap text-right">
                        <p className="text-xs font-bold tabular-nums text-foreground">
                          {formatVnd(order.finalAmount)}
                        </p>
                        {order.discountAmount > 0 && (
                          <p className="text-[10px] tabular-nums text-muted-foreground line-through">
                            {formatVnd(order.originalAmount)}
                          </p>
                        )}
                      </td>
                      <td className="px-4 py-3 whitespace-nowrap">
                        <span
                          className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-[11px] font-medium ring-1 ring-inset ${cfg.badgeClass}`}
                        >
                          <span className={`h-1.5 w-1.5 rounded-full ${cfg.dotClass}`} />
                          {cfg.label}
                        </span>
                      </td>
                      <td className="px-4 py-3 whitespace-nowrap text-xs text-muted-foreground">
                        {formatDateTime(order.createdAt)}
                      </td>
                      <td className="px-4 py-3 whitespace-nowrap text-right">
                        <div className="inline-flex items-center justify-end gap-1">
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              setSelectedOrder(order);
                            }}
                            aria-label={`Xem chi tiết đơn ${order.orderCode}`}
                            className="p-1.5 rounded-lg text-muted-foreground hover:text-primary hover:bg-primary/10 transition-colors cursor-pointer"
                          >
                            <Eye className="w-3.5 h-3.5" />
                          </button>
                          {(order.status === OrderStatus.EXPIRED ||
                            order.status === OrderStatus.CANCELLED) && (
                              <button
                                type="button"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  handleDeleteOrder(order);
                                }}
                                aria-label={`Xóa đơn ${order.orderCode}`}
                                className="p-1.5 rounded-lg text-muted-foreground hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/30 transition-colors cursor-pointer"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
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
          onPageChange={setPage}
          itemName="đơn hàng"
        />
      )}

      {/* Order Detail Modal */}
      {selectedOrder && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-gray-950/40 p-4 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          aria-label={`Chi tiết đơn hàng ${selectedOrder.orderCode}`}
          onClick={() => setSelectedOrder(null)}
        >
          <div
            className="relative w-full max-w-lg rounded-2xl border border-border bg-surface shadow-2xl overflow-hidden animate-in fade-in zoom-in-95 duration-200"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between px-5 py-4 border-b border-border">
              <div>
                <h2 className="text-sm font-bold font-mono text-foreground">
                  {selectedOrder.orderCode}
                </h2>
                <p className="text-xs text-muted-foreground">
                  {selectedOrder.username} ({selectedOrder.userEmail})
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSelectedOrder(null)}
                aria-label="Đóng"
                className="p-1.5 rounded-lg text-muted-foreground hover:text-foreground hover:bg-muted cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-5 space-y-4">
              <div className="rounded-xl border border-border divide-y divide-border/70">
                {selectedOrder.items.map((item) => (
                  <div
                    key={item.id}
                    className="flex items-center justify-between gap-3 px-3.5 py-2.5 text-xs"
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <div className="relative h-9 w-14 shrink-0 overflow-hidden rounded-md border border-border/70 bg-muted flex items-center justify-center">
                        {item.itemThumbnailUrl ? (
                          <Image
                            src={item.itemThumbnailUrl}
                            alt={item.itemTitle}
                            fill
                            sizes="56px"
                            className="object-cover"
                          />
                        ) : item.itemType === OrderItemType.CHALLENGE ? (
                          <Flame className="h-3.5 w-3.5 text-amber-500" />
                        ) : item.itemType === OrderItemType.SUBSCRIPTION ? (
                          <Crown className="h-3.5 w-3.5 text-amber-500" />
                        ) : (
                          <BookOpen className="h-3.5 w-3.5 text-primary" />
                        )}
                      </div>
                      <div className="min-w-0">
                        <span className="text-[10px] font-semibold uppercase text-muted-foreground">
                          {ITEM_TYPE_LABEL[item.itemType] || item.itemType}
                        </span>
                        <p className="font-semibold text-foreground truncate">{item.itemTitle}</p>
                      </div>
                    </div>
                    <span className="font-bold tabular-nums text-foreground shrink-0">
                      {formatVnd(item.unitPrice)}
                    </span>
                  </div>
                ))}
              </div>

              <div className="rounded-xl border border-border bg-muted/30 p-3.5 space-y-1.5 text-xs">
                <div className="flex justify-between text-muted-foreground">
                  <span>Giá gốc</span>
                  <span className="tabular-nums text-foreground">
                    {formatVnd(selectedOrder.originalAmount)}
                  </span>
                </div>
                {selectedOrder.discountAmount > 0 && (
                  <div className="flex justify-between text-emerald-600 dark:text-emerald-400">
                    <span>Giảm giá ({selectedOrder.couponCode})</span>
                    <span className="font-semibold tabular-nums">
                      -{formatVnd(selectedOrder.discountAmount)}
                    </span>
                  </div>
                )}
                <div className="flex justify-between pt-2 border-t border-border/70 text-sm font-bold">
                  <span className="text-foreground">Thành tiền</span>
                  <span className="tabular-nums text-primary">
                    {formatVnd(selectedOrder.finalAmount)}
                  </span>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3 text-xs text-muted-foreground">
                <div>
                  <span className="block text-[10px] uppercase">Ngày tạo</span>
                  <span className="text-foreground font-medium">
                    {formatDateTime(selectedOrder.createdAt)}
                  </span>
                </div>
                <div>
                  <span className="block text-[10px] uppercase">Thanh toán lúc</span>
                  <span className="text-foreground font-medium">
                    {formatDateTime(selectedOrder.paidAt)}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
