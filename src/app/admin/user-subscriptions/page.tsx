"use client";

import { useEffect, useMemo, useState, useCallback } from "react";
import { Plus, Download } from "lucide-react";
import toast from "react-hot-toast";
import { useI18n } from "@/contexts/I18nContext";
import { extractBlobErrorMessage } from "@/utils/fileDownload";
import { useUserSubscriptions } from "@/hooks/useUserSubscriptions";
import { userSubscriptionService } from "@/services/user-subscription.service";
import { subscriptionPlanService } from "@/services/subscription-plan.service";
import { parseDate } from "@/utils/dateUtils";
import type { SubscriptionPlan } from "@/types/subscription";
import type { SubscriptionStatsResponse, UserSubscription } from "@/types/user-subscription";
import { Pagination } from "@/components/ui/pagination";
import { Button } from "@/components/ui/button";
import {
  AssignSubscriptionModal,
  DeleteSubscriptionModal,
  EditSubscriptionModal,
  SubscriptionFilters,
  SubscriptionMobileCard,
  SubscriptionStatsSection,
  SubscriptionTable,
  type SubscriptionStatus,
} from "@/components/admin/user-subscriptions";
import { RefreshButton } from "@/components/ui/refresh-button";

const PAGE_SIZE = 10;

const toDateTimeLocalValue = (dateString: string | null | undefined): string => {
  const date = parseDate(dateString);
  if (!date) return "";
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  const hour = String(date.getHours()).padStart(2, "0");
  const minute = String(date.getMinutes()).padStart(2, "0");
  return `${year}-${month}-${day}T${hour}:${minute}`;
};

const toApiLocalDateTime = (value: string): string => {
  return value.length === 16 ? `${value}:00` : value;
};

