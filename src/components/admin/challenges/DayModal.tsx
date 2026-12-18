import { useState, useEffect, useCallback } from "react";
import { X, Loader2, Calendar, Save, Video } from "lucide-react";
import { Button } from "@/components/ui/button";
import { CustomSelect, SelectOption } from "@/components/ui/select";
import {
  ChallengeDayResponse,
  ChallengePhaseResponse,
  CreateChallengeDayRequest,
  UpdateChallengeDayRequest,
  TaskResourceLink,
  TaskLinkType,
  ChallengeDayTaskRequest,
} from "@/types/challenge";
import { challengeService } from "@/services/challenge.service";
import DayTasksEditor, { TaskDraft } from "./day-modal/DayTasksEditor";
import DayMarkdownTabs from "./day-modal/DayMarkdownTabs";

interface DayModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (data: CreateChallengeDayRequest | UpdateChallengeDayRequest) => Promise<void>;
  initialData?: ChallengeDayResponse | null;
  challengeId: string;
  phases: ChallengePhaseResponse[];
  nextDayNumber: number;
  defaultPhaseId?: string;
}

export default function DayModal({
  isOpen,
  onClose,
  onSubmit,
  initialData,
  challengeId,
  phases,
  nextDayNumber,
  defaultPhaseId,
}: DayModalProps) {
  const isEdit = Boolean(initialData);

  const [dayNumber, setDayNumber] = useState(1);
  const [title, setTitle] = useState("");
  const [coreMission, setCoreMission] = useState("");
  const [whyLearn, setWhyLearn] = useState("");
  const [videoUrl, setVideoUrl] = useState("");
  const [content, setContent] = useState("");
  const [contentSolution, setContentSolution] = useState("");
  const [activeEditorTab, setActiveEditorTab] = useState<"content" | "solution">("content");
  const [phaseId, setPhaseId] = useState("");
  const [keyConceptsText, setKeyConceptsText] = useState("");
  const [tasks, setTasks] = useState<TaskDraft[]>([{ title: "", resourceLinks: [], isExpanded: false }]);
  const [isFreePreview, setIsFreePreview] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const [isLoadingDetail, setIsLoadingDetail] = useState(false);
  const [isLoadingSolution, setIsLoadingSolution] = useState(false);

  const handleContentChange = useCallback((val: string) => setContent(val), []);
  const handleSolutionChange = useCallback((val: string) => setContentSolution(val), []);

  useEffect(() => {
    if (!isOpen) return;

    setActiveEditorTab("content");

    if (initialData) {
      setDayNumber(initialData.dayNumber);
      setTitle(initialData.title || "");
      setCoreMission(initialData.coreMission || "");
      setWhyLearn(initialData.whyLearn || "");
      setVideoUrl(
        (initialData.videoUrl || "").replace(/#orientation=(vertical|horizontal)$/i, "")
      );
      setContent(initialData.content || "");
      setContentSolution("");
      const matchedPhase = phases.find((p) => p.phaseNumber === initialData.phaseNumber);
      setPhaseId(matchedPhase?.id || "");
      setKeyConceptsText(initialData.keyConcepts?.join(", ") || "");
      if (initialData.tasks && initialData.tasks.length > 0) {
        setTasks(
          initialData.tasks.map((t) => ({
            title: t.title,
            resourceLinks: t.resourceLinks || [],
            isExpanded: (t.resourceLinks && t.resourceLinks.length > 0) || false,
          }))
        );
      } else {
        setTasks([{ title: "", resourceLinks: [], isExpanded: false }]);
      }
      setIsFreePreview(Boolean(initialData.freePreview ?? initialData.isFreePreview));

      let isSubscribed = true;

      if (!initialData.content && initialData.id) {
        setIsLoadingDetail(true);
        challengeService
          .getDayDetailById(initialData.id)
          .then((res) => {
            if (isSubscribed && res?.data) {
              if (res.data.content) {
                setContent(res.data.content);
              }
              if (res.data.videoUrl) {
                setVideoUrl(
                  res.data.videoUrl.replace(/#orientation=(vertical|horizontal)$/i, "")
                );
              }
            }
          })
          .catch((err) => {
            console.error("Lỗi tải chi tiết bài học:", err);
          })
          .finally(() => {
            if (isSubscribed) {
              setIsLoadingDetail(false);
            }
          });
      }

      if (initialData.hasSolution && initialData.id) {
        setIsLoadingSolution(true);
        challengeService
          .getDaySolutionById(initialData.id)
          .then((res) => {
            if (isSubscribed && res?.data?.contentSolution) {
              setContentSolution(res.data.contentSolution);
            }
          })
          .catch((err) => {
            console.error("Lỗi tải lời giải bài học:", err);
          })
          .finally(() => {
            if (isSubscribed) {
              setIsLoadingSolution(false);
            }
          });
      }

      return () => {
        isSubscribed = false;
      };
    } else {
      setDayNumber(nextDayNumber);
      setTitle("");
      setCoreMission("");
      setWhyLearn("");
      setVideoUrl("");
      setContent("");
      setContentSolution("");
      setKeyConceptsText("");
      setTasks([{ title: "", resourceLinks: [], isExpanded: false }]);
      setPhaseId(defaultPhaseId || (phases.length > 0 ? phases[0].id : ""));
      setIsFreePreview(false);
    }
  }, [initialData, isOpen, nextDayNumber, phases, defaultPhaseId]);

  if (!isOpen) return null;

  const phaseOptions: SelectOption[] = [
    { value: "", label: "-- Không thuộc giai đoạn nào --" },
    ...phases.map((p) => ({
      value: p.id,
      label: `Giai đoạn ${p.phaseNumber}: ${p.title}`,
    })),
  ];

  const handleAddTask = () => {
    setTasks((prev) => [...prev, { title: "", resourceLinks: [], isExpanded: false }]);
  };

  const handleTaskTitleChange = (index: number, val: string) => {
    setTasks((prev) => prev.map((t, i) => (i === index ? { ...t, title: val } : t)));
  };

  const handleRemoveTask = (index: number) => {
    setTasks((prev) => prev.filter((_, i) => i !== index));
  };

  const handleToggleTaskExpand = (index: number) => {
    setTasks((prev) =>
      prev.map((t, i) => (i === index ? { ...t, isExpanded: !t.isExpanded } : t))
    );
  };

  const handleAddLinkToTask = (taskIndex: number) => {
    setTasks((prev) =>
      prev.map((t, i) =>
        i === taskIndex
          ? {
              ...t,
              isExpanded: true,
              resourceLinks: [...t.resourceLinks, { type: "OFFICIAL", title: "", url: "" }],
            }
          : t
      )
    );
  };

  const handleUpdateTaskLink = (
    taskIndex: number,
    linkIndex: number,
    field: keyof TaskResourceLink,
    value: string
  ) => {
    setTasks((prev) =>
      prev.map((t, i) => {
        if (i !== taskIndex) return t;
        const updatedLinks = t.resourceLinks.map((l, li) =>
          li === linkIndex ? { ...l, [field]: value } : l
        );
        return { ...t, resourceLinks: updatedLinks };
      })
    );
  };

  const handleRemoveTaskLink = (taskIndex: number, linkIndex: number) => {
    setTasks((prev) =>
      prev.map((t, i) => {
        if (i !== taskIndex) return t;
        return {
          ...t,
          resourceLinks: t.resourceLinks.filter((_, li) => li !== linkIndex),
        };
      })
    );
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;

    try {
      setIsSubmitting(true);

      const parsedKeyConcepts = keyConceptsText
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean);

      const validTasks: ChallengeDayTaskRequest[] = tasks
        .map((t) => ({
          title: t.title.trim(),
          resourceLinks: (t.resourceLinks || [])
            .map((l) => ({
              type: l.type || ("OFFICIAL" as TaskLinkType),
              title: (l.title || "").trim(),
              url: (l.url || "").trim(),
            }))
            .filter((l) => l.url.length > 0),
        }))
        .filter((t) => t.title.length > 0);

      const cleanVideoUrl = videoUrl.trim().replace(/#orientation=(vertical|horizontal)$/i, "");

      if (isEdit) {
        await onSubmit({
          challengePhaseId: phaseId || undefined,
          dayNumber,
          title: title.trim(),
          coreMission: coreMission.trim() || null,
          content: content.trim() || undefined,
          contentSolution: contentSolution.trim(),
          videoUrl: cleanVideoUrl,
          whyLearn: whyLearn.trim() || null,
          keyConcepts: parsedKeyConcepts.length > 0 ? parsedKeyConcepts : null,
          tasks: validTasks,
          isFreePreview,
        } as UpdateChallengeDayRequest);
      } else {
        await onSubmit({
          challengeId,
          challengePhaseId: phaseId || undefined,
          dayNumber,
          title: title.trim(),
          coreMission: coreMission.trim() || null,
          content: content.trim() || undefined,
          contentSolution: contentSolution.trim() || undefined,
          videoUrl: cleanVideoUrl || undefined,
          whyLearn: whyLearn.trim() || null,
          keyConcepts: parsedKeyConcepts.length > 0 ? parsedKeyConcepts : null,
          tasks: validTasks.length > 0 ? validTasks : undefined,
          isFreePreview,
        } as CreateChallengeDayRequest);
      }
      onClose();
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-2.5 sm:p-4 bg-black/60 backdrop-blur-xs animate-in fade-in duration-200">
      <div className="bg-surface border border-border w-full max-w-4xl rounded-2xl shadow-2xl overflow-hidden flex flex-col max-h-[92vh] sm:max-h-[90vh]">
        <div className="flex items-center justify-between px-4 sm:px-6 py-3 sm:py-4 border-b border-border bg-muted/30 shrink-0">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-xl bg-primary-soft text-primary border border-primary/20">
              <Calendar className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-sm sm:text-base font-bold text-foreground">
                {isEdit ? `Chỉnh sửa Ngày ${dayNumber}` : "Thêm ngày thử thách mới"}
              </h2>
              <p className="text-[11px] sm:text-xs text-muted-foreground">
                Thiết lập lộ trình học, video bài giảng, bài tập thực hành và lời giải hướng dẫn
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            type="button"
            className="p-1.5 rounded-lg text-muted-foreground hover:text-foreground hover:bg-muted transition-colors cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-4 sm:p-6 space-y-4 overflow-y-auto flex-1">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-foreground">
                Thứ tự ngày (Day Number) <span className="text-destructive">*</span>
              </label>
              <input
                type="number"
                min={1}
                required
                value={dayNumber}
                onChange={(e) => setDayNumber(parseInt(e.target.value) || 1)}
                className="flex h-10 w-full rounded-lg border border-input bg-transparent px-3 py-1 text-sm shadow-xs transition-colors placeholder:text-muted-foreground/60 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring text-foreground"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-foreground">
                Giai đoạn (Phase)
              </label>
              <CustomSelect
                options={phaseOptions}
                value={phaseId}
                onChange={setPhaseId}
                placeholder="Chọn giai đoạn..."
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-foreground">
              Tiêu đề bài học <span className="text-destructive">*</span>
            </label>
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="VD: Cài đặt môi trường & Viết chương trình Java đầu tiên"
              className="flex h-10 w-full rounded-lg border border-input bg-transparent px-3 py-1 text-sm shadow-xs transition-colors placeholder:text-muted-foreground/60 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring text-foreground"
            />
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-foreground flex items-center gap-1.5">
              <Video className="w-3.5 h-3.5 text-primary" />
              <span>Video bài học (URL - Tuỳ chọn)</span>
            </label>
            <div className="relative">
              <input
                type="url"
                value={videoUrl}
                onChange={(e) => setVideoUrl(e.target.value)}
                placeholder="https://www.youtube.com/watch?v=... hoặc link video trực tiếp (.mp4, .m3u8)"
                className="flex h-10 w-full rounded-lg border border-input bg-transparent pl-3 pr-9 py-1 text-sm shadow-xs transition-colors placeholder:text-muted-foreground/60 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring text-foreground font-mono"
              />
              {videoUrl.trim() && (
                <button
                  type="button"
                  onClick={() => setVideoUrl("")}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 rounded-md text-muted-foreground hover:text-foreground hover:bg-muted transition-colors cursor-pointer"
                  title="Xóa URL video"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
            <p className="text-[11px] text-muted-foreground">
              Hỗ trợ link YouTube, Vimeo hoặc link stream/video trực tiếp (.mp4, .m3u8). Để trống nếu bài này không có video.
            </p>
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-foreground">
              Nhiệm vụ cốt lõi (Core Mission)
            </label>
            <textarea
              rows={2}
              value={coreMission}
              onChange={(e) => setCoreMission(e.target.value)}
              placeholder="Tóm tắt 1-2 câu về mục tiêu phải đạt được trong ngày này (tuỳ chọn)..."
              className="flex w-full rounded-lg border border-input bg-transparent px-3 py-2 text-sm shadow-xs transition-colors placeholder:text-muted-foreground/60 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring text-foreground resize-none"
            />
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-foreground">
              Tại sao cần học bài này? (Why Learn)
            </label>
            <textarea
              rows={2}
              value={whyLearn}
              onChange={(e) => setWhyLearn(e.target.value)}
              placeholder="Lý giải tại sao kiến thức này quan trọng khi phỏng vấn hoặc đi làm thực tế..."
              className="flex w-full rounded-lg border border-input bg-transparent px-3 py-2 text-sm shadow-xs transition-colors placeholder:text-muted-foreground/60 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring text-foreground resize-none"
            />
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-foreground">
              Từ khóa trọng tâm (Key Concepts - phân cách bằng dấu phẩy)
            </label>
            <input
              type="text"
              value={keyConceptsText}
              onChange={(e) => setKeyConceptsText(e.target.value)}
              placeholder="VD: JVM, JDK, Bytecode, ClassLoader, JIT"
              className="flex h-10 w-full rounded-lg border border-input bg-transparent px-3 py-1 text-sm shadow-xs transition-colors placeholder:text-muted-foreground/60 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring text-foreground"
            />
          </div>

          <DayTasksEditor
            tasks={tasks}
            onAddTask={handleAddTask}
            onTaskTitleChange={handleTaskTitleChange}
            onRemoveTask={handleRemoveTask}
            onToggleTaskExpand={handleToggleTaskExpand}
            onAddLinkToTask={handleAddLinkToTask}
            onUpdateTaskLink={handleUpdateTaskLink}
            onRemoveTaskLink={handleRemoveTaskLink}
          />

          <DayMarkdownTabs
            activeTab={activeEditorTab}
            onTabChange={setActiveEditorTab}
            content={content}
            onContentChange={handleContentChange}
            contentSolution={contentSolution}
            onSolutionChange={handleSolutionChange}
            isLoadingDetail={isLoadingDetail}
            isLoadingSolution={isLoadingSolution}
          />

          <div className="pt-2 border-t border-border flex items-center justify-between">
            <div>
              <p className="text-xs font-semibold text-foreground">
                Học thử miễn phí (Free Preview)
              </p>
              <p className="text-[11px] text-muted-foreground">
                Cho phép học viên chưa mua thử thách được xem trước bài học này
              </p>
            </div>
            <label className="relative inline-flex items-center cursor-pointer">
              <input
                type="checkbox"
                checked={isFreePreview}
                onChange={(e) => setIsFreePreview(e.target.checked)}
                className="sr-only peer"
              />
              <div className="w-11 h-6 bg-muted peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-emerald-600" />
            </label>
          </div>

          <div className="flex items-center justify-end gap-3 pt-4 border-t border-border shrink-0">
            <Button
              type="button"
              variant="outline"
              onClick={onClose}
              disabled={isSubmitting}
              className="cursor-pointer rounded-full border border-border"
            >
              Hủy
            </Button>
            <Button
              type="submit"
              variant="accent"
              disabled={isSubmitting}
              className="gap-2 font-semibold cursor-pointer rounded-full bg-primary hover:bg-primary-hover text-white shadow-xs"
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  <span>Đang lưu...</span>
                </>
              ) : (
                <>
                  <Save className="h-4 w-4" />
                  <span>{isEdit ? "Lưu thay đổi" : "Tạo ngày học"}</span>
                </>
              )}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}
