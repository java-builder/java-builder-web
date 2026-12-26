"use client";

import { useEffect, useMemo, useState, useCallback, FormEvent } from "react";
import { useRouter } from "next/navigation";
import { useQueryClient } from "@tanstack/react-query";
import { QRCodeSVG } from "qrcode.react";
import {
  Check,
  CheckCircle2,
  Loader2,
  Lock,
  Tag,
  Ticket,
  X,
} from "lucide-react";
import { toast } from "react-hot-toast";
import { getErrorMessage } from "@/utils/apiError";
import { useCart } from "@/contexts/CartContext";
import { useWebSocket } from "@/components/providers/PresenceProvider";
import { subscribeToPaymentSuccess } from "@/lib/websocket";
import { orderApi } from "@/services/order.service";
import { useCoupons, usePreviewCoupon } from "@/hooks/useCoupon";
import { useCreateOrder } from "@/hooks/useOrder";
import {
  CouponPreviewResponse,
  CouponResponse,
  CouponScope,
  DiscountType,
} from "@/types/coupon";
import { CreateOrderResponse, OrderItemType, OrderStatus } from "@/types/order";
import { PaymentGateWay } from "@/types/payment";

const formatVnd = (amount: number) =>
  new Intl.NumberFormat("vi-VN").format(Math.round(amount)) + "đ";

const ITEM_TYPE_LABEL: Record<OrderItemType, string> = {
  [OrderItemType.COURSE]: "Khóa học",
  [OrderItemType.CHALLENGE]: "Thử thách",
  [OrderItemType.SUBSCRIPTION]: "Gói hội viên",
};

const SCOPE_INELIGIBLE_LABEL: Record<Exclude<CouponScope, CouponScope.ALL>, string> = {
  [CouponScope.COURSE]: "khóa học",
  [CouponScope.CHALLENGE]: "thử thách",
  [CouponScope.SUBSCRIPTION]: "gói hội viên",
};

function getCouponIneligibleReason(
  coupon: CouponResponse,
  items: { itemType: OrderItemType; itemId: string }[],
  originalAmount: number
): string | null {
  if (coupon.applicableScope !== CouponScope.ALL) {
    const scopeMatches = items.some((item) => {
      if ((item.itemType as string) !== (coupon.applicableScope as string)) {
        return false;
      }
      if (coupon.applicableTargetId) {
        return item.itemId === coupon.applicableTargetId;
      }
      return true;
    });

    if (!scopeMatches) {
      const label = SCOPE_INELIGIBLE_LABEL[coupon.applicableScope];
      return coupon.applicableTargetId
        ? `Chỉ áp dụng cho ${label} chỉ định`
        : `Chỉ áp dụng cho ${label}`;
    }
  }

  if (coupon.minOrderAmount != null && originalAmount < coupon.minOrderAmount) {
    return `Đơn tối thiểu ${formatVnd(coupon.minOrderAmount)}`;
  }

  return null;
}

function VietQRLogo() {
  return (
    <svg viewBox="0 0 60 24" className="h-5 w-auto" aria-hidden="true">
      <text
        x="2"
        y="17.5"
        fill="#1E3A8A"
        fontFamily="system-ui, -apple-system, sans-serif"
        fontWeight="800"
        fontSize="15"
        letterSpacing="-0.4"
      >
        Viet
      </text>
      <text
        x="32"
        y="17.5"
        fill="#DC2626"
        fontFamily="system-ui, -apple-system, sans-serif"
        fontWeight="800"
        fontSize="15"
        letterSpacing="-0.4"
      >
        QR
      </text>
    </svg>
  );
}

function StripeLogo() {
  return (
    <svg viewBox="0 0 60 24" className="h-5 w-auto" aria-hidden="true">
      <text
        x="2"
        y="18"
        fill="#635BFF"
        fontFamily="system-ui, -apple-system, sans-serif"
        fontWeight="800"
        fontSize="17"
        letterSpacing="-0.8"
      >
        stripe
      </text>
    </svg>
  );
}

