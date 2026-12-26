"use client";

import { useEffect, useState, FormEvent } from "react";
import Image from "next/image";
import { X, BookOpen, Flame, Crown } from "lucide-react";
import {
  CouponResponse,
  CouponScope,
  CreateCouponRequest,
  DiscountType,
  UpdateCouponRequest,
} from "@/types/coupon";
import { FilterSelect, FilterOption } from "@/components/ui/select";
import { DateTimePicker } from "@/components/ui/date-time-picker";
import { Button } from "@/components/ui/button";
import { courseApi } from "@/services/course.service";
import { challengeService } from "@/services/challenge.service";
import { subscriptionPlanService } from "@/services/subscription-plan.service";
import { formatPriceInput, parsePriceInput } from "@/utils/formatters";

const DISCOUNT_TYPE_OPTIONS: FilterOption[] = [
  { value: DiscountType.PERCENTAGE, label: "Phần trăm (%)" },
  { value: DiscountType.FIXED_AMOUNT, label: "Số tiền cố định (đ)" },
];

const SCOPE_OPTIONS: FilterOption[] = [
  { value: CouponScope.ALL, label: "Tất cả sản phẩm" },
  { value: CouponScope.COURSE, label: "Khóa học" },
  { value: CouponScope.CHALLENGE, label: "Thử thách" },
  { value: CouponScope.SUBSCRIPTION, label: "Gói hội viên" },
];

interface CouponFormModalProps {
  isOpen: boolean;
  coupon: CouponResponse | null;
  isSubmitting: boolean;
  onClose: () => void;
  onSubmitCreate: (payload: CreateCouponRequest) => Promise<void>;
  onSubmitUpdate: (id: string, payload: UpdateCouponRequest) => Promise<void>;
}

const toLocalDatetimeInput = (iso?: string | null) => {
  if (!iso) return "";
  const d = new Date(iso);
  const offset = d.getTimezoneOffset();
  const local = new Date(d.getTime() - offset * 60 * 1000);
  return local.toISOString().slice(0, 16);
};

const formatVnd = (amount?: number | null) => {
  if (!amount || amount <= 0) return "Miễn phí";
  return new Intl.NumberFormat("vi-VN").format(Math.round(amount)) + " VNĐ";
};

const INPUT_CLASS =
  "h-9 w-full rounded-xl border border-border bg-background px-3 text-xs text-foreground placeholder:text-muted-foreground transition-colors focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/15 disabled:opacity-50";

