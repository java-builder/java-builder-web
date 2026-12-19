"use client";

import { useState, useEffect, useMemo, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import toast from "react-hot-toast";
import {
  ArrowLeft,
  Check,
  CheckCircle2,
  FileText,
  Info,
  Plus,
  Send,
  Trash2,
} from "lucide-react";
import { questionContributionService } from "@/services/question-contribution.service";
import { useInterviewTopics } from "@/hooks/useInterviewTopics";
import { pickTopicTranslation } from "@/types/interview";
import { useI18n } from "@/contexts/I18nContext";
import MarkdownRenderer from "@/components/ui/markdown-viewer";
import { Button } from "@/components/ui/button";
import { Select, type SelectOption } from "@/components/ui/select";
import { Input } from "@/components/ui/input";

type DifficultyType = "EASY" | "MEDIUM" | "HARD";
type LevelType = "INTERN" | "FRESHER" | "JUNIOR" | "MIDDLE" | "SENIOR";

const DIFFICULTY_OPTIONS: {
  value: DifficultyType;
  label: string;
  dotClass: string;
}[] = [
  { value: "EASY", label: "Dễ", dotClass: "bg-emerald-500" },
  { value: "MEDIUM", label: "Trung bình", dotClass: "bg-amber-500" },
  { value: "HARD", label: "Khó", dotClass: "bg-rose-500" },
];

const LEVEL_SELECT_OPTIONS: SelectOption<LevelType>[] = [
  { value: "INTERN", label: "Intern" },
  { value: "FRESHER", label: "Fresher" },
  { value: "JUNIOR", label: "Junior" },
  { value: "MIDDLE", label: "Middle" },
  { value: "SENIOR", label: "Senior" },
];

const DIFFICULTY_SELECT_OPTIONS: SelectOption<DifficultyType>[] = [
  { value: "EASY", label: "Dễ" },
  { value: "MEDIUM", label: "Trung bình" },
  { value: "HARD", label: "Khó" },
];

function ContributeQuestionForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const questionSetId = searchParams.get("questionSetId");
  const questionSetTitle = searchParams.get("questionSetTitle");
  const topicId = searchParams.get("topicId");
  const topicName = searchParams.get("topicName");

  const { topics } = useInterviewTopics();
  const { locale } = useI18n();
  const [contributeType, setContributeType] = useState<"existing" | "new">(
    questionSetId ? "existing" : "new"
  );
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [previewTabs, setPreviewTabs] = useState<{
    [key: string]: "write" | "preview";
  }>({});

  const [newSetForm, setNewSetForm] = useState({
    interviewTopicId: topicId || "",
    title: "",
    level: "JUNIOR" as LevelType,
    difficulty: "MEDIUM" as DifficultyType,
    topics: "",
  });

  const [questionsList, setQuestionsList] = useState([
    {
      question: "",
      answer: "",
      tips: "",
      difficulty: "MEDIUM" as DifficultyType,
    },
  ]);

  useEffect(() => {
    if (topicId) {
      setNewSetForm((prev) => ({ ...prev, interviewTopicId: topicId }));
    }
  }, [topicId]);

  const topicSelectOptions = useMemo<SelectOption<string>[]>(
    () =>
      topics.map((topic) => {
        const tr = pickTopicTranslation(topic.translations, locale);
        return {
          value: topic.id,
          label: tr?.name || topic.slug,
        };
      }),
    [topics, locale]
  );

  const selectedTopicLabel = useMemo(() => {
    const matched = topicSelectOptions.find(
      (opt) => opt.value === newSetForm.interviewTopicId
    );
    return matched?.label || topicName || "";
  }, [topicSelectOptions, newSetForm.interviewTopicId, topicName]);

  const filledQuestionsCount = useMemo(
    () => questionsList.filter((q) => q.question.trim().length > 0).length,
    [questionsList]
  );

  const isSetInfoReady =
    contributeType === "existing" ||
    (Boolean(newSetForm.interviewTopicId) &&
      newSetForm.title.trim().length > 0);

  const isQuestionsReady =
    questionsList.length > 0 && filledQuestionsCount === questionsList.length;

  const addQuestion = () => {
    setQuestionsList([
      ...questionsList,
      {
        question: "",
        answer: "",
        tips: "",
        difficulty: "MEDIUM" as DifficultyType,
      },
    ]);
  };

  const removeQuestion = (index: number) => {
    if (questionsList.length > 1) {
      setQuestionsList(questionsList.filter((_, i) => i !== index));
    }
  };

  const updateQuestion = (index: number, field: string, value: string) => {
    const updated = [...questionsList];
    updated[index] = { ...updated[index], [field]: value };
    setQuestionsList(updated);
  };

  const handleSubmit = async () => {
    if (questionsList.some((q) => !q.question.trim())) {
      toast.error("Vui lòng nhập đầy đủ câu hỏi");
      return;
    }

    if (contributeType === "new") {
      if (!newSetForm.interviewTopicId || !newSetForm.title.trim()) {
        toast.error("Vui lòng chọn chủ đề và nhập tên bộ câu hỏi");
        return;
      }
    }

    try {
      setIsSubmitting(true);

      const payload =
        contributeType === "existing"
          ? {
              questionSetId: questionSetId!,
              questions: questionsList,
            }
          : {
              interviewTopicId: newSetForm.interviewTopicId,
              newQuestionSetTitle: newSetForm.title,
              difficulty: newSetForm.difficulty,
              level: newSetForm.level,
              topics: newSetForm.topics,
              questions: questionsList,
            };

      await questionContributionService.createContribution(payload);

      toast.success(
        contributeType === "new"
          ? "Đã gửi đề xuất bộ câu hỏi mới! Chờ admin duyệt."
          : "Cảm ơn bạn đã đóng góp!"
      );

      router.back();
    } catch (err) {
      const error = err as { response?: { data?: { message?: string } } };
      toast.error(error.response?.data?.message || "Có lỗi xảy ra");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-background pb-16">
      {/* Page Header */}
      <div className="border-b border-border bg-surface">
        <div className="mx-auto max-w-6xl px-4 py-6 sm:px-6 lg:px-8">
          <button
            type="button"
            onClick={() => router.back()}
            className="mb-3 inline-flex items-center gap-1.5 text-xs font-medium text-muted-foreground transition-colors hover:text-foreground cursor-pointer"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>Quay lại</span>
          </button>

          <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <h1 className="text-xl font-bold tracking-tight text-foreground sm:text-2xl">
                Đóng góp câu hỏi phỏng vấn
              </h1>
              <p className="mt-1 text-sm text-muted-foreground">
                Chia sẻ câu hỏi thực tế và kinh nghiệm trả lời của bạn cùng cộng
                đồng JavaBuilder.
              </p>
            </div>

            {selectedTopicLabel && (
              <span className="inline-flex w-fit items-center rounded-lg border border-border bg-background px-3 py-1 text-xs font-medium text-foreground">
                Chủ đề:{" "}
                <strong className="ml-1 font-semibold">
                  {selectedTopicLabel}
                </strong>
              </span>
            )}
          </div>
        </div>
      </div>

      {/* Main 2-Column Content */}
      <div className="mx-auto max-w-6xl px-4 pt-6 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-start">
          {/* Left Column: Form Sections */}
          <div className="lg:col-span-8 space-y-6">
            {/* Section 1: Question Set Target / Metadata */}
            <section className="rounded-xl border border-border bg-surface">
              <div className="flex flex-wrap items-center justify-between gap-3 rounded-t-xl border-b border-border px-5 py-3.5">
                <h2 className="text-sm font-semibold text-foreground">
                  {questionSetId
                    ? "Bộ câu hỏi áp dụng"
                    : "Thông tin bộ câu hỏi mới"}
                </h2>

                {questionSetId && (
                  <div className="inline-flex rounded-lg border border-border bg-muted/60 p-0.5">
                    <button
                      type="button"
                      onClick={() => setContributeType("existing")}
                      className={`rounded-md px-3 py-1 text-xs font-medium transition-colors cursor-pointer ${
                        contributeType === "existing"
                          ? "bg-surface text-foreground shadow-2xs"
                          : "text-muted-foreground hover:text-foreground"
                      }`}
                    >
                      Bộ hiện tại
                    </button>
                    <button
                      type="button"
                      onClick={() => setContributeType("new")}
                      className={`rounded-md px-3 py-1 text-xs font-medium transition-colors cursor-pointer ${
                        contributeType === "new"
                          ? "bg-surface text-foreground shadow-2xs"
                          : "text-muted-foreground hover:text-foreground"
                      }`}
                    >
                      Đề xuất bộ mới
                    </button>
                  </div>
                )}
              </div>

              <div className="p-5">
                {contributeType === "existing" ? (
                  <div className="flex items-center justify-between gap-3 rounded-lg border border-border bg-background/60 px-4 py-3">
                    <div className="min-w-0">
                      <p className="text-xs text-muted-foreground">
                        Thêm trực tiếp vào bộ câu hỏi
                      </p>
                      <p className="mt-0.5 truncate text-sm font-semibold text-foreground">
                        {questionSetTitle || "Bộ câu hỏi hiện tại"}
                      </p>
                    </div>
                    <CheckCircle2 className="h-4 w-4 shrink-0 text-primary" />
                  </div>
                ) : (
                  <div className="space-y-4">
                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                      <div>
                        <label className="mb-1.5 block text-xs font-medium text-foreground">
                          Chủ đề <span className="text-error">*</span>
                        </label>
                        <Select
                          value={newSetForm.interviewTopicId}
                          onChange={(val) =>
                            setNewSetForm({
                              ...newSetForm,
                              interviewTopicId: String(val),
                            })
                          }
                          options={topicSelectOptions}
                          placeholder="Chọn chủ đề"
                        />
                      </div>

                      <div>
                        <label className="mb-1.5 block text-xs font-medium text-foreground">
                          Tên bộ câu hỏi <span className="text-error">*</span>
                        </label>
                        <Input
                          type="text"
                          value={newSetForm.title}
                          onChange={(e) =>
                            setNewSetForm({
                              ...newSetForm,
                              title: e.target.value,
                            })
                          }
                          placeholder="Ví dụ: Spring Security & JWT Basics"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                      <div>
                        <label className="mb-1.5 block text-xs font-medium text-foreground">
                          Cấp độ
                        </label>
                        <Select
                          value={newSetForm.level}
                          onChange={(val) =>
                            setNewSetForm({
                              ...newSetForm,
                              level: val as LevelType,
                            })
                          }
                          options={LEVEL_SELECT_OPTIONS}
                          searchable={false}
                        />
                      </div>

                      <div>
                        <label className="mb-1.5 block text-xs font-medium text-foreground">
                          Độ khó chung
                        </label>
                        <Select
                          value={newSetForm.difficulty}
                          onChange={(val) =>
                            setNewSetForm({
                              ...newSetForm,
                              difficulty: val as DifficultyType,
                            })
                          }
                          options={DIFFICULTY_SELECT_OPTIONS}
                          searchable={false}
                        />
                      </div>

                      <div>
                        <label className="mb-1.5 block text-xs font-medium text-foreground">
                          Tags{" "}
                          <span className="font-normal text-muted-foreground">
                            (cách nhau bởi dấu phẩy)
                          </span>
                        </label>
                        <Input
                          type="text"
                          value={newSetForm.topics}
                          onChange={(e) =>
                            setNewSetForm({
                              ...newSetForm,
                              topics: e.target.value,
                            })
                          }
                          placeholder="Spring, Security, JWT"
                        />
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </section>

            {/* Section 2: Questions List */}
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="text-sm font-semibold text-foreground">
                  Danh sách câu hỏi{" "}
                  <span className="ml-1 font-normal text-muted-foreground">
                    ({questionsList.length})
                  </span>
                </h2>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={addQuestion}
                >
                  <Plus className="h-3.5 w-3.5" />
                  Thêm câu hỏi
                </Button>
              </div>

              {questionsList.map((q, index) => {
                const answerTab = previewTabs[`answer-${index}`] || "write";
                const tipsTab = previewTabs[`tips-${index}`] || "write";

                return (
                  <section
                    key={index}
                    className="rounded-xl border border-border bg-surface overflow-hidden"
                  >
                    {/* Question Card Header */}
                    <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border bg-muted/25 px-5 py-3">
                      <div className="flex items-center gap-2.5">
                        <span className="font-mono text-xs font-semibold text-muted-foreground">
                          #{String(index + 1).padStart(2, "0")}
                        </span>
                        <span className="text-xs font-semibold text-foreground">
                          Câu hỏi {index + 1}
                        </span>
                      </div>

                      <div className="flex items-center gap-2">
                        <div className="inline-flex rounded-lg border border-border bg-background p-0.5">
                          {DIFFICULTY_OPTIONS.map((diff) => {
                            const isSelected = q.difficulty === diff.value;
                            return (
                              <button
                                key={diff.value}
                                type="button"
                                onClick={() =>
                                  updateQuestion(
                                    index,
                                    "difficulty",
                                    diff.value
                                  )
                                }
                                className={`inline-flex items-center gap-1.5 rounded-md px-2.5 py-1 text-xs font-medium transition-colors cursor-pointer ${
                                  isSelected
                                    ? "bg-surface text-foreground shadow-2xs ring-1 ring-border"
                                    : "text-muted-foreground hover:text-foreground"
                                }`}
                              >
                                <span
                                  className={`h-1.5 w-1.5 rounded-full ${diff.dotClass}`}
                                />
                                {diff.label}
                              </button>
                            );
                          })}
                        </div>

                        {questionsList.length > 1 && (
                          <button
                            type="button"
                            onClick={() => removeQuestion(index)}
                            title="Xóa câu hỏi này"
                            className="inline-flex h-7 w-7 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-error-soft hover:text-error cursor-pointer"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        )}
                      </div>
                    </div>

                    {/* Question Card Body */}
                    <div className="space-y-4 p-5">
                      {/* Question Title */}
                      <div>
                        <label className="mb-1.5 block text-xs font-medium text-foreground">
                          Nội dung câu hỏi <span className="text-error">*</span>
                        </label>
                        <textarea
                          value={q.question}
                          onChange={(e) =>
                            updateQuestion(index, "question", e.target.value)
                          }
                          rows={2}
                          placeholder="Ví dụ: Sự khác nhau giữa ArrayList và LinkedList trong Java là gì?"
                          className="w-full rounded-lg border border-border bg-background px-3.5 py-2.5 text-sm text-foreground placeholder:text-muted-foreground focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20 resize-y"
                        />
                      </div>

                      {/* Suggested Answer (Integrated Markdown Editor) */}
                      <div>
                        <label className="mb-1.5 block text-xs font-medium text-foreground">
                          Câu trả lời gợi ý{" "}
                          <span className="font-normal text-muted-foreground">
                            (không bắt buộc · hỗ trợ Markdown)
                          </span>
                        </label>
                        <div className="overflow-hidden rounded-lg border border-border bg-background focus-within:border-primary focus-within:ring-2 focus-within:ring-primary/20">
                          <div className="flex items-center justify-between border-b border-border bg-muted/25 px-3 py-1.5">
                            <div className="flex items-center gap-1">
                              <button
                                type="button"
                                onClick={() =>
                                  setPreviewTabs({
                                    ...previewTabs,
                                    [`answer-${index}`]: "write",
                                  })
                                }
                                className={`rounded-md px-2.5 py-1 text-xs font-medium transition-colors cursor-pointer ${
                                  answerTab === "write"
                                    ? "bg-surface text-foreground shadow-2xs ring-1 ring-border/70"
                                    : "text-muted-foreground hover:text-foreground"
                                }`}
                              >
                                Viết
                              </button>
                              <button
                                type="button"
                                onClick={() =>
                                  setPreviewTabs({
                                    ...previewTabs,
                                    [`answer-${index}`]: "preview",
                                  })
                                }
                                className={`rounded-md px-2.5 py-1 text-xs font-medium transition-colors cursor-pointer ${
                                  answerTab === "preview"
                                    ? "bg-surface text-foreground shadow-2xs ring-1 ring-border/70"
                                    : "text-muted-foreground hover:text-foreground"
                                }`}
                              >
                                Xem trước
                              </button>
                            </div>
                            <span className="text-[11px] font-mono text-muted-foreground">
                              Markdown
                            </span>
                          </div>

                          {answerTab === "write" ? (
                            <textarea
                              value={q.answer}
                              onChange={(e) =>
                                updateQuestion(index, "answer", e.target.value)
                              }
                              rows={6}
                              placeholder="Giải thích rõ bản chất, độ phức tạp Big-O hoặc kèm ví dụ code bằng ```java ..."
                              className="w-full border-0 bg-transparent px-3.5 py-3 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none resize-y"
                            />
                          ) : (
                            <div className="min-h-[156px] max-h-[400px] overflow-y-auto px-4 py-3">
                              {q.answer ? (
                                <div className="prose prose-sm dark:prose-invert max-w-none">
                                  <MarkdownRenderer content={q.answer} />
                                </div>
                              ) : (
                                <p className="py-8 text-center text-xs text-muted-foreground">
                                  Chưa có nội dung để xem trước.
                                </p>
                              )}
                            </div>
                          )}
                        </div>
                      </div>

                      {/* Interview Tips (Integrated Markdown Editor) */}
                      <div>
                        <label className="mb-1.5 block text-xs font-medium text-foreground">
                          Mẹo trả lời ghi điểm{" "}
                          <span className="font-normal text-muted-foreground">
                            (không bắt buộc)
                          </span>
                        </label>
                        <div className="overflow-hidden rounded-lg border border-border bg-background focus-within:border-primary focus-within:ring-2 focus-within:ring-primary/20">
                          <div className="flex items-center justify-between border-b border-border bg-muted/25 px-3 py-1.5">
                            <div className="flex items-center gap-1">
                              <button
                                type="button"
                                onClick={() =>
                                  setPreviewTabs({
                                    ...previewTabs,
                                    [`tips-${index}`]: "write",
                                  })
                                }
                                className={`rounded-md px-2.5 py-1 text-xs font-medium transition-colors cursor-pointer ${
                                  tipsTab === "write"
                                    ? "bg-surface text-foreground shadow-2xs ring-1 ring-border/70"
                                    : "text-muted-foreground hover:text-foreground"
                                }`}
                              >
                                Viết
                              </button>
                              <button
                                type="button"
                                onClick={() =>
                                  setPreviewTabs({
                                    ...previewTabs,
                                    [`tips-${index}`]: "preview",
                                  })
                                }
                                className={`rounded-md px-2.5 py-1 text-xs font-medium transition-colors cursor-pointer ${
                                  tipsTab === "preview"
                                    ? "bg-surface text-foreground shadow-2xs ring-1 ring-border/70"
                                    : "text-muted-foreground hover:text-foreground"
                                }`}
                              >
                                Xem trước
                              </button>
                            </div>
                            <span className="text-[11px] font-mono text-muted-foreground">
                              Markdown
                            </span>
                          </div>

                          {tipsTab === "write" ? (
                            <textarea
                              value={q.tips}
                              onChange={(e) =>
                                updateQuestion(index, "tips", e.target.value)
                              }
                              rows={3}
                              placeholder="Nên nhấn mạnh ý nào? Tránh nhầm lẫn gì? Câu hỏi follow-up thường gặp..."
                              className="w-full border-0 bg-transparent px-3.5 py-2.5 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none resize-y"
                            />
                          ) : (
                            <div className="min-h-[88px] max-h-[240px] overflow-y-auto px-4 py-3">
                              {q.tips ? (
                                <div className="prose prose-sm dark:prose-invert max-w-none">
                                  <MarkdownRenderer content={q.tips} />
                                </div>
                              ) : (
                                <p className="py-4 text-center text-xs text-muted-foreground">
                                  Chưa có nội dung để xem trước.
                                </p>
                              )}
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                  </section>
                );
              })}

              <button
                type="button"
                onClick={addQuestion}
                className="flex w-full items-center justify-center gap-2 rounded-xl border border-dashed border-border bg-surface/60 py-3 text-xs font-semibold text-muted-foreground transition-colors hover:border-primary/50 hover:bg-surface hover:text-foreground cursor-pointer"
              >
                <Plus className="h-4 w-4" />
                <span>Thêm câu hỏi mới</span>
              </button>
            </div>
          </div>

          {/* Right Column: Sticky Summary & Submit */}
          <aside className="lg:col-span-4 lg:sticky lg:top-6 space-y-4">
            <div className="rounded-xl border border-border bg-surface p-5 space-y-4">
              <div className="flex items-center justify-between border-b border-border pb-3">
                <h2 className="text-sm font-semibold text-foreground">
                  Tóm tắt đóng góp
                </h2>
                <span className="inline-flex items-center gap-1 text-xs font-medium tabular-nums text-muted-foreground">
                  <FileText className="h-3.5 w-3.5" />
                  {questionsList.length} câu hỏi
                </span>
              </div>

              <ul className="space-y-2.5 text-xs">
                <li className="flex items-center gap-2">
                  <span
                    className={`flex h-4 w-4 shrink-0 items-center justify-center rounded-full border ${
                      isSetInfoReady
                        ? "border-emerald-500 bg-emerald-500 text-white"
                        : "border-border bg-background text-transparent"
                    }`}
                  >
                    <Check className="h-2.5 w-2.5" />
                  </span>
                  <span
                    className={
                      isSetInfoReady
                        ? "text-foreground"
                        : "text-muted-foreground"
                    }
                  >
                    {contributeType === "existing"
                      ? "Đã chọn bộ câu hỏi áp dụng"
                      : "Đã chọn chủ đề và nhập tên bộ"}
                  </span>
                </li>

                <li className="flex items-center gap-2">
                  <span
                    className={`flex h-4 w-4 shrink-0 items-center justify-center rounded-full border ${
                      isQuestionsReady
                        ? "border-emerald-500 bg-emerald-500 text-white"
                        : "border-border bg-background text-transparent"
                    }`}
                  >
                    <Check className="h-2.5 w-2.5" />
                  </span>
                  <span
                    className={
                      isQuestionsReady
                        ? "text-foreground"
                        : "text-muted-foreground"
                    }
                  >
                    Nội dung câu hỏi ({filledQuestionsCount}/
                    {questionsList.length})
                  </span>
                </li>
              </ul>

              <div className="flex items-start gap-2 rounded-lg border border-border bg-muted/30 p-3 text-xs leading-relaxed text-muted-foreground">
                <Info className="mt-0.5 h-3.5 w-3.5 shrink-0 text-primary" />
                <span>
                  Nội dung đóng góp sẽ được đội ngũ quản trị kiểm duyệt trước
                  khi hiển thị công khai.
                </span>
              </div>

              <div className="flex flex-col gap-2 pt-1">
                <Button
                  type="button"
                  onClick={handleSubmit}
                  disabled={isSubmitting}
                  className="w-full gap-1.5"
                >
                  <Send className="h-3.5 w-3.5" />
                  {isSubmitting ? "Đang gửi..." : "Gửi đóng góp"}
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
                Gợi ý viết câu hỏi tốt
              </h3>
              <ul className="mt-3 space-y-2 text-xs leading-relaxed text-muted-foreground list-disc pl-4">
                <li>
                  Đặt câu hỏi ngắn gọn, đúng trọng tâm như khi phỏng vấn thực
                  tế.
                </li>
                <li>
                  Dùng Markdown code block (<code className="font-mono text-foreground">```java</code>) nếu cần minh họa ví dụ.
                </li>
                <li>
                  Ghi thêm các câu hỏi follow-up thường bị hỏi xoáy ở mục mẹo
                  trả lời.
                </li>
              </ul>
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
}

export default function ContributeQuestionPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-background">
          <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:px-8">
            <div className="h-24 rounded-xl border border-border bg-surface animate-pulse" />
          </div>
        </div>
      }
    >
      <ContributeQuestionForm />
    </Suspense>
  );
}
