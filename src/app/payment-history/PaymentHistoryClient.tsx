"use client";

import { useState, useMemo } from "react";
import { useMyPaymentHistory } from "@/hooks/usePayment";
import { PaymentStatus, TransactionType } from "@/types/payment";
import { formatReadableDate } from "@/utils/dateUtils";
import { Pagination } from "@/components/ui/pagination";
import { CountUp } from "@/components/ui/count-up";
import { useI18n } from "@/contexts/I18nContext";
import {
  Check,
  Copy,
  CreditCard,
  Globe,
  ReceiptText,
  Search,
  X,
} from "lucide-react";

const formatCurrency = (value: number, dateLocale: string) =>
  new Intl.NumberFormat(dateLocale, {
    style: "currency",
    currency: "VND",
  }).format(value);

const formatMethodLabel = (method?: string, gateway?: string) => {
  const methodMap: Record<string, string> = {
    ONLINE_BANKING: "Chuyển khoản",
    CREDIT_CARD: "Thẻ tín dụng",
    E_WALLET: "Ví điện tử",
  };
  const parts: string[] = [];
  if (gateway) parts.push(gateway);
  if (method) parts.push(methodMap[method] || method);
  return parts.join(" · ");
};

const StatusBadge = ({
  status,
  t,
}: {
  status: PaymentStatus;
  t: ReturnType<typeof useI18n>["t"];
}) => {
  const config = (() => {
    switch (status) {
      case PaymentStatus.SUCCESS:
        return {
          dot: "bg-emerald-500",
          badge:
            "bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 border-emerald-500/20",
          text: t("paymentHistoryPage.success"),
        };
      case PaymentStatus.PENDING:
        return {
          dot: "bg-amber-500",
          badge:
            "bg-amber-500/10 text-amber-700 dark:text-amber-400 border-amber-500/20",
          text: t("paymentHistoryPage.pending"),
        };
      case PaymentStatus.FAILED:
        return {
          dot: "bg-rose-500",
          badge:
            "bg-rose-500/10 text-rose-700 dark:text-rose-400 border-rose-500/20",
          text: t("paymentHistoryPage.failed"),
        };
      case PaymentStatus.EXPIRED:
        return {
          dot: "bg-muted-foreground",
          badge: "bg-muted/70 text-muted-foreground border-border",
          text: t("paymentHistoryPage.expired"),
        };
      case PaymentStatus.CANCELLED:
        return {
          dot: "bg-muted-foreground",
          badge: "bg-muted/70 text-muted-foreground border-border",
          text: t("paymentHistoryPage.cancelled"),
        };
      default:
        return {
          dot: "bg-muted-foreground",
          badge: "bg-muted/70 text-muted-foreground border-border",
          text: status,
        };
    }
  })();

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-md border px-2 py-0.5 text-xs font-medium whitespace-nowrap ${config.badge}`}
    >
      <span className={`h-1.5 w-1.5 rounded-full shrink-0 ${config.dot}`} />
      {config.text}
    </span>
  );
};

const getTypeLabel = (
  type: TransactionType,
  t: ReturnType<typeof useI18n>["t"]
) => {
  switch (type) {
    case TransactionType.PAYIN:
      return t("paymentHistoryPage.typePayment");
    case TransactionType.PAYOUT:
      return t("paymentHistoryPage.typeWithdraw");
    case TransactionType.SUBSCRIPTION:
      return t("paymentHistoryPage.typeSubscribe");
    default:
      return type;
  }
};

type StatusFilter = "ALL" | "SUCCESS" | "PENDING" | "OTHER";

export default function PaymentHistoryPage() {
  const { locale, t } = useI18n();
  const [currentPage, setCurrentPage] = useState(1);
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("ALL");
  const [searchQuery, setSearchQuery] = useState("");
  const [copiedCode, setCopiedCode] = useState<string | null>(null);

  const { data, isLoading } = useMyPaymentHistory(currentPage, 10);
  const payments = useMemo(() => data?.data ?? [], [data?.data]);

  const successfulPayments = useMemo(
    () => payments.filter((p) => p.paymentStatus === PaymentStatus.SUCCESS),
    [payments]
  );
  const pendingPayments = useMemo(
    () => payments.filter((p) => p.paymentStatus === PaymentStatus.PENDING),
    [payments]
  );
  const totalPaid = useMemo(
    () => successfulPayments.reduce((total, p) => total + p.totalPrice, 0),
    [successfulPayments]
  );

  const filteredPayments = useMemo(() => {
    return payments.filter((payment) => {
      const matchesStatus =
        statusFilter === "ALL"
          ? true
          : statusFilter === "SUCCESS"
            ? payment.paymentStatus === PaymentStatus.SUCCESS
            : statusFilter === "PENDING"
              ? payment.paymentStatus === PaymentStatus.PENDING
              : payment.paymentStatus !== PaymentStatus.SUCCESS &&
                payment.paymentStatus !== PaymentStatus.PENDING;

      const q = searchQuery.trim().toLowerCase();
      if (!q) return matchesStatus;

      const codeMatch = String(payment.paymentCode || "")
        .toLowerCase()
        .includes(q);
      const itemMatch = String(payment.paymentItem?.itemName || "")
        .toLowerCase()
        .includes(q);
      const descMatch = String(payment.description || "")
        .toLowerCase()
        .includes(q);
      const ipMatch = String(payment.clientIp || "")
        .toLowerCase()
        .includes(q);

      return matchesStatus && (codeMatch || itemMatch || descMatch || ipMatch);
    });
  }, [payments, statusFilter, searchQuery]);

  const dateLocale =
    locale === "vi"
      ? "vi-VN"
      : locale === "en"
        ? "en-US"
        : locale === "ja"
          ? "ja-JP"
          : "ko-KR";

  const handleCopyCode = (code: string) => {
    navigator.clipboard.writeText(code);
    setCopiedCode(code);
    setTimeout(() => setCopiedCode(null), 1800);
  };

  return (
    <main className="min-h-screen bg-background pb-16 text-foreground">
      {/* Page Header */}
      <section className="border-b border-border bg-surface">
        <div className="mx-auto max-w-7xl px-4 py-7 sm:px-6 sm:py-8 lg:px-8 space-y-6">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-primary">
              Billing &amp; Transactions
            </p>
            <h1 className="mt-1 text-2xl font-extrabold tracking-tight text-foreground sm:text-3xl">
              {t("paymentHistoryPage.title")}
            </h1>
            <p className="mt-1 text-sm text-muted-foreground">
              {t("paymentHistoryPage.subtitle")}
            </p>
          </div>

          {/* Unified Summary Strip */}
          <div className="grid grid-cols-2 lg:grid-cols-4 divide-y sm:divide-y-0 lg:divide-x divide-border rounded-2xl border border-border bg-background overflow-hidden">
            <div className="px-5 py-4">
              <p className="text-xs font-medium text-muted-foreground">
                {t("paymentHistoryPage.transactions")}
              </p>
              <p className="mt-1 text-2xl font-extrabold tabular-nums text-foreground">
                {isLoading ? "—" : <CountUp value={data?.totalElements ?? 0} />}
              </p>
            </div>

            <div className="px-5 py-4">
              <p className="text-xs font-medium text-muted-foreground">
                Đã thanh toán
              </p>
              <p className="mt-1 text-xl sm:text-2xl font-extrabold tabular-nums text-foreground truncate">
                {isLoading ? "—" : formatCurrency(totalPaid, dateLocale)}
              </p>
            </div>

            <div className="px-5 py-4">
              <p className="text-xs font-medium text-muted-foreground">
                {t("paymentHistoryPage.success")}
              </p>
              <p className="mt-1 text-2xl font-extrabold tabular-nums text-emerald-600 dark:text-emerald-400">
                {isLoading ? "—" : <CountUp value={successfulPayments.length} />}
              </p>
            </div>

            <div className="px-5 py-4">
              <p className="text-xs font-medium text-muted-foreground">
                {t("paymentHistoryPage.pending")}
              </p>
              <p className="mt-1 text-2xl font-extrabold tabular-nums text-foreground">
                {isLoading ? "—" : <CountUp value={pendingPayments.length} />}
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Main Content */}
      <div className="mx-auto max-w-7xl px-4 pt-6 sm:px-6 lg:px-8 space-y-5">
        {/* Transactions Table Container */}
        <div className="overflow-hidden rounded-2xl border border-border bg-surface">
          {/* Card Header & Filter Toolbar */}
          <div className="flex flex-col gap-3.5 border-b border-border p-4 sm:px-6 sm:py-4 lg:flex-row lg:items-center lg:justify-between">
            <div className="flex items-center gap-2.5">
              <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-primary-soft border border-primary/15 text-primary">
                <ReceiptText className="h-3.5 w-3.5" />
              </span>
              <h2 className="text-sm font-bold text-foreground">
                {t("paymentHistoryPage.listTitle")}
              </h2>
              {!isLoading && (
                <span className="inline-flex items-center rounded-full bg-primary-soft border border-primary/15 px-2.5 py-0.5 text-xs font-bold text-primary tabular-nums">
                  {filteredPayments.length}
                </span>
              )}
            </div>

            {!isLoading && payments.length > 0 && (
              <div className="flex flex-wrap items-center gap-2.5">
                {/* Search input */}
                <div className="relative flex-1 sm:flex-initial sm:w-64">
                  <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted-foreground" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Tìm mã GD, nội dung hoặc IP..."
                    className="h-9 w-full rounded-full border border-border bg-background pl-8 pr-8 text-xs text-foreground placeholder:text-muted-foreground focus:border-primary focus:outline-none"
                  />
                  {searchQuery && (
                    <button
                      type="button"
                      onClick={() => setSearchQuery("")}
                      className="absolute right-2.5 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground cursor-pointer"
                    >
                      <X className="h-3.5 w-3.5" />
                    </button>
                  )}
                </div>

                {/* Status filter pills */}
                <div className="flex flex-wrap items-center gap-1.5">
                  {(
                    [
                      { id: "ALL", label: "Tất cả" },
                      { id: "SUCCESS", label: t("paymentHistoryPage.success") },
                      { id: "PENDING", label: t("paymentHistoryPage.pending") },
                      { id: "OTHER", label: "Khác" },
                    ] as const
                  ).map((tab) => {
                    const active = statusFilter === tab.id;
                    return (
                      <button
                        key={tab.id}
                        type="button"
                        onClick={() => setStatusFilter(tab.id)}
                        className={`rounded-full px-3 py-1.5 text-xs font-semibold transition cursor-pointer ${
                          active
                            ? "bg-primary text-primary-foreground shadow-xs"
                            : "border border-border bg-background text-muted-foreground hover:border-primary/40 hover:text-foreground"
                        }`}
                      >
                        {tab.label}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
          {isLoading ? (
            <div className="divide-y divide-border">
              {[1, 2, 3, 4, 5].map((i) => (
                <div
                  key={i}
                  className="flex items-center justify-between gap-4 px-6 py-4 animate-pulse"
                >
                  <div className="space-y-2 flex-1">
                    <div className="h-4 w-44 rounded bg-muted" />
                    <div className="h-3 w-64 rounded bg-muted" />
                  </div>
                  <div className="h-6 w-20 rounded-md bg-muted" />
                  <div className="h-4 w-24 rounded bg-muted" />
                </div>
              ))}
            </div>
          ) : payments.length === 0 ? (
            <div className="px-6 py-16 text-center">
              <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl border border-border bg-muted/50 text-muted-foreground">
                <CreditCard className="h-5 w-5" />
              </div>
              <h3 className="mt-4 text-base font-bold text-foreground">
                {t("paymentHistoryPage.emptyTitle")}
              </h3>
              <p className="mx-auto mt-1.5 max-w-md text-sm text-muted-foreground">
                {t("paymentHistoryPage.emptyDesc")}
              </p>
            </div>
          ) : filteredPayments.length === 0 ? (
            <div className="px-6 py-12 text-center">
              <p className="text-sm text-muted-foreground">
                Không tìm thấy giao dịch nào phù hợp với bộ lọc hiện tại.
              </p>
            </div>
          ) : (
            <>
              {/* Desktop Table */}
              <div className="hidden lg:block overflow-x-auto">
                <table className="w-full divide-y divide-border text-left">
                  <thead className="bg-muted/30">
                    <tr>
                      <th className="px-5 py-3 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                        {t("paymentHistoryPage.tableCode")}
                      </th>
                      <th className="px-5 py-3 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                        {t("paymentHistoryPage.tableContent")}
                      </th>
                      <th className="px-5 py-3 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                        Thời gian &amp; IP
                      </th>
                      <th className="px-5 py-3 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                        {t("paymentHistoryPage.tableStatus")}
                      </th>
                      <th className="px-5 py-3 text-right text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                        {t("paymentHistoryPage.tableAmount")}
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border bg-surface">
                    {filteredPayments.map((payment) => {
                      const codeStr = String(payment.paymentCode);
                      const isCopied = copiedCode === codeStr;
                      const itemTitle =
                        payment.paymentItem?.itemName ||
                        payment.description ||
                        "—";
                      const methodText = formatMethodLabel(
                        payment.paymentMethod,
                        payment.paymentGateway
                      );
                      const isSuccess =
                        payment.paymentStatus === PaymentStatus.SUCCESS;

                      return (
                        <tr
                          key={payment.id}
                          className="transition-colors hover:bg-muted/30"
                        >
                          {/* Code & Gateway */}
                          <td className="px-5 py-4 align-middle whitespace-nowrap">
                            <div className="flex items-center gap-1.5">
                              <span className="font-mono text-xs font-semibold text-foreground">
                                #{codeStr}
                              </span>
                              <button
                                type="button"
                                onClick={() => handleCopyCode(codeStr)}
                                className="rounded p-1 text-muted-foreground transition-colors hover:bg-muted hover:text-foreground cursor-pointer"
                                title="Sao chép mã giao dịch"
                              >
                                {isCopied ? (
                                  <Check className="h-3 w-3 text-emerald-500" />
                                ) : (
                                  <Copy className="h-3 w-3" />
                                )}
                              </button>
                            </div>
                            {methodText && (
                              <p className="mt-0.5 text-[11px] text-muted-foreground">
                                {methodText}
                              </p>
                            )}
                          </td>

                          {/* Content & Transaction Type */}
                          <td className="px-5 py-4 align-middle max-w-xs">
                            <p
                              className="text-sm font-semibold text-foreground truncate"
                              title={itemTitle}
                            >
                              {itemTitle}
                            </p>
                            <div className="mt-1 flex items-center gap-2 text-[11px] text-muted-foreground">
                              <span className="rounded border border-border bg-background px-1.5 py-0.5 font-medium text-foreground/80">
                                {getTypeLabel(payment.transactionType, t)}
                              </span>
                              {payment.description &&
                                payment.paymentItem?.itemName &&
                                payment.description !==
                                  payment.paymentItem.itemName && (
                                  <span className="truncate">
                                    {payment.description}
                                  </span>
                                )}
                            </div>
                          </td>

                          {/* CreatedAt & Client IP */}
                          <td className="px-5 py-4 align-middle whitespace-nowrap">
                            <p className="text-xs tabular-nums text-foreground">
                              {formatReadableDate(
                                payment.createdAt,
                                dateLocale
                              )}
                            </p>
                            {payment.clientIp && (
                              <div className="mt-1 inline-flex items-center gap-1 rounded border border-border bg-background px-1.5 py-0.5 font-mono text-[11px] text-muted-foreground">
                                <Globe className="h-3 w-3 shrink-0" />
                                <span>{payment.clientIp}</span>
                              </div>
                            )}
                          </td>

                          {/* Status */}
                          <td className="px-5 py-4 align-middle whitespace-nowrap">
                            <StatusBadge
                              status={payment.paymentStatus}
                              t={t}
                            />
                          </td>

                          {/* Amount */}
                          <td className="px-5 py-4 align-middle text-right whitespace-nowrap">
                            <span
                              className={`text-sm font-bold tabular-nums ${
                                isSuccess
                                  ? "text-foreground"
                                  : "text-muted-foreground"
                              }`}
                            >
                              {formatCurrency(payment.totalPrice, dateLocale)}
                            </span>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>

              {/* Mobile & Tablet Cards */}
              <div className="divide-y divide-border lg:hidden">
                {filteredPayments.map((payment) => {
                  const codeStr = String(payment.paymentCode);
                  const isCopied = copiedCode === codeStr;
                  const itemTitle =
                    payment.paymentItem?.itemName ||
                    payment.description ||
                    "—";
                  const methodText = formatMethodLabel(
                    payment.paymentMethod,
                    payment.paymentGateway
                  );

                  return (
                    <div key={payment.id} className="p-4 sm:px-5 space-y-3">
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-1.5 min-w-0">
                          <span className="font-mono text-xs font-semibold text-foreground">
                            #{codeStr}
                          </span>
                          <button
                            type="button"
                            onClick={() => handleCopyCode(codeStr)}
                            className="rounded p-1 text-muted-foreground hover:bg-muted hover:text-foreground cursor-pointer"
                          >
                            {isCopied ? (
                              <Check className="h-3 w-3 text-emerald-500" />
                            ) : (
                              <Copy className="h-3 w-3" />
                            )}
                          </button>
                          <span className="rounded border border-border bg-background px-1.5 py-0.5 text-[11px] font-medium text-muted-foreground">
                            {getTypeLabel(payment.transactionType, t)}
                          </span>
                        </div>
                        <StatusBadge status={payment.paymentStatus} t={t} />
                      </div>

                      <div className="flex items-start justify-between gap-3">
                        <div className="min-w-0 flex-1">
                          <p className="text-sm font-semibold text-foreground line-clamp-2">
                            {itemTitle}
                          </p>
                          {methodText && (
                            <p className="mt-0.5 text-xs text-muted-foreground">
                              {methodText}
                            </p>
                          )}
                        </div>
                        <p className="shrink-0 text-sm font-bold tabular-nums text-foreground">
                          {formatCurrency(payment.totalPrice, dateLocale)}
                        </p>
                      </div>

                      <div className="flex flex-wrap items-center justify-between gap-2 border-t border-border/60 pt-2.5 text-xs text-muted-foreground">
                        <span className="tabular-nums">
                          {formatReadableDate(payment.createdAt, dateLocale)}
                        </span>
                        {payment.clientIp && (
                          <span className="inline-flex items-center gap-1 rounded border border-border bg-background px-1.5 py-0.5 font-mono text-[11px]">
                            <Globe className="h-3 w-3 shrink-0" />
                            {payment.clientIp}
                          </span>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>

              {data && data.totalPages > 1 && (
                <div className="border-t border-border bg-background/40 px-4 py-4 sm:px-6">
                  <Pagination
                    currentPage={data.currentPage}
                    totalPages={data.totalPages}
                    totalElements={data.totalElements}
                    pageSize={data.pageSize}
                    onPageChange={setCurrentPage}
                    itemName={t("paymentHistoryPage.transactionItem")}
                  />
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </main>
  );
}
