"use client";

import { QRCodeSVG } from "qrcode.react";
import { CreditCard, ExternalLink, Lock, X } from "lucide-react";
import { CreatePaymentResponse } from "@/types/payment";

interface PaymentModalProps {
  isOpen: boolean;
  isLoading: boolean;
  data: CreatePaymentResponse | null;
  courseTitle: string;
  modalTitle?: string;
  footerNote?: string;
  onClose: () => void;
}

export default function PaymentModal({
  isOpen,
  isLoading,
  data,
  courseTitle,
  modalTitle = "Thanh toán khóa học",
  footerNote = "Hệ thống tự động kích hoạt ngay sau khi thanh toán thành công.",
  onClose,
}: PaymentModalProps) {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div
        className="fixed inset-0 bg-black/55 backdrop-blur-xs"
        onClick={() => !isLoading && onClose()}
      />

      <div
        className="relative w-full max-w-[420px] rounded-2xl border border-border bg-white dark:bg-surface shadow-2xl overflow-hidden animate-in fade-in zoom-in-95 duration-200"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between gap-3 px-5 py-3.5 border-b border-border">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-8 h-8 rounded-lg bg-[#FF5A1F]/10 text-[#FF5A1F] flex items-center justify-center shrink-0">
              <CreditCard className="w-4 h-4" />
            </div>
            <div className="min-w-0">
              <h3 className="text-sm font-bold text-foreground truncate">
                {modalTitle}
              </h3>
              <p className="text-[11px] text-muted-foreground">
                Quét mã QR hoặc chuyển khoản ngân hàng
              </p>
            </div>
          </div>

          {!isLoading && (
            <button
              type="button"
              onClick={onClose}
              aria-label="Đóng"
              className="p-1.5 rounded-lg text-muted-foreground hover:text-foreground hover:bg-muted/60 transition-colors cursor-pointer shrink-0"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>

        {/* Body */}
        <div className="p-5">
          {isLoading ? (
            <div className="py-10 text-center">
              <div className="relative w-12 h-12 mx-auto mb-4">
                <div className="absolute inset-0 rounded-full border-3 border-[#FF5A1F]/20" />
                <div className="absolute inset-0 rounded-full border-3 border-transparent border-t-[#FF5A1F] animate-spin" />
              </div>
              <p className="text-sm font-semibold text-foreground">
                Đang tạo mã thanh toán...
              </p>
              <p className="mt-1 text-xs text-muted-foreground">
                Vui lòng chờ trong giây lát
              </p>
            </div>
          ) : data ? (
            <div className="space-y-4">
              {/* Order Summary */}
              <div className="rounded-xl border border-border bg-muted/30 px-3.5 py-3 space-y-2">
                <div className="flex items-start justify-between gap-2">
                  <p className="text-xs font-semibold text-foreground line-clamp-2 leading-snug">
                    {courseTitle}
                  </p>
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[10px] font-semibold bg-amber-500/10 text-amber-600 dark:text-amber-400 border border-amber-500/20 shrink-0">
                    Chờ thanh toán
                  </span>
                </div>

                <div className="flex items-baseline justify-between pt-1.5 border-t border-border/60">
                  <span className="text-xs text-muted-foreground">Số tiền</span>
                  <span className="text-lg font-bold tabular-nums text-[#FF5A1F]">
                    {new Intl.NumberFormat("vi-VN").format(data.totalPrice)}đ
                  </span>
                </div>
              </div>

              {/* QR Code */}
              {data.qrCode && (
                <div className="flex flex-col items-center">
                  <div className="p-3 bg-white rounded-xl border border-border shadow-2xs">
                    <QRCodeSVG value={data.qrCode} size={184} level="M" />
                  </div>
                  <p className="mt-2 text-[11px] text-muted-foreground">
                    Mở ứng dụng ngân hàng để quét mã VietQR
                  </p>
                </div>
              )}

              {/* Order Code */}
              <div className="flex items-center justify-between px-3.5 py-2.5 rounded-lg border border-border bg-background/60 text-xs">
                <span className="text-muted-foreground">Mã đơn hàng</span>
                <span className="font-mono font-semibold tabular-nums text-foreground">
                  #{data.orderCode}
                </span>
              </div>

              {/* Actions */}
              {data.checkoutUrl && (
                <div className="flex justify-center pt-0.5">
                  <a
                    href={data.checkoutUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-lg text-xs font-semibold bg-[#FF5A1F] hover:bg-[#e04b16] text-white shadow-xs transition-colors cursor-pointer"
                  >
                    <span>Mở trang thanh toán PayOS</span>
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                </div>
              )}

              {/* Footer Note */}
              <div className="pt-2 border-t border-border/60 flex items-center justify-center gap-1.5 text-[11px] text-muted-foreground text-center">
                <Lock className="w-3 h-3 shrink-0" />
                <span>{footerNote}</span>
              </div>
            </div>
          ) : null}
        </div>
      </div>
    </div>
  );
}
