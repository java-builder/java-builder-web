"use client";

import { useEffect, useState, useRef } from "react";
import Link from "next/link";
import AuthRequiredModal from "@/components/ui/auth-required-modal";
import { useAuth } from "@/contexts/AuthContext";
import PostList from "@/components/posts/PostList";
import { categoryService } from "@/services/category.service";
import { CategoryDetailResponse, CategoryType } from "@/types/category";
import { FilterSelect } from "@/components/ui/select";
import { useI18n } from "@/contexts/I18nContext";
import {
  Search,
  Plus,
  X,
  ArrowUpDown,
  CheckCircle2,
  Clock,
  ChevronDown,
  Check,
  Tag,
  Compass,
  ArrowRight,
} from "lucide-react";

export default function QNAClient() {
  const [searchQuery, setSearchQuery] = useState("");
  const [sortBy, setSortBy] = useState("newest");
  const [filterTag, setFilterTag] = useState("all");
  const [statusFilter, setStatusFilter] = useState("all"); // "all", "unanswered", "resolved"
  const [categories, setCategories] = useState<CategoryDetailResponse[]>([]);
  const [loadingData, setLoadingData] = useState(true);
  const [showAuthModal, setShowAuthModal] = useState(false);
  const [isSortOpen, setIsSortOpen] = useState(false);
  const sortDropdownRef = useRef<HTMLDivElement>(null);

  const { isAuthenticated, isLoading } = useAuth();
  const { t } = useI18n();

  const sortOptions = [
    { value: "newest", label: t("qnaPage.sortNewest") },
    { value: "popular", label: t("qnaPage.sortPopular") },
    { value: "oldest", label: t("qnaPage.sortOldest") },
    { value: "unanswered", label: t("qnaPage.sortUnanswered") },
    { value: "resolved", label: t("qnaPage.sortResolved") },
  ];

  useEffect(() => {
    let mounted = true;
    (async () => {
      setLoadingData(true);
      try {
        const catResp = await categoryService.getAll(CategoryType.POST);
        const cats = catResp?.data ?? [];
        if (mounted) {
          setCategories(cats);
        }
      } catch (e) {
        console.error("Failed to load categories", e);
      } finally {
        if (mounted) setLoadingData(false);
      }
    })();
    return () => {
      mounted = false;
    };
  }, []);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (sortDropdownRef.current && !sortDropdownRef.current.contains(e.target as Node)) {
        setIsSortOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const currentSortLabel = sortOptions.find((o) => o.value === sortBy)?.label || t("qnaPage.sortNewest");

  return (
    <main className="min-h-screen bg-background transition-colors pb-16">
      {/* System Hero Banner */}
      <section className="relative overflow-hidden border-b border-border bg-surface">
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(255,90,31,0.08),transparent_60%)]"
        />

        <div className="relative mx-auto max-w-7xl px-4 py-8 sm:px-6 sm:py-12 lg:px-8 lg:py-14">
          <div className="max-w-3xl space-y-4">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-primary-soft text-primary border border-primary/20 shadow-2xs">
              <svg className="w-2.5 h-2.5 fill-current shrink-0" viewBox="0 0 24 24">
                <polygon points="6,3 20,12 6,21" />
              </svg>
              <span>{t("qnaPage.title")}</span>
            </span>

            <h1 className="text-2xl font-black tracking-tight text-foreground sm:text-4xl md:text-5xl leading-tight">
              Cộng đồng{" "}
              <span className="text-primary">Hỏi Đáp Lập Trình</span>
            </h1>

            <div className="space-y-2 text-sm sm:text-base leading-relaxed text-text-muted">
              <p>
                {t("qnaPage.subtitle")}. Đặt câu hỏi chi tiết kèm đoạn code hoặc log lỗi để nhận phân tích trực tiếp từ cộng đồng và đội ngũ kỹ thuật.
              </p>
              <p>
                Tập trung thảo luận chuyên sâu về tối ưu truy vấn, xử lý bug thực tế, thiết kế kiến trúc hệ thống, bảo mật API và kinh nghiệm triển khai dự án Java Backend.
              </p>
            </div>

            <div className="pt-1 flex flex-wrap gap-2">
              {[
                "Java Core & OOP",
                "Spring Boot & Security",
                "JPA & Database",
                "Microservices & Redis",
                "Docker & Deployment",
              ].map((topic) => (
                <span
                  key={topic}
                  className="inline-flex items-center rounded-full border border-border bg-background px-3 py-1 text-xs font-medium text-foreground"
                >
                  {topic}
                </span>
              ))}
            </div>

            <div className="pt-2 flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={() => {
                  if (isLoading) return;
                  if (isAuthenticated) {
                    window.location.href = "/qna/new";
                  } else {
                    setShowAuthModal(true);
                  }
                }}
                className="inline-flex items-center justify-center gap-2 rounded-full bg-primary hover:bg-primary-hover px-5 sm:px-6 py-2.5 text-xs sm:text-sm font-semibold text-white shadow-md shadow-primary/25 transition active:scale-95 cursor-pointer whitespace-nowrap"
              >
                <Plus className="w-4 h-4 stroke-[2.5]" />
                <span>{t("qnaPage.askQuestion")}</span>
              </button>

              <Link
                href="#qna-list"
                className="inline-flex items-center justify-center gap-2 rounded-full border border-border bg-background hover:bg-muted px-5 py-2.5 text-xs sm:text-sm font-semibold text-foreground transition active:scale-95 cursor-pointer whitespace-nowrap"
              >
                <Compass className="h-4 w-4 text-primary" />
                <span>Khám phá thảo luận</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Main Content Area */}
      <div id="qna-list" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
        {/* Search & Filter Controls */}
        {loadingData ? (
          <div className="mb-6 rounded-2xl border border-border bg-surface p-6 space-y-4 animate-pulse shadow-xs">
            <div className="h-10 bg-muted rounded-full w-full" />
            <div className="flex gap-2">
              <div className="w-24 h-8 bg-muted rounded-full" />
              <div className="w-32 h-8 bg-muted rounded-full" />
            </div>
          </div>
        ) : (
          <div className="mb-6 rounded-2xl border border-border bg-surface p-4 sm:p-5 shadow-xs space-y-4">
            {/* Search and Status Tabs */}
            <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-center">
              {/* Search Bar */}
              <div className="md:col-span-7 lg:col-span-8 relative">
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder={t("qnaPage.searchPlaceholder")}
                  className="w-full pl-10 pr-10 py-2.5 bg-background border border-border rounded-full text-sm text-foreground placeholder:text-text-muted focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/20 transition-all"
                />
                <Search className="absolute left-3.5 top-3 w-4 h-4 text-text-muted" />
                {searchQuery && (
                  <button
                    onClick={() => setSearchQuery("")}
                    className="absolute right-3.5 top-3 text-text-muted hover:text-foreground cursor-pointer"
                  >
                    <X className="w-4 h-4" />
                  </button>
                )}
              </div>

              {/* Status Filter Tabs */}
              <div className="md:col-span-5 lg:col-span-4 flex items-center justify-end">
                <div className="inline-flex p-1 bg-muted/50 rounded-full border border-border w-full sm:w-auto">
                  <button
                    onClick={() => setStatusFilter("all")}
                    className={`flex-1 sm:flex-none px-3 py-1.5 text-xs font-semibold rounded-full transition-all cursor-pointer ${
                      statusFilter === "all"
                        ? "bg-surface text-foreground shadow-xs"
                        : "text-text-muted hover:text-foreground"
                    }`}
                  >
                    Tất cả
                  </button>
                  <button
                    onClick={() => setStatusFilter("unanswered")}
                    className={`flex-1 sm:flex-none inline-flex items-center justify-center gap-1 px-3 py-1.5 text-xs font-semibold rounded-full transition-all cursor-pointer ${
                      statusFilter === "unanswered"
                        ? "bg-surface text-primary shadow-xs"
                        : "text-text-muted hover:text-foreground"
                    }`}
                  >
                    <Clock className="w-3 h-3" />
                    Chờ trả lời
                  </button>
                  <button
                    onClick={() => setStatusFilter("resolved")}
                    className={`flex-1 sm:flex-none inline-flex items-center justify-center gap-1 px-3 py-1.5 text-xs font-semibold rounded-full transition-all cursor-pointer ${
                      statusFilter === "resolved"
                        ? "bg-surface text-emerald-600 dark:text-emerald-400 shadow-xs"
                        : "text-text-muted hover:text-foreground"
                    }`}
                  >
                    <CheckCircle2 className="w-3 h-3" />
                    Đã giải quyết
                  </button>
                </div>
              </div>
            </div>

            {/* Categories & Sorting Row */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-3 border-t border-border">
              <div className="w-full sm:w-64">
                <FilterSelect
                  value={filterTag === "all" ? "" : filterTag}
                  onChange={(val) => setFilterTag(val ? String(val) : "all")}
                  options={[
                    { value: "", label: "Tất cả danh mục" },
                    ...categories.map((cat) => ({
                      value: cat.name,
                      label: cat.name,
                    })),
                  ]}
                  placeholder="Tất cả danh mục"
                  icon={<Tag className="h-3.5 w-3.5 text-primary shrink-0" />}
                  searchable={true}
                  searchPlaceholder="Tìm kiếm danh mục..."
                  clearable={filterTag !== "all"}
                  size="sm"
                  triggerClassName="h-9 rounded-full border-border bg-background"
                />
              </div>

              {/* Professional Custom Sort Dropdown */}
              <div className="flex items-center gap-2 flex-shrink-0 self-end sm:self-auto">
                <span className="text-xs text-text-muted font-medium">
                  {t("qnaPage.sortBy")}:
                </span>

                <div className="relative inline-block text-left" ref={sortDropdownRef}>
                  <button
                    type="button"
                    onClick={() => setIsSortOpen(!isSortOpen)}
                    className="inline-flex items-center justify-between gap-2 px-3.5 py-2 bg-background border border-border rounded-full text-xs font-semibold text-foreground hover:bg-muted/50 focus:outline-none focus:ring-2 focus:ring-primary/20 shadow-2xs transition-all cursor-pointer"
                  >
                    <ArrowUpDown className="w-3.5 h-3.5 text-primary" />
                    <span>{currentSortLabel}</span>
                    <ChevronDown
                      className={`w-3.5 h-3.5 text-text-muted shrink-0 transition-transform duration-200 ${
                        isSortOpen ? "rotate-180" : ""
                      }`}
                    />
                  </button>

                  {/* Floating Menu Popover */}
                  {isSortOpen && (
                    <div className="absolute right-0 top-full mt-1.5 w-44 bg-surface border border-border rounded-xl shadow-xl z-50 p-1.5 space-y-0.5 animate-in fade-in-50 zoom-in-95 duration-150">
                      {sortOptions.map((opt) => {
                        const isSelected = opt.value === sortBy;
                        return (
                          <button
                            key={opt.value}
                            type="button"
                            onClick={() => {
                              setSortBy(opt.value);
                              setIsSortOpen(false);
                            }}
                            className={`w-full flex items-center justify-between px-3 py-2 text-xs font-medium rounded-lg text-left transition-colors cursor-pointer ${
                              isSelected
                                ? "bg-primary-soft text-primary font-semibold"
                                : "text-foreground hover:bg-muted"
                            }`}
                          >
                            <span>{opt.label}</span>
                            {isSelected && <Check className="w-3.5 h-3.5 text-primary shrink-0" />}
                          </button>
                        );
                      })}
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Questions List */}
        <div className="mb-8">
          <PostList
            searchQuery={searchQuery}
            sortBy={sortBy}
            filterTag={filterTag}
            statusFilter={statusFilter}
          />
        </div>
      </div>

      <AuthRequiredModal isOpen={showAuthModal} onClose={() => setShowAuthModal(false)} />
    </main>
  );
}
