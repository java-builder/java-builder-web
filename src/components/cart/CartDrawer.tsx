"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Trash2,
  X,
  ArrowRight,
  BookOpen,
  Flame,
  ShoppingBag,
  Ticket,
} from "lucide-react";
import { useCart } from "@/contexts/CartContext";
import { useCurrentUser } from "@/hooks/useCurrentUser";
import { OrderItemType } from "@/types/order";
import { toast } from "react-hot-toast";

const formatVnd = (amount: number) =>
  new Intl.NumberFormat("vi-VN").format(Math.round(amount)) + "đ";

function CartItemThumb({
  thumbnailUrl,
  title,
  isCourse,
}: {
  thumbnailUrl?: string | null;
  title: string;
  isCourse: boolean;
}) {
  const [imgError, setImgError] = useState(false);

  if (thumbnailUrl && !imgError) {
    return (
      <div className="w-[92px] aspect-video rounded-lg overflow-hidden bg-slate-900 border border-border/60 shrink-0">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={thumbnailUrl}
          alt={title}
          onError={() => setImgError(true)}
          className="w-full h-full object-cover"
        />
      </div>
    );
  }

  return (
    <div
      className={`w-[92px] aspect-video rounded-lg shrink-0 flex items-center justify-center border border-border/60 ${
        isCourse
          ? "bg-gradient-to-br from-slate-800 to-slate-900 text-white/85"
          : "bg-gradient-to-br from-orange-500 to-amber-600 text-white"
      }`}
    >
      {isCourse ? (
        <BookOpen className="w-5 h-5" />
      ) : (
        <Flame className="w-5 h-5" />
      )}
    </div>
  );
}

