"use client";

import { useState, useEffect } from "react";
import { 
  X, 
  Crown, 
  BookOpen, 
  Check, 
  Sparkles, 
  Zap, 
  ArrowRight,
  Infinity,
  ChevronLeft,
  CreditCard,
  ExternalLink,
  Lock
} from "lucide-react";
import { QRCodeSVG } from "qrcode.react";
import { useI18n } from "@/contexts/I18nContext";
import { subscriptionPlanService } from "@/services/subscription-plan.service";
import { userSubscriptionService } from "@/services/user-subscription.service";
import { SubscriptionPlan } from "@/types/subscription";
import { SubscribeResponse } from "@/types/user-subscription";
import { useCurrentUser } from "@/hooks/useCurrentUser";
import toast from "react-hot-toast";

interface CourseUnlockModalProps {
  isOpen: boolean;
  onClose: () => void;
  courseTitle: string;
  coursePrice?: number;
  onBuySingleCourse: () => void;
  isCreatingPayment?: boolean;
}

type ModalView = "CHOICES" | "PLANS" | "PAYMENT";

export default function CourseUnlockModal({
  isOpen,
  onClose,
  courseTitle,
  coursePrice = 0,
  onBuySingleCourse,
  isCreatingPayment = false,
}: CourseUnlockModalProps) {
  const { locale } = useI18n();
  const { data: currentUser } = useCurrentUser();

  const [view, setView] = useState<ModalView>("CHOICES");
  const [plans, setPlans] = useState<SubscriptionPlan[]>([]);
  const [isLoadingPlans, setIsLoadingPlans] = useState(false);

  // Subscription payment state
  const [selectedPlan, setSelectedPlan] = useState<SubscriptionPlan | null>(null);
  const [isSubscribing, setIsSubscribing] = useState(false);
  const [paymentData, setPaymentData] = useState<SubscribeResponse | null>(null);

  // Reset view when modal opens
  useEffect(() => {
    if (isOpen) {
      setView("CHOICES");
      setPaymentData(null);
      setSelectedPlan(null);
      fetchPlans();
    }
  }, [isOpen]);

  useEffect(() => {
    const handlePaymentSuccess = () => {
      onClose();
    };

    window.addEventListener("payment:success", handlePaymentSuccess);
    return () => {
      window.removeEventListener("payment:success", handlePaymentSuccess);
    };
  }, [onClose]);

  const fetchPlans = async () => {
    try {
      setIsLoadingPlans(true);
      const res = await subscriptionPlanService.getPlans();
      if (res.data) {
        const sorted = [...res.data].sort((a, b) => a.price - b.price);
        setPlans(sorted);
      }
    } catch (err) {
      console.error("Failed to fetch subscription plans:", err);
    } finally {
      setIsLoadingPlans(false);
    }
  };

  if (!isOpen) return null;

  const minPremiumPrice = plans.length > 0
    ? Math.min(...plans.map((p) => p.price).filter((pr) => pr > 0))
    : null;

  const formattedCoursePrice = coursePrice > 0
    ? new Intl.NumberFormat(locale === "vi" ? "vi-VN" : locale, {
        style: "currency",
        currency: "VND",
      }).format(coursePrice)
    : "Miễn phí";

  const formattedMinPremiumPrice = minPremiumPrice != null
    ? new Intl.NumberFormat(locale === "vi" ? "vi-VN" : locale, {
        style: "currency",
        currency: "VND",
      }).format(minPremiumPrice)
    : null;

  const formatPlanPrice = (price: number) => {
    return new Intl.NumberFormat(locale === "vi" ? "vi-VN" : locale).format(price);
  };

  const handleSelectPlan = async (plan: SubscriptionPlan) => {
    if (!currentUser) {
      toast.error("Vui lòng đăng nhập để nâng cấp gói Premium.");
      return;
    }

    setSelectedPlan(plan);
    setIsSubscribing(true);
    setView("PAYMENT");

    try {
      const res = await userSubscriptionService.subscribe(plan.id);
      if (res.data) {
        setPaymentData(res.data);
      } else {
        toast.error("Không thể tạo liên kết thanh toán. Vui lòng thử lại sau.");
        setView("PLANS");
      }
    } catch (err: unknown) {
      console.error("Subscription error:", err);
      const errorResponse = err as { response?: { data?: { message?: string } } };
      const msg =
        errorResponse?.response?.data?.message ||
        "Có lỗi xảy ra khi tạo thanh toán.";
      toast.error(msg);
      setView("PLANS");
    } finally {
      setIsSubscribing(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto">
      {/* Backdrop */}
      <div 
        className="fixed inset-0 bg-black/60 backdrop-blur-sm transition-opacity animate-in fade-in duration-200"
        onClick={onClose}
      />

      {/* Modal Container */}
      <div className="flex min-h-full items-center justify-center p-3 sm:p-4 text-center">
        <div 
          className={`relative w-full ${view === "PAYMENT" ? "max-w-[420px]" : "max-w-2xl"} max-h-[94vh] flex flex-col transform overflow-hidden rounded-2xl bg-white dark:bg-surface text-left shadow-2xl transition-all border border-[#E8E8E8] dark:border-border animate-in zoom-in-95 duration-200`}
          onClick={(e) => e.stopPropagation()}
        >
          {/* Header for PAYMENT View (Identical to original PaymentModal style) */}
          {view === "PAYMENT" ? (
            <div className="px-5 py-3.5 border-b border-border bg-white dark:bg-surface">
              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-2.5 min-w-0">
                  <div className="w-8 h-8 bg-[#FF5A1F]/10 text-[#FF5A1F] rounded-lg flex items-center justify-center shrink-0">
                    <CreditCard className="w-4 h-4" />
                  </div>
                  <div className="min-w-0">
                    <h3 className="text-sm font-bold text-foreground truncate">
                      Thanh toán {selectedPlan?.name || "gói Premium"}
                    </h3>
                    <p className="text-[11px] text-muted-foreground">
                      Quét mã QR hoặc chuyển khoản ngân hàng
                    </p>
                  </div>
                </div>

                <button
                  onClick={onClose}
                  aria-label="Close modal"
                  className="p-1.5 text-muted-foreground hover:text-foreground hover:bg-muted/60 rounded-lg transition-colors cursor-pointer shrink-0"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>
          ) : (
            /* Top Bar for CHOICES and PLANS Views */
            <div className="flex items-center justify-between px-4 pt-3.5 pb-1">
              {view === "PLANS" ? (
                <button
                  type="button"
                  onClick={() => setView("CHOICES")}
                  className="inline-flex items-center gap-1 text-xs font-semibold text-gray-500 hover:text-gray-800 dark:text-gray-400 dark:hover:text-white transition-colors cursor-pointer py-1 px-1.5 rounded-lg hover:bg-gray-100 dark:hover:bg-slate-800"
                >
                  <ChevronLeft className="w-4 h-4" />
                  <span>Quay lại</span>
                </button>
              ) : (
                <div />
              )}

              <button
                onClick={onClose}
                aria-label="Close modal"
                className="p-1.5 rounded-lg text-gray-400 hover:text-gray-600 dark:hover:text-gray-200 hover:bg-gray-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
              >
                <X className="w-4 h-4 sm:w-4.5 sm:h-4.5" />
              </button>
            </div>
          )}

          {/* VIEW 1: CHOICES (Main view) */}
          {view === "CHOICES" && (
            <div className="px-4 pb-4 sm:px-5 sm:pb-5 overflow-y-auto">
              {/* Header info */}
              <div className="text-center max-w-lg mx-auto mb-3.5 sm:mb-4">
                <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-accent/10 dark:bg-accent/20 text-accent font-semibold text-[11px] mb-1.5 border border-accent/20">
                  <Sparkles className="w-3 h-3" />
                  <span>Mở khóa nội dung bài học</span>
                </div>
                <h3 className="text-base sm:text-lg font-bold text-gray-900 dark:text-white tracking-tight">
                  Lựa chọn gói truy cập phù hợp với bạn
                </h3>
                <p className="mt-1 text-[11px] sm:text-xs text-gray-500 dark:text-gray-400 line-clamp-1">
                  Để tiếp tục học <span className="font-semibold text-gray-800 dark:text-gray-200">&ldquo;{courseTitle}&rdquo;</span>
                </p>
              </div>

              {/* 2 Choice Cards */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4 items-stretch">
                
                {/* Option 1: Standalone Course (Lifetime - Primary) */}
                <div className="relative rounded-2xl border-2 border-[#FF5A1F] bg-gradient-to-b from-[#FF5A1F]/[0.05] to-[#FF5A1F]/[0.1] dark:from-[#FF5A1F]/[0.12] dark:to-[#FF5A1F]/[0.05] p-4 flex flex-col justify-between shadow-md shadow-[#FF5A1F]/10">
                  <div className="absolute -top-2.5 right-3">
                    <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-[#FF5A1F] text-white shadow-xs">
                      <Infinity className="w-2.5 h-2.5" />
                      Khuyên Dùng • Trọn Đời
                    </span>
                  </div>

                  <div>
                    <div className="flex items-center gap-2 mb-2">
                      <div className="w-7 h-7 rounded-lg bg-[#FF5A1F] text-white flex items-center justify-center shadow-xs">
                        <BookOpen className="w-3.5 h-3.5" />
                      </div>
                    </div>

                    <h4 className="text-sm sm:text-base font-bold text-gray-900 dark:text-white">
                      Mua lẻ khóa học này
                    </h4>
                    <p className="text-[11px] text-gray-600 dark:text-gray-300 mt-0.5 leading-snug">
                      Thanh toán 1 lần, học không giới hạn thời gian.
                    </p>

                    <div className="my-2.5 pt-2 border-t border-[#FF5A1F]/20 dark:border-[#FF5A1F]/20 flex items-baseline">
                      <span className="text-xl sm:text-2xl font-black text-[#FF5A1F]">
                        {formattedCoursePrice}
                      </span>
                      <span className="text-[10px] text-gray-600 dark:text-gray-400 ml-1 font-medium">
                        / vĩnh viễn
                      </span>
                    </div>

                    {/* Highlights */}
                    <ul className="space-y-1.5 text-[11px] sm:text-xs text-gray-700 dark:text-gray-200">
                      <li className="flex items-start gap-1.5">
                        <Check className="w-3.5 h-3.5 text-emerald-500 shrink-0 mt-0.5" />
                        <span className="font-semibold text-gray-900 dark:text-white">Sở hữu trọn đời toàn bộ bài học</span>
                      </li>
                      <li className="flex items-start gap-1.5">
                        <Check className="w-3.5 h-3.5 text-emerald-500 shrink-0 mt-0.5" />
                        <span>Tài liệu lý thuyết, source code & bài tập</span>
                      </li>
                      <li className="flex items-start gap-1.5">
                        <Check className="w-3.5 h-3.5 text-emerald-500 shrink-0 mt-0.5" />
                        <span>Hỏi đáp trực tiếp dưới mỗi bài học</span>
                      </li>
                    </ul>
                  </div>

                  <div className="mt-3.5 pt-2">
                    <button
                      type="button"
                      onClick={onBuySingleCourse}
                      disabled={isCreatingPayment}
                      className="w-full inline-flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-full font-bold text-xs bg-[#FF5A1F] hover:bg-[#e04b16] text-white shadow-sm shadow-[#FF5A1F]/25 hover:shadow-md transition-all cursor-pointer disabled:opacity-50"
                    >
                      <span>Mua lẻ khóa học</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>

                {/* Option 2: Premium Subscription (Secondary) */}
                <div className="relative rounded-2xl border border-border bg-background/60 p-4 flex flex-col justify-between transition-all shadow-xs">
                  <div>
                    <div className="flex items-center justify-between gap-2 mb-2">
                      <div className="w-7 h-7 rounded-lg bg-amber-500/10 dark:bg-amber-500/20 text-amber-600 dark:text-amber-400 flex items-center justify-center">
                        <Crown className="w-3.5 h-3.5" />
                      </div>
                      <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-semibold bg-amber-50 dark:bg-amber-950/60 text-amber-700 dark:text-amber-300 border border-amber-200/60 dark:border-amber-800/60">
                        Hội viên VIP
                      </span>
                    </div>

                    <h4 className="text-sm sm:text-base font-bold text-gray-900 dark:text-white">
                      Nâng cấp gói Premium
                    </h4>
                    <p className="text-[11px] text-gray-500 dark:text-gray-400 mt-0.5 leading-snug">
                      Hội viên VIP mở khóa toàn diện nền tảng.
                    </p>

                    <div className="my-2.5 pt-2 border-t border-[#E8E8E8] dark:border-border flex items-baseline min-h-[36px]">
                      {isLoadingPlans && !formattedMinPremiumPrice ? (
                        <div className="h-6 w-28 bg-muted rounded-md" />
                      ) : formattedMinPremiumPrice ? (
                        <>
                          <span className="text-xl sm:text-2xl font-black text-gray-900 dark:text-white">
                            {formattedMinPremiumPrice}
                          </span>
                          <span className="text-[10px] text-gray-500 dark:text-gray-400 ml-1 font-medium">
                            / tháng (từ)
                          </span>
                        </>
                      ) : (
                        <span className="text-sm font-bold text-gray-900 dark:text-white">
                          Gói Hội Viên VIP
                        </span>
                      )}
                    </div>

                    {/* Highlights */}
                    <ul className="space-y-1.5 text-[11px] sm:text-xs text-gray-600 dark:text-gray-300">
                      <li className="flex items-start gap-1.5">
                        <Zap className="w-3.5 h-3.5 text-amber-500 shrink-0 mt-0.5" />
                        <span>Mở khóa TẤT CẢ các khóa học</span>
                      </li>
                      <li className="flex items-start gap-1.5">
                        <Check className="w-3.5 h-3.5 text-emerald-500 shrink-0 mt-0.5" />
                        <span>Toàn bộ ngân hàng câu hỏi phỏng vấn</span>
                      </li>
                      <li className="flex items-start gap-1.5">
                        <Check className="w-3.5 h-3.5 text-emerald-500 shrink-0 mt-0.5" />
                        <span>Tự do học mọi lộ trình, tiết kiệm chi phí</span>
                      </li>
                    </ul>
                  </div>

                  <div className="mt-3.5 pt-2">
                    <button
                      type="button"
                      onClick={() => setView("PLANS")}
                      className="w-full inline-flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-full font-semibold text-xs bg-surface text-foreground border border-slate-300 dark:border-slate-600 hover:bg-muted dark:hover:bg-slate-700 transition-all cursor-pointer shadow-2xs"
                    >
                      <span>Nâng cấp Premium</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>

              </div>
            </div>
          )}

          {/* VIEW 2: PREMIUM PLANS SELECTION (Styled exactly like /pricing cards) */}
          {view === "PLANS" && (
            <div className="px-4 pb-4 sm:px-5 sm:pb-5 overflow-y-auto">
              <div className="text-center max-w-md mx-auto mb-4">
                <div className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-slate-100 text-slate-800 border border-slate-200 dark:bg-slate-800 dark:text-slate-200 dark:border-slate-700 font-mono font-semibold text-[11px] mb-1">
                  <Crown className="w-3 h-3" />
                  <span>Gói Hội Viên VIP</span>
                </div>
                <h3 className="text-base sm:text-lg font-bold text-gray-900 dark:text-white">
                  Chọn gói Premium phù hợp với bạn
                </h3>
                <p className="text-[11px] sm:text-xs text-gray-500 dark:text-gray-400 mt-0.5">
                  Mở khóa toàn bộ các khóa học và câu hỏi phỏng vấn trên JavaBuilder.
                </p>
              </div>

              {isLoadingPlans ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 sm:gap-4  py-2">
                  {[1, 2].map((i) => (
                    <div key={i} className="h-64 bg-gray-100 dark:bg-slate-800 rounded-2xl p-4 space-y-3" />
                  ))}
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 sm:gap-4 items-stretch">
                  {plans.map((plan) => {
                    const isYearly = plan.durationDays >= 365;
                    const isMonth = plan.durationDays <= 31;
                    const isPopular = isMonth;

                    const baseFeatures = plan.features
                      ? plan.features.split("|").map((f: string) => f.trim()).filter(Boolean)
                      : [];

                    const defaultFeatures = [
                      "Mở khóa toàn bộ các khóa học trên hệ thống",
                      "Ôn tập toàn bộ câu hỏi phỏng vấn chuyên sâu",
                      ...baseFeatures,
                    ];

                    const periodText = isMonth
                      ? "/ tháng"
                      : isYearly
                        ? "/ năm"
                        : `/${plan.durationDays} ngày`;

                    const monthlyEquivalent = isYearly
                      ? `~ ${formatPlanPrice(Math.round(plan.price / 12))} đ / tháng`
                      : null;

                    return (
                      <div
                        key={plan.id}
                        className={`relative rounded-2xl p-4 sm:p-5 flex flex-col justify-between transition-all duration-300 shadow-xs ${
                          isPopular
                            ? "border-2 border-[#FF5A1F] ring-1 ring-[#FF5A1F]/20 bg-[#FF5A1F]/[0.03] dark:bg-[#FF5A1F]/[0.06] shadow-md scale-[1.01]"
                            : "border border-[#E8E8E8] dark:border-border bg-white dark:bg-surface"
                        }`}
                      >
                        {isPopular && (
                          <div className="absolute -top-2.5 left-1/2 -translate-x-1/2">
                            <span className="bg-[#FF5A1F] text-white text-[10px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full shadow-xs">
                              Phổ biến nhất
                            </span>
                          </div>
                        )}

                        {isYearly && !isPopular && (
                          <div className="absolute -top-2.5 right-3">
                            <span className="bg-emerald-500 text-white text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full shadow-xs">
                              Tiết kiệm 58%
                            </span>
                          </div>
                        )}

                        <div className="space-y-3">
                          <div className="text-center">
                            <h4 className="text-sm sm:text-base font-bold text-foreground mb-0.5">
                              {plan.name}
                            </h4>
                            <p className="text-[11px] text-muted-foreground min-h-[22px] flex items-center justify-center line-clamp-1">
                              {plan.description || "Phù hợp để nâng cao kỹ năng toàn diện"}
                            </p>

                            <div className="flex items-baseline justify-center gap-1 mt-2">
                              <span className="text-xl sm:text-2xl font-extrabold text-[#171717] dark:text-white">
                                {formatPlanPrice(plan.price)}
                              </span>
                              <span className="text-xs text-muted-foreground">đ {periodText}</span>
                            </div>

                            {monthlyEquivalent && (
                              <p className="text-[10px] sm:text-[11px] text-emerald-600 dark:text-emerald-400 font-semibold mt-0.5">
                                {monthlyEquivalent}
                              </p>
                            )}
                          </div>

                          <div className="border-t border-[#E8E8E8] dark:border-border my-1" />

                          <ul className="space-y-1.5">
                            {defaultFeatures.slice(0, 4).map((feat, idx) => (
                              <li key={idx} className="flex items-start gap-1.5 text-left">
                                <Check className="w-3.5 h-3.5 text-emerald-500 shrink-0 mt-0.5" />
                                <span className="text-[11px] sm:text-xs text-foreground/90 font-medium leading-snug">
                                  {feat}
                                </span>
                              </li>
                            ))}
                          </ul>
                        </div>

                        <div className="mt-4 pt-2">
                          <button
                            type="button"
                            onClick={() => handleSelectPlan(plan)}
                            className="w-full py-2.5 px-3 rounded-full font-bold text-xs transition-all duration-200 flex items-center justify-center gap-1.5 cursor-pointer bg-[#FF5A1F] hover:bg-[#e04b16] active:scale-95 text-white shadow-xs"
                          >
                            <span>Đăng ký ngay</span>
                            <ArrowRight className="w-3 h-3" />
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}

              <div className="mt-3.5 pt-2 border-t border-gray-100 dark:border-slate-800 text-center">
                <span className="text-[10px] sm:text-[11px] text-gray-500 dark:text-gray-400">
                  Thanh toán tự động qua PayOS • Kích hoạt tài khoản ngay tức thì
                </span>
              </div>
            </div>
          )}

          {/* VIEW 3: PREMIUM PAYMENT WITH QR */}
          {view === "PAYMENT" && (
            <div className="p-5">
              {isSubscribing || !paymentData ? (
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
              ) : (
                <div className="space-y-4">
                  {/* Order Summary */}
                  <div className="rounded-xl border border-border bg-muted/30 px-3.5 py-3 space-y-2">
                    <div className="flex items-start justify-between gap-2">
                      <p className="text-xs font-semibold text-foreground line-clamp-2 leading-snug">
                        {selectedPlan?.name || "Gói Premium"}
                      </p>
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[10px] font-semibold bg-amber-500/10 text-amber-600 dark:text-amber-400 border border-amber-500/20 shrink-0">
                        Chờ thanh toán
                      </span>
                    </div>

                    <div className="flex items-baseline justify-between pt-1.5 border-t border-border/60">
                      <span className="text-xs text-muted-foreground">Số tiền</span>
                      <span className="text-lg font-bold tabular-nums text-[#FF5A1F]">
                        {formatPlanPrice(paymentData.totalPrice)}đ
                      </span>
                    </div>
                  </div>

                  {/* QR Code */}
                  {paymentData.qrCode && (
                    <div className="flex flex-col items-center">
                      <div className="p-3 bg-white rounded-xl border border-border shadow-2xs">
                        <QRCodeSVG value={paymentData.qrCode} size={184} level="M" />
                      </div>
                      <p className="mt-2 text-[11px] text-muted-foreground">
                        Mở ứng dụng ngân hàng để quét mã VietQR
                      </p>
                    </div>
                  )}

                  {/* Order Info */}
                  <div className="flex items-center justify-between px-3.5 py-2.5 rounded-lg border border-border bg-background/60 text-xs">
                    <span className="text-muted-foreground">Mã đơn hàng</span>
                    <span className="font-mono font-semibold tabular-nums text-foreground">
                      #{paymentData.orderCode}
                    </span>
                  </div>

                  {/* Checkout Button */}
                  {paymentData.checkoutUrl && (
                    <div className="flex justify-center pt-0.5">
                      <a
                        href={paymentData.checkoutUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-lg text-xs font-semibold bg-[#FF5A1F] hover:bg-[#e04b16] text-white shadow-xs transition-colors cursor-pointer"
                      >
                        <span>Mở trang thanh toán PayOS</span>
                        <ExternalLink className="w-3.5 h-3.5" />
                      </a>
                    </div>
                  )}

                  {/* Back to select other plans & Footer Note */}
                  <div className="pt-2 border-t border-border/60 flex items-center justify-between text-[11px] text-muted-foreground">
                    <button
                      type="button"
                      onClick={() => setView("PLANS")}
                      className="text-[#FF5A1F] hover:underline cursor-pointer font-medium"
                    >
                      ← Đổi gói khác
                    </button>
                    <div className="flex items-center gap-1">
                      <Lock className="w-3 h-3" />
                      <span>Bảo mật qua PayOS</span>
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}

        </div>
      </div>
    </div>
  );
}
