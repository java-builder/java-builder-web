"use client";

import { useState, useCallback, useRef, useMemo } from "react";
import { useRouter } from "next/navigation";
import { toast } from "react-hot-toast";
import { aiTrainingApi } from "@/services/ai-training.service";
import { useI18n } from "@/contexts/I18nContext";
import { RefreshButton } from "@/components/ui/refresh-button";
import { Button } from "@/components/ui/button";
import { MarkdownViewer } from "@/components/ui/markdown-viewer";
import { formatDateTime } from "@/utils/dateUtils";
import {
  Bot,
  UploadCloud,
  FileText,
  X,
  Upload,
  CheckCircle2,
  AlertCircle,
  Eye,
  Code2,
  Copy,
  Check,
  Clock,
  Layers,
  Sparkles,
  FileCode2,
} from "lucide-react";

interface SessionUploadRecord {
  id: string;
  fileName: string;
  fileSize: number;
  uploadedAt: string;
  status: "success" | "error";
  message: string;
}

const MARKDOWN_SAMPLE = `# Tiêu đề kiến thức (VD: Spring Boot Transaction)

## 1. Tổng quan
Mô tả ngắn gọn khái niệm và ngữ cảnh sử dụng trong thực tế.

## 2. Ví dụ minh họa
\`\`\`java
@Service
public class OrderService {
    @Transactional(rollbackFor = Exception.class)
    public void createOrder(OrderRequest request) {
        // Logic xử lý nghiệp vụ
    }
}
\`\`\`

## 3. Lưu ý & Lỗi thường gặp
- Tránh gọi method \`@Transactional\` nội bộ trong cùng một class (self-invocation).
- Mặc định Spring chỉ rollback với \`RuntimeException\` và \`Error\`.`;

const formatFileSize = (bytes: number): string => {
  if (bytes === 0) return "0 Bytes";
  const k = 1024;
  const sizes = ["Bytes", "KB", "MB", "GB"];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return `${Math.round((bytes / Math.pow(k, i)) * 100) / 100} ${sizes[i]}`;
};

const isMarkdownFile = (file: File): boolean => {
  const lower = file.name.toLowerCase();
  return lower.endsWith(".md") || lower.endsWith(".markdown");
};

