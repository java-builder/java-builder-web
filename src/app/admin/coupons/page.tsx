"use client";

import { useState } from "react";
import {
  Ticket,
  Plus,
  Search,
  Edit3,
  Trash2,
  Power,
  CheckCircle2,
  Globe,
  PauseCircle,
  RotateCw,
  X,
} from "lucide-react";
import { toast } from "react-hot-toast";
import { getErrorMessage } from "@/utils/apiError";
import {
  useCoupons,
  useCreateCoupon,
  useUpdateCoupon,
  useToggleCouponActive,
  useDeleteCoupon,
} from "@/hooks/useCoupon";
import {
  CouponResponse,
  CouponScope,
  CreateCouponRequest,
  DiscountType,
  UpdateCouponRequest,
} from "@/types/coupon";
import { AdminStatsGrid } from "@/components/admin/shared/AdminStatsGrid";
import CouponFormModal from "@/components/admin/coupons/CouponFormModal";
import ConfirmModal from "@/components/ui/confirm-modal";
import { Pagination } from "@/components/ui/pagination";
import { Button } from "@/components/ui/button";
import { FilterSelect, FilterOption } from "@/components/ui/select";

const formatVnd = (amount: number) =>
  new Intl.NumberFormat("vi-VN").format(Math.round(amount)) + "đ";

const formatDate = (iso?: string | null) => {
  if (!iso) return "—";
  return new Date(iso).toLocaleDateString("vi-VN", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
  });
};

const SCOPE_LABELS: Record<CouponScope, string> = {
  [CouponScope.ALL]: "Toàn hệ thống",
  [CouponScope.COURSE]: "Khóa học",
  [CouponScope.CHALLENGE]: "Thử thách",
  [CouponScope.SUBSCRIPTION]: "Gói hội viên",
};

const SCOPE_OPTIONS: FilterOption[] = [
  { value: "", label: "Tất cả phạm vi" },
  { value: CouponScope.ALL, label: "Toàn hệ thống" },
  { value: CouponScope.COURSE, label: "Khóa học" },
  { value: CouponScope.CHALLENGE, label: "Thử thách" },
  { value: CouponScope.SUBSCRIPTION, label: "Gói hội viên" },
];

const STATUS_OPTIONS: FilterOption[] = [
  { value: "", label: "Tất cả trạng thái" },
  {
    value: "true",
    label: "Đang hoạt động",
    badge: <span className="h-2 w-2 rounded-full bg-emerald-500" />,
  },
  {
    value: "false",
    label: "Tạm tắt",
    badge: <span className="h-2 w-2 rounded-full bg-gray-400" />,
  },
];

