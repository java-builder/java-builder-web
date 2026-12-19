"use client";

import { useState, useEffect, useCallback } from "react";
import { SubscriptionPlan } from "@/types/subscription";
import { subscriptionPlanService } from "@/services/subscription-plan.service";
import toast from "react-hot-toast";
import { formatNumber, formatPriceInput, parsePriceInput } from "@/utils/formatters";
import { Button } from "@/components/ui/button";
import {
  Check,
  Clock,
  CreditCard,
  Pencil,
  Plus,
  Trash2,
  Users,
  X,
} from "lucide-react";
import Link from "next/link";
import { AdminStatsGrid } from "@/components/admin/shared/AdminStatsGrid";
import { useI18n } from "@/contexts/I18nContext";
import { RefreshButton } from "@/components/ui/refresh-button";
import { Input } from "@/components/ui/input";

const freePlan = {
  id: "free",
  name: "Miễn phí",
  price: 0,
  durationDays: 0,
  description: "Bắt đầu hành trình học Java dành người mới",
  features: "Truy cập khóa học miễn phí|Đọc blog & bài viết|Tài liệu công khai|Tài liệu Premium (Ebooks)",
};

export default function AdminSubscriptionsPage() {
  const { t } = useI18n();
  const [plans, setPlans] = useState<SubscriptionPlan[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editingPlan, setEditingPlan] = useState<SubscriptionPlan | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formData, setFormData] = useState({
    name: "",
    price: "",
    durationDays: "",
    description: "",
    features: "",
  });

  const fetchPlans = useCallback(async () => {
    try {
      setIsLoading(true);
      const response = await subscriptionPlanService.getAllPlansAdmin();
      if (response.data) setPlans(response.data);
    } catch {
      toast.error(t("admin.common.loadError"));
    } finally {
      setIsLoading(false);
    }
  }, [t]);

  useEffect(() => {
    fetchPlans();
  }, [fetchPlans]);

  const handleOpenModal = (plan?: SubscriptionPlan) => {
    if (plan) {
      setEditingPlan(plan);
      setFormData({
        name: plan.name,
        price: formatPriceInput(String(plan.price)),
        durationDays: String(plan.durationDays),
        description: plan.description || "",
        features: plan.features || "",
      });
    } else {
      setEditingPlan(null);
      setFormData({
        name: "",
        price: "",
        durationDays: "",
        description: "",
        features: "",
      });
    }
    setShowModal(true);
  };

  const handleCloseModal = () => {
    setShowModal(false);
    setEditingPlan(null);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    try {
      const payload = {
        name: formData.name,
        price: parsePriceInput(formData.price),
        durationDays: Number(formData.durationDays),
        description: formData.description,
        features: formData.features,
      };

      if (editingPlan) {
        await subscriptionPlanService.updatePlan({
          id: editingPlan.id,
          ...payload
        });
        toast.success(t("admin.common.success"));
      } else {
        await subscriptionPlanService.createPlan(payload);
        toast.success(t("admin.common.success"));
      }
      handleCloseModal();
      fetchPlans();
    } catch {
      toast.error(t("admin.common.error"));
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDelete = async (planId: string, planName: string) => {
    if (!confirm(`Bạn có chắc chắn muốn xóa gói "${planName}"?`)) return;
    try {
      await subscriptionPlanService.deletePlan(planId);
      toast.success(t("admin.common.success"));
      fetchPlans();
    } catch {
      toast.error(t("admin.common.error"));
    }
  };

  const sortedPlans = [...plans].sort((a, b) => a.durationDays - b.durationDays);
  
  const filteredApiPlans = sortedPlans.filter(
    (p) => p.id !== "free" && p.price > 0 && !p.name.toLowerCase().includes("miễn phí")
  );
  const allPlans = [freePlan, ...filteredApiPlans];

  if (isLoading) {
    return (
      <div className="space-y-6 p-4 sm:p-6 animate-pulse">
        <div className="flex justify-between items-center">
          <div className="space-y-2">
            <div className="h-7 bg-muted rounded w-48" />
            <div className="h-4 bg-muted rounded w-72" />
          </div>
          <div className="h-9 bg-muted rounded-lg w-32 shrink-0" />
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {[1, 2, 3].map((i) => (
            <div key={i} className="bg-surface border border-border rounded-xl p-6 space-y-4 h-72" />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6 p-4 sm:p-6">
      {/* Admin Header */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-xl font-bold tracking-tight text-foreground sm:text-2xl">
            {t("admin.subscriptions.pageTitle")}
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            {t("admin.subscriptions.pageSubtitle")}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <RefreshButton onClick={fetchPlans} isLoading={isLoading} />
          <Button asChild variant="outline" size="sm" className="h-9 gap-1.5">
            <Link href="/admin/user-subscriptions">
              <Users className="h-3.5 w-3.5" />
              <span>Người dùng đăng ký</span>
            </Link>
          </Button>
          <Button
            type="button"
            size="sm"
            onClick={() => handleOpenModal()}
            className="h-9 gap-1.5"
          >
            <Plus className="h-3.5 w-3.5" />
            <span>Thêm gói</span>
          </Button>
        </div>
      </div>

      {/* Unified KPI Stats */}
      <AdminStatsGrid
        columns={3}
        items={[
          {
            label: "Tổng gói dịch vụ",
            value: allPlans.length,
            icon: CreditCard,
            accent: "neutral",
          },
          {
            label: "Gói trả phí (Premium)",
            value: filteredApiPlans.length,
            icon: Check,
            accent: "primary",
          },
          {
            label: "Gói miễn phí mặc định",
            value: 1,
            icon: Users,
            accent: "emerald",
          },
        ]}
      />

      {/* Plans Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5 items-stretch">
        {allPlans.map((plan) => {
          const isFree =
            plan.id === "free" ||
            plan.price === 0 ||
            plan.name.toLowerCase().includes("miễn phí");
          const featuresList = plan.features
            ? plan.features
                .split("|")
                .map((f) => f.trim())
                .filter(Boolean)
            : [];

          return (
            <div
              key={plan.id}
              className="flex flex-col justify-between rounded-xl border border-border bg-surface p-5 sm:p-6 transition-colors hover:border-primary/40"
            >
              <div>
                {/* Header Row */}
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <h3 className="text-base font-bold text-foreground truncate">
                        {plan.name}
                      </h3>
                      <span className="inline-flex shrink-0 items-center rounded-md border border-border bg-background px-2 py-0.5 text-[10px] font-semibold text-muted-foreground">
                        {isFree ? "Mặc định" : "Trả phí"}
                      </span>
                    </div>
                    <p className="mt-1 text-xs text-muted-foreground line-clamp-2">
                      {plan.description || "Gói dịch vụ hệ thống"}
                    </p>
                  </div>

                  {!isFree && (
                    <div className="flex items-center gap-1 shrink-0">
                      <button
                        type="button"
                        onClick={() => handleOpenModal(plan as SubscriptionPlan)}
                        className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-border bg-background text-muted-foreground transition-colors hover:border-primary/40 hover:text-primary cursor-pointer"
                        title="Chỉnh sửa"
                      >
                        <Pencil className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDelete(plan.id, plan.name)}
                        className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-border bg-background text-muted-foreground transition-colors hover:border-error/40 hover:bg-error-soft hover:text-error cursor-pointer"
                        title="Xóa gói"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  )}
                </div>

                {/* Price & Duration */}
                <div className="my-4 border-y border-border py-4">
                  <div className="flex items-baseline gap-1">
                    <span className="text-2xl sm:text-3xl font-extrabold tabular-nums tracking-tight text-foreground">
                      {plan.price === 0 ? "0" : formatNumber(plan.price)}
                    </span>
                    <span className="text-xs font-semibold text-muted-foreground">
                      VNĐ
                    </span>
                  </div>
                  <div className="mt-1 inline-flex items-center gap-1.5 text-xs text-muted-foreground">
                    <Clock className="h-3.5 w-3.5" />
                    <span>
                      {plan.durationDays > 0
                        ? `Thời hạn ${plan.durationDays} ngày`
                        : "Không giới hạn thời gian"}
                    </span>
                  </div>
                </div>

                {/* Feature List */}
                <div className="space-y-2">
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                    Quyền lợi ({featuresList.length})
                  </p>
                  <ul className="space-y-2">
                    {featuresList.map((feature, i) => (
                      <li
                        key={i}
                        className="flex items-start gap-2 text-xs text-muted-foreground leading-relaxed"
                      >
                        <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-500" />
                        <span className="text-foreground/90">{feature}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Modal Edit/Create */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div
            className="fixed inset-0 bg-black/50 backdrop-blur-xs transition-opacity"
            onClick={() => setShowModal(false)}
          />
          <div className="relative bg-surface rounded-xl w-full max-w-lg shadow-xl border border-border text-foreground overflow-hidden">
            {/* Modal Header */}
            <div className="flex items-center justify-between px-5 py-4 border-b border-border">
              <h3 className="font-semibold text-foreground text-sm">
                {editingPlan
                  ? `Chỉnh sửa gói "${editingPlan.name}"`
                  : "Thêm gói Premium mới"}
              </h3>
              <button
                type="button"
                onClick={() => setShowModal(false)}
                className="flex h-7 w-7 items-center justify-center rounded-lg text-muted-foreground hover:bg-muted hover:text-foreground transition-colors cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* Modal Form */}
            <form onSubmit={handleSubmit} className="p-5 space-y-4">
              <div>
                <label className="block text-xs font-semibold text-foreground mb-1.5">
                  Tên gói <span className="text-error">*</span>
                </label>
                <Input
                  type="text"
                  value={formData.name}
                  onChange={(e) =>
                    setFormData({ ...formData, name: e.target.value })
                  }
                  placeholder="Ví dụ: Premium Tháng, Premium Năm..."
                  required
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-foreground mb-1.5">
                    Giá (VNĐ) <span className="text-error">*</span>
                  </label>
                  <Input
                    type="text"
                    value={formData.price}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        price: formatPriceInput(e.target.value),
                      })
                    }
                    placeholder="499.000"
                    required
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-foreground mb-1.5">
                    Số ngày sử dụng <span className="text-error">*</span>
                  </label>
                  <Input
                    type="number"
                    value={formData.durationDays}
                    onChange={(e) =>
                      setFormData({ ...formData, durationDays: e.target.value })
                    }
                    placeholder="30"
                    required
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-foreground mb-1.5">
                  Mô tả ngắn
                </label>
                <Input
                  type="text"
                  value={formData.description}
                  onChange={(e) =>
                    setFormData({ ...formData, description: e.target.value })
                  }
                  placeholder="Ví dụ: Phù hợp để trải nghiệm toàn bộ khóa học..."
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-foreground mb-1.5">
                  Quyền lợi gói{" "}
                  <span className="text-muted-foreground font-normal">
                    (phân cách bằng dấu |)
                  </span>
                </label>
                <textarea
                  value={formData.features}
                  onChange={(e) =>
                    setFormData({ ...formData, features: e.target.value })
                  }
                  placeholder="Xem tất cả khóa học|Đọc tất cả bài viết|Tài liệu Premium (Ebooks)..."
                  className="w-full px-3 py-2 border border-border bg-background text-foreground rounded-lg focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/15 text-sm resize-y transition-colors"
                  rows={4}
                />
              </div>

              {/* Action Footer */}
              <div className="flex items-center justify-end gap-2 pt-3 border-t border-border">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => setShowModal(false)}
                >
                  Hủy
                </Button>
                <Button type="submit" size="sm" disabled={isSubmitting}>
                  {isSubmitting
                    ? "Đang lưu..."
                    : editingPlan
                      ? "Cập nhật gói"
                      : "Tạo gói mới"}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
