"use client";

import Link from "next/link";
import Image from "next/image";
import { useEffect, useState, useRef, useCallback, useMemo } from "react";
import { apiClient } from "@/api/axios";
import { API } from "@/api/api";
import { formatDistanceToNow } from "date-fns";
import { vi, enUS, ja, ko } from "date-fns/locale";
import { PostDetail } from "@/types/post";
import { parseDate } from "@/utils/dateUtils";
import { useI18n } from "@/contexts/I18nContext";
import {
  CheckCircle2,
  Clock,
  Eye,
  Tag as TagIcon,
  MoreVertical,
  Edit3,
  Trash2,
  ArrowRight,
  HelpCircle,
} from "lucide-react";

interface PostListProps {
  posts?: PostDetail[];
  searchQuery?: string;
  sortBy?: string;
  filterTag?: string;
  statusFilter?: string; // "all", "resolved", "unanswered"
  pageSize?: number;
  showActions?: boolean;
  onEdit?: (post: PostDetail) => void;
  onDelete?: (post: PostDetail) => void;
}

function extractExcerpt(content?: string, maxLength: number = 180): string {
  if (!content) return "";
  const plainText = content
    .replace(/```[\s\S]*?```/g, "")
    .replace(/`([^`]+)`/g, "$1")
    .replace(/#+\s+/g, "")
    .replace(/!\[.*?\]\(.*?\)/g, "")
    .replace(/\[(.*?)\]\(.*?\)/g, "$1")
    .replace(/[*_~`]/g, "")
    .replace(/\n+/g, " ")
    .trim();
  if (plainText.length <= maxLength) return plainText;
  return plainText.substring(0, maxLength).trim() + "...";
}

