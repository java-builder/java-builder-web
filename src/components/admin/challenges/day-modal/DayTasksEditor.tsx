"use client";

import { Calendar, Plus, Trash2, Link2, ChevronDown, ChevronUp } from "lucide-react";
import { Button } from "@/components/ui/button";
import { CustomSelect, SelectOption } from "@/components/ui/select";
import {
  TaskResourceLink,
  TaskLinkType,
  TASK_LINK_TYPE_CONFIG,
  TASK_LINK_TITLE_PRESETS,
  TASK_LINK_TITLE_PRESET_KEYS,
} from "@/types/challenge";
import { useI18n, TranslationKey } from "@/contexts/I18nContext";

export interface TaskDraft {
  title: string;
  resourceLinks: TaskResourceLink[];
  isExpanded?: boolean;
}

interface DayTasksEditorProps {
  tasks: TaskDraft[];
  onAddTask: () => void;
  onTaskTitleChange: (index: number, value: string) => void;
  onRemoveTask: (index: number) => void;
  onToggleTaskExpand: (index: number) => void;
  onAddLinkToTask: (taskIndex: number) => void;
  onUpdateTaskLink: (
    taskIndex: number,
    linkIndex: number,
    field: keyof TaskResourceLink,
    value: string
  ) => void;
  onRemoveTaskLink: (taskIndex: number, linkIndex: number) => void;
}

