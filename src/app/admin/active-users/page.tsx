"use client";

import { useState } from "react";
import Image from "next/image";
import toast from "react-hot-toast";
import { Card, CardContent } from "@/components/ui/card";
import { RefreshButton } from "@/components/ui/refresh-button";
import { Search, Users } from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import { activeUserService } from "@/services/active-user.service";

import { useI18n } from "@/contexts/I18nContext";
import ActiveUserHoverCard from "@/components/admin/active-users/ActiveUserHoverCard";

interface ActiveUser {
  id: string;
  username: string;
  email: string;
  avatar?: string;
}

export default function ActiveUsersPage() {
  const { t } = useI18n();
  const page = 1;
  const size = 50;
  const [searchQuery, setSearchQuery] = useState("");
  const [isRefreshing, setIsRefreshing] = useState(false);

  const { data, isLoading, refetch } = useQuery({
    queryKey: ["activeUsers", page, size],
    queryFn: async () => {
      const response = await activeUserService.getActiveUsers(page, size);
      return {
        users: response.data?.data || [],
        totalPages: response.data?.totalPages || 0,
        totalElements: response.data?.totalElements || 0,
      };
    },
  });

  const rawUsers = data?.users || [];

  const activeUsers: ActiveUser[] = rawUsers.map((user) => ({
    id: user.userId,
    username: user.username,
    email: user.email,
    avatar: user.avatar || undefined,
  }));

  const handleRefresh = async () => {
    setIsRefreshing(true);
    try {
      await refetch();
      toast.success(t("admin.common.success"));
    } catch {
      toast.error(t("admin.common.error"));
    } finally {
      setIsRefreshing(false);
    }
  };

  const filteredUsers = activeUsers.filter((user) => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return true;
    return (
      user.username.toLowerCase().includes(q) ||
      user.email.toLowerCase().includes(q)
    );
  });

  return (
    <div className="space-y-5 p-4 sm:p-6 max-w-7xl mx-auto animate-in fade-in duration-300">
      {/* Page Header */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-foreground flex items-center gap-2">
            {t("admin.activeUsers.pageTitle")}
            <span className="flex h-2.5 w-2.5 relative">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-emerald-500"></span>
            </span>
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            {t("admin.activeUsers.pageSubtitle")}
          </p>
        </div>

        <RefreshButton
          onClick={handleRefresh}
          isLoading={isRefreshing || isLoading}
          label={t("admin.questionContributions.refreshBtn")}
        />
      </div>

      {/* Control Panel: Search & Online Count */}
      <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center sm:justify-between bg-surface border border-border p-3 rounded-xl shadow-xs">
        <div className="relative flex-1 max-w-sm w-full">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted-foreground/60" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder={t("admin.activeUsers.searchPlaceholder")}
            className="flex h-9 w-full rounded-lg border border-border bg-background/50 px-3 pl-9 text-xs shadow-none transition-all placeholder:text-muted-foreground/50 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-primary text-foreground"
          />
        </div>

        <div className="inline-flex items-center gap-2 self-end sm:self-auto px-3 py-1.5 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-xs font-semibold text-emerald-700 dark:text-emerald-400 tabular-nums">
          <span className="relative flex h-2 w-2 shrink-0">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
            <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500" />
          </span>
          <span>
            {t("admin.activeUsers.totalOnline").replace("{count}", String(filteredUsers.length))}
          </span>
        </div>
      </div>

      {/* Compact Active Users Horizontal Row Grid */}
      {isLoading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3.5">
          {[1, 2, 3, 4, 5, 6, 7, 8].map((i) => (
            <div key={i} className="flex items-center gap-3 rounded-xl border border-border bg-surface p-3 shadow-none min-w-0">
              <div className="w-11 h-11 rounded-full bg-muted shrink-0" />
              <div className="flex-1 space-y-2 py-1">
                <div className="h-3.5 bg-muted rounded-full w-2/3" />
                <div className="h-3 bg-muted rounded-full w-5/6" />
              </div>
            </div>
          ))}
        </div>
      ) : filteredUsers.length === 0 ? (
        <Card className="border border-dashed border-border bg-surface/50 py-16 text-center shadow-none rounded-xl">
          <CardContent className="flex flex-col items-center justify-center gap-3">
            <div className="p-3 bg-muted/50 rounded-xl">
              <Users className="h-6 w-6 text-muted-foreground/60" />
            </div>
            <div className="space-y-0.5">
              <h3 className="font-semibold text-sm text-foreground">
                {t("admin.common.noData")}
              </h3>
            </div>
          </CardContent>
        </Card>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3.5">
          {filteredUsers.map((user) => (
            <ActiveUserHoverCard key={user.id} user={user}>
              <div
                className="group flex items-center gap-3 rounded-xl border border-border bg-surface p-3 shadow-none transition-all duration-200 hover:shadow-sm hover:border-primary/40 min-w-0 cursor-pointer"
              >
                {/* Avatar on the left */}
                <div className="relative flex-shrink-0">
                  {user.avatar ? (
                    <div className="relative h-11 w-11 ring-2 ring-emerald-500/10 rounded-full overflow-hidden transition-transform duration-200 group-hover:scale-105">
                      <Image
                        src={user.avatar}
                        alt={user.username}
                        fill
                        sizes="44px"
                        className="object-cover animate-in fade-in duration-300"
                      />
                    </div>
                  ) : (
                    <div className="h-11 w-11 rounded-full flex items-center justify-center bg-emerald-500/10 border border-emerald-500/20 text-emerald-600 dark:text-emerald-400 transition-transform duration-200 group-hover:scale-105">
                      <span className="text-base font-bold uppercase">
                        {user.username.charAt(0)}
                      </span>
                    </div>
                  )}
                  {/* Glowing green presence dot */}
                  <span className="absolute -bottom-0.5 -right-0.5 flex h-3 w-3">
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                    <span className="relative inline-flex rounded-full h-3 w-3 bg-emerald-500 border-2 border-surface"></span>
                  </span>
                </div>

                {/* Details on the right */}
                <div className="flex-1 min-w-0">
                  <h3 className="font-semibold text-xs text-foreground truncate leading-normal" title={user.username}>
                    {user.username}
                  </h3>
                  <p className="text-[10px] text-muted-foreground truncate font-mono mt-0.5" title={user.email}>
                    {user.email}
                  </p>
                </div>
              </div>
            </ActiveUserHoverCard>
          ))}
        </div>
      )}
    </div>
  );
}