export default function AdminCouponsPage() {
  const [page, setPage] = useState(1);
  const [keyword, setKeyword] = useState("");
  const [isActiveFilter, setIsActiveFilter] = useState<string>("");
  const [scopeFilter, setScopeFilter] = useState<CouponScope | "">("");

  const [formModal, setFormModal] = useState<{
    isOpen: boolean;
    coupon: CouponResponse | null;
  }>({ isOpen: false, coupon: null });
  const [deleteTarget, setDeleteTarget] = useState<CouponResponse | null>(null);

  const { data, isLoading, refetch } = useCoupons({
    page,
    size: 10,
    keyword: keyword.trim() || undefined,
    isActive: isActiveFilter === "" ? undefined : isActiveFilter === "true",
    scope: scopeFilter || undefined,
  });

  const { data: allCountData } = useCoupons({ page: 1, size: 1 });
  const { data: activeCountData } = useCoupons({ page: 1, size: 1, isActive: true });
  const { data: publicCountData } = useCoupons({ page: 1, size: 1, isPublic: true });
  const { data: inactiveCountData } = useCoupons({ page: 1, size: 1, isActive: false });

  const createMutation = useCreateCoupon();
  const updateMutation = useUpdateCoupon();
  const toggleMutation = useToggleCouponActive();
  const deleteMutation = useDeleteCoupon();

  const handleClearFilters = () => {
    setKeyword("");
    setIsActiveFilter("");
    setScopeFilter("");
    setPage(1);
  };

  const handleCreate = async (payload: CreateCouponRequest) => {
    try {
      await createMutation.mutateAsync(payload);
      toast.success("Tạo mã giảm giá thành công");
      setFormModal({ isOpen: false, coupon: null });
    } catch (error) {
      toast.error(getErrorMessage(error, "Không thể tạo mã giảm giá"));
    }
  };

  const handleUpdate = async (id: string, payload: UpdateCouponRequest) => {
    try {
      await updateMutation.mutateAsync({ id, payload });
      toast.success("Cập nhật mã giảm giá thành công");
      setFormModal({ isOpen: false, coupon: null });
    } catch (error) {
      toast.error(getErrorMessage(error, "Không thể cập nhật mã giảm giá"));
    }
  };

  const handleToggle = async (coupon: CouponResponse) => {
    try {
      await toggleMutation.mutateAsync(coupon.id);
      toast.success(
        coupon.isActive
          ? `Đã tạm tắt mã ${coupon.code}`
          : `Đã kích hoạt mã ${coupon.code}`
      );
    } catch (error) {
      toast.error(getErrorMessage(error, "Không thể đổi trạng thái"));
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    try {
      await deleteMutation.mutateAsync(deleteTarget.id);
      toast.success(`Đã xóa mã ${deleteTarget.code}`);
      setDeleteTarget(null);
    } catch (error) {
      toast.error(getErrorMessage(error, "Không thể xóa mã giảm giá"));
    }
  };

  const coupons = data?.data ?? [];
  const hasData = coupons.length > 0;
  const hasFilters = Boolean(keyword || isActiveFilter || scopeFilter);

  return (
    <div className="space-y-4 p-4 sm:space-y-6 sm:p-6">
      {/* Header */}
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold text-foreground sm:text-2xl">
            Quản lý mã giảm giá
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Tạo và kiểm soát mã khuyến mãi cho khóa học, thử thách và gói hội viên
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Button
            size="sm"
            onClick={() => setFormModal({ isOpen: true, coupon: null })}
            className="gap-1.5 h-9 rounded-lg cursor-pointer"
          >
            <Plus className="h-3.5 w-3.5" />
            Tạo mã giảm giá
          </Button>
        </div>
      </div>

      {/* Unified KPI Stats */}
      <AdminStatsGrid
        isLoading={isLoading && !allCountData}
        items={[
          {
            label: "Tổng mã giảm giá",
            value: allCountData?.totalElements ?? data?.totalElements ?? 0,
            icon: Ticket,
            accent: "neutral",
            active: isActiveFilter === "",
            onClick: () => {
              setIsActiveFilter("");
              setPage(1);
            },
          },
          {
            label: "Đang hoạt động",
            value: activeCountData?.totalElements ?? 0,
            icon: CheckCircle2,
            accent: "emerald",
            active: isActiveFilter === "true",
            onClick: () => {
              setIsActiveFilter(isActiveFilter === "true" ? "" : "true");
              setPage(1);
            },
          },
          {
            label: "Công khai",
            value: publicCountData?.totalElements ?? 0,
            icon: Globe,
            accent: "sky",
          },
          {
            label: "Tạm tắt",
            value: inactiveCountData?.totalElements ?? 0,
            icon: PauseCircle,
            accent: "amber",
            active: isActiveFilter === "false",
            onClick: () => {
              setIsActiveFilter(isActiveFilter === "false" ? "" : "false");
              setPage(1);
            },
          },
        ]}
      />

      {/* Filter Bar (matches PaymentSearchBar) */}
      <search className="relative z-20 flex flex-wrap items-center gap-2">
        <div className="relative w-full sm:w-64">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted-foreground" />
          <input
            type="search"
            value={keyword}
            onChange={(e) => {
              setKeyword(e.target.value);
              setPage(1);
            }}
            placeholder="Tìm mã hoặc tên chương trình..."
            aria-label="Tìm mã giảm giá"
            className="h-9 w-full rounded-xl border border-border bg-surface pl-8.5 pr-3 text-xs text-foreground placeholder:text-muted-foreground transition-colors focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/15"
          />
        </div>

        <div className="w-full sm:w-44">
          <FilterSelect
            value={scopeFilter}
            onChange={(val) => {
              setScopeFilter(String(val) as CouponScope | "");
              setPage(1);
            }}
            options={SCOPE_OPTIONS}
            placeholder="Phạm vi"
            size="sm"
            className="!block"
            triggerClassName="!h-9 rounded-xl text-xs bg-surface border-border"
          />
        </div>

        <div className="w-full sm:w-44">
          <FilterSelect
            value={isActiveFilter}
            onChange={(val) => {
              setIsActiveFilter(String(val));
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
                  <td className="px-4 py-3.5">
                    <div className="h-4 bg-muted rounded-md w-24 mb-1.5" />
                    <div className="h-3 bg-muted rounded-md w-36" />
                  </td>
                  <td className="px-4 py-3.5"><div className="h-4 bg-muted rounded-md w-16" /></td>
                  <td className="px-4 py-3.5"><div className="h-4 bg-muted rounded-md w-20" /></td>
                  <td className="px-4 py-3.5"><div className="h-4 bg-muted rounded-md w-14" /></td>
                  <td className="px-4 py-3.5"><div className="h-4 bg-muted rounded-md w-28" /></td>
                  <td className="px-4 py-3.5"><div className="h-5 bg-muted rounded-full w-20" /></td>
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
            <Ticket className="h-6 w-6 text-muted-foreground" />
          </div>
          <p className="text-base font-semibold text-foreground">
            Chưa có mã giảm giá nào
          </p>
          <p className="mt-1 text-sm text-muted-foreground">
            {hasFilters
              ? "Không tìm thấy mã giảm giá phù hợp với bộ lọc"
              : "Bắt đầu tạo mã giảm giá đầu tiên cho các chương trình ưu đãi"}
          </p>
        </div>
      )}

      {/* Mobile cards (< md) */}
      {hasData && (
        <div className="space-y-3 md:hidden">
          {coupons.map((c) => {
            const isExpired = new Date(c.endAt).getTime() < Date.now();
            return (
              <div
                key={c.id}
                className="rounded-2xl border border-border bg-surface p-4 shadow-xs space-y-3"
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <div className="flex items-center gap-1.5">
                      <span className="font-mono text-xs font-bold text-primary bg-primary/10 px-2 py-0.5 rounded-md">
                        {c.code}
                      </span>
                      {!c.isPublic && (
                        <span className="text-[10px] font-medium px-1.5 py-0.5 rounded bg-muted text-muted-foreground">
                          Riêng tư
                        </span>
                      )}
                    </div>
                    <p className="mt-1 text-sm font-semibold text-foreground">{c.name}</p>
                  </div>
                  <span
                    className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-medium ring-1 ring-inset ${
                      c.isActive
                        ? "bg-emerald-50 text-emerald-700 ring-emerald-200 dark:bg-emerald-900/30 dark:text-emerald-400 dark:ring-emerald-800"
                        : "bg-gray-100 text-gray-600 ring-gray-200 dark:bg-gray-800 dark:text-gray-400 dark:ring-gray-700"
                    }`}
                  >
                    <span className={`h-1.5 w-1.5 rounded-full ${c.isActive ? "bg-emerald-500" : "bg-gray-400"}`} />
                    {c.isActive ? "Hoạt động" : "Tạm tắt"}
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-2 text-xs text-muted-foreground border-t border-border/60 pt-2.5">
                  <div>
                    <span>Mức giảm: </span>
                    <strong className="text-foreground">
                      {c.discountType === DiscountType.PERCENTAGE
                        ? `${c.discountValue}%`
                        : formatVnd(c.discountValue)}
                    </strong>
                  </div>
                  <div>
                    <span>Lượt dùng: </span>
                    <strong className="text-foreground">
                      {c.usedCount}/{c.maxUsage ?? "∞"}
                    </strong>
                  </div>
                  <div>
                    <span>Phạm vi: </span>
                    <strong className="text-foreground">{SCOPE_LABELS[c.applicableScope]}</strong>
                  </div>
                  <div>
                    <span>Hạn: </span>
                    <strong className={isExpired ? "text-rose-500" : "text-foreground"}>
                      {formatDate(c.endAt)}
                    </strong>
                  </div>
                </div>

                <div className="flex items-center justify-end gap-1.5 pt-2 border-t border-border/60">
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => handleToggle(c)}
                    className="h-8 text-xs rounded-lg cursor-pointer"
                  >
                    {c.isActive ? "Tạm tắt" : "Kích hoạt"}
                  </Button>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => setFormModal({ isOpen: true, coupon: c })}
                    className="h-8 text-xs rounded-lg cursor-pointer"
                  >
                    Sửa
                  </Button>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => setDeleteTarget(c)}
                    className="h-8 text-xs rounded-lg border-rose-200 text-rose-600 hover:bg-rose-50 cursor-pointer"
                  >
                    Xóa
                  </Button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Desktop Table (>= md, matches admin/payments) */}
      {hasData && (
        <div className="hidden overflow-hidden rounded-2xl border border-border bg-surface shadow-sm md:block">
          <div tabIndex={0} role="region" aria-label="Danh sách mã giảm giá" className="overflow-x-auto">
            <table className="w-full divide-y divide-border border-collapse text-left">
              <thead className="bg-background dark:bg-surface/60">
                <tr>
                  <th scope="col" className="px-4 py-2.5 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                    Mã / Chương trình
                  </th>
                  <th scope="col" className="px-4 py-2.5 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                    Mức giảm
                  </th>
                  <th scope="col" className="px-4 py-2.5 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                    Phạm vi
                  </th>
                  <th scope="col" className="px-4 py-2.5 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                    Lượt dùng
                  </th>
                  <th scope="col" className="px-4 py-2.5 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                    Hiệu lực
                  </th>
                  <th scope="col" className="px-4 py-2.5 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                    Trạng thái
                  </th>
                  <th scope="col" className="px-4 py-2.5 text-right text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                    Thao tác
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border bg-transparent">
                {coupons.map((c) => {
                  const isExpired = new Date(c.endAt).getTime() < Date.now();
                  return (
                    <tr key={c.id} className="transition-colors hover:bg-muted/40">
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-1.5">
                          <span className="font-mono text-xs font-bold text-primary bg-primary/10 px-2 py-0.5 rounded-md">
                            {c.code}
                          </span>
                          {!c.isPublic && (
                            <span className="text-[10px] font-medium px-1.5 py-0.5 rounded bg-muted text-muted-foreground">
                              Riêng tư
                            </span>
                          )}
                        </div>
                        <p className="mt-1 text-xs font-medium text-foreground line-clamp-1">
                          {c.name}
                        </p>
                      </td>

                      <td className="px-4 py-3 whitespace-nowrap">
                        <span className="text-xs font-bold tabular-nums text-foreground">
                          {c.discountType === DiscountType.PERCENTAGE
                            ? `${c.discountValue}%`
                            : formatVnd(c.discountValue)}
                        </span>
                        {c.maxDiscountAmount != null && c.discountType === DiscountType.PERCENTAGE && (
                          <p className="text-[11px] text-muted-foreground">
                            Tối đa {formatVnd(c.maxDiscountAmount)}
                          </p>
                        )}
                      </td>

                      <td className="px-4 py-3 whitespace-nowrap">
                        <span className="inline-flex items-center rounded-md bg-blue-50 px-2 py-0.5 text-[11px] font-medium text-blue-700 ring-1 ring-inset ring-blue-200 dark:bg-blue-900/30 dark:text-blue-400 dark:ring-blue-800">
                          {SCOPE_LABELS[c.applicableScope]}
                        </span>
                      </td>

                      <td className="px-4 py-3 whitespace-nowrap tabular-nums text-xs">
                        <span className="font-semibold text-foreground">{c.usedCount}</span>
                        <span className="text-muted-foreground"> / {c.maxUsage ?? "∞"}</span>
                      </td>

                      <td className="px-4 py-3 whitespace-nowrap text-xs text-muted-foreground">
                        <div>{formatDate(c.startAt)} → {formatDate(c.endAt)}</div>
                        {isExpired && (
                          <span className="text-[10px] font-semibold text-rose-500">
                            Đã hết hạn
                          </span>
                        )}
                      </td>

                      <td className="px-4 py-3 whitespace-nowrap">
                        <span
                          className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-[11px] font-medium ring-1 ring-inset ${
                            c.isActive
                              ? "bg-emerald-50 text-emerald-700 ring-emerald-200 dark:bg-emerald-900/30 dark:text-emerald-400 dark:ring-emerald-800"
                              : "bg-gray-100 text-gray-600 ring-gray-200 dark:bg-gray-800 dark:text-gray-400 dark:ring-gray-700"
                          }`}
                        >
                          <span className={`h-1.5 w-1.5 rounded-full ${c.isActive ? "bg-emerald-500" : "bg-gray-400"}`} />
                          {c.isActive ? "Hoạt động" : "Tạm tắt"}
                        </span>
                      </td>

                      <td className="px-4 py-3 whitespace-nowrap text-right">
                        <div className="inline-flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() => handleToggle(c)}
                            title={c.isActive ? "Tạm tắt" : "Kích hoạt"}
                            className="p-1.5 rounded-lg text-muted-foreground hover:text-primary hover:bg-primary/10 transition-colors cursor-pointer"
                          >
                            <Power className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => setFormModal({ isOpen: true, coupon: c })}
                            title="Chỉnh sửa"
                            className="p-1.5 rounded-lg text-muted-foreground hover:text-foreground hover:bg-muted transition-colors cursor-pointer"
                          >
                            <Edit3 className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => setDeleteTarget(c)}
                            title="Xóa"
                            className="p-1.5 rounded-lg text-muted-foreground hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/40 transition-colors cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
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
          itemName="mã giảm giá"
        />
      )}

      <CouponFormModal
        isOpen={formModal.isOpen}
        coupon={formModal.coupon}
        isSubmitting={createMutation.isPending || updateMutation.isPending}
        onClose={() => setFormModal({ isOpen: false, coupon: null })}
        onSubmitCreate={handleCreate}
        onSubmitUpdate={handleUpdate}
      />

      <ConfirmModal
        isOpen={Boolean(deleteTarget)}
        title="Xóa mã giảm giá"
        message={
          deleteTarget
            ? `Bạn có chắc muốn xóa mã giảm giá ${deleteTarget.code}? Hành động này không thể hoàn tác.`
            : ""
        }
        confirmText="Xóa vĩnh viễn"
        cancelText="Hủy"
        type="danger"
        isLoading={deleteMutation.isPending}
        onConfirm={handleConfirmDelete}
        onClose={() => setDeleteTarget(null)}
      />
    </div>
  );
}