export default function DayTasksEditor({
  tasks,
  onAddTask,
  onTaskTitleChange,
  onRemoveTask,
  onToggleTaskExpand,
  onAddLinkToTask,
  onUpdateTaskLink,
  onRemoveTaskLink,
}: DayTasksEditorProps) {
  const { t } = useI18n();

  const linkTypeOptions: SelectOption[] = (
    Object.keys(TASK_LINK_TYPE_CONFIG) as TaskLinkType[]
  ).map((typeKey) => {
    const m = TASK_LINK_TYPE_CONFIG[typeKey];
    return {
      value: typeKey,
      label: t(`taskResourceLinks.types.${typeKey}` as TranslationKey) || m.label,
      badge: (
        <span
          className={`px-1.5 py-0.5 rounded text-[10px] font-bold tracking-tight uppercase leading-none shadow-xs shrink-0 ${m.badgeClass}`}
        >
          {m.badgeLabel}
        </span>
      ),
    };
  });

  const getTitleOptions = (meta: { badgeLabel: string }): SelectOption[] => [
    {
      value: "",
      label: t("taskResourceLinks.ui.defaultOption" as TranslationKey).replace(
        "{type}",
        meta.badgeLabel
      ),
    },
    ...TASK_LINK_TITLE_PRESET_KEYS.map((k) => {
      const presetVal = t(`taskResourceLinks.presets.${k}` as TranslationKey);
      return {
        value: presetVal,
        label: presetVal,
      };
    }),
    {
      value: "__custom__",
      label: t("taskResourceLinks.ui.customOption" as TranslationKey),
    },
  ];

  return (
    <div className="space-y-3 pt-3 border-t border-border">
      <div className="flex items-center justify-between">
        <div>
          <label className="text-xs font-semibold text-foreground flex items-center gap-1.5">
            <Calendar className="w-3.5 h-3.5 text-accent" />
            <span>Checklist nhiệm vụ trong ngày ({tasks.length})</span>
          </label>
          <p className="text-[11px] text-muted-foreground">
            Mỗi nhiệm vụ có thể đính kèm tài liệu docs hoặc video YouTube để học viên tham khảo.
          </p>
        </div>

        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={onAddTask}
          className="h-7 text-xs gap-1 cursor-pointer shrink-0 rounded-full"
        >
          <Plus className="h-3 w-3" />
          <span>Thêm nhiệm vụ</span>
        </Button>
      </div>

      <div className="space-y-3">
        {tasks.map((task, idx) => (
          <div
            key={idx}
            className="rounded-xl border border-border bg-muted/20 p-3.5 space-y-3 transition-colors"
          >
            <div className="flex items-center gap-2.5">
              <span className="text-xs font-bold text-muted-foreground w-6 text-center shrink-0">
                #{idx + 1}
              </span>
              <input
                type="text"
                value={task.title}
                onChange={(e) => onTaskTitleChange(idx, e.target.value)}
                placeholder={`Nhiệm vụ ${idx + 1}: VD: Cài đặt JDK 25 và kết nối PostgreSQL`}
                className="flex-1 flex h-10 rounded-lg border border-input bg-card px-3 py-2 text-xs shadow-xs placeholder:text-muted-foreground/60 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring text-foreground"
              />

              <button
                type="button"
                onClick={() => {
                  if (task.resourceLinks.length === 0) {
                    onAddLinkToTask(idx);
                  } else {
                    onToggleTaskExpand(idx);
                  }
                }}
                className={`h-10 px-3 rounded-full text-xs font-semibold border flex items-center gap-1.5 transition cursor-pointer shrink-0 ${
                  task.resourceLinks.length > 0
                    ? "bg-accent/10 border-accent/30 text-accent hover:bg-accent/20"
                    : "bg-card border-input text-muted-foreground hover:text-foreground hover:bg-muted"
                }`}
                title={
                  task.resourceLinks.length > 0
                    ? "Đóng/mở danh sách link tham khảo"
                    : "Thêm link tài liệu / video cho nhiệm vụ này"
                }
              >
                <Link2 className="w-3.5 h-3.5" />
                <span>{task.resourceLinks.length > 0 ? `Link (${task.resourceLinks.length})` : "+ Link"}</span>
                {task.resourceLinks.length > 0 &&
                  (task.isExpanded ? (
                    <ChevronUp className="w-3.5 h-3.5 ml-0.5" />
                  ) : (
                    <ChevronDown className="w-3.5 h-3.5 ml-0.5" />
                  ))}
              </button>

              {tasks.length > 1 && (
                <button
                  type="button"
                  onClick={() => onRemoveTask(idx)}
                  className="h-10 w-10 rounded-lg text-muted-foreground hover:text-destructive hover:bg-destructive/10 flex items-center justify-center transition cursor-pointer shrink-0"
                  title="Xóa nhiệm vụ này"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              )}
            </div>

            {(task.isExpanded || task.resourceLinks.length > 0) && (
              <div className="ml-8 pl-3.5 border-l-2 border-accent/40 pt-2 pb-1 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-bold text-muted-foreground uppercase tracking-wider">
                    {t("taskResourceLinks.ui.sectionTitle" as TranslationKey)} ({task.resourceLinks.length})
                  </span>
                  <button
                    type="button"
                    onClick={() => onAddLinkToTask(idx)}
                    className="text-xs font-semibold text-accent hover:underline flex items-center gap-1 cursor-pointer py-0.5"
                  >
                    <Plus className="w-3 h-3" />
                    <span>{t("taskResourceLinks.ui.addLink" as TranslationKey)}</span>
                  </button>
                </div>

                {task.resourceLinks.map((link, lIdx) => {
                  const meta =
                    TASK_LINK_TYPE_CONFIG[link.type] || TASK_LINK_TYPE_CONFIG.OFFICIAL;
                  const isPreset =
                    TASK_LINK_TITLE_PRESETS.some((p) => p === link.title) ||
                    TASK_LINK_TITLE_PRESET_KEYS.some(
                      (k) => t(`taskResourceLinks.presets.${k}` as TranslationKey) === link.title
                    );
                  const isDefault = !link.title;
                  const isCustom = !isDefault && !isPreset;

                  return (
                    <div key={lIdx} className="space-y-1.5">
                      <div className="flex flex-col md:flex-row items-stretch md:items-center gap-2">
                        <div className="w-full md:w-44 shrink-0">
                          <CustomSelect
                            size="sm"
                            triggerClassName="h-8 text-xs font-semibold"
                            value={link.type}
                            onChange={(val) =>
                              onUpdateTaskLink(idx, lIdx, "type", val as TaskLinkType)
                            }
                            options={linkTypeOptions}
                            className="w-full"
                          />
                        </div>

                        <div className="w-full md:w-52 shrink-0">
                          <CustomSelect
                            size="sm"
                            triggerClassName="h-8 text-xs"
                            value={isCustom ? "__custom__" : link.title || ""}
                            onChange={(val) => {
                              if (val === "__custom__") {
                                onUpdateTaskLink(
                                  idx,
                                  lIdx,
                                  "title",
                                  link.title && !isPreset
                                    ? link.title
                                    : t("taskResourceLinks.ui.customPlaceholder" as TranslationKey)
                                );
                              } else {
                                onUpdateTaskLink(idx, lIdx, "title", String(val));
                              }
                            }}
                            options={getTitleOptions(meta)}
                            className="w-full"
                          />
                        </div>

                        <div className="flex items-center gap-2 flex-1 min-w-0">
                          <input
                            type="url"
                            value={link.url}
                            onChange={(e) => onUpdateTaskLink(idx, lIdx, "url", e.target.value)}
                            placeholder="https://..."
                            className="w-full min-w-0 h-8 rounded-md border border-input bg-background/50 px-2.5 text-xs text-foreground placeholder:text-muted-foreground/60 font-mono shadow-xs focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
                          />
                          <button
                            type="button"
                            onClick={() => onRemoveTaskLink(idx, lIdx)}
                            className="h-8 w-8 shrink-0 flex items-center justify-center rounded-md text-muted-foreground hover:text-destructive hover:bg-destructive/10 transition cursor-pointer"
                            title={t("taskResourceLinks.ui.deleteTitle" as TranslationKey)}
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>

                      {isCustom && (
                        <div className="flex items-center gap-2 pl-0.5">
                          <span className="text-[11px] text-muted-foreground shrink-0 font-medium">
                            {t("taskResourceLinks.ui.customLabel" as TranslationKey)}:
                          </span>
                          <input
                            type="text"
                            value={link.title || ""}
                            onChange={(e) => onUpdateTaskLink(idx, lIdx, "title", e.target.value)}
                            placeholder={t("taskResourceLinks.ui.customPlaceholder" as TranslationKey)}
                            className="flex-1 h-8 rounded-md border border-input bg-background/50 px-2.5 text-xs text-foreground placeholder:text-muted-foreground/60"
                          />
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