export default function AdminUserSubscriptionsPage() {
  const { t } = useI18n();
  const [page, setPage] = useState(1);
  const [status, setStatus] = useState("");
  const [search, setSearch] = useState("");
  const [searchInput, setSearchInput] = useState("");
  const [isExporting, setIsExporting] = useState(false);

  const [showAssignModal, setShowAssignModal] = useState(false);
  const [plans, setPlans] = useState<SubscriptionPlan[]>([]);
  const [assignForm, setAssignForm] = useState({
    email: "",
    subscriptionPlanId: "",
  });
  const [isAssigning, setIsAssigning] = useState(false);

  const [editingSubscription, setEditingSubscription] = useState<UserSubscription | null>(null);
  const [editForm, setEditForm] = useState<{
    startDate: string;
    endDate: string;
    status: SubscriptionStatus;
  }>({
    startDate: "",
    endDate: "",
    status: "ACTIVE",
  });
  const [isUpdating, setIsUpdating] = useState(false);

  const [deletingSubscription, setDeletingSubscription] = useState<UserSubscription | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const [statsTimeRange, setStatsTimeRange] = useState("");
  const [stats, setStats] = useState<SubscriptionStatsResponse | null>(null);
  const [isStatsLoading, setIsStatsLoading] = useState(false);

  const fetchStats = useCallback(async () => {
    setIsStatsLoading(true);
    try {
      const response = await userSubscriptionService.getSubscriptionStats(statsTimeRange || undefined);
      if (response && response.data) {
        setStats(response.data);
      }
    } catch (error) {
      console.error("Failed to fetch subscription stats", error);
    } finally {
      setIsStatsLoading(false);
    }
  }, [statsTimeRange]);

  useEffect(() => {
    fetchStats();
  }, [fetchStats]);

  const {
    subscriptions,
    isLoading,
    totalPages,
    totalElements,
    refetch,
  } = useUserSubscriptions(page, PAGE_SIZE, status, search);

  useEffect(() => {
    const fetchPlans = async () => {
      try {
        const response = await subscriptionPlanService.getAllPlansAdmin();
        setPlans(response.data || []);
      } catch {
        toast.error("Không thể tải danh sách gói");
      }
    };
    fetchPlans();
  }, []);

  const hasActiveFilters = useMemo(() => Boolean(status || search), [status, search]);

  const handleSearch = () => {
    setSearch(searchInput.trim());
    setPage(1);
  };

  const handleClearFilters = () => {
    setSearchInput("");
    setSearch("");
    setStatus("");
    setPage(1);
  };

  const handleAssign = async () => {
    if (!assignForm.email || !assignForm.subscriptionPlanId) {
      toast.error("Vui lòng điền đầy đủ thông tin");
      return;
    }

    try {
      setIsAssigning(true);
      await userSubscriptionService.assignSubscription(
        assignForm.email,
        assignForm.subscriptionPlanId
      );
      toast.success("Gán gói thành công");
      setShowAssignModal(false);
      setAssignForm({ email: "", subscriptionPlanId: "" });
      refetch();
      fetchStats();
    } catch {
      toast.error("Gán gói thất bại");
    } finally {
      setIsAssigning(false);
    }
  };

  const handleOpenEdit = (sub: UserSubscription) => {
    setEditingSubscription(sub);
    setEditForm({
      startDate: toDateTimeLocalValue(sub.startDate),
      endDate: toDateTimeLocalValue(sub.endDate),
      status: sub.status,
    });
  };

  const handleUpdateSubscription = async () => {
    if (!editingSubscription) return;
    if (!editForm.startDate || !editForm.endDate) {
      toast.error("Vui lòng nhập đầy đủ ngày bắt đầu và ngày kết thúc");
      return;
    }

    try {
      setIsUpdating(true);
      await userSubscriptionService.updateUserSubscription(editingSubscription.id, {
        startDate: toApiLocalDateTime(editForm.startDate),
        endDate: toApiLocalDateTime(editForm.endDate),
        status: editForm.status,
      });
      toast.success("Cập nhật subscription thành công");
      setEditingSubscription(null);
      refetch();
      fetchStats();
    } catch {
      toast.error("Cập nhật subscription thất bại");
    } finally {
      setIsUpdating(false);
    }
  };

  const handleDeleteSubscription = async () => {
    if (!deletingSubscription) return;

    try {
      setIsDeleting(true);
      await userSubscriptionService.deleteUserSubscription(deletingSubscription.id);
      toast.success("Đã xóa người dùng khỏi subscription");
      setDeletingSubscription(null);
      refetch();
      fetchStats();
    } catch {
      toast.error("Xóa subscription thất bại");
    } finally {
      setIsDeleting(false);
    }
  };

  const handleExportSubscriptions = async () => {
    setIsExporting(true);
    try {
      await userSubscriptionService.exportExcel({
        status: status || undefined,
        search: search || undefined,
      });
      toast.success(t("admin.userSubscriptions.exportSuccess"));
    } catch (error: unknown) {
      const message = await extractBlobErrorMessage(
        error,
        t("admin.userSubscriptions.exportError")
      );
      toast.error(message);
    } finally {
      setIsExporting(false);
    }
  };

  return (
    <div className="space-y-4 p-4 sm:space-y-6 sm:p-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold text-foreground sm:text-2xl">
            Quản lý Subscriptions
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Danh sách người dùng đã đăng ký gói Premium
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <span className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-full bg-primary-soft border border-primary/20 px-3 py-1 text-xs font-semibold text-primary">
            Tổng{" "}
            <span className="tabular-nums">
              {totalElements.toLocaleString("vi-VN")}
            </span>{" "}
            subscription
          </span>
          <RefreshButton
            onClick={() => {
              refetch();
              fetchStats();
            }}
            isLoading={isLoading || isStatsLoading}
          />
          <Button
            type="button"
            variant="outline"
            onClick={handleExportSubscriptions}
            loading={isExporting}
            className="h-9 gap-1.5"
          >
            {!isExporting && <Download className="h-4 w-4" />}
            {t("admin.userSubscriptions.exportExcelBtn")}
          </Button>
          <Button
            type="button"
            variant="accent"
            onClick={() => setShowAssignModal(true)}
            className="h-9 gap-1.5"
          >
            <Plus className="h-4 w-4" />
            Gán gói
          </Button>
        </div>
      </div>

      <SubscriptionStatsSection
        stats={stats}
        isLoading={isStatsLoading}
        timeRange={statsTimeRange}
        onTimeRangeChange={setStatsTimeRange}
      />

      <SubscriptionFilters
        searchInput={searchInput}
        status={status}
        hasActiveFilters={hasActiveFilters}
        onSearchInputChange={setSearchInput}
        onSearch={handleSearch}
        onStatusChange={(value) => {
          setStatus(value);
          setPage(1);
        }}
        onClear={handleClearFilters}
      />

      {isLoading ? (
        <div className="space-y-3 animate-pulse">
          <div className="space-y-3 md:hidden">
            {[1, 2, 3].map((i) => (
              <div
                key={i}
                className="h-28 rounded-xl border border-border bg-surface"
              />
            ))}
          </div>
          <div className="hidden md:block overflow-hidden rounded-xl border border-border bg-surface divide-y divide-border">
            {[1, 2, 3, 4, 5].map((i) => (
              <div
                key={i}
                className="flex items-center justify-between gap-4 px-5 py-4"
              >
                <div className="h-4 w-48 rounded bg-muted" />
                <div className="h-4 w-28 rounded bg-muted" />
                <div className="h-4 w-32 rounded bg-muted" />
                <div className="h-5 w-20 rounded bg-muted" />
              </div>
            ))}
          </div>
        </div>
      ) : (
        <>
          {subscriptions.length > 0 && (
            <div className="space-y-3 md:hidden">
              {subscriptions.map((sub) => (
                <SubscriptionMobileCard
                  key={sub.id}
                  subscription={sub}
                  onEdit={handleOpenEdit}
                  onDelete={setDeletingSubscription}
                />
              ))}
            </div>
          )}

          {subscriptions.length === 0 && (
            <div className="rounded-xl border border-border bg-surface p-10 text-center md:hidden">
              <p className="text-sm font-medium text-foreground">Chưa có dữ liệu</p>
              <p className="mt-1 text-xs text-muted-foreground">
                Không có subscription nào phù hợp với bộ lọc
              </p>
            </div>
          )}

          <SubscriptionTable
            subscriptions={subscriptions}
            onEdit={handleOpenEdit}
            onDelete={setDeletingSubscription}
          />

          {totalPages > 0 && subscriptions.length > 0 && (
            <Pagination
              currentPage={page}
              totalPages={totalPages}
              totalElements={totalElements}
              pageSize={PAGE_SIZE}
              onPageChange={setPage}
              itemName="subscription"
            />
          )}
        </>
      )}

      <AssignSubscriptionModal
        isOpen={showAssignModal}
        email={assignForm.email}
        subscriptionPlanId={assignForm.subscriptionPlanId}
        plans={plans}
        isAssigning={isAssigning}
        onEmailChange={(value) =>
          setAssignForm((prev) => ({ ...prev, email: value }))
        }
        onPlanChange={(value) =>
          setAssignForm((prev) => ({ ...prev, subscriptionPlanId: value }))
        }
        onSubmit={handleAssign}
        onClose={() => {
          if (!isAssigning) {
            setShowAssignModal(false);
            setAssignForm({ email: "", subscriptionPlanId: "" });
          }
        }}
      />

      <EditSubscriptionModal
        subscription={editingSubscription}
        startDate={editForm.startDate}
        endDate={editForm.endDate}
        status={editForm.status}
        isSaving={isUpdating}
        onStartDateChange={(value) =>
          setEditForm((prev) => ({ ...prev, startDate: value }))
        }
        onEndDateChange={(value) =>
          setEditForm((prev) => ({ ...prev, endDate: value }))
        }
        onStatusChange={(value) =>
          setEditForm((prev) => ({ ...prev, status: value }))
        }
        onSubmit={handleUpdateSubscription}
        onClose={() => {
          if (!isUpdating) setEditingSubscription(null);
        }}
      />

      <DeleteSubscriptionModal
        subscription={deletingSubscription}
        isDeleting={isDeleting}
        onConfirm={handleDeleteSubscription}
        onClose={() => {
          if (!isDeleting) setDeletingSubscription(null);
        }}
      />
    </div>
  );
}
