"use client";

import { useState, useEffect, useCallback } from "react";
import { UserSession, UserSessionStatistics } from "@/types/session";
import { userSessionApi } from "@/services/user-session.service";
import { PageResponse } from "@/types/api";
import toast from "react-hot-toast";
import { Activity, CheckCircle2, ShieldOff, TrendingUp } from "lucide-react";
import { AdminStatsGrid } from "@/components/admin/shared/AdminStatsGrid";
import { formatPercent } from "@/utils/formatters";
import { SessionsHeader } from "@/components/admin/sessions/SessionsHeader";
import { SessionsSearchBar } from "@/components/admin/sessions/SessionsSearchBar";
import { SessionsTable } from "@/components/admin/sessions/SessionsTable";
import { SessionDetailModal } from "@/components/admin/sessions/SessionDetailModal";
import { RevokeSessionModal } from "@/components/admin/sessions/RevokeSessionModal";
import { RevokeAllSessionsModal } from "@/components/admin/sessions/RevokeAllSessionsModal";
import { Pagination } from "@/components/ui/pagination";
import { useConfirm } from "@/hooks/useConfirm";
import { cloudflareService } from "@/services/cloudflare.service";

import { useI18n } from "@/contexts/I18nContext";

export default function AdminSessionsPage() {
  const { t } = useI18n();
  const [sessions, setSessions] = useState<UserSession[]>([]);
  const [sessionStats, setSessionStats] = useState<UserSessionStatistics | null>(null);
  const [pagination, setPagination] = useState<PageResponse<UserSession> | null>(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize] = useState(20);
  const [query, setQuery] = useState("");
  const [filters, setFilters] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [viewSession, setViewSession] = useState<UserSession | null>(null);
  const [revokeTarget, setRevokeTarget] = useState<UserSession | null>(null);
  const [revokeUserTarget, setRevokeUserTarget] = useState<{ userId: string; username: string } | null>(null);
  const [isRevoking, setIsRevoking] = useState(false);
  const [imageErrors, setImageErrors] = useState<Set<string>>(new Set());

  const { confirm } = useConfirm();

  const handleBlockIp = async (ipAddress: string) => {
    await confirm(
      async () => {
        const response = await cloudflareService.create({
          mode: "block",
          notes: `Block IP from Admin Sessions for IP: ${ipAddress}`,
          configuration: {
            target: "ip",
            value: ipAddress,
          },
        });

        if (!response.data?.success) {
          throw new Error("Failed to block IP");
        }
      },
      {
        title: t("admin.sessions.blockIpTitle"),
        message: t("admin.sessions.blockIpMsg").replace("{ip}", `<strong>${ipAddress}</strong>`),
        confirmText: t("admin.sessions.blockIpBtn"),
        cancelText: t("admin.common.cancel"),
        type: "warning",
      }
    );
  };

  const fetchSessions = useCallback(async () => {
    try {
      setIsLoading(true);
      const [response, statsRes] = await Promise.all([
        userSessionApi.getUserSessions({
          page: currentPage,
          size: pageSize,
          filters: filters.trim() || undefined,
        }),
        userSessionApi.getStatistics().catch(() => null),
      ]);
      if (response && response.data) {
        setSessions(response.data.data || []);
        setPagination(response.data);
      } else {
        setSessions([]);
        setPagination(null);
      }
      if (statsRes?.data) {
        setSessionStats(statsRes.data);
      }
    } catch {
      toast.error("Không thể tải danh sách phiên đăng nhập");
    } finally {
      setIsLoading(false);
    }
  }, [currentPage, pageSize, filters]);

  useEffect(() => {
    fetchSessions();
  }, [currentPage, filters, fetchSessions]);

  const confirmRevoke = async () => {
    if (!revokeTarget) return;
    setIsRevoking(true);
    try {
      await userSessionApi.revokeSession(revokeTarget.sessionId);
      toast.success("Phiên đăng nhập đã được thu hồi thành công");
      fetchSessions();
    } catch {
      toast.error("Không thể thu hồi phiên đăng nhập");
    } finally {
      setIsRevoking(false);
      setRevokeTarget(null);
    }
  };

  const confirmRevokeAllUserSessions = async () => {
    if (!revokeUserTarget) return;
    setIsRevoking(true);
    try {
      await userSessionApi.revokeAllUserSessions(revokeUserTarget.userId);
      toast.success(`Đã thu hồi tất cả phiên đăng nhập của ${revokeUserTarget.username}`);
      fetchSessions();
    } catch {
      toast.error("Không thể thu hồi phiên đăng nhập");
    } finally {
      setIsRevoking(false);
      setRevokeUserTarget(null);
    }
  };

  const filtered = sessions.filter((s) => {
    const q = query.trim().toLowerCase();
    if (!q) return true;
    return (
      s.browser.toLowerCase().includes(q) ||
      s.ipAddress.includes(q) ||
      s.device.toLowerCase().includes(q) ||
      s.os.toLowerCase().includes(q)
    );
  });

  const handleSearch = (searchTerm: string) => {
    setQuery(searchTerm);
    if (searchTerm.trim()) {
      setFilters(searchTerm.trim());
    } else {
      setFilters("");
    }
    setCurrentPage(1);
  };

  const handleClearSearch = () => {
    setQuery("");
    setFilters("");
    setCurrentPage(1);
  };

  const handleImageError = (sessionId: string) => {
    setImageErrors((prev) => new Set(prev).add(sessionId));
  };

  return (
    <div className="space-y-4 p-4 sm:space-y-6 sm:p-6">
      <SessionsHeader
        totalCount={pagination?.totalElements ?? 0}
        onRefresh={fetchSessions}
        isLoading={isLoading}
      />

      <AdminStatsGrid
        isLoading={isLoading && !sessionStats}
        items={[
          {
            label: t("admin.sessionsAnalytics.totalSessions"),
            value: sessionStats?.totalSessions ?? pagination?.totalElements ?? 0,
            subtext: "Toàn bộ phiên ghi nhận",
            icon: Activity,
            accent: "neutral",
          },
          {
            label: t("admin.sessionsAnalytics.activeSessions"),
            value: sessionStats?.activeSessions ?? 0,
            subtext: "Đang còn hiệu lực",
            icon: CheckCircle2,
            accent: "emerald",
          },
          {
            label: t("admin.sessionsAnalytics.revokedSessions"),
            value: sessionStats?.revokedSessions ?? 0,
            subtext: "Đã đăng xuất / thu hồi",
            icon: ShieldOff,
            accent: "rose",
          },
          {
            label: "Tỷ lệ hoạt động",
            value: `${formatPercent(
              sessionStats && sessionStats.totalSessions > 0
                ? (sessionStats.activeSessions / sessionStats.totalSessions) * 100
                : 0
            )}%`,
            subtext: "Phiên đang hoạt động / tổng",
            icon: TrendingUp,
            accent: "primary",
          },
        ]}
      />

      <SessionsSearchBar
        query={query}
        onChange={handleSearch}
        onClear={handleClearSearch}
      />

      <SessionsTable
        sessions={filtered}
        isLoading={isLoading}
        totalElements={pagination?.totalElements ?? 0}
        hasFilter={query.length > 0}
        imageErrors={imageErrors}
        onImageError={handleImageError}
        onViewDetails={setViewSession}
      />

      {pagination && (
        <Pagination
          currentPage={currentPage}
          totalPages={pagination.totalPages}
          totalElements={pagination.totalElements}
          pageSize={pageSize}
          onPageChange={setCurrentPage}
          itemName="phiên"
        />
      )}

      {viewSession && (
        <SessionDetailModal
          session={viewSession}
          imageErrors={imageErrors}
          onImageError={handleImageError}
          onClose={() => setViewSession(null)}
          onRevokeSession={setRevokeTarget}
          onRevokeAllSessions={(userId, username) => setRevokeUserTarget({ userId, username })}
          onBlockIp={handleBlockIp}
        />
      )}

      {revokeTarget && (
        <RevokeSessionModal
          session={revokeTarget}
          isRevoking={isRevoking}
          onConfirm={confirmRevoke}
          onClose={() => setRevokeTarget(null)}
        />
      )}

      {revokeUserTarget && (
        <RevokeAllSessionsModal
          userId={revokeUserTarget.userId}
          username={revokeUserTarget.username}
          isRevoking={isRevoking}
          onConfirm={confirmRevokeAllUserSessions}
          onClose={() => setRevokeUserTarget(null)}
        />
      )}
    </div>
  );
}
