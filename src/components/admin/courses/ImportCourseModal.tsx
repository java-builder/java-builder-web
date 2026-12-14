"use client";

import { useState, useRef, useMemo } from "react";
import { isAxiosError } from "axios";
import toast from "react-hot-toast";
import {
  Upload,
  FileJson,
  X,
  CheckCircle2,
  AlertCircle,
  Download,
  Code2,
  BookOpen,
  Layers,
  FileText,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { courseApi } from "@/services/course.service";
import {
  ImportConflictStrategy,
  ImportResultResponse,
  ImportedItem,
} from "@/types/api";
import { useI18n } from "@/contexts/I18nContext";

interface ImportCourseModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess?: () => void;
}

type InputMode = "upload" | "paste";

interface ParsedPreview {
  courseCount: number;
  chapterCount: number;
  lessonCount: number;
  titles: string[];
  error?: string;
}

const MAX_FILE_SIZE = 10 * 1024 * 1024; // 10MB

const SAMPLE_COURSE_JSON = [
  {
    title: "Java Spring Boot Thực Chiến",
    slug: "java-spring-boot-thuc-chien",
    description: "Khóa học xây dựng hệ thống Backend với Java & Spring Boot từ cơ bản đến nâng cao.",
    price: 990000,
    duration: 40,
    key: "",
    level: "INTERMEDIATE",
    courseFormat: "MIXED",
    courseStatus: "ACTIVE",
    chapters: [
      {
        chapterName: "Chương 1: Giới thiệu Spring Boot",
        description: "Tổng quan kiến trúc và cài đặt môi trường phát triển",
        lessons: [
          {
            lessonName: "Bài 1: Cài đặt JDK và IntelliJ IDEA",
            description: "Hướng dẫn thiết lập môi trường lập trình Java",
            content: "# Cài đặt môi trường\n\nTải và cài đặt JDK 21+ cùng IntelliJ IDEA.",
            lessonFormat: "TEXT",
            lessonStatus: "INCOMPLETED",
            videoKey: null,
            isFreePreview: true,
          },
          {
            lessonName: "Bài 2: Khởi tạo dự án Spring Boot đầu tiên",
            description: "Sử dụng Spring Initializr để tạo project",
            content: "# Khởi tạo dự án\n\nTruy cập start.spring.io để tạo dự án Maven.",
            lessonFormat: "TEXT",
            lessonStatus: "INCOMPLETED",
            videoKey: null,
            isFreePreview: false,
          },
        ],
      },
    ],
  },
];

function parseJsonPreview(rawText: string, invalidMsg: string): ParsedPreview | null {
  const trimmed = rawText.trim();
  if (!trimmed) return null;

  try {
    const parsed = JSON.parse(trimmed);
    const items = Array.isArray(parsed) ? parsed : parsed && typeof parsed === "object" ? [parsed] : null;
    if (!items || items.length === 0) {
      return { courseCount: 0, chapterCount: 0, lessonCount: 0, titles: [], error: invalidMsg };
    }

    let chapterCount = 0;
    let lessonCount = 0;
    const titles: string[] = [];

    for (const item of items) {
      if (!item || typeof item !== "object") {
        return { courseCount: 0, chapterCount: 0, lessonCount: 0, titles: [], error: invalidMsg };
      }
      if (typeof item.title === "string" && item.title.trim()) {
        titles.push(item.title.trim());
      } else {
        return { courseCount: 0, chapterCount: 0, lessonCount: 0, titles: [], error: invalidMsg };
      }

      if (Array.isArray(item.chapters)) {
        chapterCount += item.chapters.length;
        for (const ch of item.chapters) {
          if (ch && Array.isArray(ch.lessons)) {
            lessonCount += ch.lessons.length;
          }
        }
      }
    }

    return {
      courseCount: items.length,
      chapterCount,
      lessonCount,
      titles,
    };
  } catch {
    return { courseCount: 0, chapterCount: 0, lessonCount: 0, titles: [], error: invalidMsg };
  }
}

