"use client";

import { useEffect, useMemo, useState, useCallback } from "react";
import { Plus, Loader2, Download } from "lucide-react";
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
import { FilterSelect } from "@/components/ui/select";
import { useTheme } from "next-themes";
import {
  Area,
  Bar,
  ComposedChart,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip as RechartsTooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
} from "recharts";
import {
  AssignSubscriptionModal,
  DeleteSubscriptionModal,
  EditSubscriptionModal,
  SubscriptionFilters,
  SubscriptionMobileCard,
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
  const { resolvedTheme } = useTheme();
  const isDark = resolvedTheme === "dark";

  const timeRangeText = useMemo(() => {
    return statsTimeRange === "7days"
      ? "7 ngày qua"
      : statsTimeRange === "30days"
      ? "30 ngày qua"
      : statsTimeRange === "3months"
      ? "3 tháng qua"
      : statsTimeRange === "6months"
      ? "6 tháng qua"
      : statsTimeRange === "1year"
      ? "1 năm qua"
      : "tháng này";
  }, [statsTimeRange]);

  const chartColors = useMemo(
    () => ({
      text: isDark ? "#94A3B8" : "#64748B",
      grid: isDark ? "#334155" : "#E2E8F0",
    }),
    [isDark]
  );

  const formatPrice = (price: number) => {
    if (price >= 1000000) {
      return `${(price / 1000000).toFixed(1)}M VNĐ`;
    }
    return new Intl.NumberFormat("vi-VN", {
      style: "currency",
      currency: "VND",
    }).format(price);
  };

  const formatYAxis = (value: number) => {
    if (value >= 1000000) return `${(value / 1000000).toFixed(0)}M`;
    if (value >= 1000) return `${(value / 1000).toFixed(0)}K`;
    return value.toString();
  };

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

  const conversionPieData = useMemo(() => {
    if (!stats) return [];
    return [
      {
        name: "Mới (Miễn phí)",
        value: stats.freeUsersCount,
        color: isDark ? "#334155" : "#FED7AA",
      },
      {
        name: "Mới (Premium)",
        value: stats.premiumUsersCount,
        color: "var(--primary)",
      },
    ];
  }, [stats, isDark]);

  const CustomStatsTooltip = ({
    active,
    payload,
    label,
  }: {
    active?: boolean;
    payload?: Array<{ dataKey?: string | number; value: number }>;
    label?: string;
  }) => {
    if (active && payload && payload.length) {
      const countData = payload.find((p) => p.dataKey === "count");
      const revenueData = payload.find((p) => p.dataKey === "revenue");
      return (
        <div className="bg-card px-4 py-3 shadow-xl rounded-xl border border-border text-foreground">
          <p className="text-sm font-medium text-muted-foreground mb-2">{label}</p>
          {countData && (
            <p className="text-sm font-semibold text-primary mb-1">
              Đăng ký: {countData.value} lượt
            </p>
          )}
          {revenueData && (
            <p className="text-sm font-semibold text-warning">
              Doanh thu: {formatPrice(revenueData.value)}
            </p>
          )}
        </div>
      );
    }
    return null;
  };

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

  if (isLoading) {
    return (
      <div className="p-4 sm:p-6 space-y-6 bg-background min-h-screen">
        <div className="flex justify-between items-center mb-6">
          <div className="space-y-2">
            <div className="h-7 bg-muted rounded w-48" />
            <div className="h-4 bg-muted rounded w-72" />
          </div>
          <div className="h-10 bg-muted rounded w-32" />
        </div>
        <div className="overflow-x-auto rounded-xl border border-border bg-card shadow-sm">
          <table className="w-full divide-y divide-border">
            <thead className="bg-muted/40">
              <tr>
                {[1, 2, 3, 4, 5].map((i) => (
                  <th key={i} className="px-6 py-3 text-left">
                    <div className="h-4 bg-muted rounded w-16" />
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-border bg-transparent">
              {[1, 2, 3, 4, 5].map((i) => (
                <tr key={i}>
                  <td className="px-6 py-4">
                    <div className="h-4 bg-muted rounded w-2/3 mb-2" />
                    <div className="h-3 bg-muted rounded w-1/2" />
                  </td>
                  <td className="px-6 py-4">
                    <div className="h-4 bg-muted rounded w-20" />
                  </td>
                  <td className="px-6 py-4">
                    <div className="h-4 bg-muted rounded w-16" />
                  </td>
                  <td className="px-6 py-4">
                    <div className="h-5 bg-muted rounded w-16" />
                  </td>
                  <td className="px-6 py-4">
                    <div className="h-3 bg-muted rounded w-24" />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    );
  }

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
      {/* Header */}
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

      {/* Statistics Section */}
      <div className="bg-card rounded-xl p-6 border border-border shadow-sm">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h2 className="text-lg font-bold text-foreground">
              Thống kê kinh doanh &amp; Doanh thu
            </h2>
            <p className="text-sm text-muted-foreground">
              Theo dõi hiệu quả doanh số Premium và tỷ lệ chuyển đổi học viên
            </p>
          </div>
          <FilterSelect
            value={statsTimeRange}
            onChange={setStatsTimeRange}
            options={[
              { value: "", label: "Tháng này" },
              { value: "7days", label: "7 ngày qua" },
              { value: "30days", label: "30 ngày qua" },
              { value: "3months", label: "3 tháng qua" },
              { value: "6months", label: "6 tháng qua" },
              { value: "1year", label: "1 năm qua" },
            ]}
            placeholder="Chọn khoảng thời gian"
            className="w-full sm:w-44"
          />
        </div>

        {isStatsLoading && !stats ? (
          <div className="h-64 flex items-center justify-center text-sm text-muted-foreground">
            <Loader2 className="animate-spin h-5 w-5 text-primary mr-2" />
            Đang tải dữ liệu thống kê...
          </div>
        ) : (
          stats && (
            <div className="mt-6 space-y-6">
              {/* Stat Cards */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="relative bg-card rounded-xl p-5 border border-border overflow-hidden group hover:shadow-md transition-shadow">
                  <div className="absolute top-0 right-0 w-24 h-24 bg-primary/5 rounded-full -mr-8 -mt-8 transition-transform group-hover:scale-110" />
                  <p className="text-sm font-medium text-muted-foreground">Doanh thu thực tế</p>
                  <p className="text-2xl font-bold text-primary mt-2">
                    {formatPrice(stats.actualRevenue)}
                  </p>
                  <p className="text-xs text-muted-foreground mt-1 font-medium">
                    Doanh thu phát sinh trong {timeRangeText}
                  </p>
                </div>

                <div className="relative bg-card rounded-xl p-5 border border-border overflow-hidden group hover:shadow-md transition-shadow">
                  <div className="absolute top-0 right-0 w-24 h-24 bg-primary/5 rounded-full -mr-8 -mt-8 transition-transform group-hover:scale-110" />
                  <p className="text-sm font-medium text-muted-foreground">
                    Subscriptions đăng ký
                  </p>
                  <p className="text-2xl font-bold text-foreground mt-2">
                    {stats.totalSubscriptions.toLocaleString("vi-VN")}
                  </p>
                  <p className="text-xs text-primary mt-1 font-medium">
                    Lượt đăng ký trong {timeRangeText}
                  </p>
                </div>

                <div className="relative bg-card rounded-xl p-5 border border-border overflow-hidden group hover:shadow-md transition-shadow">
                  <div className="absolute top-0 right-0 w-24 h-24 bg-primary/5 rounded-full -mr-8 -mt-8 transition-transform group-hover:scale-110" />
                  <p className="text-sm font-medium text-muted-foreground">Tỷ lệ chuyển đổi</p>
                  <p className="text-2xl font-bold text-foreground mt-2">
                    {stats.conversionRate.toFixed(2)}%
                  </p>
                  <p className="text-xs text-muted-foreground mt-1 font-medium">
                    Tỷ lệ học viên nâng cấp Premium
                  </p>
                </div>
              </div>

              {/* Charts Grid */}
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* Subscription Trend Chart */}
                <div className="lg:col-span-2 bg-card rounded-xl p-5 border border-border">
                  <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
                    <div>
                      <h3 className="text-sm font-semibold text-foreground flex items-center gap-2">
                        <span className="w-1.5 h-4 bg-primary rounded-full" />
                        Xu hướng đăng ký Premium &amp; Doanh thu
                      </h3>
                      <p className="text-xs text-muted-foreground mt-0.5 ml-3.5">
                        Số lượng đăng ký và doanh thu tương ứng theo ngày/tháng
                      </p>
                    </div>
                    <div className="flex items-center gap-4">
                      <div className="flex items-center gap-1.5">
                        <span className="w-3 h-3 rounded bg-primary" />
                        <span className="text-xs text-muted-foreground font-medium">
                          Lượt đăng ký
                        </span>
                      </div>
                      <div className="flex items-center gap-1.5">
                        <span className="w-3 h-3 rounded-full bg-warning" />
                        <span className="text-xs text-muted-foreground font-medium">
                          Doanh thu
                        </span>
                      </div>
                    </div>
                  </div>
                  <div className="h-[280px]">
                    {stats.subscriptionChart.length > 0 ? (
                      <ResponsiveContainer width="100%" height="100%">
                        <ComposedChart
                          data={stats.subscriptionChart}
                          margin={{ top: 10, right: -5, left: -20, bottom: 5 }}
                        >
                          <defs>
                            <linearGradient id="subBarGradient" x1="0" y1="0" x2="0" y2="1">
                              <stop
                                offset="0%"
                                stopColor="var(--primary)"
                                stopOpacity={0.9}
                              />
                              <stop
                                offset="100%"
                                stopColor="var(--primary-hover)"
                                stopOpacity={0.45}
                              />
                            </linearGradient>
                            <linearGradient id="subRevenueGradient" x1="0" y1="0" x2="0" y2="1">
                              <stop
                                offset="5%"
                                stopColor="var(--primary)"
                                stopOpacity={0.35}
                              />
                              <stop
                                offset="95%"
                                stopColor="var(--primary)"
                                stopOpacity={0.0}
                              />
                            </linearGradient>
                          </defs>
                          <CartesianGrid
                            strokeDasharray="3 3"
                            stroke={chartColors.grid}
                            vertical={false}
                          />
                          <XAxis
                            dataKey="label"
                            axisLine={false}
                            tickLine={false}
                            tick={{ fill: chartColors.text, fontSize: 11 }}
                          />
                          <YAxis
                            yAxisId="left"
                            axisLine={false}
                            tickLine={false}
                            tick={{ fill: chartColors.text, fontSize: 11 }}
                            allowDecimals={false}
                          />
                          <YAxis
                            yAxisId="right"
                            orientation="right"
                            axisLine={false}
                            tickLine={false}
                            tick={{ fill: chartColors.text, fontSize: 11 }}
                            tickFormatter={formatYAxis}
                          />
                          <RechartsTooltip content={<CustomStatsTooltip />} />
                          <Bar
                            yAxisId="left"
                            dataKey="count"
                            name="Đăng ký"
                            fill="url(#subBarGradient)"
                            radius={[4, 4, 0, 0]}
                            maxBarSize={28}
                          />
                          <Area
                            yAxisId="right"
                            type="monotone"
                            dataKey="revenue"
                            name="Doanh thu"
                            stroke="var(--warning)"
                            strokeWidth={2.5}
                            fill="url(#subRevenueGradient)"
                            dot={{
                              fill: "var(--warning)",
                              stroke: "#fff",
                              strokeWidth: 2,
                              r: 3.5,
                            }}
                            activeDot={{
                              r: 6,
                              fill: "var(--warning)",
                              stroke: "#fff",
                              strokeWidth: 2,
                            }}
                          />
                        </ComposedChart>
                      </ResponsiveContainer>
                    ) : (
                      <div className="h-full flex items-center justify-center text-muted-foreground text-sm">
                        Chưa có dữ liệu giao dịch trong khoảng thời gian này
                      </div>
                    )}
                  </div>
                </div>

                {/* Conversion Pie Chart */}
                <div className="bg-card rounded-xl p-5 border border-border flex flex-col justify-between">
                  <div>
                    <h3 className="text-sm font-semibold text-foreground flex items-center gap-2">
                      <span className="w-1.5 h-4 bg-primary rounded-full" />
                      Chuyển đổi học viên mới
                    </h3>
                    <p className="text-xs text-muted-foreground mt-0.5 ml-3.5">
                      Tỷ lệ học viên đăng ký mới nâng cấp Premium trong kỳ
                    </p>
                  </div>
                  <div className="relative h-[200px] flex items-center justify-center">
                    <ResponsiveContainer width="100%" height="100%">
                      <PieChart>
                        <Pie
                          data={conversionPieData}
                          cx="50%"
                          cy="50%"
                          innerRadius={60}
                          outerRadius={80}
                          paddingAngle={3}
                          dataKey="value"
                          startAngle={90}
                          endAngle={-270}
                          stroke="none"
                        >
                          {conversionPieData.map((entry, index) => (
                            <Cell key={index} fill={entry.color} />
                          ))}
                        </Pie>
                        <RechartsTooltip
                          formatter={(value: unknown) => [
                            typeof value === "number"
                              ? `${value.toLocaleString("vi-VN")} người`
                              : "0 người",
                            "",
                          ]}
                        />
                      </PieChart>
                    </ResponsiveContainer>
                    <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
                      <span className="text-2xl font-bold text-primary">
                        {stats.conversionRate.toFixed(2)}%
                      </span>
                      <span className="text-[10px] text-muted-foreground mt-0.5 font-medium">
                        Tỷ lệ chuyển đổi
                      </span>
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-2 text-center text-xs mt-2 border-t border-border/60 pt-3">
                    <div>
                      <div className="flex items-center justify-center gap-1.5 mb-1">
                        <span className="w-2.5 h-2.5 rounded bg-orange-200 dark:bg-slate-700" />
                        <span className="text-muted-foreground">Mới (Miễn phí)</span>
                      </div>
                      <p className="font-bold text-foreground">
                        {stats.freeUsersCount.toLocaleString("vi-VN")}
                      </p>
                    </div>
                    <div>
                      <div className="flex items-center justify-center gap-1.5 mb-1">
                        <span className="w-2.5 h-2.5 rounded bg-primary" />
                        <span className="text-muted-foreground">Mới (Premium)</span>
                      </div>
                      <p className="font-bold text-primary">
                        {stats.premiumUsersCount.toLocaleString("vi-VN")}
                      </p>
                    </div>
                  </div>
                  <p className="text-[11px] text-muted-foreground text-center mt-3 bg-muted/40 p-2 rounded-lg border border-border/50 leading-relaxed">
                    Trong số{" "}
                    <strong className="text-foreground">
                      {(stats.freeUsersCount + stats.premiumUsersCount).toLocaleString("vi-VN")}
                    </strong>{" "}
                    học viên mới đăng ký trong {timeRangeText}, có{" "}
                    <strong className="text-primary font-semibold">
                      {stats.premiumUsersCount.toLocaleString("vi-VN")}
                    </strong>{" "}
                    học viên nâng cấp Premium (đạt{" "}
                    <strong className="text-primary font-semibold">
                      {stats.conversionRate.toFixed(2)}%
                    </strong>
                    ).
                  </p>
                </div>
              </div>
            </div>
          )
        )}
      </div>

      {/* Filters */}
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

      {/* Mobile cards */}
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

      {/* Mobile empty */}
      {subscriptions.length === 0 && (
        <div className="rounded-xl border border-border bg-card p-10 text-center md:hidden">
          <p className="text-sm font-medium text-foreground">Chưa có dữ liệu</p>
          <p className="mt-1 text-xs text-muted-foreground">
            Không có subscription nào phù hợp với bộ lọc
          </p>
        </div>
      )}

      {/* Desktop table */}
      <SubscriptionTable
        subscriptions={subscriptions}
        onEdit={handleOpenEdit}
        onDelete={setDeletingSubscription}
      />

      {/* Pagination */}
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

      {/* Assign modal */}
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

      {/* Edit modal */}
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

      {/* Delete confirm modal */}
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