export default function PostList({
  posts,
  searchQuery = "",
  sortBy = "newest",
  filterTag = "all",
  statusFilter = "all",
  pageSize = 10,
  showActions = false,
  onEdit,
  onDelete,
}: PostListProps) {
  const { locale, t } = useI18n();
  const [openMenuFor, setOpenMenuFor] = useState<string | null>(null);

  const dateLocale = useMemo(() => {
    switch (locale) {
      case "en": return enUS;
      case "ja": return ja;
      case "ko": return ko;
      case "vi":
      default:
        return vi;
    }
  }, [locale]);

  const cardRefs = useRef<Record<string, HTMLDivElement | null>>({});
  const openMenuForRef = useRef<string | null>(null);

  useEffect(() => {
    openMenuForRef.current = openMenuFor;
  }, [openMenuFor]);

  useEffect(() => {
    const handler = (e: PointerEvent) => {
      const currentOpen = openMenuForRef.current;
      if (!currentOpen) return;
      const target = e.target as Node | null;
      const cardEl = cardRefs.current[currentOpen];
      if (!cardEl || (target && !cardEl.contains(target))) {
        setOpenMenuFor(null);
      }
    };

    document.addEventListener("pointerdown", handler);
    return () => document.removeEventListener("pointerdown", handler);
  }, []);

  const [fetchedPosts, setFetchedPosts] = useState<PostDetail[]>([]);
  const [loading, setLoading] = useState(posts === undefined);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(false);
  const [loadingMore, setLoadingMore] = useState(false);
  const loadingMoreRef = useRef(false);
  const hasMoreRef = useRef(false);

  useEffect(() => {
    let mounted = true;

    if (posts !== undefined) {
      setFetchedPosts(posts);
      setHasMore(false);
      hasMoreRef.current = false;
      setLoading(false);
      return;
    }

    setLoading(true);
    setFetchedPosts([]);
    setPage(1);
    setHasMore(false);
    hasMoreRef.current = false;

    const timer = setTimeout(async () => {
      try {
        const params: Record<string, unknown> = { page: 1, size: pageSize };
        if (searchQuery) params.search = searchQuery;
        if (filterTag && filterTag !== "all") params.category = filterTag;
        if (statusFilter === "resolved") params.isSolved = true;
        if (statusFilter === "unanswered") params.isSolved = false;
        if (sortBy) params.sortBy = sortBy;

        const resp = await apiClient.get(API.GET_POSTS, { params });
        const pageData = resp.data?.data;
        const items: PostDetail[] = Array.isArray(pageData?.data) ? pageData.data : [];
        if (!mounted) return;
        setFetchedPosts(items);
        const canLoadMore = items.length > 0 && items.length === pageSize;
        setHasMore(canLoadMore);
        hasMoreRef.current = canLoadMore;
      } catch (e) {
        console.error("Failed to load posts for Q&A", e);
        if (mounted) {
          setHasMore(false);
          hasMoreRef.current = false;
        }
      } finally {
        if (mounted) setLoading(false);
      }
    }, 400);

    return () => {
      mounted = false;
      clearTimeout(timer);
    };
  }, [posts, searchQuery, filterTag, statusFilter, sortBy, pageSize]);

  const loadMore = useCallback(async (nextPage: number) => {
    if (loadingMoreRef.current || !hasMoreRef.current) return;
    loadingMoreRef.current = true;
    setLoadingMore(true);
    try {
      const params: Record<string, unknown> = { page: nextPage, size: pageSize };
      if (searchQuery) params.search = searchQuery;
      if (filterTag && filterTag !== "all") params.category = filterTag;
      if (statusFilter === "resolved") params.isSolved = true;
      if (statusFilter === "unanswered") params.isSolved = false;
      if (sortBy) params.sortBy = sortBy;

      const resp = await apiClient.get(API.GET_POSTS, { params });
      const pageData = resp.data?.data;
      const items: PostDetail[] = Array.isArray(pageData?.data) ? pageData.data : [];
      setFetchedPosts((prev) => [...prev, ...items]);
      const canLoadMore = items.length > 0 && items.length === pageSize;
      setHasMore(canLoadMore);
      hasMoreRef.current = canLoadMore;
      setPage(nextPage);
    } catch (e) {
      console.error("Failed to load more posts for Q&A", e);
      setHasMore(false);
      hasMoreRef.current = false;
    } finally {
      loadingMoreRef.current = false;
      setLoadingMore(false);
    }
  }, [pageSize, searchQuery, filterTag, statusFilter, sortBy]);

  useEffect(() => {
    if (!("IntersectionObserver" in window)) return;
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting && hasMoreRef.current && !loadingMoreRef.current) {
            loadMore(page + 1);
          }
        });
      },
      { root: null, rootMargin: "200px", threshold: 0.1 },
    );

    const el = document.getElementById("qna-posts-sentinel");
    if (el) observer.observe(el);
    return () => {
      observer.disconnect();
    };
  }, [hasMore, loading, page, loadMore]);

  const displayPosts = posts && posts.length > 0 ? posts : fetchedPosts ?? [];

  let filtered = displayPosts.filter((q) => {
    const matchesSearch =
      searchQuery === "" ||
      q.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (q.content ?? "").toLowerCase().includes(searchQuery.toLowerCase()) ||
      (q.category?.name ?? "").toLowerCase().includes(searchQuery.toLowerCase()) ||
      (q.tags ?? []).some((t) => t.toLowerCase().includes(searchQuery.toLowerCase()));

    const matchesTag =
      filterTag === "all" ||
      (q.category?.name ?? "") === filterTag ||
      (q.category?.slug ?? "") === filterTag;

    let matchesStatus = true;
    if (statusFilter === "resolved" || sortBy === "resolved") {
      matchesStatus = !!q.isSolved;
    } else if (statusFilter === "unanswered" || sortBy === "unanswered") {
      matchesStatus = (q.commentCount ?? 0) === 0;
    }

    return matchesSearch && matchesTag && matchesStatus;
  });

  filtered = [...filtered].sort((a, b) => {
    switch (sortBy) {
      case "popular": {
        const scoreA = (a.viewCount ?? 0) + (a.commentCount ?? 0) * 3;
        const scoreB = (b.viewCount ?? 0) + (b.commentCount ?? 0) * 3;
        return scoreB - scoreA;
      }
      case "unanswered":
        return (a.commentCount ?? 0) - (b.commentCount ?? 0);
      case "resolved":
        return (b.isSolved ? 1 : 0) - (a.isSolved ? 1 : 0);
      case "oldest": {
        const aDate = parseDate(a.createdAt);
        const bDate = parseDate(b.createdAt);
        const aTime = aDate ? aDate.getTime() : 0;
        const bTime = bDate ? bDate.getTime() : 0;
        return aTime - bTime;
      }
      case "newest":
      default: {
        const aDate = parseDate(a.createdAt);
        const bDate = parseDate(b.createdAt);
        const aTime = aDate ? aDate.getTime() : 0;
        const bTime = bDate ? bDate.getTime() : 0;
        return bTime - aTime;
      }
    }
  });

  if (loading) {
    return (
      <div className="space-y-4">
        {[1, 2, 3].map((i) => (
          <div
            key={i}
            className="rounded-2xl border border-border bg-surface p-5 sm:p-6 shadow-xs flex flex-col sm:flex-row gap-4 sm:gap-5 animate-pulse"
          >
            <div className="sm:w-28 shrink-0 flex sm:flex-col items-center gap-3 sm:gap-2 sm:border-r sm:border-border/70 sm:pr-5">
              <div className="h-14 w-24 sm:w-full rounded-xl bg-muted" />
              <div className="h-4 w-20 rounded-full bg-muted" />
            </div>

            <div className="flex-1 space-y-3">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <div className="h-6 w-6 rounded-full bg-muted" />
                  <div className="h-3.5 w-32 rounded-full bg-muted" />
                </div>
                <div className="h-5 w-28 rounded-full bg-muted" />
              </div>

              <div className="h-5 w-3/4 rounded-lg bg-muted" />
              <div className="h-4 w-full rounded-lg bg-muted" />

              <div className="flex items-center justify-between pt-3 border-t border-border/60">
                <div className="flex gap-2">
                  <div className="h-5 w-16 rounded-full bg-muted" />
                  <div className="h-5 w-20 rounded-full bg-muted" />
                </div>
                <div className="h-4 w-20 rounded-full bg-muted" />
              </div>
            </div>
          </div>
        ))}
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {filtered.map((post) => {
        const isResolved = !!post.isSolved;
        const excerpt = extractExcerpt(post.content);
        const hasComments = (post.commentCount ?? 0) > 0;

        return (
          <div
            key={post.id}
            ref={(el) => {
              cardRefs.current[post.id] = el;
            }}
            className="group relative rounded-2xl border border-border bg-surface p-5 sm:p-6 shadow-xs transition-all duration-200 hover:border-primary/35 hover:shadow-md"
          >
            {/* Action menu for admin/owner */}
            {showActions && (
              <div className="absolute right-4 top-4 z-30" data-post-action={`post-${post.id}`}>
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    setOpenMenuFor(openMenuFor === post.id ? null : post.id);
                  }}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" || e.key === " ") {
                      e.preventDefault();
                      e.stopPropagation();
                      setOpenMenuFor(openMenuFor === post.id ? null : post.id);
                    }
                  }}
                  aria-haspopup="true"
                  aria-expanded={openMenuFor === post.id}
                  className="w-8 h-8 inline-flex items-center justify-center bg-muted/60 border border-border rounded-lg hover:bg-muted transition-colors pointer-events-auto cursor-pointer"
                  tabIndex={0}
                  role="button"
                  aria-label="More actions"
                  data-post-action={`post-${post.id}`}
                >
                  <MoreVertical className="w-4 h-4 text-muted-foreground" />
                </button>

                {openMenuFor === post.id && (
                  <div
                    onClick={(e) => e.stopPropagation()}
                    className="mt-2 w-36 bg-surface border border-border rounded-xl shadow-lg py-1 z-50 overflow-hidden"
                    style={{ position: "absolute", right: 0, top: "36px" }}
                    data-post-action={`post-${post.id}`}
                  >
                    <button
                      onClick={(e) => {
                        e.preventDefault();
                        e.stopPropagation();
                        if (onEdit) onEdit(post);
                        setOpenMenuFor(null);
                      }}
                      className="w-full flex items-center gap-2 px-4 py-2 text-xs font-medium text-foreground hover:bg-muted transition-colors"
                    >
                      <Edit3 className="w-3.5 h-3.5 text-primary" />
                      {t("qnaPage.edit")}
                    </button>

                    <div className="border-t border-border" />

                    <button
                      onClick={(e) => {
                        e.preventDefault();
                        e.stopPropagation();
                        if (onDelete) onDelete(post);
                        setOpenMenuFor(null);
                      }}
                      className="w-full flex items-center gap-2 px-4 py-2 text-xs font-medium text-error hover:bg-error-soft transition-colors"
                    >
                      <Trash2 className="w-3.5 h-3.5 text-error" />
                      {t("qnaPage.delete")}
                    </button>
                  </div>
                )}
              </div>
            )}

            <div className="flex flex-col sm:flex-row sm:items-stretch gap-4 sm:gap-5">
              {/* Left Metrics Column */}
              <div className="sm:w-28 shrink-0 flex sm:flex-col items-center sm:justify-center gap-3 sm:gap-2.5 sm:border-r sm:border-border/70 sm:pr-5">
                <div
                  className={`rounded-xl border px-3 py-2 text-center min-w-[88px] sm:w-full transition-colors ${
                    isResolved
                      ? "border-emerald-500/25 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400"
                      : hasComments
                      ? "border-primary/25 bg-primary-soft text-primary"
                      : "border-border bg-muted/40 text-text-muted"
                  }`}
                >
                  <div className="text-base sm:text-lg font-bold tabular-nums leading-none">
                    {post.commentCount ?? 0}
                  </div>
                  <div className="text-[11px] font-medium mt-1 truncate">
                    {t("qnaPage.answersCount")}
                  </div>
                </div>

                <div className="inline-flex items-center justify-center gap-1.5 text-xs text-text-muted tabular-nums">
                  <Eye className="w-3.5 h-3.5 shrink-0" />
                  <span>{post.viewCount ?? 0}</span>
                  <span>{t("qnaPage.viewsCount")}</span>
                </div>
              </div>

              {/* Right Content Column */}
              <div className="flex-1 min-w-0 flex flex-col justify-between">
                <div>
                  {/* Meta Row: Author + Time on Left, Status + Category on Right */}
                  <div className={`flex flex-wrap items-center justify-between gap-2 mb-2.5 ${showActions ? "pr-10" : ""}`}>
                    <div className="flex items-center gap-2 min-w-0">
                      {post.author?.avatarUrl ? (
                        <Image
                          src={post.author.avatarUrl}
                          alt={post.author.username ?? "avatar"}
                          width={24}
                          height={24}
                          className="w-6 h-6 rounded-full object-cover ring-1 ring-border shrink-0"
                        />
                      ) : (
                        <div className="w-6 h-6 rounded-full bg-primary text-white font-bold flex items-center justify-center text-[11px] shrink-0">
                          {(post.author?.username || "U").charAt(0).toUpperCase()}
                        </div>
                      )}
                      <span className="text-xs font-semibold text-foreground truncate">
                        {post.author?.username || "Khách"}
                      </span>
                      <span className="text-border">•</span>
                      <span className="text-xs text-text-muted whitespace-nowrap">
                        {(() => {
                          const date = parseDate(post.createdAt);
                          return date
                            ? formatDistanceToNow(date, { addSuffix: true, locale: dateLocale })
                            : t("time.justNow");
                        })()}
                      </span>
                    </div>

                    <div className="flex flex-wrap items-center gap-1.5">
                      {isResolved ? (
                        <span className="inline-flex items-center gap-1 rounded-full border border-emerald-500/20 bg-emerald-500/10 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-600 dark:text-emerald-400">
                          <CheckCircle2 className="w-3 h-3" />
                          <span>Đã giải quyết</span>
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 rounded-full border border-border bg-muted/50 px-2.5 py-0.5 text-[11px] font-medium text-text-muted">
                          <Clock className="w-3 h-3" />
                          <span>Chờ trả lời</span>
                        </span>
                      )}

                      {post.category?.name && (
                        <span className="inline-flex items-center gap-1 rounded-full border border-primary/20 bg-primary-soft px-2.5 py-0.5 text-[11px] font-semibold text-primary">
                          <TagIcon className="w-3 h-3" />
                          <span>{post.category.name}</span>
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Question Title */}
                  <Link
                    href={`/qna/${post.slug}`}
                    className="block text-base sm:text-lg font-bold text-foreground group-hover:text-primary transition-colors line-clamp-2 leading-snug"
                  >
                    {post.title}
                  </Link>

                  {/* Question Excerpt */}
                  {excerpt && (
                    <p className="mt-1.5 text-xs sm:text-sm text-text-muted line-clamp-2 leading-relaxed">
                      {excerpt}
                    </p>
                  )}
                </div>

                {/* Footer Row: Tags & Action Link */}
                <div className="mt-4 pt-3 border-t border-border/60 flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-1.5">
                    {post.tags && post.tags.length > 0 && post.tags.map((tag) => (
                      <span
                        key={tag}
                        className="inline-flex items-center rounded-full border border-border bg-muted/40 px-2.5 py-0.5 text-[11px] font-medium text-text-muted hover:text-foreground transition-colors"
                      >
                        #{tag}
                      </span>
                    ))}
                  </div>

                  <Link
                    href={`/qna/${post.slug}`}
                    className="ml-auto inline-flex items-center gap-1 text-xs font-semibold text-primary hover:underline group-hover:translate-x-0.5 transition-all"
                  >
                    <span>Xem chi tiết</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                </div>
              </div>
            </div>
          </div>
        );
      })}

      {/* Sentinel element for infinite scroll loading */}
      {hasMore && !loading && displayPosts.length > 0 && (
        <div id="qna-posts-sentinel" className="py-4 text-center">
          {loadingMore && (
            <div className="inline-flex items-center gap-2 text-xs font-medium text-gray-500 dark:text-gray-400">
              <div className="w-4 h-4 border-2 border-accent border-t-transparent rounded-full animate-spin" />
              <span>Đang tải thêm câu hỏi...</span>
            </div>
          )}
        </div>
      )}

      {/* Empty State */}
      {filtered.length === 0 && (
        <div className="rounded-2xl border border-border bg-surface p-10 text-center shadow-xs">
          <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl border border-primary/20 bg-primary-soft text-primary">
            <HelpCircle className="w-7 h-7" />
          </div>
          <h3 className="text-lg font-bold text-foreground mb-1">
            Không tìm thấy câu hỏi nào
          </h3>
          <p className="text-sm text-text-muted max-w-md mx-auto">
            {searchQuery || filterTag !== "all"
              ? "Thử thay đổi từ khóa tìm kiếm hoặc bỏ chọn các bộ lọc để thấy nhiều kết quả hơn."
              : t("qnaPage.emptyText")}
          </p>
        </div>
      )}
    </div>
  );
}