export default function ImportCourseModal({
  isOpen,
  onClose,
  onSuccess,
}: ImportCourseModalProps) {
  const { t } = useI18n();
  const [mode, setMode] = useState<InputMode>("upload");
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [fileContent, setFileContent] = useState<string>("");
  const [pastedJson, setPastedJson] = useState<string>("");
  const [conflictStrategy, setConflictStrategy] = useState<ImportConflictStrategy>("RENAME");
  const [isDragging, setIsDragging] = useState(false);
  const [isImporting, setIsImporting] = useState(false);
  const [importResult, setImportResult] = useState<ImportResultResponse<ImportedItem> | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const activeJsonText = mode === "upload" ? fileContent : pastedJson;

  const preview = useMemo(
    () => parseJsonPreview(activeJsonText, t("admin.courses.importInvalidJson")),
    [activeJsonText, t],
  );

  if (!isOpen) return null;

  const resetState = () => {
    setSelectedFile(null);
    setFileContent("");
    setPastedJson("");
    setImportResult(null);
    setConflictStrategy("RENAME");
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  const handleClose = () => {
    if (isImporting) return;
    resetState();
    onClose();
  };

  const processFile = (file: File) => {
    if (!file.name.toLowerCase().endsWith(".json") && file.type !== "application/json") {
      toast.error(t("admin.courses.importInvalidJson"));
      return;
    }
    if (file.size > MAX_FILE_SIZE) {
      toast.error(t("admin.courses.importFileTooLarge"));
      return;
    }

    setSelectedFile(file);
    setImportResult(null);

    const reader = new FileReader();
    reader.onload = (e) => {
      const content = typeof e.target?.result === "string" ? e.target.result : "";
      setFileContent(content);
    };
    reader.readAsText(file);
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      processFile(file);
    }
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files?.[0];
    if (file) {
      processFile(file);
    }
  };

  const handleDownloadSample = () => {
    const jsonString = JSON.stringify(SAMPLE_COURSE_JSON, null, 2);
    const blob = new Blob([jsonString], { type: "application/json;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "courses_sample.json";
    document.body.appendChild(link);
    link.click();
    link.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  };

  const handleSubmit = async () => {
    if (!activeJsonText.trim()) {
      toast.error(t("admin.courses.importEmptyInput"));
      return;
    }
    if (!preview || preview.error) {
      toast.error(preview?.error || t("admin.courses.importInvalidJson"));
      return;
    }

    let fileToUpload: File;
    if (mode === "upload" && selectedFile) {
      fileToUpload = selectedFile;
    } else {
      const blob = new Blob([pastedJson], { type: "application/json" });
      fileToUpload = new File([blob], "courses_import.json", { type: "application/json" });
    }

    setIsImporting(true);
    try {
      const response = await courseApi.importJson(fileToUpload, conflictStrategy);
      const result = response.data;
      if (result) {
        setImportResult(result);
        const totalChapters = result.metadata?.totalChapters ?? 0;
        const totalLessons = result.metadata?.totalLessons ?? 0;
        const summaryMsg = t("admin.courses.importResultSummary")
          .replace("{imported}", String(result.importedCount))
          .replace("{total}", String(result.totalRequested))
          .replace("{chapters}", String(totalChapters))
          .replace("{lessons}", String(totalLessons))
          .replace("{skipped}", String(result.skippedCount));
        toast.success(summaryMsg);
      } else {
        toast.success(response.message || t("admin.courses.importSuccess").replace("{count}", String(preview.courseCount)));
      }
      onSuccess?.();
    } catch (err: unknown) {
      const errorMsg =
        isAxiosError<{ message?: string }>(err) && err.response?.data?.message
          ? err.response.data.message
          : t("admin.courses.importError");
      toast.error(errorMsg);
    } finally {
      setIsImporting(false);
    }
  };

  const canSubmit = Boolean(preview && !preview.error && preview.courseCount > 0 && !isImporting);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-xs p-4">
      <div
        className="w-full max-w-2xl bg-surface border border-border rounded-2xl shadow-xl overflow-hidden flex flex-col max-h-[90vh]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-start justify-between gap-4 p-6 border-b border-border">
          <div className="flex items-start gap-3">
            <div className="p-2.5 rounded-xl bg-primary-soft text-primary border border-primary/20 flex-shrink-0">
              <FileJson className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-foreground">
                {t("admin.courses.importModalTitle")}
              </h2>
              <p className="text-sm text-muted-foreground mt-0.5">
                {t("admin.courses.importModalSubtitle")}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={handleClose}
            disabled={isImporting}
            className="p-1.5 rounded-lg text-muted-foreground hover:text-foreground hover:bg-muted transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body */}
        <div className="p-6 space-y-5 overflow-y-auto">
          {/* Mode Tabs + Sample Download */}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="inline-flex rounded-xl bg-muted p-1 border border-border">
              <button
                type="button"
                onClick={() => {
                  setMode("upload");
                  setImportResult(null);
                }}
                className={`inline-flex items-center gap-2 px-3.5 py-1.5 rounded-lg text-sm font-medium transition-colors cursor-pointer ${
                  mode === "upload"
                    ? "bg-surface text-foreground shadow-xs"
                    : "text-muted-foreground hover:text-foreground"
                }`}
              >
                <Upload className="w-4 h-4" />
                {t("admin.courses.importTabUpload")}
              </button>
              <button
                type="button"
                onClick={() => {
                  setMode("paste");
                  setImportResult(null);
                }}
                className={`inline-flex items-center gap-2 px-3.5 py-1.5 rounded-lg text-sm font-medium transition-colors cursor-pointer ${
                  mode === "paste"
                    ? "bg-surface text-foreground shadow-xs"
                    : "text-muted-foreground hover:text-foreground"
                }`}
              >
                <Code2 className="w-4 h-4" />
                {t("admin.courses.importTabPaste")}
              </button>
            </div>

            <button
              type="button"
              onClick={handleDownloadSample}
              className="inline-flex items-center gap-1.5 text-sm font-medium text-primary hover:underline cursor-pointer"
            >
              <Download className="w-4 h-4" />
              {t("admin.courses.importDownloadSample")}
            </button>
          </div>

          {/* Input Area */}
          {mode === "upload" ? (
            <div
              onDragOver={(e) => {
                e.preventDefault();
                setIsDragging(true);
              }}
              onDragLeave={() => setIsDragging(false)}
              onDrop={handleDrop}
              onClick={() => fileInputRef.current?.click()}
              className={`border-2 border-dashed rounded-xl p-8 text-center transition-colors cursor-pointer ${
                isDragging
                  ? "border-primary bg-primary-soft/50"
                  : selectedFile
                  ? "border-emerald-500/50 bg-emerald-500/5"
                  : "border-border hover:border-primary/50 hover:bg-muted/40"
              }`}
            >
              <input
                ref={fileInputRef}
                type="file"
                accept=".json,application/json"
                onChange={handleFileChange}
                className="hidden"
              />
              {selectedFile ? (
                <div className="flex flex-col items-center gap-2">
                  <div className="w-12 h-12 rounded-full bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 flex items-center justify-center">
                    <FileJson className="w-6 h-6" />
                  </div>
                  <p className="text-sm font-semibold text-foreground">{selectedFile.name}</p>
                  <p className="text-xs text-muted-foreground">
                    {(selectedFile.size / 1024).toFixed(1)} KB
                  </p>
                </div>
              ) : (
                <div className="flex flex-col items-center gap-2">
                  <div className="w-12 h-12 rounded-full bg-muted text-muted-foreground flex items-center justify-center">
                    <Upload className="w-6 h-6" />
                  </div>
                  <p className="text-sm font-medium text-foreground">
                    {t("admin.courses.importDropzoneTitle")}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    {t("admin.courses.importDropzoneHint")}
                  </p>
                </div>
              )}
            </div>
          ) : (
            <div>
              <textarea
                value={pastedJson}
                onChange={(e) => {
                  setPastedJson(e.target.value);
                  setImportResult(null);
                }}
                rows={8}
                placeholder='[{"title": "Java Core", "description": "...", "price": 0, "duration": 10, "level": "BEGINNER", "courseFormat": "TEXT", "chapters": []}]'
                className="w-full rounded-xl border border-input bg-background px-4 py-3 text-sm font-mono text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/40"
              />
            </div>
          )}

          {/* Conflict Strategy */}
          <div className="space-y-2">
            <label className="block text-sm font-medium text-foreground">
              {t("admin.courses.importConflictLabel")}
            </label>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <label
                className={`flex items-center gap-2.5 p-3 rounded-xl border cursor-pointer transition-colors ${
                  conflictStrategy === "RENAME"
                    ? "border-primary bg-primary-soft/40 text-foreground"
                    : "border-border bg-background text-muted-foreground hover:text-foreground"
                }`}
              >
                <input
                  type="radio"
                  name="conflictStrategy"
                  value="RENAME"
                  checked={conflictStrategy === "RENAME"}
                  onChange={() => setConflictStrategy("RENAME")}
                  className="accent-primary"
                />
                <span className="text-sm font-medium">
                  {t("admin.courses.importConflictRename")}
                </span>
              </label>
              <label
                className={`flex items-center gap-2.5 p-3 rounded-xl border cursor-pointer transition-colors ${
                  conflictStrategy === "SKIP"
                    ? "border-primary bg-primary-soft/40 text-foreground"
                    : "border-border bg-background text-muted-foreground hover:text-foreground"
                }`}
              >
                <input
                  type="radio"
                  name="conflictStrategy"
                  value="SKIP"
                  checked={conflictStrategy === "SKIP"}
                  onChange={() => setConflictStrategy("SKIP")}
                  className="accent-primary"
                />
                <span className="text-sm font-medium">
                  {t("admin.courses.importConflictSkip")}
                </span>
              </label>
            </div>
          </div>

          {/* Preview or Validation Error */}
          {preview && preview.error && (
            <div className="rounded-xl border border-destructive/30 bg-destructive/10 p-4 flex items-center gap-3 text-sm text-destructive">
              <AlertCircle className="w-5 h-5 flex-shrink-0" />
              <span>{preview.error}</span>
            </div>
          )}

          {preview && !preview.error && (
            <div className="rounded-xl border border-border bg-muted/30 p-4 space-y-3">
              <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                {t("admin.courses.importPreviewTitle")}
              </p>
              <div className="grid grid-cols-3 gap-3">
                <div className="rounded-lg bg-surface border border-border p-3 flex items-center gap-2.5">
                  <BookOpen className="w-4 h-4 text-primary flex-shrink-0" />
                  <div>
                    <p className="text-xs text-muted-foreground">{t("admin.courses.importPreviewCourses")}</p>
                    <p className="text-base font-bold text-foreground">{preview.courseCount}</p>
                  </div>
                </div>
                <div className="rounded-lg bg-surface border border-border p-3 flex items-center gap-2.5">
                  <Layers className="w-4 h-4 text-secondary flex-shrink-0" />
                  <div>
                    <p className="text-xs text-muted-foreground">{t("admin.courses.importPreviewChapters")}</p>
                    <p className="text-base font-bold text-foreground">{preview.chapterCount}</p>
                  </div>
                </div>
                <div className="rounded-lg bg-surface border border-border p-3 flex items-center gap-2.5">
                  <FileText className="w-4 h-4 text-emerald-600 dark:text-emerald-400 flex-shrink-0" />
                  <div>
                    <p className="text-xs text-muted-foreground">{t("admin.courses.importPreviewLessons")}</p>
                    <p className="text-base font-bold text-foreground">{preview.lessonCount}</p>
                  </div>
                </div>
              </div>
              {preview.titles.length > 0 && (
                <ul className="space-y-1 max-h-28 overflow-y-auto text-xs text-muted-foreground pt-1">
                  {preview.titles.slice(0, 10).map((title, idx) => (
                    <li key={idx} className="truncate">
                      • <span className="text-foreground font-medium">{title}</span>
                    </li>
                  ))}
                  {preview.titles.length > 10 && (
                    <li className="italic">+{preview.titles.length - 10} ...</li>
                  )}
                </ul>
              )}
            </div>
          )}

          {/* Import Result */}
          {importResult && (
            <div className="rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-4 flex items-start gap-3 text-sm text-emerald-700 dark:text-emerald-300">
              <CheckCircle2 className="w-5 h-5 flex-shrink-0 mt-0.5" />
              <div className="space-y-1">
                <p className="font-semibold">
                  {t("admin.courses.importResultSummary")
                    .replace("{imported}", String(importResult.importedCount))
                    .replace("{total}", String(importResult.totalRequested))
                    .replace("{chapters}", String(importResult.metadata?.totalChapters ?? 0))
                    .replace("{lessons}", String(importResult.metadata?.totalLessons ?? 0))
                    .replace("{skipped}", String(importResult.skippedCount))}
                </p>
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="flex items-center justify-end gap-3 p-5 border-t border-border bg-muted/20">
          <Button
            type="button"
            variant="outline"
            onClick={handleClose}
            disabled={isImporting}
            className="rounded-full cursor-pointer"
          >
            {importResult ? "Đóng" : "Hủy"}
          </Button>
          {!importResult && (
            <Button
              type="button"
              variant="accent"
              onClick={handleSubmit}
              disabled={!canSubmit}
              loading={isImporting}
              className="gap-2 rounded-full bg-primary hover:bg-primary-hover text-white cursor-pointer"
            >
              {!isImporting && <Upload className="w-4 h-4" />}
              {isImporting
                ? t("admin.courses.importImportingBtn")
                : t("admin.courses.importSubmitBtn")}
            </Button>
          )}
        </div>
      </div>
    </div>
  );
}