export default function AITrainingClient() {
  const { t, locale } = useI18n();
  const router = useRouter();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [fileContent, setFileContent] = useState<string>("");
  const [previewMode, setPreviewMode] = useState<"rendered" | "raw">("rendered");
  const [isUploading, setIsUploading] = useState(false);
  const [dragActive, setDragActive] = useState(false);
  const [copiedSample, setCopiedSample] = useState(false);
  const [sessionHistory, setSessionHistory] = useState<SessionUploadRecord[]>([]);

  const fileStats = useMemo(() => {
    if (!fileContent) {
      return { lines: 0, headings: 0, words: 0 };
    }
    const lines = fileContent.split(/\r?\n/);
    const headings = lines.filter((line) => /^#{1,6}\s+/.test(line.trim())).length;
    const words = fileContent.trim() ? fileContent.trim().split(/\s+/).length : 0;
    return {
      lines: lines.length,
      headings,
      words,
    };
  }, [fileContent]);

  const loadSelectedFile = useCallback(async (file: File) => {
    if (!isMarkdownFile(file)) {
      toast.error("Vui lòng chọn file Markdown (.md hoặc .markdown)");
      return;
    }

    setSelectedFile(file);
    try {
      const text = await file.text();
      setFileContent(text);
    } catch {
      setFileContent("");
    }
  }, []);

  const handleDrag = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  }, []);

  const handleDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      e.stopPropagation();
      setDragActive(false);

      const file = e.dataTransfer.files?.[0];
      if (file) {
        void loadSelectedFile(file);
      }
    },
    [loadSelectedFile]
  );

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      void loadSelectedFile(file);
    }
  };

  const handleRemoveFile = useCallback(() => {
    setSelectedFile(null);
    setFileContent("");
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  }, []);

  const handleUpload = async () => {
    if (!selectedFile) {
      toast.error("Vui lòng chọn file Markdown");
      return;
    }

    setIsUploading(true);
    const currentFile = selectedFile;
    const timestamp = new Date().toISOString();

    try {
      const response = await aiTrainingApi.ingestMarkdown(currentFile);
      const successMessage = response.message || t("admin.common.success");
      toast.success(successMessage);

      setSessionHistory((prev) => [
        {
          id: `${timestamp}-${currentFile.name}`,
          fileName: currentFile.name,
          fileSize: currentFile.size,
          uploadedAt: timestamp,
          status: "success",
          message: successMessage,
        },
        ...prev,
      ]);

      handleRemoveFile();
    } catch {
      const errorMessage = t("admin.common.error");
      toast.error(errorMessage);

      setSessionHistory((prev) => [
        {
          id: `${timestamp}-${currentFile.name}`,
          fileName: currentFile.name,
          fileSize: currentFile.size,
          uploadedAt: timestamp,
          status: "error",
          message: errorMessage,
        },
        ...prev,
      ]);
    } finally {
      setIsUploading(false);
    }
  };

  const handleCopySample = async () => {
    try {
      await navigator.clipboard.writeText(MARKDOWN_SAMPLE);
      setCopiedSample(true);
      toast.success("Đã sao chép mẫu Markdown");
      setTimeout(() => setCopiedSample(false), 2000);
    } catch {
      toast.error("Không thể sao chép vào clipboard");
    }
  };

  return (
    <div className="min-h-screen space-y-6 bg-background p-4 text-foreground sm:p-6">
      {/* Page Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="flex flex-wrap items-center gap-2.5">
            <h1 className="flex items-center gap-2 text-xl font-bold tracking-tight text-foreground sm:text-2xl">
              <Bot className="h-6 w-6 text-primary" />
              <span>{t("admin.aiTraining.pageTitle")}</span>
            </h1>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-primary/20 bg-primary-soft px-2.5 py-0.5 text-xs font-semibold text-primary">
              Vector Knowledge Base
            </span>
          </div>
          <p className="mt-1 text-sm text-muted-foreground">
            {t("admin.aiTraining.pageSubtitle")}
          </p>
        </div>

        <RefreshButton
          onClick={() => {
            handleRemoveFile();
            router.refresh();
          }}
          isLoading={isUploading}
        />
      </div>

      {/* Main 2-Column Workspace */}
      <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-12">
        {/* Left Column: Ingestion Workspace & Session History */}
        <div className="space-y-6 lg:col-span-7 xl:col-span-8">
          {/* Upload Card */}
          <div className="overflow-hidden rounded-2xl border border-border bg-surface shadow-xs">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border px-5 py-4 sm:px-6">
              <div className="flex items-center gap-2.5">
                <div className="flex h-8 w-8 items-center justify-center rounded-lg border border-primary/20 bg-primary-soft text-primary">
                  <UploadCloud className="h-4 w-4" />
                </div>
                <div>
                  <h2 className="text-sm font-semibold text-foreground">
                    Nạp tài liệu Markdown vào Vector Store
                  </h2>
                  <p className="text-xs text-muted-foreground">
                    Tài liệu được phân tách và lập chỉ mục cho AI Assistant
                  </p>
                </div>
              </div>
              <span className="rounded-full border border-border bg-muted/50 px-2.5 py-1 font-mono text-[11px] font-medium text-muted-foreground">
                .md / .markdown
              </span>
            </div>

            <div className="space-y-5 p-5 sm:p-6">
              {/* Drag & Drop Zone */}
              <div
                onDragEnter={handleDrag}
                onDragLeave={handleDrag}
                onDragOver={handleDrag}
                onDrop={handleDrop}
                onClick={() => fileInputRef.current?.click()}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    fileInputRef.current?.click();
                  }
                }}
                className={`group relative cursor-pointer rounded-2xl border-2 border-dashed p-7 text-center transition-all sm:p-9 ${
                  dragActive
                    ? "border-primary bg-primary-soft/60"
                    : "border-border bg-muted/15 hover:border-primary/50 hover:bg-muted/30"
                }`}
              >
                <input
                  ref={fileInputRef}
                  id="file-input"
                  type="file"
                  accept=".md,.markdown"
                  onChange={handleFileChange}
                  className="hidden"
                />

                <div className="mx-auto mb-3.5 flex h-12 w-12 items-center justify-center rounded-2xl border border-primary/20 bg-primary-soft text-primary transition-transform group-hover:scale-105">
                  <UploadCloud className="h-6 w-6" />
                </div>

                <p className="text-sm font-semibold text-foreground sm:text-base">
                  Kéo thả file Markdown vào đây hoặc nhấn để chọn file
                </p>
                <p className="mt-1 text-xs text-muted-foreground">
                  Hỗ trợ chuẩn UTF-8 (.md, .markdown) với cấu trúc heading &amp; code block rõ ràng
                </p>

                <div className="mt-4">
                  <Button
                    type="button"
                    variant="secondary"
                    size="sm"
                    onClick={(e) => {
                      e.stopPropagation();
                      fileInputRef.current?.click();
                    }}
                  >
                    <FileText className="h-4 w-4 text-primary" />
                    <span>Chọn file từ máy tính</span>
                  </Button>
                </div>
              </div>

              {/* Selected File Summary & Live Preview */}
              {selectedFile && (
                <div className="space-y-4">
                  <div className="flex flex-col gap-3 rounded-xl border border-border bg-muted/25 p-4 sm:flex-row sm:items-center sm:justify-between">
                    <div className="flex min-w-0 items-center gap-3">
                      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-primary/20 bg-primary-soft text-primary">
                        <FileCode2 className="h-5 w-5" />
                      </div>
                      <div className="min-w-0">
                        <p className="truncate text-sm font-semibold text-foreground">
                          {selectedFile.name}
                        </p>
                        <div className="mt-0.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted-foreground">
                          <span>{formatFileSize(selectedFile.size)}</span>
                          <span>•</span>
                          <span>{fileStats.lines.toLocaleString()} dòng</span>
                          <span>•</span>
                          <span>{fileStats.headings.toLocaleString()} heading</span>
                          <span>•</span>
                          <span>{fileStats.words.toLocaleString()} từ</span>
                        </div>
                      </div>
                    </div>

                    <Button
                      type="button"
                      variant="ghost"
                      size="icon-sm"
                      onClick={handleRemoveFile}
                      disabled={isUploading}
                      title="Bỏ chọn file"
                      className="self-end text-muted-foreground hover:text-error sm:self-auto"
                    >
                      <X className="h-4 w-4" />
                    </Button>
                  </div>

                  {/* Content Preview Panel */}
                  {fileContent && (
                    <div className="overflow-hidden rounded-xl border border-border bg-background">
                      <div className="flex items-center justify-between border-b border-border bg-muted/30 px-4 py-2.5">
                        <span className="text-xs font-semibold text-foreground">
                          Kiểm tra nội dung trước khi nạp
                        </span>
                        <div className="inline-flex items-center rounded-full border border-border bg-surface p-0.5">
                          <button
                            type="button"
                            onClick={() => setPreviewMode("rendered")}
                            className={`inline-flex cursor-pointer items-center gap-1 rounded-full px-2.5 py-1 text-xs font-medium transition-colors ${
                              previewMode === "rendered"
                                ? "bg-primary text-primary-foreground"
                                : "text-muted-foreground hover:text-foreground"
                            }`}
                          >
                            <Eye className="h-3.5 w-3.5" />
                            <span>Xem trước</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => setPreviewMode("raw")}
                            className={`inline-flex cursor-pointer items-center gap-1 rounded-full px-2.5 py-1 text-xs font-medium transition-colors ${
                              previewMode === "raw"
                                ? "bg-primary text-primary-foreground"
                                : "text-muted-foreground hover:text-foreground"
                            }`}
                          >
                            <Code2 className="h-3.5 w-3.5" />
                            <span>Markdown gốc</span>
                          </button>
                        </div>
                      </div>

                      <div className="max-h-80 overflow-y-auto p-4">
                        {previewMode === "rendered" ? (
                          <MarkdownViewer content={fileContent} className="text-sm" />
                        ) : (
                          <pre className="whitespace-pre-wrap break-words font-mono text-xs leading-relaxed text-foreground/90">
                            {fileContent}
                          </pre>
                        )}
                      </div>
                    </div>
                  )}
                </div>
              )}

              {/* Footer Actions */}
              <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border pt-4">
                <p className="text-xs text-muted-foreground">
                  {selectedFile
                    ? "Kiểm tra kỹ cấu trúc heading trước khi nạp dữ liệu."
                    : "Chưa có file nào được chọn."}
                </p>

                <div className="flex items-center gap-2.5">
                  <Button
                    type="button"
                    variant="outline"
                    onClick={handleRemoveFile}
                    disabled={!selectedFile || isUploading}
                  >
                    Hủy chọn
                  </Button>
                  <Button
                    type="button"
                    variant="accent"
                    onClick={handleUpload}
                    disabled={!selectedFile || isUploading}
                    loading={isUploading}
                  >
                    {!isUploading && <Upload className="h-4 w-4" />}
                    <span>{isUploading ? "Đang nạp dữ liệu..." : "Nạp vào AI"}</span>
                  </Button>
                </div>
              </div>
            </div>
          </div>

          {/* Session Upload History Card */}
          <div className="overflow-hidden rounded-2xl border border-border bg-surface shadow-xs">
            <div className="flex items-center justify-between border-b border-border px-5 py-3.5 sm:px-6">
              <div className="flex items-center gap-2">
                <Clock className="h-4 w-4 text-muted-foreground" />
                <h2 className="text-sm font-semibold text-foreground">
                  Lịch sử nạp trong phiên ({sessionHistory.length})
                </h2>
              </div>
              {sessionHistory.length > 0 && (
                <Button
                  type="button"
                  variant="ghost"
                  size="xs"
                  onClick={() => setSessionHistory([])}
                  className="text-muted-foreground hover:text-foreground"
                >
                  Xóa danh sách
                </Button>
              )}
            </div>

            {sessionHistory.length === 0 ? (
              <div className="px-6 py-8 text-center">
                <p className="text-sm font-medium text-muted-foreground">
                  Chưa có tài liệu nào được nạp trong phiên này
                </p>
                <p className="mt-1 text-xs text-muted-foreground/80">
                  Kết quả sau mỗi lần tải lên sẽ hiển thị tại đây để bạn theo dõi trạng thái.
                </p>
              </div>
            ) : (
              <div className="divide-y divide-border">
                {sessionHistory.map((item) => (
                  <div
                    key={item.id}
                    className="flex flex-col gap-2 px-5 py-3.5 sm:flex-row sm:items-center sm:justify-between sm:px-6"
                  >
                    <div className="flex min-w-0 items-start gap-3">
                      {item.status === "success" ? (
                        <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600 dark:text-emerald-400" />
                      ) : (
                        <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-error" />
                      )}
                      <div className="min-w-0">
                        <p className="truncate text-sm font-medium text-foreground">
                          {item.fileName}
                        </p>
                        <p className="mt-0.5 text-xs text-muted-foreground">
                          {formatFileSize(item.fileSize)} • {item.message}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-2.5 pl-7 sm:pl-0">
                      <span className="text-xs tabular-nums text-muted-foreground">
                        {formatDateTime(item.uploadedAt, locale === "vi" ? "vi-VN" : "en-US")}
                      </span>
                      <span
                        className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${
                          item.status === "success"
                            ? "border-emerald-500/20 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400"
                            : "border-error/20 bg-error-soft text-error"
                        }`}
                      >
                        {item.status === "success" ? "Thành công" : "Thất bại"}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Right Column: Pipeline & Formatting Standards */}
        <div className="space-y-6 lg:col-span-5 xl:col-span-4">
          {/* Pipeline Steps */}
          <div className="rounded-2xl border border-border bg-surface p-5 shadow-xs">
            <div className="mb-4 flex items-center gap-2">
              <Layers className="h-4 w-4 text-primary" />
              <h3 className="text-sm font-semibold text-foreground">
                Quy trình xử lý dữ liệu RAG
              </h3>
            </div>

            <div className="space-y-4">
              <div className="flex items-start gap-3">
                <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full border border-primary/20 bg-primary-soft text-xs font-bold text-primary">
                  1
                </span>
                <div>
                  <p className="text-sm font-medium text-foreground">
                    Phân tách theo ngữ cảnh (Chunking)
                  </p>
                  <p className="mt-0.5 text-xs leading-relaxed text-muted-foreground">
                    Hệ thống đọc và chia nhỏ tài liệu Markdown dựa trên các khối heading và code block.
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full border border-primary/20 bg-primary-soft text-xs font-bold text-primary">
                  2
                </span>
                <div>
                  <p className="text-sm font-medium text-foreground">
                    Vector hóa &amp; Lưu trữ
                  </p>
                  <p className="mt-0.5 text-xs leading-relaxed text-muted-foreground">
                    Mỗi đoạn nội dung được chuyển thành vector embedding và lưu vào vector store.
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full border border-primary/20 bg-primary-soft text-xs font-bold text-primary">
                  3
                </span>
                <div>
                  <p className="text-sm font-medium text-foreground">
                    Sẵn sàng cho AI Trợ giảng
                  </p>
                  <p className="mt-0.5 text-xs leading-relaxed text-muted-foreground">
                    Chatbot truy xuất đúng ngữ cảnh để giải đáp cho học viên Java chính xác hơn.
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Markdown Guidelines & Sample */}
          <div className="rounded-2xl border border-border bg-surface p-5 shadow-xs">
            <div className="mb-3 flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Sparkles className="h-4 w-4 text-primary" />
                <h3 className="text-sm font-semibold text-foreground">
                  Cấu trúc Markdown khuyến nghị
                </h3>
              </div>
              <Button
                type="button"
                variant="ghost"
                size="xs"
                onClick={handleCopySample}
                className="text-muted-foreground hover:text-foreground"
              >
                {copiedSample ? (
                  <>
                    <Check className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" />
                    <span>Đã chép</span>
                  </>
                ) : (
                  <>
                    <Copy className="h-3.5 w-3.5" />
                    <span>Chép mẫu</span>
                  </>
                )}
              </Button>
            </div>

            <ul className="mb-4 space-y-2 text-xs text-muted-foreground">
              <li className="flex items-start gap-2">
                <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-primary" />
                <span>Dùng phân cấp <code className="font-mono text-foreground">#</code>, <code className="font-mono text-foreground">##</code> rõ ràng cho từng chủ đề.</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-primary" />
                <span>Chỉ rõ ngôn ngữ cho code block (ví dụ <code className="font-mono text-foreground">```java</code>) để AI giữ đúng cú pháp.</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-primary" />
                <span>Hạn chế nội dung trùng lặp hoặc chưa kiểm chứng để tránh nhiễu câu trả lời.</span>
              </li>
            </ul>

            <div className="overflow-x-auto rounded-xl border border-border bg-muted/35 p-3">
              <pre className="font-mono text-[11px] leading-relaxed text-foreground/90">
                {MARKDOWN_SAMPLE}
              </pre>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
