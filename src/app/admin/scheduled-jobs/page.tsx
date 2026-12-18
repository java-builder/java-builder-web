"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import toast from "react-hot-toast";
import { emailSchedulerService } from "@/services/email-scheduler.service";
import {
  JobStatus,
  JobType,
  ScheduledJobResponse,
} from "@/types/scheduled-job";
import { PageResponse } from "@/types/api";
import { Pagination } from "@/components/ui/pagination";
import {
  DeleteJobModal,
  EditJobModal,
  JobFilters,
  JobStatsStrip,
  JobTable,
} from "@/components/admin/scheduled-jobs";

import { useI18n } from "@/contexts/I18nContext";

const PAGE_SIZE = 15;

const toDateTimeLocalValue = (iso?: string | null): string => {
  if (!iso) return "";
  const d = new Date(iso);
  if (isNaN(d.getTime())) return "";
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  const hour = String(d.getHours()).padStart(2, "0");
  const minute = String(d.getMinutes()).padStart(2, "0");
  return `${year}-${month}-${day}T${hour}:${minute}`;
};

export default function ScheduledJobsPage() {
  const { t } = useI18n();
  const [data, setData] = useState<PageResponse<ScheduledJobResponse> | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [currentPage, setCurrentPage] = useState(1);
  const [statusFilter, setStatusFilter] = useState<JobStatus | "">("");
  const [jobTypeFilter, setJobTypeFilter] = useState<JobType | "">("");

  const [editingJob, setEditingJob] = useState<ScheduledJobResponse | null>(null);
  const [editForm, setEditForm] = useState<{
    title: string;
    subject: string;
    scheduledTime: string;
    jobStatus: JobStatus;
  }>({
    title: "",
    subject: "",
    scheduledTime: "",
    jobStatus: "PENDING",
  });
  const [isSaving, setIsSaving] = useState(false);

  const [deletingJob, setDeletingJob] = useState<ScheduledJobResponse | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const fetchJobs = useCallback(async () => {
    setIsLoading(true);
    try {
      const res = await emailSchedulerService.getScheduledJobs({
        page: currentPage,
        size: PAGE_SIZE,
        status: statusFilter || undefined,
        jobType: jobTypeFilter || undefined,
      });
      if (res.data) setData(res.data);
    } catch (e) {
      console.error(e);
    } finally {
      setIsLoading(false);
    }
  }, [currentPage, statusFilter, jobTypeFilter]);

  useEffect(() => {
    fetchJobs();
  }, [fetchJobs]);

  const hasActiveFilters = useMemo(
    () => Boolean(statusFilter || jobTypeFilter),
    [statusFilter, jobTypeFilter]
  );

  const handleStatusToggle = (status: JobStatus) => {
    setStatusFilter((prev) => (prev === status ? "" : status));
    setCurrentPage(1);
  };

  const handleClearFilters = () => {
    setStatusFilter("");
    setJobTypeFilter("");
    setCurrentPage(1);
  };

  const handleOpenEdit = (job: ScheduledJobResponse) => {
    setEditingJob(job);
    setEditForm({
      title: job.title || job.jobName || "",
      subject: job.subject || "",
      scheduledTime: toDateTimeLocalValue(job.scheduledTime),
      jobStatus: job.jobStatus,
    });
  };

  const handleUpdateJob = async () => {
    if (!editingJob) return;
    if (!editForm.title.trim()) {
      toast.error("Vui lòng nhập tiêu đề job");
      return;
    }

    try {
      setIsSaving(true);
      await emailSchedulerService.updateScheduledJob(editingJob.id, {
        title: editForm.title.trim(),
        subject: editForm.subject.trim(),
        scheduledTime: editForm.scheduledTime
          ? new Date(editForm.scheduledTime).toISOString()
          : undefined,
        jobStatus: editForm.jobStatus,
      });
      toast.success("Cập nhật scheduled job thành công");
      setEditingJob(null);
      fetchJobs();
    } catch (error: unknown) {
      const err = error as { response?: { data?: { message?: string } } };
      toast.error(err?.response?.data?.message || "Cập nhật scheduled job thất bại");
    } finally {
      setIsSaving(false);
    }
  };

  const handleDeleteJob = async () => {
    if (!deletingJob) return;

    try {
      setIsDeleting(true);
      await emailSchedulerService.deleteScheduledJob(deletingJob.id);
      toast.success("Xóa scheduled job thành công");
      setDeletingJob(null);
      fetchJobs();
    } catch (error: unknown) {
      const err = error as { response?: { data?: { message?: string } } };
      toast.error(err?.response?.data?.message || "Xóa scheduled job thất bại");
    } finally {
      setIsDeleting(false);
    }
  };

  const jobs = data?.data ?? [];
  const totalElements = data?.totalElements ?? 0;

  return (
    <div className="space-y-4 p-4 sm:space-y-6 sm:p-6">
      {/* Header */}
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold text-foreground sm:text-2xl">
            {t("admin.scheduledJobs.pageTitle")}
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            {t("admin.scheduledJobs.pageSubtitle")}
          </p>
        </div>
      </div>

      {/* Stats strip */}
      <JobStatsStrip
        jobs={jobs}
        totalElements={totalElements}
        activeStatus={statusFilter}
        onStatusToggle={handleStatusToggle}
      />

      {/* Filters */}
      <JobFilters
        jobType={jobTypeFilter}
        hasActiveFilters={hasActiveFilters}
        isLoading={isLoading}
        onJobTypeChange={(value) => {
          setJobTypeFilter(value);
          setCurrentPage(1);
        }}
        onClear={handleClearFilters}
        onRefresh={fetchJobs}
      />

      {/* Table */}
      <JobTable
        jobs={jobs}
        isLoading={isLoading}
        totalElements={totalElements}
        onEditJob={handleOpenEdit}
        onDeleteJob={setDeletingJob}
      />

      {/* Pagination */}
      {data && data.totalPages > 1 && (
        <Pagination
          currentPage={data.currentPage}
          totalPages={data.totalPages}
          totalElements={data.totalElements}
          pageSize={data.pageSize}
          onPageChange={setCurrentPage}
          itemName="job"
        />
      )}

      {/* Edit Modal */}
      <EditJobModal
        job={editingJob}
        title={editForm.title}
        subject={editForm.subject}
        scheduledTime={editForm.scheduledTime}
        jobStatus={editForm.jobStatus}
        isSaving={isSaving}
        onTitleChange={(value) => setEditForm((prev) => ({ ...prev, title: value }))}
        onSubjectChange={(value) => setEditForm((prev) => ({ ...prev, subject: value }))}
        onScheduledTimeChange={(value) =>
          setEditForm((prev) => ({ ...prev, scheduledTime: value }))
        }
        onJobStatusChange={(value) =>
          setEditForm((prev) => ({ ...prev, jobStatus: value }))
        }
        onSubmit={handleUpdateJob}
        onClose={() => {
          if (!isSaving) setEditingJob(null);
        }}
      />

      {/* Delete Modal */}
      <DeleteJobModal
        job={deletingJob}
        isDeleting={isDeleting}
        onConfirm={handleDeleteJob}
        onClose={() => {
          if (!isDeleting) setDeletingJob(null);
        }}
      />
    </div>
  );
}
