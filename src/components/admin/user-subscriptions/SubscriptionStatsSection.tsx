"use client";

import { useMemo } from "react";
import { Loader2 } from "lucide-react";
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
import { FilterSelect } from "@/components/ui/select";
import type { SubscriptionStatsResponse } from "@/types/user-subscription";

interface SubscriptionStatsSectionProps {
  stats: SubscriptionStatsResponse | null;
  isLoading: boolean;
  timeRange: string;
  onTimeRangeChange: (value: string) => void;
}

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

function CustomStatsTooltip({
  active,
  payload,
  label,
}: {
  active?: boolean;
  payload?: Array<{ dataKey?: string | number; value: number }>;
  label?: string;
}) {
  if (!active || !payload || payload.length === 0) return null;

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

export function SubscriptionStatsSection({
  stats,
  isLoading,
  timeRange,
  onTimeRangeChange,
}: SubscriptionStatsSectionProps) {
  const { resolvedTheme } = useTheme();
  const isDark = resolvedTheme === "dark";

  const timeRangeText = useMemo(() => {
    switch (timeRange) {
      case "7days":
        return "7 ngày qua";
      case "30days":
        return "30 ngày qua";
      case "3months":
        return "3 tháng qua";
      case "6months":
        return "6 tháng qua";
      case "1year":
        return "1 năm qua";
      default:
        return "tháng này";
    }
  }, [timeRange]);

  const chartColors = useMemo(
    () => ({
      text: isDark ? "#94A3B8" : "#64748B",
      grid: isDark ? "#334155" : "#E2E8F0",
    }),
    [isDark]
  );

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

  return (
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
          value={timeRange}
          onChange={onTimeRangeChange}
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

      {isLoading && !stats ? (
        <div className="h-64 flex items-center justify-center text-sm text-muted-foreground">
          <Loader2 className="animate-spin h-5 w-5 text-primary mr-2" />
          Đang tải dữ liệu thống kê...
        </div>
      ) : (
        stats && (
          <div className="mt-6 space-y-6">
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

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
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
                            <stop offset="0%" stopColor="var(--primary)" stopOpacity={0.9} />
                            <stop offset="100%" stopColor="var(--primary-hover)" stopOpacity={0.45} />
                          </linearGradient>
                          <linearGradient id="subRevenueGradient" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="5%" stopColor="var(--primary)" stopOpacity={0.35} />
                            <stop offset="95%" stopColor="var(--primary)" stopOpacity={0.0} />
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
  );
}
