"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import {
  Clock,
  CheckCircle2,
  XCircle,
  Ban,
  CreditCard,
  Tag,
  ShoppingBag,
  RotateCcw,
  Search,
  X,
  Copy,
  Check,
  ArrowRight,
  BookOpen,
  Flame,
  Crown,
  PlayCircle,
} from "lucide-react";
import { toast } from "react-hot-toast";
import { useMyOrders, useCancelOrder } from "@/hooks/useOrder";
import { paymentApi } from "@/services/payment.service";
import { OrderDetailResponse, OrderItemType, OrderStatus } from "@/types/order";
import { CreatePaymentResponse } from "@/types/payment";
import PaymentModal from "@/components/courses/PaymentModal";
import ConfirmModal from "@/components/ui/confirm-modal";
import { Pagination } from "@/components/ui/pagination";
import { getErrorMessage } from "@/utils/apiError";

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

const formatTimeOnly = (iso?: string | null) => {
  if (!iso) return "";
  return new Date(iso).toLocaleTimeString("vi-VN", {
    hour: "2-digit",
    minute: "2-digit",
  });
};

const ITEM_TYPE_LABEL: Record<OrderItemType, string> = {
  [OrderItemType.COURSE]: "Khóa học",
  [OrderItemType.CHALLENGE]: "Thử thách thực chiến",
  [OrderItemType.SUBSCRIPTION]: "Gói hội viên Premium",
};

const STATUS_CONFIG: Record<
  OrderStatus,
  { label: string; badgeClass: string; icon: typeof CheckCircle2 }
> = {
  [OrderStatus.PAID]: {
    label: "Hoàn thành",
    badgeClass:
      "bg-emerald-50 text-emerald-700 ring-emerald-200 dark:bg-emerald-950/50 dark:text-emerald-400 dark:ring-emerald-800/70",
    icon: CheckCircle2,
  },
  [OrderStatus.PENDING]: {
    label: "Chờ thanh toán",
    badgeClass:
      "bg-amber-50 text-amber-700 ring-amber-200 dark:bg-amber-950/50 dark:text-amber-400 dark:ring-amber-800/70",
    icon: Clock,
  },
  [OrderStatus.CANCELLED]: {
    label: "Đã hủy",
    badgeClass:
      "bg-slate-100 text-slate-600 ring-slate-200 dark:bg-slate-800 dark:text-slate-400 dark:ring-slate-700",
    icon: Ban,
  },
  [OrderStatus.EXPIRED]: {
    label: "Hết hạn",
    badgeClass:
      "bg-rose-50 text-rose-600 ring-rose-200 dark:bg-rose-950/50 dark:text-rose-400 dark:ring-rose-800/70",
    icon: XCircle,
  },
  [OrderStatus.REFUNDED]: {
    label: "Đã hoàn tiền",
    badgeClass:
      "bg-sky-50 text-sky-700 ring-sky-200 dark:bg-sky-950/50 dark:text-sky-400 dark:ring-sky-800/70",
    icon: RotateCcw,
  },
};

type StatusTab = "ALL" | "PENDING" | "PAID" | "CANCELLED_OR_EXPIRED";

function OrderItemThumb({
  thumbnailUrl,
  title,
  itemType,
}: {
  thumbnailUrl?: string | null;
  title: string;
  itemType: OrderItemType;
}) {
  const [imgError, setImgError] = useState(false);

  if (thumbnailUrl && !imgError) {
    return (
      <div className="relative h-14 w-24 shrink-0 overflow-hidden rounded-xl border border-border/70 bg-muted">
        <Image
          src={thumbnailUrl}
          alt={title}
          fill
          sizes="96px"
          className="object-cover"
          onError={() => setImgError(true)}
        />
      </div>
    );
  }

  if (itemType === OrderItemType.CHALLENGE) {
    return (
      <div className="flex h-14 w-24 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-orange-500 to-amber-500 text-white shadow-2xs">
        <Flame className="h-5 w-5" />
      </div>
    );
  }

  if (itemType === OrderItemType.SUBSCRIPTION) {
    return (
      <div className="flex h-14 w-24 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-amber-500 to-yellow-500 text-white shadow-2xs">
        <Crown className="h-5 w-5" />
      </div>
    );
  }

  return (
    <div className="flex h-14 w-24 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-slate-800 to-slate-950 text-white shadow-2xs">
      <BookOpen className="h-5 w-5 text-[#FF5A1F]" />
    </div>
  );
}