function PayPalLogo() {
  return (
    <svg viewBox="0 0 80 24" className="h-5 w-auto" aria-hidden="true">
      <path
        d="M15.7 5.2C14.9 4.3 13.5 3.9 11.7 3.9H6.2c-.4 0-.7.3-.8.7L3.1 19.2c-.1.3.2.6.5.6h3.3l.8-5.2v.2c.1-.4.4-.7.8-.7h1.7c3.3 0 5.9-1.3 6.7-5.2.3-1.4.1-2.6-.7-3.5l-.5-.2z"
        fill="#003087"
      />
      <path
        d="M17.2 8.7c-.8 3.9-3.4 5.2-6.7 5.2H8.8c-.4 0-.7.3-.8.7l-1.1 6.8c-.1.3.2.5.4.5h2.9c.3 0 .6-.2.7-.6l.6-3.7c.1-.3.3-.6.7-.6h1.5c2.9 0 5.2-1.2 5.9-4.6.3-1.4.1-2.5-.6-3.3-.4-.4-1-.7-1.8-.8v.4z"
        fill="#009CDE"
      />
      <text
        x="23"
        y="17"
        fill="#003087"
        fontFamily="system-ui, -apple-system, sans-serif"
        fontWeight="800"
        fontSize="13.5"
        letterSpacing="-0.3"
      >
        Pay
      </text>
      <text
        x="48"
        y="17"
        fill="#009CDE"
        fontFamily="system-ui, -apple-system, sans-serif"
        fontWeight="800"
        fontSize="13.5"
        letterSpacing="-0.3"
      >
        Pal
      </text>
    </svg>
  );
}