export default function CartDrawer() {
  const router = useRouter();
  const { data: currentUser } = useCurrentUser();
  const {
    items,
    totalAmount,
    isCartOpen,
    closeCart,
    removeItem,
    clearCart,
    openCheckout,
  } = useCart();

  useEffect(() => {
    if (!isCartOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") closeCart();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [isCartOpen, closeCart]);

  if (!isCartOpen) return null;

  const handleProceedCheckout = () => {
    if (items.length === 0) return;
    if (!currentUser) {
      closeCart();
      toast.error("Vui lòng đăng nhập để thanh toán giỏ hàng");
      router.push("/login");
      return;
    }
    openCheckout(items, {
      fromCart: true,
      title: `Thanh toán giỏ hàng (${items.length} sản phẩm)`,
    });
  };

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end"
      role="dialog"
      aria-modal="true"
      aria-label="Giỏ hàng"
    >
      <div
        className="fixed inset-0 bg-black/45 backdrop-blur-[2px]"
        onClick={closeCart}
      />

      <div className="relative z-10 flex h-full w-full max-w-[420px] flex-col bg-white dark:bg-surface border-l border-border shadow-2xl animate-in slide-in-from-right duration-200">
        {/* Header */}
        <div className="flex items-center justify-between gap-3 px-5 py-4 border-b border-border shrink-0">
          <div className="flex items-center gap-2 min-w-0">
            <h2 className="text-[15px] font-bold text-foreground">Giỏ hàng</h2>
            {items.length > 0 && (
              <span className="inline-flex items-center justify-center min-w-[20px] h-5 px-1.5 rounded-full bg-muted text-[11px] font-semibold tabular-nums text-muted-foreground">
                {items.length}
              </span>
            )}
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            {items.length > 0 && (
              <button
                type="button"
                onClick={clearCart}
                className="px-2.5 py-1 rounded-lg text-xs font-medium text-muted-foreground hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/30 transition-colors cursor-pointer"
              >
                Xóa tất cả
              </button>
            )}
            <button
              type="button"
              onClick={closeCart}
              aria-label="Đóng giỏ hàng"
              className="p-1.5 rounded-lg text-muted-foreground hover:text-foreground hover:bg-muted/70 transition-colors cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto px-5">
          {items.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center py-12">
              <div className="w-12 h-12 rounded-full bg-muted/70 flex items-center justify-center mb-3.5">
                <ShoppingBag className="w-5 h-5 text-muted-foreground" />
              </div>
              <p className="text-sm font-semibold text-foreground">
                Giỏ hàng của bạn đang trống
              </p>
              <p className="mt-1 text-xs text-muted-foreground max-w-[240px] leading-relaxed">
                Thêm khóa học hoặc thử thách vào giỏ để thanh toán gộp và áp mã ưu đãi.
              </p>
              <div className="mt-5 flex items-center gap-2">
                <Link
                  href="/courses"
                  onClick={closeCart}
                  className="h-9 px-4 inline-flex items-center rounded-full text-xs font-semibold bg-[#FF5A1F] text-white hover:bg-[#e04b16] transition-colors"
                >
                  Xem khóa học
                </Link>
                <Link
                  href="/challenges"
                  onClick={closeCart}
                  className="h-9 px-4 inline-flex items-center rounded-full text-xs font-semibold border border-border bg-background hover:bg-muted text-foreground transition-colors"
                >
                  Xem thử thách
                </Link>
              </div>
            </div>
          ) : (
            <ul className="divide-y divide-border/70">
              {items.map((item) => {
                const isCourse = item.itemType === OrderItemType.COURSE;
                const href = item.slug
                  ? isCourse
                    ? `/courses/${item.slug}`
                    : `/challenges/${item.slug}`
                  : undefined;

                return (
                  <li
                    key={`${item.itemType}:${item.itemId}`}
                    className="group flex items-start gap-3.5 py-4"
                  >
                    {href ? (
                      <Link href={href} onClick={closeCart} className="shrink-0">
                        <CartItemThumb
                          thumbnailUrl={item.thumbnailUrl}
                          title={item.title}
                          isCourse={isCourse}
                        />
                      </Link>
                    ) : (
                      <CartItemThumb
                        thumbnailUrl={item.thumbnailUrl}
                        title={item.title}
                        isCourse={isCourse}
                      />
                    )}

                    <div className="min-w-0 flex-1 flex flex-col justify-between min-h-[52px]">
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          {href ? (
                            <Link
                              href={href}
                              onClick={closeCart}
                              className="block text-[13px] font-semibold text-foreground hover:text-[#FF5A1F] line-clamp-2 leading-snug transition-colors"
                            >
                              {item.title}
                            </Link>
                          ) : (
                            <p className="text-[13px] font-semibold text-foreground line-clamp-2 leading-snug">
                              {item.title}
                            </p>
                          )}
                          <span className="mt-0.5 block text-[11px] text-muted-foreground">
                            {isCourse ? "Khóa học" : "Thử thách"}
                          </span>
                        </div>

                        <button
                          type="button"
                          onClick={() => removeItem(item.itemType, item.itemId)}
                          aria-label={`Xóa ${item.title} khỏi giỏ hàng`}
                          className="p-1 -mr-1 rounded-md text-muted-foreground/70 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/30 transition-colors cursor-pointer shrink-0"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>

                      <div className="mt-2 flex items-center justify-between">
                        <span className="text-[13px] font-bold tabular-nums text-[#FF5A1F]">
                          {item.price > 0 ? formatVnd(item.price) : "Miễn phí"}
                        </span>
                      </div>
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </div>

        {/* Footer */}
        {items.length > 0 && (
          <div className="border-t border-border bg-muted/20 px-5 py-4 space-y-3 shrink-0">
            <div className="space-y-1">
              <div className="flex items-baseline justify-between gap-2">
                <span className="text-xs font-medium text-muted-foreground">
                  Tạm tính ({items.length} sản phẩm)
                </span>
                <span className="text-lg font-extrabold tabular-nums text-foreground">
                  {formatVnd(totalAmount)}
                </span>
              </div>
              <p className="flex items-center gap-1.5 text-[11px] text-muted-foreground">
                <Ticket className="w-3 h-3 text-[#FF5A1F] shrink-0" />
                <span>Có thể áp mã giảm giá ở bước thanh toán</span>
              </p>
            </div>

            <button
              type="button"
              onClick={handleProceedCheckout}
              className="h-10.5 w-full rounded-full bg-[#FF5A1F] hover:bg-[#e04b16] text-white text-[13px] font-semibold inline-flex items-center justify-center gap-1.5 shadow-xs transition-all active:scale-[0.99] cursor-pointer"
            >
              <span>Tiến hành thanh toán</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