export default function MyOrdersClient() {
  const [page, setPage] = useState(1);
  const [activeTab, setActiveTab] = useState<StatusTab>("ALL");
  const [searchQuery, setSearchQuery] = useState("");
  const [copiedCode, setCopiedCode] = useState<string | null>(null);

  const { data, isLoading, refetch } = useMyOrders(page, 10);
  const cancelOrderMutation = useCancelOrder();

  const [cancelTarget, setCancelTarget] = useState<OrderDetailResponse | null>(null);
  const [paymentModal, setPaymentModal] = useState<{
    isOpen: boolean;
    isLoading: boolean;
    data: CreatePaymentResponse | null;
    title: string;
  }>({
    isOpen: false,
    isLoading: false,
    data: null,
    title: "",
  });

  const orders = useMemo(() => data?.data ?? [], [data?.data]);

  const counts = useMemo(() => {
    const pending = orders.filter((o) => o.status === OrderStatus.PENDING).length;
    const paid = orders.filter((o) => o.status === OrderStatus.PAID).length;
    const other = orders.length - pending - paid;
    return { all: orders.length, pending, paid, other };
  }, [orders]);

  const filteredOrders = useMemo(() => {
    return orders.filter((order) => {
      const matchesTab =
        activeTab === "ALL"
          ? true
          : activeTab === "PENDING"
            ? order.status === OrderStatus.PENDING
            : activeTab === "PAID"
              ? order.status === OrderStatus.PAID
              : order.status !== OrderStatus.PENDING && order.status !== OrderStatus.PAID;

      const q = searchQuery.trim().toLowerCase();
      if (!q) return matchesTab;

      const codeMatch = order.orderCode.toLowerCase().includes(q);
      const couponMatch = (order.couponCode || "").toLowerCase().includes(q);
      const itemMatch = order.items.some((item) =>
        item.itemTitle.toLowerCase().includes(q)
      );

      return matchesTab && (codeMatch || couponMatch || itemMatch);
    });
  }, [orders, activeTab, searchQuery]);

  const handleCopyCode = (code: string) => {
    navigator.clipboard.writeText(code);
    setCopiedCode(code);
    toast.success("Đã sao chép mã đơn hàng");
    setTimeout(() => setCopiedCode(null), 1800);
  };

  const handlePayAgain = async (order: OrderDetailResponse) => {
    setPaymentModal({
      isOpen: true,
      isLoading: true,
      data: null,
      title: `Đơn hàng ${order.orderCode}`,
    });
    try {
      const res = await paymentApi.createPaymentLink(order.id);
      if (res.data) {
        setPaymentModal({
          isOpen: true,
          isLoading: false,
          data: res.data,
          title: `Đơn hàng ${order.orderCode}`,
        });
      } else {
        setPaymentModal({ isOpen: false, isLoading: false, data: null, title: "" });
        toast.error("Không thể tạo link thanh toán");
      }
    } catch (error) {
      setPaymentModal({ isOpen: false, isLoading: false, data: null, title: "" });
      toast.error(getErrorMessage(error, "Đơn hàng không thể thanh toán lại"));
      refetch();
    }
  };

  const handleConfirmCancel = async () => {
    if (!cancelTarget) return;
    try {
      await cancelOrderMutation.mutateAsync(cancelTarget.id);
      toast.success("Đã hủy đơn hàng và hoàn lại mã giảm giá (nếu có)");
      setCancelTarget(null);
    } catch (error) {
      toast.error(getErrorMessage(error, "Không thể hủy đơn hàng"));
    }
  };

  const tabs: { id: StatusTab; label: string; count?: number }[] = [
    { id: "ALL", label: "Tất cả", count: counts.all },
    { id: "PENDING", label: "Chờ thanh toán", count: counts.pending },
    { id: "PAID", label: "Hoàn thành", count: counts.paid },
    { id: "CANCELLED_OR_EXPIRED", label: "Đã hủy / Hết hạn", count: counts.other },
  ];

  return (
    <main className="min-h-screen bg-[#F8F8F8] dark:bg-background pb-16 text-foreground">
      {/* Top Header */}
      <section className="bg-surface border-b border-border">
        <div className="mx-auto max-w-5xl px-4 pt-7 sm:px-6 lg:px-8">
          <div className="flex flex-wrap items-end justify-between gap-4 pb-5">
            <div>
              <h1 className="text-2xl font-extrabold tracking-tight text-foreground">
                Đơn hàng của tôi
              </h1>
              <p className="mt-1 text-sm text-muted-foreground">
                Quản lý đơn hàng, theo dõi trạng thái thanh toán và truy cập nội dung đã mua
              </p>
            </div>

            <Link
              href="/payment-history"
              className="inline-flex items-center gap-1.5 rounded-lg border border-border bg-background px-3 py-1.5 text-xs font-semibold text-foreground hover:border-primary/40 hover:text-primary transition-colors"
            >
              <CreditCard className="h-3.5 w-3.5" />
              <span>Lịch sử giao dịch</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          {/* Underlined Tabs (Shopee / Udemy / Stripe style) */}
          <div
            role="tablist"
            aria-label="Lọc đơn hàng theo trạng thái"
            className="flex items-center gap-6 overflow-x-auto -mb-px"
          >
            {tabs.map((tab) => {
              const active = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setActiveTab(tab.id)}
                  className={`relative flex items-center gap-1.5 whitespace-nowrap pb-3 text-sm font-semibold transition-colors cursor-pointer ${
                    active
                      ? "text-[#FF5A1F] after:absolute after:inset-x-0 after:bottom-0 after:h-0.5 after:rounded-full after:bg-[#FF5A1F]"
                      : "text-muted-foreground hover:text-foreground"
                  }`}
                >
                  <span>{tab.label}</span>
                  {!isLoading && tab.count !== undefined && tab.count > 0 && (
                    <span
                      className={`rounded-full px-1.5 py-0.5 text-[11px] font-bold tabular-nums leading-none ${
                        active
                          ? "bg-[#FFF0E8] text-[#FF5A1F] dark:bg-primary/15"
                          : "bg-muted text-muted-foreground"
                      }`}
                    >
                      {tab.count}
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* Main Container */}
      <div className="mx-auto max-w-5xl px-4 pt-6 sm:px-6 lg:px-8 space-y-4">
        {/* Search Bar */}
        {!isLoading && orders.length > 0 && (
          <search className="relative">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Tìm kiếm theo mã đơn hàng, tên khóa học hoặc mã giảm giá..."
              aria-label="Tìm kiếm đơn hàng"
              className="h-10 w-full rounded-xl border border-border bg-surface pl-10 pr-10 text-sm text-foreground placeholder:text-muted-foreground shadow-2xs transition-colors focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/15"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery("")}
                aria-label="Xóa tìm kiếm"
                className="absolute right-3 top-1/2 -translate-y-1/2 p-1 text-muted-foreground hover:text-foreground cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            )}
          </search>
        )}

        {/* Loading Skeleton */}
        {isLoading ? (
          <div className="space-y-4">
            {[1, 2, 3].map((i) => (
              <div
                key={i}
                className="rounded-2xl border border-border bg-surface p-5 animate-pulse space-y-4"
              >
                <div className="flex justify-between">
                  <div className="h-4 w-44 rounded bg-muted" />
                  <div className="h-5 w-28 rounded-full bg-muted" />
                </div>
                <div className="flex gap-4">
                  <div className="h-14 w-24 rounded-xl bg-muted shrink-0" />
                  <div className="flex-1 space-y-2 py-1">
                    <div className="h-4 w-2/3 rounded bg-muted" />
                    <div className="h-3 w-24 rounded bg-muted" />
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : orders.length === 0 ? (
          <div className="rounded-2xl border border-border bg-surface px-6 py-16 text-center shadow-2xs">
            <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-muted/70">
              <ShoppingBag className="h-7 w-7 text-muted-foreground" />
            </div>
            <h2 className="text-base font-bold text-foreground">
              Bạn chưa có đơn hàng nào
            </h2>
            <p className="mt-1 text-sm text-muted-foreground max-w-sm mx-auto">
              Các khóa học, thử thách và gói hội viên bạn đăng ký sẽ hiển thị đầy đủ tại đây.
            </p>
            <div className="mt-6 flex justify-center gap-2.5">
              <Link
                href="/courses"
                className="rounded-full bg-[#FF5A1F] px-5 py-2 text-xs font-semibold text-white hover:bg-[#e04b16] transition-colors"
              >
                Khám phá khóa học
              </Link>
              <Link
                href="/challenges"
                className="rounded-full border border-border bg-background px-5 py-2 text-xs font-semibold text-foreground hover:bg-muted transition-colors"
              >
                Xem thử thách
              </Link>
            </div>
          </div>
        ) : filteredOrders.length === 0 ? (
          <div className="rounded-2xl border border-border bg-surface px-6 py-12 text-center">
            <p className="text-sm font-medium text-muted-foreground">
              Không tìm thấy đơn hàng nào trong mục này.
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            {filteredOrders.map((order) => {
              const cfg = STATUS_CONFIG[order.status] || STATUS_CONFIG[OrderStatus.PENDING];
              const StatusIcon = cfg.icon;
              const isExpiredNow =
                order.status === OrderStatus.PENDING &&
                order.expiredAt &&
                new Date(order.expiredAt).getTime() < Date.now();

              return (
                <article
                  key={order.id}
                  className="overflow-hidden rounded-2xl border border-border bg-surface shadow-2xs transition-shadow hover:shadow-sm"
                >
                  {/* Zone 1: Card Header */}
                  <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border/70 bg-muted/20 px-5 py-3">
                    <div className="flex flex-wrap items-center gap-2 text-xs">
                      <span className="text-muted-foreground">Mã đơn:</span>
                      <button
                        type="button"
                        onClick={() => handleCopyCode(order.orderCode)}
                        className="inline-flex items-center gap-1.5 font-mono font-bold text-foreground hover:text-[#FF5A1F] transition-colors cursor-pointer"
                      >
                        <span>{order.orderCode}</span>
                        {copiedCode === order.orderCode ? (
                          <Check className="h-3.5 w-3.5 text-emerald-500" />
                        ) : (
                          <Copy className="h-3 w-3 text-muted-foreground" />
                        )}
                      </button>
                      <span className="text-border">•</span>
                      <span className="text-muted-foreground">
                        {formatDateTime(order.createdAt)}
                      </span>
                    </div>

                    <span
                      className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-semibold ring-1 ring-inset ${cfg.badgeClass}`}
                    >
                      <StatusIcon className="h-3.5 w-3.5" />
                      <span>{cfg.label}</span>
                    </span>
                  </div>

                  {/* Zone 2: Order Items (clean rows, no nested box) */}
                  <div className="divide-y divide-border/60 px-5">
                    {order.items.map((item) => (
                      <div
                        key={item.id}
                        className="flex items-center justify-between gap-4 py-4"
                      >
                        <div className="flex items-center gap-3.5 min-w-0">
                          <OrderItemThumb
                            thumbnailUrl={item.itemThumbnailUrl}
                            title={item.itemTitle}
                            itemType={item.itemType}
                          />

                          <div className="min-w-0">
                            <p className="text-sm font-bold text-foreground line-clamp-2 leading-snug">
                              {item.itemTitle}
                            </p>
                            <p className="mt-1 text-xs text-muted-foreground">
                              {ITEM_TYPE_LABEL[item.itemType] || item.itemType}
                            </p>
                          </div>
                        </div>

                        <div className="text-right shrink-0">
                          <span className="text-sm font-semibold tabular-nums text-foreground">
                            {formatVnd(item.unitPrice)}
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>

                  {/* Zone 3: Card Footer (Pricing + Actions) */}
                  <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 border-t border-border/70 bg-muted/10 px-5 py-3.5">
                    {/* Left meta: Coupon or Payment/Expiry Info */}
                    <div className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
                      {order.couponCode && (
                        <span className="inline-flex items-center gap-1 rounded-md bg-emerald-50 px-2 py-0.5 text-[11px] font-semibold text-emerald-700 ring-1 ring-inset ring-emerald-200 dark:bg-emerald-950/40 dark:text-emerald-400 dark:ring-emerald-800/60">
                          <Tag className="h-3 w-3" />
                          <span className="font-mono">{order.couponCode}</span>
                          <span>(-{formatVnd(order.discountAmount)})</span>
                        </span>
                      )}
                      {order.status === OrderStatus.PENDING && order.expiredAt && !isExpiredNow && (
                        <span className="inline-flex items-center gap-1 text-amber-600 dark:text-amber-400 font-medium">
                          <Clock className="h-3.5 w-3.5" />
                          <span>Hết hạn lúc {formatTimeOnly(order.expiredAt)}</span>
                        </span>
                      )}
                      {order.status === OrderStatus.PAID && order.paidAt && (
                        <span>Đã thanh toán lúc {formatDateTime(order.paidAt)}</span>
                      )}
                    </div>

                    {/* Right: Total + CTA */}
                    <div className="flex flex-wrap items-center justify-between sm:justify-end gap-4">
                      <div className="flex items-baseline gap-2">
                        <span className="text-xs text-muted-foreground">Tổng tiền:</span>
                        {order.discountAmount > 0 && (
                          <span className="text-xs text-muted-foreground line-through tabular-nums">
                            {formatVnd(order.originalAmount)}
                          </span>
                        )}
                        <span className="text-lg font-extrabold tabular-nums text-[#FF5A1F]">
                          {formatVnd(order.finalAmount)}
                        </span>
                      </div>

                      {order.status === OrderStatus.PENDING && !isExpiredNow && (
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => setCancelTarget(order)}
                            className="h-8.5 px-3.5 rounded-lg text-xs font-semibold border border-border bg-background hover:border-rose-300 hover:bg-rose-50 hover:text-rose-600 dark:hover:bg-rose-950/30 transition-colors cursor-pointer"
                          >
                            Hủy đơn
                          </button>
                          <button
                            type="button"
                            onClick={() => handlePayAgain(order)}
                            className="h-8.5 px-4 rounded-lg text-xs font-semibold bg-[#FF5A1F] hover:bg-[#e04b16] text-white shadow-xs transition-colors cursor-pointer"
                          >
                            Thanh toán ngay
                          </button>
                        </div>
                      )}

                      {order.status === OrderStatus.PAID && (
                        <Link
                          href="/my-courses"
                          className="inline-flex items-center gap-1.5 h-8.5 px-3.5 rounded-lg text-xs font-semibold border border-border bg-background hover:border-[#FF5A1F] hover:text-[#FF5A1F] transition-colors"
                        >
                          <PlayCircle className="h-3.5 w-3.5" />
                          <span>Vào học ngay</span>
                        </Link>
                      )}
                    </div>
                  </div>
                </article>
              );
            })}

            {data && data.totalPages > 1 && (
              <div className="pt-2">
                <Pagination
                  currentPage={data.currentPage}
                  totalPages={data.totalPages}
                  totalElements={data.totalElements}
                  pageSize={data.pageSize}
                  onPageChange={setPage}
                  itemName="đơn hàng"
                />
              </div>
            )}
          </div>
        )}
      </div>

      <PaymentModal
        isOpen={paymentModal.isOpen}
        isLoading={paymentModal.isLoading}
        data={paymentModal.data}
        courseTitle={paymentModal.title}
        modalTitle="Thanh toán đơn hàng"
        onClose={() => {
          setPaymentModal({ isOpen: false, isLoading: false, data: null, title: "" });
          refetch();
        }}
      />

      <ConfirmModal
        isOpen={Boolean(cancelTarget)}
        title="Hủy đơn hàng"
        message={
          cancelTarget
            ? `Bạn có chắc muốn hủy đơn hàng ${cancelTarget.orderCode}? Mã giảm giá (nếu có) sẽ được hoàn lại.`
            : ""
        }
        confirmText="Hủy đơn"
        cancelText="Đóng"
        type="danger"
        isLoading={cancelOrderMutation.isPending}
        onConfirm={handleConfirmCancel}
        onClose={() => setCancelTarget(null)}
      />
    </main>
  );
}
