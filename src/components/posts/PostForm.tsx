"use client";

import { useState, useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import toast from "react-hot-toast";
import { Check, ImagePlus, Loader2, Send, X } from "lucide-react";
import { CreatePostRequest } from "@/types/post";
import { useForm } from "react-hook-form";
import { CategoryDetailResponse } from "@/types/category";
import MarkdownEditor from "@/components/ui/markdown-editor";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { fileApi } from "@/services/course.service";

const POPULAR_TAGS = [
  "java",
  "spring-boot",
  "spring-security",
  "jpa",
  "hibernate",
  "react",
  "nextjs",
  "typescript",
  "javascript",
  "docker",
  "kubernetes",
  "microservices",
  "rest-api",
  "database",
  "mysql",
];

interface PostFormProps {
  onSubmit?: (data: CreatePostRequest) => void | Promise<void>;
  categories?: CategoryDetailResponse[] | null;
  initialData?: Partial<CreatePostRequest>;
}

export default function PostForm({
  onSubmit,
  categories = null,
  initialData,
}: PostFormProps) {
  const router = useRouter();
  const isEditMode = Boolean(initialData);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [selectedCategoryId, setSelectedCategoryId] = useState<string | null>(
    null
  );
  const {
    register,
    handleSubmit,
    watch,
    formState: { errors },
    setValue,
  } = useForm<CreatePostRequest>({
    mode: "onTouched",
  });
  const [content, setContent] = useState<string>("");
  const [imageKey, setImageKey] = useState<string | null>(null);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const titleValue = watch("title") || "";

  useEffect(() => {
    register("content", { required: "Nội dung là bắt buộc" });
  }, [register]);

  useEffect(() => {
    if (initialData) {
      if (initialData.title) setValue("title", initialData.title);
      if (initialData.categoryId) {
        setSelectedCategoryId(initialData.categoryId);
        setValue("categoryId", initialData.categoryId);
      }
      if (initialData.content) setContent(initialData.content);
      if (initialData.key) {
        setImageKey(initialData.key);
        setValue("key", initialData.key);
      }
    }
  }, [initialData, setValue]);

  useEffect(() => {
    setValue("content", content, { shouldValidate: content.length > 0 });
  }, [content, setValue]);

  useEffect(() => {
    if (selectedCategoryId) {
      setValue("categoryId", selectedCategoryId, { shouldValidate: true });
    }
  }, [selectedCategoryId, setValue]);

  useEffect(() => {
    setValue("key", imageKey ?? undefined);
  }, [imageKey, setValue]);

  useEffect(() => {
    return () => {
      if (imagePreview && imagePreview.startsWith("blob:")) {
        URL.revokeObjectURL(imagePreview);
      }
    };
  }, [imagePreview]);

  const handleImageSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (imagePreview && imagePreview.startsWith("blob:")) {
      URL.revokeObjectURL(imagePreview);
    }

    setSelectedFile(file);
    setImagePreview(URL.createObjectURL(file));
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  const handleRemoveImage = () => {
    if (imagePreview && imagePreview.startsWith("blob:")) {
      URL.revokeObjectURL(imagePreview);
    }
    setSelectedFile(null);
    setImageKey(null);
    setImagePreview(null);
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  const handleFormSubmit = async (data: CreatePostRequest) => {
    if (!onSubmit) {
      router.push("/qna");
      return;
    }
    try {
      setIsSubmitting(true);
      let finalKey = imageKey ?? undefined;

      if (selectedFile) {
        const result = await fileApi.uploadPublicImage(selectedFile);
        finalKey = result.key;
        setImageKey(result.key);
      }

      await onSubmit({
        ...data,
        key: finalKey,
      });
    } catch (error) {
      console.error("Failed to submit post:", error);
      toast.error("Không thể tải ảnh hoặc đăng câu hỏi. Vui lòng thử lại.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const categoryOptions =
    categories && categories.length > 0
      ? categories.map((c) => ({ id: c.id, name: c.name }))
      : POPULAR_TAGS.map((tag) => ({ id: tag, name: tag }));

  const hasTitle = titleValue.trim().length > 0;
  const hasCategory = Boolean(selectedCategoryId);
  const hasContent = content.trim().length > 0;

  return (
    <form
      onSubmit={handleSubmit(handleFormSubmit)}
      className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-start"
    >
      {/* Left Column: Main Form */}
      <div className="lg:col-span-8 space-y-6">
        <section className="rounded-xl border border-border bg-surface p-5 sm:p-6 space-y-5">
          {/* Title */}
          <div>
            <label className="mb-1.5 block text-xs font-semibold text-foreground">
              Tiêu đề câu hỏi <span className="text-error">*</span>
            </label>
            <Input
              type="text"
              {...register("title", { required: "Tiêu đề là bắt buộc" })}
              placeholder="Ví dụ: Lỗi NullPointerException khi inject Bean trong Spring Boot"
            />
            {errors.title && (
              <p className="mt-1.5 text-xs text-error">
                {errors.title.message}
              </p>
            )}
          </div>

          {/* Category (single-select) */}
          <div>
            <label className="mb-2 block text-xs font-semibold text-foreground">
              Chuyên mục <span className="text-error">*</span>{" "}
              <span className="font-normal text-muted-foreground">
                (chọn 1 chuyên mục phù hợp nhất)
              </span>
            </label>

            <input
              type="hidden"
              {...register("categoryId", {
                required: "Bạn phải chọn một chuyên mục",
              })}
            />

            <div className="flex flex-wrap gap-2">
              {categoryOptions.map((opt) => {
                const active = selectedCategoryId === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setSelectedCategoryId(opt.id)}
                    className={`inline-flex h-8 items-center rounded-lg border px-3 text-xs font-medium transition-colors cursor-pointer ${
                      active
                        ? "border-primary bg-primary text-white shadow-2xs"
                        : "border-border bg-background text-muted-foreground hover:bg-muted hover:text-foreground"
                    }`}
                  >
                    {opt.name}
                  </button>
                );
              })}
            </div>
            {errors.categoryId && (
              <p className="mt-1.5 text-xs text-error">
                {errors.categoryId.message}
              </p>
            )}
          </div>

          {/* Content */}
          <div>
            <label className="mb-1.5 block text-xs font-semibold text-foreground">
              Nội dung chi tiết <span className="text-error">*</span>
            </label>
            <MarkdownEditor
              value={content}
              onChange={setContent}
              placeholder="Mô tả chi tiết vấn đề bạn gặp phải, kèm theo đoạn code mẫu, stack trace lỗi và những cách bạn đã thử..."
              height={340}
              error={errors.content ? String(errors.content.message) : undefined}
            />
          </div>
        </section>

        {/* Optional Image Upload */}
        <section className="rounded-xl border border-border bg-surface p-5 space-y-3">
          <div className="flex items-center justify-between gap-2">
            <div>
              <h3 className="text-xs font-semibold text-foreground">
                Ảnh minh họa{" "}
                <span className="font-normal text-muted-foreground">
                  (tùy chọn)
                </span>
              </h3>
              <p className="mt-0.5 text-xs text-muted-foreground">
                Đính kèm ảnh chụp màn hình lỗi hoặc sơ đồ để mọi người dễ hình
                dung hơn.
              </p>
            </div>
          </div>

          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            onChange={handleImageSelect}
            disabled={isSubmitting}
            className="hidden"
          />

          {imagePreview ? (
            <div className="overflow-hidden rounded-xl border border-border bg-background">
              <div className="flex items-center justify-center bg-muted/20 p-3">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={imagePreview}
                  alt="Preview"
                  className="max-h-[420px] w-auto max-w-full rounded-lg object-contain"
                />
              </div>
              <div className="flex flex-wrap items-center justify-between gap-2 border-t border-border px-4 py-2.5">
                <p className="truncate text-xs text-muted-foreground">
                  {selectedFile
                    ? `${selectedFile.name} (sẽ tự động tải lên khi đăng câu hỏi)`
                    : "Ảnh minh họa đã đính kèm"}
                </p>
                <div className="flex items-center gap-2 shrink-0">
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => fileInputRef.current?.click()}
                    disabled={isSubmitting}
                  >
                    Đổi ảnh
                  </Button>
                  <button
                    type="button"
                    onClick={handleRemoveImage}
                    disabled={isSubmitting}
                    className="inline-flex items-center gap-1 rounded-lg px-2 py-1 text-xs font-medium text-error hover:bg-error-soft transition-colors cursor-pointer disabled:opacity-50"
                  >
                    <X className="h-3.5 w-3.5" />
                    <span>Gỡ ảnh</span>
                  </button>
                </div>
              </div>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              disabled={isSubmitting}
              className="flex w-full items-center justify-center gap-2.5 rounded-xl border border-dashed border-border bg-background/60 px-4 py-5 text-xs font-medium text-muted-foreground transition-colors hover:border-primary/50 hover:bg-background hover:text-foreground cursor-pointer disabled:opacity-50"
            >
              <ImagePlus className="h-4 w-4 text-primary" />
              <span>Chọn ảnh minh họa từ máy tính (PNG, JPG, WebP)</span>
            </button>
          )}
        </section>
      </div>

      {/* Right Column: Sticky Publish & Writing Guide */}
      <aside className="lg:col-span-4 lg:sticky lg:top-6 space-y-4">
        <div className="rounded-xl border border-border bg-surface p-5 space-y-4">
          <h2 className="border-b border-border pb-3 text-sm font-semibold text-foreground">
            {isEditMode ? "Cập nhật câu hỏi" : "Xuất bản câu hỏi"}
          </h2>

          <ul className="space-y-2.5 text-xs">
            {[
              { done: hasTitle, label: "Đã nhập tiêu đề rõ ràng" },
              { done: hasCategory, label: "Đã chọn chuyên mục" },
              { done: hasContent, label: "Đã mô tả chi tiết vấn đề" },
            ].map((item) => (
              <li key={item.label} className="flex items-center gap-2">
                <span
                  className={`flex h-4 w-4 shrink-0 items-center justify-center rounded-full border ${
                    item.done
                      ? "border-emerald-500 bg-emerald-500 text-white"
                      : "border-border bg-background text-transparent"
                  }`}
                >
                  <Check className="h-2.5 w-2.5" />
                </span>
                <span
                  className={
                    item.done ? "text-foreground" : "text-muted-foreground"
                  }
                >
                  {item.label}
                </span>
              </li>
            ))}
          </ul>

          <div className="flex flex-col gap-2 pt-1">
            <Button
              type="submit"
              disabled={isSubmitting}
              className="w-full gap-1.5"
            >
              {isSubmitting ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
              ) : (
                <Send className="h-3.5 w-3.5" />
              )}
              <span>
                {isSubmitting
                  ? "Đang xử lý..."
                  : isEditMode
                    ? "Lưu thay đổi"
                    : "Đăng câu hỏi"}
              </span>
            </Button>

            <Button
              type="button"
              variant="outline"
              onClick={() => router.back()}
              disabled={isSubmitting}
              className="w-full"
            >
              Hủy
            </Button>
          </div>
        </div>

        <div className="rounded-xl border border-border bg-surface p-5">
          <h3 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
            Mẹo để nhận câu trả lời nhanh
          </h3>
          <ul className="mt-3 space-y-2 text-xs leading-relaxed text-muted-foreground list-disc pl-4">
            <li>Tóm tắt đúng lỗi hoặc hành vi bất thường ngay trên tiêu đề.</li>
            <li>
              Dán đoạn code tối giản &amp; log lỗi trong block{" "}
              <code className="font-mono text-foreground">```java</code>.
            </li>
            <li>
              Chia sẻ ngắn gọn những cách bạn đã thử để tránh gợi ý trùng lặp.
            </li>
          </ul>
        </div>
      </aside>
    </form>
  );
}