export default function CheckoutModal() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const { client, isConnected } = useWebSocket();
  const { checkout, closeCheckout, refreshCart } = useCart();
  const [couponInput, setCouponInput] = useState("");
  const [appliedPreview, setAppliedPreview] = useState<CouponPreviewResponse | null>(null);
  const [couponError, setCouponError] = useState<string | null>(null);
  const [orderResult, setOrderResult] = useState<CreateOrderResponse | null>(null);

  const previewMutation = usePreviewCoupon();
  const createOrderMutation = useCreateOrder();

  const { data: publicCouponsPage } = useCoupons(
    { page: 1, size: 6 },
    checkout.isOpen && !orderResult
  );

  useEffect(() => {
    if (checkout.isOpen) {
      setCouponInput("");
      setAppliedPreview(null);
      setCouponError(null);
      setOrderResult(null);
    }
  }, [checkout.isOpen]);

  const handleOrderPaid = useCallback(() => {
    setOrderResult((prev) => {
      if (!prev || prev.status === OrderStatus.PAID) return prev;
      return { ...prev, status: OrderStatus.PAID };
    });
    refreshCart();
    queryClient.invalidateQueries({ queryKey: ["myOrders"] });
    queryClient.invalidateQueries({ queryKey: ["currentUser"] });
    checkout.onSuccess?.();
  }, [checkout, queryClient, refreshCart]);

  // 1. Direct WebSocket subscription while QR modal is open (works from ANY page, e.g. Home/Cart)
  useEffect(() => {
    if (
      !checkout.isOpen ||
      !orderResult ||
      orderResult.status !== OrderStatus.PENDING ||
      !client ||
      !isConnected
    ) {
      return;
    }

    const subscription = subscribeToPaymentSuccess(client, (notification) => {
      if (
        orderResult.paymentCode &&
        notification.orderCode &&
        Number(notification.orderCode) !== Number(orderResult.paymentCode)
      ) {
        return;
      }
      toast.success("Thanh toán thành công!");
      handleOrderPaid();
    });

    return () => {
      subscription?.unsubscribe();
    };
  }, [checkout.isOpen, orderResult, client, isConnected, handleOrderPaid]);

  // 2. Fallback window event listener (if page-level usePaymentWebSocket fired first)
  useEffect(() => {
    if (!checkout.isOpen || !orderResult || orderResult.status !== OrderStatus.PENDING) {
      return;
    }
    const onPaymentSuccess = () => handleOrderPaid();
    window.addEventListener("payment:success", onPaymentSuccess);
    return () => window.removeEventListener("payment:success", onPaymentSuccess);
  }, [checkout.isOpen, orderResult, handleOrderPaid]);

  // 3. Fallback polling every 4s while QR modal is open (in case WS is temporarily disconnected)
  useEffect(() => {
    if (!checkout.isOpen || !orderResult || orderResult.status !== OrderStatus.PENDING) {
      return;
    }

    let cancelled = false;
    const timer = window.setInterval(async () => {
      try {
        const res = await orderApi.getOrderById(orderResult.orderId);
        if (!cancelled && res.data?.status === OrderStatus.PAID) {
          toast.success("Thanh toán thành công!");
          handleOrderPaid();
        }
      } catch {
        // ignore transient polling errors
      }
    }, 4000);

    return () => {
      cancelled = true;
      window.clearInterval(timer);
    };
  }, [checkout.isOpen, orderResult, handleOrderPaid]);

  useEffect(() => {
    if (!checkout.isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" && !createOrderMutation.isPending) {
        closeCheckout();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [checkout.isOpen, createOrderMutation.isPending, closeCheckout]);

  const originalAmount = useMemo(
    () => checkout.items.reduce((sum, i) => sum + (i.price || 0), 0),
    [checkout.items]
  );

  const discountAmount = appliedPreview?.discountAmount ?? 0;
  const finalAmount = appliedPreview?.finalAmount ?? originalAmount;

  if (!checkout.isOpen) return null;

  const publicCoupons = (publicCouponsPage?.data ?? [])
    .map((coupon) => ({
      coupon,
      ineligibleReason: getCouponIneligibleReason(coupon, checkout.items, originalAmount),
    }))
    .sort((a, b) => Number(Boolean(a.ineligibleReason)) - Number(Boolean(b.ineligibleReason)));

  const applyCouponCode = async (codeToApply: string) => {
    const trimmed = codeToApply.trim();
    if (!trimmed) {
      setCouponError("Vui lòng nhập mã giảm giá");
      return;
    }
    setCouponError(null);
    try {
      const res = await previewMutation.mutateAsync({
        couponCode: trimmed,
        items: checkout.items.map((item) => ({
          itemType: item.itemType,
          itemId: item.itemId,
        })),
      });
      if (res.data) {
        setAppliedPreview(res.data);
        setCouponInput(res.data.couponCode);
        toast.success(`Đã áp dụng mã ${res.data.couponCode}`);
      }
    } catch (error) {
      setAppliedPreview(null);
      setCouponError(getErrorMessage(error, "Mã giảm giá không hợp lệ"));
    }
  };

  const handleApplyCouponSubmit = (e: FormEvent) => {
    e.preventDefault();
    applyCouponCode(couponInput);
  };

  const handleRemoveCoupon = () => {
    setAppliedPreview(null);
    setCouponInput("");
    setCouponError(null);
  };

  const handleConfirmOrder = async () => {
    try {
      const res = await createOrderMutation.mutateAsync({
        items: checkout.items.map((item) => ({
          itemType: item.itemType,
          itemId: item.itemId,
        })),
        couponCode: appliedPreview?.couponCode || undefined,
        paymentGateway: PaymentGateWay.PAYOS,
      });

      if (res.data) {
        setOrderResult(res.data);
        if (res.data.status === OrderStatus.PAID) {
          refreshCart();
          toast.success("Đơn hàng đã được kích hoạt thành công!");
          window.dispatchEvent(new CustomEvent("payment:success"));
          checkout.onSuccess?.();
        }
      }
    } catch (error) {
      toast.error(getErrorMessage(error, "Không thể tạo đơn hàng"));
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="checkout-modal-title"
    >
      <div
        className="fixed inset-0 bg-black/55 backdrop-blur-xs"
        onClick={() => !createOrderMutation.isPending && closeCheckout()}
      />

      <div
        className="relative w-full max-w-[540px] max-h-[90vh] flex flex-col rounded-2xl border border-border bg-white dark:bg-surface shadow-2xl overflow-hidden animate-in fade-in zoom-in-95 duration-200"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between gap-3 px-6 py-4 border-b border-border shrink-0">
          <div className="min-w-0">
            <h3
              id="checkout-modal-title"
              className="text-base font-bold text-foreground truncate"
            >
              {checkout.title || "Xác nhận thanh toán"}
            </h3>
            <p className="text-xs text-muted-foreground mt-0.5">
              {orderResult
                ? orderResult.status === OrderStatus.PAID
                  ? "Đơn hàng đã được kích hoạt"
                  : "Quét mã VietQR để hoàn tất thanh toán"
                : `${checkout.items.length} sản phẩm • Kích hoạt tự động 24/7`}
            </p>
          </div>

          {!createOrderMutation.isPending && (
            <button
              type="button"
              onClick={closeCheckout}
              aria-label="Đóng"
              className="p-1.5 rounded-lg text-muted-foreground hover:text-foreground hover:bg-muted/60 transition-colors cursor-pointer shrink-0"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>

        {/* Body */}
        <div className="p-6 overflow-y-auto space-y-5">
          {orderResult ? (
            orderResult.status === OrderStatus.PAID ? (
              <div className="py-6 text-center space-y-3">
                <div className="w-12 h-12 mx-auto rounded-full bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 flex items-center justify-center">
                  <CheckCircle2 className="w-7 h-7" />
                </div>
                <h4 className="text-sm font-bold text-foreground">
                  Thanh toán thành công!
                </h4>
                <p className="text-xs text-muted-foreground">
                  Đơn hàng <span className="font-mono font-semibold text-foreground">{orderResult.orderCode}</span> đã được kích hoạt.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    const isSubscription = orderResult.items?.some(
                      (i) => i.itemType === OrderItemType.SUBSCRIPTION
                    );
                    closeCheckout();
                    if (isSubscription) {
                      router.push("/profile/subscription");
                    }
                  }}
                  className="mt-1 h-9 px-5 rounded-lg text-xs font-semibold bg-[#FF5A1F] hover:bg-[#e04b16] text-white transition-colors cursor-pointer"
                >
                  {orderResult.items?.some((i) => i.itemType === OrderItemType.SUBSCRIPTION)
                    ? "Xem gói Premium"
                    : "Bắt đầu học ngay"}
                </button>
              </div>
            ) : (
              /* Pending Order — QR Payment View */
              <div className="space-y-4">
                <div className="flex items-center justify-between rounded-xl bg-muted/40 px-3.5 py-2.5 text-xs">
                  <div>
                    <span className="text-[10px] text-muted-foreground block">Mã đơn hàng</span>
                    <span className="font-mono font-bold text-foreground">{orderResult.orderCode}</span>
                  </div>
                  <div className="text-right">
                    <span className="text-[10px] text-muted-foreground block">Số tiền</span>
                    <span className="text-base font-extrabold tabular-nums text-[#FF5A1F]">
                      {formatVnd(orderResult.finalAmount)}
                    </span>
                  </div>
                </div>

                {orderResult.qrCode && (
                  <div className="flex flex-col items-center">
                    <div className="p-3 bg-white rounded-xl border border-border shadow-2xs">
                      <QRCodeSVG value={orderResult.qrCode} size={184} level="M" />
                    </div>
                    <div className="mt-2.5 flex items-center gap-2">
                      <VietQRLogo />
                      <span className="text-[11px] text-muted-foreground">• Quét bằng app ngân hàng</span>
                    </div>
                  </div>
                )}

                <div className="pt-2 border-t border-border/60 flex items-center justify-center gap-1.5 text-[11px] text-muted-foreground">
                  <Lock className="w-3 h-3 shrink-0" />
                  <span>Tự động mở khóa ngay sau khi chuyển khoản thành công</span>
                </div>
              </div>
            )
          ) : (
            /* Step 1: Clean Checkout View */
            <>
              {/* Order Items */}
              <div className="divide-y divide-border/60">
                {checkout.items.map((item) => (
                  <div
                    key={`${item.itemType}:${item.itemId}`}
                    className="flex items-start justify-between gap-3 py-2 first:pt-0 last:pb-0"
                  >
                    <div className="min-w-0">
                      <span className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
                        {ITEM_TYPE_LABEL[item.itemType]}
                      </span>
                      <p className="text-xs font-semibold text-foreground line-clamp-2 leading-snug mt-0.5">
                        {item.title}
                      </p>
                    </div>
                    <span className="text-xs font-bold tabular-nums text-foreground shrink-0 pt-3">
                      {item.price > 0 ? formatVnd(item.price) : "Miễn phí"}
                    </span>
                  </div>
                ))}
              </div>

              {/* Payment Methods (3-col brand cards) */}
              <div className="pt-3 border-t border-border/70 space-y-2">
                <span className="block text-xs font-semibold text-foreground">
                  Phương thức thanh toán
                </span>

                <div className="grid grid-cols-3 gap-2">
                  {/* VietQR — Active */}
                  <div className="relative flex flex-col items-center justify-center gap-1.5 rounded-xl border-2 border-[#FF5A1F] bg-[#FFF5F0]/60 dark:bg-primary/10 px-2 py-3 text-center">
                    <span className="absolute top-1.5 right-1.5 w-4 h-4 rounded-full bg-[#FF5A1F] text-white flex items-center justify-center">
                      <Check className="w-2.5 h-2.5 stroke-[3]" />
                    </span>
                    <VietQRLogo />
                    <span className="text-[10px] font-semibold text-foreground leading-tight">
                      Chuyển khoản
                    </span>
                  </div>

                  {/* Stripe — Disabled */}
                  <div
                    aria-disabled="true"
                    className="relative flex flex-col items-center justify-center gap-1.5 rounded-xl border border-border bg-muted/35 px-2 py-3 text-center opacity-55 cursor-not-allowed select-none"
                  >
                    <StripeLogo />
                    <span className="text-[10px] font-medium text-muted-foreground leading-tight">
                      Sắp ra mắt
                    </span>
                  </div>

                  {/* PayPal — Disabled */}
                  <div
                    aria-disabled="true"
                    className="relative flex flex-col items-center justify-center gap-1.5 rounded-xl border border-border bg-muted/35 px-2 py-3 text-center opacity-55 cursor-not-allowed select-none"
                  >
                    <PayPalLogo />
                    <span className="text-[10px] font-medium text-muted-foreground leading-tight">
                      Sắp ra mắt
                    </span>
                  </div>
                </div>
              </div>

              {/* Coupon */}
              <div className="pt-3 border-t border-border/70 space-y-2">
                <label
                  htmlFor="checkout-coupon-input"
                  className="flex items-center gap-1.5 text-xs font-semibold text-foreground"
                >
                  <Ticket className="w-3.5 h-3.5 text-[#FF5A1F]" />
                  <span>Mã giảm giá</span>
                </label>

                <form onSubmit={handleApplyCouponSubmit} className="flex gap-2">
                  <input
                    id="checkout-coupon-input"
                    name="couponCode"
                    type="text"
                    value={couponInput}
                    onChange={(e) => {
                      setCouponInput(e.target.value.toUpperCase());
                      if (couponError) setCouponError(null);
                    }}
                    placeholder="Nhập mã ưu đãi (nếu có)"
                    autoCorrect="off"
                    autoCapitalize="characters"
                    spellCheck={false}
                    aria-invalid={couponError ? "true" : undefined}
                    className="h-9 flex-1 min-w-0 px-3 rounded-lg border border-border bg-background text-xs font-mono uppercase text-foreground placeholder:normal-case placeholder:font-sans placeholder:text-muted-foreground transition-colors focus:border-[#FF5A1F] focus:outline-none focus:ring-2 focus:ring-[#FF5A1F]/15"
                  />
                  {appliedPreview ? (
                    <button
                      type="button"
                      onClick={handleRemoveCoupon}
                      className="h-9 px-3 rounded-lg text-xs font-semibold border border-border bg-muted/60 hover:bg-muted text-foreground transition-colors cursor-pointer shrink-0"
                    >
                      Bỏ mã
                    </button>
                  ) : (
                    <button
                      type="submit"
                      disabled={previewMutation.isPending}
                      className="h-9 px-3.5 rounded-lg text-xs font-semibold border border-border bg-muted/50 hover:border-[#FF5A1F] hover:bg-[#FFF5F0] hover:text-[#FF5A1F] dark:hover:bg-primary/10 text-foreground disabled:opacity-60 transition-colors cursor-pointer shrink-0"
                    >
                      {previewMutation.isPending ? (
                        <Loader2 className="w-3.5 h-3.5 animate-spin" />
                      ) : (
                        "Áp dụng"
                      )}
                    </button>
                  )}
                </form>

                {(couponError || appliedPreview) && (
                  <div aria-live="polite">
                    {couponError && (
                      <p className="text-[11px] font-medium text-rose-600 dark:text-rose-400">
                        {couponError}
                      </p>
                    )}
                    {appliedPreview && (
                      <p className="text-[11px] font-medium text-emerald-600 dark:text-emerald-400">
                        {appliedPreview.couponName} — giảm{" "}
                        {formatVnd(appliedPreview.discountAmount)}
                      </p>
                    )}
                  </div>
                )}

                {!appliedPreview && publicCoupons.length > 0 && (
                  <div className="flex flex-wrap gap-1.5">
                    {publicCoupons.map(({ coupon: c, ineligibleReason }) => {
                      const isIneligible = Boolean(ineligibleReason);
                      return (
                        <button
                          key={c.id}
                          type="button"
                          onClick={() => !isIneligible && applyCouponCode(c.code)}
                          disabled={isIneligible || previewMutation.isPending}
                          title={ineligibleReason ?? c.name}
                          className={
                            isIneligible
                              ? "inline-flex items-center gap-1 px-2 py-0.5 rounded-md border border-dashed border-border bg-muted/40 text-[11px] font-medium text-muted-foreground opacity-55 cursor-not-allowed select-none"
                              : "inline-flex items-center gap-1 px-2 py-0.5 rounded-md border border-dashed border-[#FF5A1F]/40 bg-[#FFF5F0]/60 dark:bg-primary/10 hover:bg-[#FFF0E8] text-[11px] font-medium text-[#FF5A1F] transition-colors cursor-pointer"
                          }
                        >
                          <Tag className="w-2.5 h-2.5" />
                          <span className="font-mono font-bold">{c.code}</span>
                          <span className="text-muted-foreground">
                            (
                            {c.discountType === DiscountType.PERCENTAGE
                              ? `-${c.discountValue}%`
                              : `-${formatVnd(c.discountValue)}`}
                            )
                          </span>
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>

              {/* Compact Summary + Pill CTA */}
              <div className="pt-3 border-t border-border/70 space-y-3">
                <div className="flex items-baseline justify-between gap-2">
                  <span className="text-xs font-medium text-muted-foreground">
                    Tổng thanh toán
                  </span>
                  <div className="flex items-baseline gap-2">
                    {discountAmount > 0 && (
                      <span className="text-xs text-muted-foreground line-through tabular-nums">
                        {formatVnd(originalAmount)}
                      </span>
                    )}
                    <span className="text-base font-extrabold tabular-nums text-[#FF5A1F]">
                      {formatVnd(finalAmount)}
                    </span>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={handleConfirmOrder}
                  disabled={createOrderMutation.isPending}
                  className="h-9.5 w-full rounded-full text-xs font-semibold bg-[#FF5A1F] hover:bg-[#e04b16] disabled:opacity-60 text-white shadow-xs transition-all active:scale-[0.99] inline-flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  {createOrderMutation.isPending ? (
                    <>
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                      <span>Đang xử lý...</span>
                    </>
                  ) : finalAmount === 0 ? (
                    <span>Xác nhận nhận miễn phí</span>
                  ) : (
                    <>
                      <Lock className="w-3.5 h-3.5" />
                      <span>Thanh toán {formatVnd(finalAmount)}</span>
                    </>
                  )}
                </button>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
