"use client";

import { useState } from "react";
import { Search, X, Award, CheckCircle2, Clock, ShieldOff } from "lucide-react";
import { CertificateDetailResponse, CertificateStatusFilter } from "@/types/certificate";
import CertificateDetailModal from "@/components/my-certificates/CertificateDetailModal";
import GrantCertificateModal from "@/components/admin/certificates/GrantCertificateModal";
import { CertificatesHeader } from "@/components/admin/certificates/CertificatesHeader";
import { CertificatesTable } from "@/components/admin/certificates/CertificatesTable";
import { AdminStatsGrid } from "@/components/admin/shared/AdminStatsGrid";
import { Pagination } from "@/components/ui/pagination";
import { FilterSelect, FilterOption } from "@/components/ui/select";
import { Button } from "@/components/ui/button";

import { useDebounce } from "@/hooks/useDebounce";
import { useAdminCertificates } from "@/hooks/useAdminCertificates";
import { confirmDialog } from "@/hooks/useConfirm";

export default function AdminCertificatesPage() {
  const [page, setPage] = useState(1);
  const [searchCode, setSearchCode] = useState("");
  const [statusFilter, setStatusFilter] = useState<CertificateStatusFilter>("ALL");

  const debouncedSearchCode = useDebounce(searchCode, 300);

  const {
    certificates,
    isLoading,
    totalPages,
    totalElements,
    refetch,
    revokeCertificate,
    deleteCertificate,
  } = useAdminCertificates(page, 15, statusFilter, debouncedSearchCode);
  const { totalElements: allCertCount, refetch: refetchAllCount } = useAdminCertificates(1, 1, "ALL", "");
  const { totalElements: issuedCertCount, refetch: refetchIssuedCount } = useAdminCertificates(1, 1, "ISSUED", "");
  const { totalElements: expiredCertCount, refetch: refetchExpiredCount } = useAdminCertificates(1, 1, "EXPIRED", "");
  const { totalElements: revokedCertCount, refetch: refetchRevokedCount } = useAdminCertificates(1, 1, "REVOKED", "");

  const [selectedCert, setSelectedCert] = useState<CertificateDetailResponse | null>(null);
  const [isGrantModalOpen, setIsGrantModalOpen] = useState(false);

  const refreshAll = () => {
    refetch();
    refetchAllCount();
    refetchIssuedCount();
    refetchExpiredCount();
    refetchRevokedCount();
  };

  const handlePrint = (cert: CertificateDetailResponse) => {
    setSelectedCert(cert);
    setTimeout(() => {
      window.print();
    }, 300);
  };

  const handleRevoke = async (cert: CertificateDetailResponse) => {
    const ok = await confirmDialog({
      title: "Thu hồi chứng chỉ",
      message: `Bạn có chắc chắn muốn thu hồi chứng chỉ "${cert.certificateCode}" của học viên "${cert.studentName || "Học viên"}"? Trạng thái chứng chỉ sẽ chuyển sang Đã thu hồi khi tra cứu công khai.`,
      confirmText: "Thu hồi chứng chỉ",
      cancelText: "Hủy",
      type: "warning",
    });
    if (!ok) return;

    const success = await revokeCertificate(cert.id, cert.certificateCode);
    if (success) {
      refreshAll();
    }
  };

  const handleDelete = async (cert: CertificateDetailResponse) => {
    const ok = await confirmDialog({
      title: "Xóa vĩnh viễn chứng chỉ",
      message: `Bạn có chắc chắn muốn xóa vĩnh viễn chứng chỉ "${cert.certificateCode}" (bao gồm cả file PDF trên S3)? Hành động này không thể hoàn tác.`,
      confirmText: "Xóa chứng chỉ",
      cancelText: "Hủy",
      type: "danger",
    });
    if (!ok) return;

    const success = await deleteCertificate(cert.id, cert.certificateCode);
    if (success) {
      if (selectedCert?.id === cert.id) {
        setSelectedCert(null);
      }
      refreshAll();
    }
  };

  const statusOptions: FilterOption<CertificateStatusFilter>[] = [
    { value: "ALL", label: "Tất cả trạng thái" },
    { value: "PROCESSING", label: "Đang tạo (PROCESSING)" },
    { value: "ISSUED", label: "Đã cấp (ISSUED)" },
    { value: "FAILED", label: "Lỗi tạo (FAILED)" },
    { value: "EXPIRED", label: "Hết hạn (EXPIRED)" },
    { value: "REVOKED", label: "Đã thu hồi (REVOKED)" },
  ];

  const hasActiveFilters = statusFilter !== "ALL" || searchCode.trim() !== "";

  return (
    <div className="space-y-6 p-6">
      {/* Header */}
      <CertificatesHeader
        totalCount={totalElements}
        searchTerm={searchCode}
        isLoading={isLoading}
        onRefresh={refreshAll}
        onCreate={() => setIsGrantModalOpen(true)}
      />

      {/* Unified KPI Stats */}
      <AdminStatsGrid
        isLoading={isLoading && allCertCount === 0 && totalElements === 0}
        items={[
          {
            label: "Tổng chứng chỉ",
            value: allCertCount || totalElements,
            icon: Award,
            accent: "neutral",
            active: statusFilter === "ALL",
            onClick: () => {
              setStatusFilter("ALL");
              setPage(1);
            },
          },
          {
            label: "Đã cấp",
            value: issuedCertCount,
            icon: CheckCircle2,
            accent: "emerald",
            active: statusFilter === "ISSUED",
            onClick: () => {
              setStatusFilter(statusFilter === "ISSUED" ? "ALL" : "ISSUED");
              setPage(1);
            },
          },
          {
            label: "Hết hạn",
            value: expiredCertCount,
            icon: Clock,
            accent: "amber",
            active: statusFilter === "EXPIRED",
            onClick: () => {
              setStatusFilter(statusFilter === "EXPIRED" ? "ALL" : "EXPIRED");
              setPage(1);
            },
          },
          {
            label: "Đã thu hồi",
            value: revokedCertCount,
            icon: ShieldOff,
            accent: "rose",
            active: statusFilter === "REVOKED",
            onClick: () => {
              setStatusFilter(statusFilter === "REVOKED" ? "ALL" : "REVOKED");
              setPage(1);
            },
          },
        ]}
      />

      {/* Unified Admin Filter Toolbar */}
      <div className="relative z-20 flex flex-wrap items-center gap-2">
        {/* Search Input */}
        <div className="relative flex-1 sm:max-w-sm">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted-foreground" />
          <input
            type="text"
            placeholder="Tìm kiếm theo mã chứng chỉ hoặc tên..."
            value={searchCode}
            onChange={(e) => {
              setSearchCode(e.target.value);
              setPage(1);
            }}
            className="h-9 w-full rounded-xl border border-border bg-surface pl-8.5 pr-8 text-xs text-foreground placeholder:text-muted-foreground transition-colors focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/15"
          />
          {searchCode && (
            <button
              type="button"
              onClick={() => {
                setSearchCode("");
                setPage(1);
              }}
              className="absolute right-2.5 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground cursor-pointer"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="w-full sm:w-52">
            <FilterSelect
              value={statusFilter}
              onChange={(val) => {
                setStatusFilter(val as CertificateStatusFilter);
                setPage(1);
              }}
              options={statusOptions}
              placeholder="Tất cả trạng thái"
              size="sm"
              className="!block"
              triggerClassName="!h-9 rounded-xl text-xs bg-surface border-border"
            />
          </div>

          {hasActiveFilters && (
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => {
                setStatusFilter("ALL");
                setSearchCode("");
                setPage(1);
              }}
              className="h-9 gap-1.5 rounded-xl border-border bg-surface text-xs text-muted-foreground hover:bg-muted hover:text-foreground cursor-pointer"
            >
              <X className="h-3.5 w-3.5" />
              <span>Xóa bộ lọc</span>
            </Button>
          )}
        </div>
      </div>

      {/* Certificates Table */}
      <CertificatesTable
        certificates={certificates}
        isLoading={isLoading}
        totalElements={totalElements}
        onView={(cert) => setSelectedCert(cert)}
        onPrint={handlePrint}
        onRevoke={handleRevoke}
        onDelete={handleDelete}
      />

      {/* Pagination */}
      {totalPages > 1 && (
        <Pagination
          currentPage={page}
          totalPages={totalPages}
          totalElements={totalElements}
          pageSize={15}
          onPageChange={(p) => setPage(p)}
          itemName="chứng chỉ"
        />
      )}

      {/* Grant Certificate Modal */}
      <GrantCertificateModal
        isOpen={isGrantModalOpen}
        onClose={() => setIsGrantModalOpen(false)}
        onSuccess={refreshAll}
      />

      {/* View Certificate Modal */}
      {selectedCert && (
        <CertificateDetailModal
          cert={selectedCert}
          studentName={selectedCert.studentName || "Học viên"}
          onClose={() => setSelectedCert(null)}
          onPrint={handlePrint}
        />
      )}
    </div>
  );
}