export default function CouponFormModal({
  isOpen,
  coupon,
  isSubmitting,
  onClose,
  onSubmitCreate,
  onSubmitUpdate,
}: CouponFormModalProps) {
  const isEdit = Boolean(coupon);

  const [code, setCode] = useState("");
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [discountType, setDiscountType] = useState<DiscountType>(DiscountType.PERCENTAGE);
  const [discountValue, setDiscountValue] = useState("10");
  const [maxDiscountAmount, setMaxDiscountAmount] = useState("");
  const [minOrderAmount, setMinOrderAmount] = useState("0");
  const [applicableScope, setApplicableScope] = useState<CouponScope>(CouponScope.ALL);
  const [applicableTargetId, setApplicableTargetId] = useState("");
  const [maxUsage, setMaxUsage] = useState("");
  const [maxUsagePerUser, setMaxUsagePerUser] = useState("1");
  const [startAt, setStartAt] = useState("");
  const [endAt, setEndAt] = useState("");
  const [isActive, setIsActive] = useState(true);
  const [isPublic, setIsPublic] = useState(true);
  const [formError, setFormError] = useState<string | null>(null);
  const [targetOptions, setTargetOptions] = useState<FilterOption[]>([]);
  const [loadingTargets, setLoadingTargets] = useState(false);

  // Lock body scroll & Escape key
  useEffect(() => {
    if (!isOpen) return;
    const original = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === "Escape" && !isSubmitting) onClose();
    };
    window.addEventListener("keydown", handleEsc);
    return () => {
      document.body.style.overflow = original;
      window.removeEventListener("keydown", handleEsc);
    };
  }, [isOpen, isSubmitting, onClose]);

  useEffect(() => {
    if (!isOpen || applicableScope === CouponScope.ALL) {
      setTargetOptions([]);
      return;
    }

    let cancelled = false;
    const fetchTargets = async () => {
      setLoadingTargets(true);
      try {
        if (applicableScope === CouponScope.COURSE) {
          const res = await courseApi.getCourses(1, 100);
          const list = res.data?.data ?? [];
          if (!cancelled) {
            setTargetOptions([
              {
                value: "",
                label: "Tất cả khóa học",
                description: "Áp dụng cho mọi khóa học trên hệ thống",
              },
              ...list.map((c) => ({
                value: c.id,
                label: c.title,
                description: `${formatVnd(c.price)} • ${c.level || "ALL"}`,
                icon: (
                  <div className="relative h-7 w-10 shrink-0 overflow-hidden rounded-md border border-border bg-muted flex items-center justify-center">
                    {c.thumbnailUrl ? (
                      <Image
                        src={c.thumbnailUrl}
                        alt={c.title}
                        fill
                        sizes="40px"
                        className="object-cover"
                      />
                    ) : (
                      <BookOpen className="h-3.5 w-3.5 text-primary" />
                    )}
                  </div>
                ),
              })),
            ]);
          }
        } else if (applicableScope === CouponScope.CHALLENGE) {
          const res = await challengeService.getChallenges(undefined, 1, 100);
          const list = res.data?.data ?? [];
          if (!cancelled) {
            setTargetOptions([
              {
                value: "",
                label: "Tất cả thử thách",
                description: "Áp dụng cho mọi thử thách trên hệ thống",
              },
              ...list.map((ch) => ({
                value: ch.id,
                label: ch.title,
                description: `${formatVnd(ch.price)} • ${ch.totalDays} ngày • ${ch.level}`,
                icon: ch.thumbnailUrl ? (
                  /* eslint-disable-next-line @next/next/no-img-element */
                  <img
                    src={ch.thumbnailUrl}
                    alt={ch.title}
                    className="h-7 w-10 shrink-0 rounded-md object-cover border border-border/60"
                  />
                ) : (
                  <div
                    className="h-7 w-10 shrink-0 rounded-md flex items-center justify-center text-white"
                    style={{
                      background:
                        ch.colorGradient ||
                        "linear-gradient(135deg, #f97316 0%, #ea580c 100%)",
                    }}
                  >
                    <Flame className="h-3.5 w-3.5" />
                  </div>
                ),
              })),
            ]);
          }
        } else if (applicableScope === CouponScope.SUBSCRIPTION) {
          const res = await subscriptionPlanService.getPlans();
          const list = res.data ?? [];
          if (!cancelled) {
            setTargetOptions([
              {
                value: "",
                label: "Tất cả gói hội viên",
                description: "Áp dụng cho mọi gói Premium",
              },
              ...list.map((p) => ({
                value: p.id,
                label: p.name,
                description: `${formatVnd(p.price)} • ${p.durationDays} ngày`,
                icon: (
                  <div className="h-7 w-10 shrink-0 rounded-md bg-amber-500/15 text-amber-600 dark:text-amber-400 flex items-center justify-center border border-amber-500/25">
                    <Crown className="h-3.5 w-3.5" />
                  </div>
                ),
              })),
            ]);
          }
        }
      } catch {
        if (!cancelled) setTargetOptions([]);
      } finally {
        if (!cancelled) setLoadingTargets(false);
      }
    };

    fetchTargets();
    return () => {
      cancelled = true;
    };
  }, [isOpen, applicableScope]);

  useEffect(() => {
    if (!isOpen) return;
    setFormError(null);
    if (coupon) {
      setCode(coupon.code);
      setName(coupon.name);
      setDescription(coupon.description ?? "");
      setDiscountType(coupon.discountType);
      setDiscountValue(
        coupon.discountType === DiscountType.FIXED_AMOUNT
          ? formatPriceInput(String(coupon.discountValue))
          : String(coupon.discountValue)
      );
      setMaxDiscountAmount(
        coupon.maxDiscountAmount != null
          ? formatPriceInput(String(coupon.maxDiscountAmount))
          : ""
      );
      setMinOrderAmount(
        coupon.minOrderAmount != null
          ? formatPriceInput(String(coupon.minOrderAmount))
          : "0"
      );
      setApplicableScope(coupon.applicableScope);
      setApplicableTargetId(coupon.applicableTargetId ?? "");
      setMaxUsage(coupon.maxUsage != null ? String(coupon.maxUsage) : "");
      setMaxUsagePerUser(
        coupon.maxUsagePerUser != null ? String(coupon.maxUsagePerUser) : "1"
      );
      setStartAt(toLocalDatetimeInput(coupon.startAt));
      setEndAt(toLocalDatetimeInput(coupon.endAt));
      setIsActive(coupon.isActive);
      setIsPublic(coupon.isPublic);
    } else {
      const now = new Date();
      const nextMonth = new Date(now.getTime() + 30 * 24 * 60 * 60 * 1000);
      setCode("");
      setName("");
      setDescription("");
      setDiscountType(DiscountType.PERCENTAGE);
      setDiscountValue("10");
      setMaxDiscountAmount("");
      setMinOrderAmount("0");
      setApplicableScope(CouponScope.ALL);
      setApplicableTargetId("");
      setMaxUsage("");
      setMaxUsagePerUser("1");
      setStartAt(toLocalDatetimeInput(now.toISOString()));
      setEndAt(toLocalDatetimeInput(nextMonth.toISOString()));
      setIsActive(true);
      setIsPublic(true);
    }
  }, [isOpen, coupon]);

  if (!isOpen) return null;

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setFormError(null);

    if (!isEdit && !code.trim()) {
      setFormError("Vui lòng nhập mã giảm giá");
      return;
    }
    if (!name.trim()) {
      setFormError("Vui lòng nhập tên chương trình");
      return;
    }
    if (!startAt || !endAt) {
      setFormError("Vui lòng chọn thời gian bắt đầu và kết thúc");
      return;
    }
    if (new Date(endAt) <= new Date(startAt)) {
      setFormError("Thời gian kết thúc phải sau thời gian bắt đầu");
      return;
    }

    const parsedDiscount =
      discountType === DiscountType.FIXED_AMOUNT
        ? parsePriceInput(discountValue)
        : Number(discountValue);
    if (!parsedDiscount || parsedDiscount <= 0) {
      setFormError("Giá trị giảm phải lớn hơn 0");
      return;
    }
    if (discountType === DiscountType.PERCENTAGE && parsedDiscount > 100) {
      setFormError("Giảm theo phần trăm không được vượt quá 100%");
      return;
    }

    const common = {
      name: name.trim(),
      description: description.trim() || undefined,
      discountType,
      discountValue: parsedDiscount,
      maxDiscountAmount: maxDiscountAmount.trim() ? parsePriceInput(maxDiscountAmount) : null,
      minOrderAmount: minOrderAmount.trim() ? parsePriceInput(minOrderAmount) : 0,
      applicableScope,
      applicableTargetId:
        applicableScope !== CouponScope.ALL && applicableTargetId.trim()
          ? applicableTargetId.trim()
          : null,
      maxUsage: maxUsage ? Number(maxUsage) : null,
      maxUsagePerUser: maxUsagePerUser ? Number(maxUsagePerUser) : 1,
      startAt: new Date(startAt).toISOString(),
      endAt: new Date(endAt).toISOString(),
      isActive,
      isPublic,
    };

    if (isEdit && coupon) {
      await onSubmitUpdate(coupon.id, common);
    } else {
      await onSubmitCreate({
        code: code.trim().toUpperCase(),
        ...common,
      });
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-black/50 p-4 backdrop-blur-xs transition-all"
      role="dialog"
      aria-modal="true"
      aria-labelledby="coupon-modal-heading"
      onClick={() => !isSubmitting && onClose()}
    >
      <div
        className="relative my-auto w-full max-w-3xl"
        onClick={(e) => e.stopPropagation()}
      >
        <form
          onSubmit={handleSubmit}
          className="rounded-2xl border border-border bg-surface shadow-2xl"
        >
          {/* Header (matches CategoryModalShell) */}
          <div className="flex items-start justify-between gap-4 rounded-t-2xl border-b border-border px-6 py-4">
            <div className="min-w-0">
              <h2
                id="coupon-modal-heading"
                className="text-base sm:text-lg font-bold text-foreground"
              >
                {isEdit ? `Chỉnh sửa mã ${coupon?.code}` : "Tạo mã giảm giá mới"}
              </h2>
              <p className="mt-0.5 text-xs text-text-muted">
                Thiết lập thông tin chương trình, mức giảm giá và phạm vi áp dụng
              </p>
            </div>
            <button
              type="button"
              onClick={onClose}
              disabled={isSubmitting}
              aria-label="Đóng"
              className="-mr-1 -mt-1 flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-text-muted transition hover:bg-primary-soft hover:text-primary disabled:opacity-50 dark:hover:bg-muted dark:hover:text-white cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          {/* Body */}
          <div className="px-6 py-5 space-y-5">
            {formError && (
              <div
                role="alert"
                className="rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs font-medium text-rose-700 dark:border-rose-900/50 dark:bg-rose-950/40 dark:text-rose-300"
              >
                {formError}
              </div>
            )}

            {/* Section 1: Thông tin cơ bản & Thời gian */}
            <div className="space-y-3.5">
              <p className="text-[11px] font-bold uppercase tracking-wider text-muted-foreground">
                Thông tin chung
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div className="space-y-1.5">
                  <label htmlFor="coupon-code" className="block text-xs font-semibold text-foreground">
                    Mã giảm giá <span className="text-rose-500">*</span>
                  </label>
                  <input
                    id="coupon-code"
                    name="code"
                    type="text"
                    required
                    disabled={isEdit}
                    value={code}
                    onChange={(e) => setCode(e.target.value.toUpperCase())}
                    placeholder="VD: TET2026"
                    autoCorrect="off"
                    spellCheck={false}
                    className={`${INPUT_CLASS} font-mono uppercase`}
                  />
                </div>

                <div className="space-y-1.5">
                  <label htmlFor="coupon-name" className="block text-xs font-semibold text-foreground">
                    Tên chương trình <span className="text-rose-500">*</span>
                  </label>
                  <input
                    id="coupon-name"
                    name="name"
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="VD: Ưu đãi Tết Nguyên Đán"
                    className={INPUT_CLASS}
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div className="space-y-1.5">
                  <span className="block text-xs font-semibold text-foreground">
                    Thời gian bắt đầu <span className="text-rose-500">*</span>
                  </span>
                  <DateTimePicker
                    value={startAt}
                    onChange={setStartAt}
                    placeholder="Chọn thời gian bắt đầu..."
                    presetType="start"
                  />
                </div>

                <div className="space-y-1.5">
                  <span className="block text-xs font-semibold text-foreground">
                    Thời gian kết thúc <span className="text-rose-500">*</span>
                  </span>
                  <DateTimePicker
                    value={endAt}
                    onChange={setEndAt}
                    placeholder="Chọn thời gian kết thúc..."
                    align="right"
                    presetType="end"
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <label htmlFor="coupon-desc" className="block text-xs font-semibold text-foreground">
                  Mô tả ngắn
                </label>
                <input
                  id="coupon-desc"
                  name="description"
                  type="text"
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Ghi chú ngắn gọn về điều kiện hoặc dịp khuyến mãi..."
                  className={INPUT_CLASS}
                />
              </div>
            </div>

            {/* Section 2: Mức giảm & Giới hạn */}
            <div className="border-t border-border/70 pt-4 space-y-3.5">
              <p className="text-[11px] font-bold uppercase tracking-wider text-muted-foreground">
                Mức giảm & Giới hạn
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
                <div className="space-y-1.5">
                  <span className="block text-xs font-semibold text-foreground">
                    Loại giảm giá
                  </span>
                  <FilterSelect
                    value={discountType}
                    onChange={(val) => {
                      const next = String(val) as DiscountType;
                      setDiscountType(next);
                      setDiscountValue(next === DiscountType.PERCENTAGE ? "10" : "");
                    }}
                    options={DISCOUNT_TYPE_OPTIONS}
                    size="sm"
                    className="!block"
                    triggerClassName="!h-9 rounded-xl text-xs bg-background border-border"
                  />
                </div>

                <div className="space-y-1.5">
                  <label htmlFor="coupon-value" className="block text-xs font-semibold text-foreground">
                    Giá trị giảm {discountType === DiscountType.PERCENTAGE ? "(%)" : "(VNĐ)"}{" "}
                    <span className="text-rose-500">*</span>
                  </label>
                  <input
                    id="coupon-value"
                    name="discountValue"
                    type={discountType === DiscountType.PERCENTAGE ? "number" : "text"}
                    inputMode="numeric"
                    min={discountType === DiscountType.PERCENTAGE ? "1" : undefined}
                    max={discountType === DiscountType.PERCENTAGE ? "100" : undefined}
                    required
                    value={discountValue}
                    onChange={(e) => {
                      const raw = e.target.value;
                      if (discountType === DiscountType.FIXED_AMOUNT) {
                        setDiscountValue(raw.replace(/\D/g, "") ? formatPriceInput(raw) : "");
                      } else {
                        setDiscountValue(raw);
                      }
                    }}
                    placeholder={discountType === DiscountType.PERCENTAGE ? "VD: 20" : "VD: 50.000"}
                    className={`${INPUT_CLASS} tabular-nums`}
                  />
                </div>

                <div className="space-y-1.5">
                  <label htmlFor="coupon-max-discount" className="block text-xs font-semibold text-foreground">
                    Giảm tối đa (VNĐ)
                  </label>
                  <input
                    id="coupon-max-discount"
                    name="maxDiscountAmount"
                    type="text"
                    inputMode="numeric"
                    disabled={discountType === DiscountType.FIXED_AMOUNT}
                    value={maxDiscountAmount}
                    onChange={(e) => {
                      const raw = e.target.value;
                      setMaxDiscountAmount(raw.replace(/\D/g, "") ? formatPriceInput(raw) : "");
                    }}
                    placeholder="VD: 100.000"
                    className={`${INPUT_CLASS} tabular-nums`}
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
                <div className="space-y-1.5">
                  <label htmlFor="coupon-min-order" className="block text-xs font-semibold text-foreground">
                    Đơn tối thiểu (VNĐ)
                  </label>
                  <input
                    id="coupon-min-order"
                    name="minOrderAmount"
                    type="text"
                    inputMode="numeric"
                    value={minOrderAmount}
                    onChange={(e) => {
                      const raw = e.target.value;
                      setMinOrderAmount(raw.replace(/\D/g, "") ? formatPriceInput(raw) : "");
                    }}
                    placeholder="VD: 200.000"
                    className={`${INPUT_CLASS} tabular-nums`}
                  />
                </div>

                <div className="space-y-1.5">
                  <label htmlFor="coupon-max-usage" className="block text-xs font-semibold text-foreground">
                    Tổng lượt dùng
                  </label>
                  <input
                    id="coupon-max-usage"
                    name="maxUsage"
                    type="number"
                    min="1"
                    value={maxUsage}
                    onChange={(e) => setMaxUsage(e.target.value)}
                    placeholder="Không giới hạn"
                    className={`${INPUT_CLASS} tabular-nums`}
                  />
                </div>

                <div className="space-y-1.5">
                  <label htmlFor="coupon-max-per-user" className="block text-xs font-semibold text-foreground">
                    Lượt / mỗi học viên
                  </label>
                  <input
                    id="coupon-max-per-user"
                    name="maxUsagePerUser"
                    type="number"
                    min="1"
                    value={maxUsagePerUser}
                    onChange={(e) => setMaxUsagePerUser(e.target.value)}
                    className={`${INPUT_CLASS} tabular-nums`}
                  />
                </div>
              </div>
            </div>

            {/* Section 3: Phạm vi & Hiển thị */}
            <div className="border-t border-border/70 pt-4 space-y-3.5">
              <p className="text-[11px] font-bold uppercase tracking-wider text-muted-foreground">
                Phạm vi & Hiển thị
              </p>

              <div className="space-y-3">
                <div className="space-y-1.5">
                  <span className="block text-xs font-semibold text-foreground">
                    Áp dụng cho
                  </span>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                    {SCOPE_OPTIONS.map((opt) => {
                      const active = applicableScope === opt.value;
                      return (
                        <button
                          key={String(opt.value)}
                          type="button"
                          onClick={() => {
                            setApplicableScope(opt.value as CouponScope);
                            setApplicableTargetId("");
                          }}
                          className={`h-9 px-3 rounded-xl border text-xs font-semibold transition-all cursor-pointer ${
                            active
                              ? "border-primary bg-primary/10 text-primary shadow-2xs"
                              : "border-border bg-background text-muted-foreground hover:bg-muted/60 hover:text-foreground"
                          }`}
                        >
                          {opt.label}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {applicableScope !== CouponScope.ALL && (
                  <div className="space-y-1.5">
                    <span className="block text-xs font-semibold text-foreground">
                      {applicableScope === CouponScope.COURSE
                        ? "Khóa học cụ thể"
                        : applicableScope === CouponScope.CHALLENGE
                          ? "Thử thách cụ thể"
                          : "Gói hội viên cụ thể"}
                    </span>
                    <FilterSelect
                      value={applicableTargetId}
                      onChange={(val) => setApplicableTargetId(String(val))}
                      options={
                        loadingTargets
                          ? [{ value: "", label: "Đang tải danh sách..." }]
                          : targetOptions
                      }
                      placeholder="Áp dụng tất cả"
                      size="sm"
                      className="!block"
                      triggerClassName="!h-9 rounded-xl text-xs bg-background border-border"
                    />
                  </div>
                )}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <button
                  type="button"
                  role="switch"
                  aria-checked={isActive}
                  onClick={() => setIsActive((v) => !v)}
                  className="flex items-center justify-between gap-3 rounded-xl border border-border bg-background/60 px-3.5 py-2.5 text-left transition-colors hover:border-primary/40 cursor-pointer"
                >
                  <div>
                    <span className="block text-xs font-semibold text-foreground">
                      Kích hoạt mã
                    </span>
                    <span className="block text-[11px] text-muted-foreground">
                      Cho phép áp dụng khi thanh toán
                    </span>
                  </div>
                  <span
                    className={`relative inline-flex h-5 w-9 shrink-0 rounded-full transition-colors ${
                      isActive ? "bg-primary" : "bg-muted-foreground/30"
                    }`}
                  >
                    <span
                      className={`inline-block h-4 w-4 transform rounded-full bg-white shadow-xs transition-transform mt-0.5 ${
                        isActive ? "translate-x-4.5" : "translate-x-0.5"
                      }`}
                    />
                  </span>
                </button>

                <button
                  type="button"
                  role="switch"
                  aria-checked={isPublic}
                  onClick={() => setIsPublic((v) => !v)}
                  className="flex items-center justify-between gap-3 rounded-xl border border-border bg-background/60 px-3.5 py-2.5 text-left transition-colors hover:border-primary/40 cursor-pointer"
                >
                  <div>
                    <span className="block text-xs font-semibold text-foreground">
                      Gợi ý công khai
                    </span>
                    <span className="block text-[11px] text-muted-foreground">
                      Hiện sẵn lúc thanh toán; tắt nếu nhập tay
                    </span>
                  </div>
                  <span
                    className={`relative inline-flex h-5 w-9 shrink-0 rounded-full transition-colors ${
                      isPublic ? "bg-primary" : "bg-muted-foreground/30"
                    }`}
                  >
                    <span
                      className={`inline-block h-4 w-4 transform rounded-full bg-white shadow-xs transition-transform mt-0.5 ${
                        isPublic ? "translate-x-4.5" : "translate-x-0.5"
                      }`}
                    />
                  </span>
                </button>
              </div>
            </div>
          </div>

          {/* Footer */}
          <div className="flex items-center justify-end gap-2.5 rounded-b-2xl border-t border-border bg-slate-50/50 px-6 py-3.5 dark:bg-surface">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={onClose}
              disabled={isSubmitting}
              className="h-9 rounded-lg cursor-pointer"
            >
              Hủy
            </Button>
            <Button
              type="submit"
              size="sm"
              loading={isSubmitting}
              className="h-9 rounded-lg cursor-pointer"
            >
              {isEdit ? "Lưu thay đổi" : "Tạo mã giảm giá"}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}
