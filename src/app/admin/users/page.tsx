"use client";

import { useState, useEffect } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import { AlertCircle } from "lucide-react";
import { toast } from "react-hot-toast";
import { userApi } from "@/services/user.service";
import { extractBlobErrorMessage } from "@/utils/fileDownload";
import { useConfirm } from "@/hooks/useConfirm";
import { useDebounce } from "@/hooks/useDebounce";
import { useUsersList } from "@/hooks/useUser";
import { UserDetailResponse } from "@/types/user";
import EditUserModal from "@/components/admin/users/EditUserModal";
import CreateUserModal from "@/components/admin/users/CreateUserModal";
import { UserStatsCards } from "@/components/admin/users/UserStatsCards";
import { UserSearchBar } from "@/components/admin/users/UserSearchBar";
import { UsersHeader } from "@/components/admin/users/UsersHeader";
import { UsersTable } from "@/components/admin/users/UsersTable";
import { Pagination } from "@/components/ui/pagination";

import { useI18n } from "@/contexts/I18nContext";

export default function UsersPage() {
  const { t } = useI18n();
  const [search, setSearch] = useState("");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const debouncedSearch = useDebounce(search, 500);
  const [currentPage, setCurrentPage] = useState(0);
  const [isDeleting, setIsDeleting] = useState<string>("");
  const [isExporting, setIsExporting] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [selectedUser, setSelectedUser] = useState<UserDetailResponse | null>(null);
  const { confirm } = useConfirm();

  const { response, isLoading, error, stats, refetch } = useUsersList(
    debouncedSearch,
    currentPage,
    startDate,
    endDate
  );

  const handleDelete = async (id: string, userName: string) => {
    await confirm(
      async () => {
        setIsDeleting(id);
        try {
          await userApi.delete(id);
          refetch();
        } finally {
          setIsDeleting("");
        }
      },
      {
        title: t("admin.users.deleteConfirmTitle"),
        message: t("admin.users.deleteConfirmMsg").replace("{name}", `<strong>${userName}</strong>`),
        confirmText: t("admin.users.deleteConfirmBtn"),
        cancelText: t("admin.users.cancelBtn"),
        type: "error",
      }
    );
  };

  const handleSearch = (value: string) => {
    setSearch(value);
    setCurrentPage(0);
  };

  const handlePageChange = (page: number) => {
    setCurrentPage(page);
  };

  const handleEditUser = (user: UserDetailResponse) => {
    setSelectedUser(user);
    setIsEditModalOpen(true);
  };

  const handleEditSuccess = () => {
    refetch();
  };

  const searchParams = useSearchParams();
  const router = useRouter();

  useEffect(() => {
    if (searchParams.get("create") === "1") {
      setIsCreateModalOpen(true);
    }
  }, [searchParams]);

  const closeCreateModal = () => {
    setIsCreateModalOpen(false);
    try {
      if (typeof window !== "undefined" && searchParams.get("create") === "1") {
        router.replace(window.location.pathname);
      }
    } catch {}
  };

  const handleCreateSuccess = () => {
    closeCreateModal();
    refetch();
  };

  const handleExportUsers = async () => {
    setIsExporting(true);
    try {
      await userApi.exportExcel({
        search: debouncedSearch || undefined,
        startDate: startDate || undefined,
        endDate: endDate || undefined,
      });
      toast.success(t("admin.users.exportSuccess"));
    } catch (err: unknown) {
      const message = await extractBlobErrorMessage(err, t("admin.users.exportError"));
      toast.error(message);
    } finally {
      setIsExporting(false);
    }
  };

  if (isLoading && !response) {
    return (
      <div className="p-4 sm:p-6 space-y-6  bg-gray-50 dark:bg-slate-900 min-h-screen">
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
                  <td className="px-6 py-4"><div className="h-4 bg-muted rounded w-20" /></td>
                  <td className="px-6 py-4"><div className="h-4 bg-muted rounded w-16" /></td>
                  <td className="px-6 py-4"><div className="h-5 bg-muted rounded w-16" /></td>
                  <td className="px-6 py-4"><div className="h-3 bg-muted rounded w-24" /></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    );
  }

  if (error && !response) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-background p-4">
        <div className="max-w-md rounded-2xl border border-border bg-surface p-8 text-center shadow-xs">
          <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-rose-50 dark:bg-rose-900/20">
            <AlertCircle className="h-6 w-6 text-rose-600 dark:text-rose-400" />
          </div>
          <h3 className="text-base font-semibold text-gray-900 dark:text-white">
            Lỗi khi tải dữ liệu
          </h3>
          <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">{error}</p>
          <button
            type="button"
            onClick={refetch}
            className="mt-5 inline-flex items-center gap-1.5 rounded-full bg-primary hover:bg-primary-hover text-white shadow-xs px-4 py-2 text-sm font-semibold transition cursor-pointer"
          >
            Thử lại
          </button>
        </div>
      </div>
    );
  }

  const hasFilter = !!debouncedSearch || !!startDate || !!endDate;

  const totalCount = hasFilter
    ? response?.data?.totalElements || 0
    : stats?.totalUsers ?? response?.data?.totalElements ?? 0;
  const users = response?.data?.data ?? [];

  return (
    <div className="space-y-4 p-4 sm:space-y-6 sm:p-6">
      <UsersHeader
        totalCount={totalCount}
        searchTerm={debouncedSearch}
        isExporting={isExporting}
        onExport={handleExportUsers}
        onCreate={() => setIsCreateModalOpen(true)}
      />

      <UserStatsCards stats={stats} response={response?.data ?? null} hasFilter={hasFilter} />

      <UserSearchBar
        search={search}
        startDate={startDate}
        endDate={endDate}
        debouncedSearch={debouncedSearch}
        isLoading={isLoading}
        onSearchChange={handleSearch}
        onStartDateChange={(val) => {
          setStartDate(val);
          setCurrentPage(0);
        }}
        onEndDateChange={(val) => {
          setEndDate(val);
          setCurrentPage(0);
        }}
        onRefresh={refetch}
        onClearFilters={() => {
          setSearch("");
          setStartDate("");
          setEndDate("");
          setCurrentPage(0);
        }}
      />

      <UsersTable
        users={users}
        isLoading={isLoading}
        totalElements={response?.data?.totalElements ?? 0}
        hasFilter={!!debouncedSearch || !!startDate || !!endDate}
        deletingId={isDeleting}
        onEdit={handleEditUser}
        onDelete={handleDelete}
      />

      {response?.data && response.data.totalPages > 0 && users.length > 0 && (
        <Pagination
          currentPage={currentPage + 1}
          totalPages={response.data.totalPages}
          totalElements={response.data.totalElements}
          pageSize={response.data.pageSize || 10}
          onPageChange={(page) => handlePageChange(page - 1)}
          itemName="người dùng"
        />
      )}

      <EditUserModal
        isOpen={isEditModalOpen}
        onClose={() => setIsEditModalOpen(false)}
        onSuccess={handleEditSuccess}
        user={selectedUser}
      />

      <CreateUserModal
        isOpen={isCreateModalOpen}
        onClose={closeCreateModal}
        onSuccess={handleCreateSuccess}
      />
    </div>
  );
}
