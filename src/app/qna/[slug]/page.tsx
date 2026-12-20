"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import toast from "react-hot-toast";
import {
  ArrowLeft,
  Calendar,
  Check,
  CheckCircle2,
  ChevronRight,
  Clock,
  Eye,
  Hash,
  MessageSquare,
  Pencil,
  Plus,
  Share2,
  Tag,
} from "lucide-react";
import { postService } from "@/services/post.service";
import { useComments } from "@/hooks/useComments";
import { useCurrentUser } from "@/hooks/useCurrentUser";
import CommentList from "@/components/blogs/CommentList";
import PublicMarkdownRenderer from "@/components/blogs/PublicMarkdownRenderer";
import { PostDetail } from "@/types/post";
import { formatDateTime, formatRelativeTime } from "@/utils/dateUtils";

export default function PostDetailPage() {
  const params = useParams();
  const slug = params?.slug as string;
  const { data: currentUser } = useCurrentUser();

  const [post, setPost] = useState<PostDetail | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [copiedLink, setCopiedLink] = useState(false);

  const {
    comments,
    isLoading: isLoadingComments,
    addComment,
    replyToComment,
    deleteComment,
    loadReplies,
    loadMoreComments,
    hasMore,
  } = useComments(post?.id || "", "POST");

  useEffect(() => {
    const fetchPost = async () => {
      if (!slug) return;
      setIsLoading(true);
      setError(null);
      try {
        const data = await postService.getBySlug(slug);
        setPost(data);
      } catch (e) {
        console.error("Failed to load post by slug", e);
        setError("Không thể tải bài viết. Vui lòng thử lại sau.");
      } finally {
        setIsLoading(false);
      }
    };
    fetchPost();
  }, [slug]);

  const handleShare = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopiedLink(true);
      toast.success("Đã sao chép liên kết bài viết");
      setTimeout(() => setCopiedLink(false), 2000);
    } catch {
      toast.error("Không thể sao chép liên kết");
    }
  };

  const scrollToDiscussion = () => {
    document.getElementById("discussion")?.scrollIntoView({ behavior: "smooth" });
  };

  if (isLoading) {
    return (
      <main className="min-h-screen bg-background pb-16">
        <div className="border-b border-border bg-surface">
          <div className="mx-auto max-w-7xl px-4 py-4 sm:px-6 lg:px-8">
            <div className="h-4 w-52 rounded bg-muted animate-pulse" />
          </div>
        </div>
        <div className="mx-auto max-w-7xl px-4 pt-6 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
            <div className="lg:col-span-8 xl:col-span-9 space-y-6">
              <div className="rounded-2xl border border-border bg-surface p-6 sm:p-8 space-y-5 animate-pulse">
                <div className="flex gap-2">
                  <div className="h-6 w-24 rounded-full bg-muted" />
                  <div className="h-6 w-28 rounded-full bg-muted" />
                </div>
                <div className="h-8 w-4/5 rounded-lg bg-muted" />
                <div className="flex items-center gap-3 py-4 border-y border-border">
                  <div className="h-10 w-10 rounded-full bg-muted" />
                  <div className="space-y-2 flex-1">
                    <div className="h-3.5 w-36 rounded bg-muted" />
                    <div className="h-3 w-52 rounded bg-muted" />
                  </div>
                </div>
                <div className="space-y-3">
                  <div className="h-4 w-full rounded bg-muted" />
                  <div className="h-4 w-11/12 rounded bg-muted" />
                  <div className="h-4 w-4/5 rounded bg-muted" />
                  <div className="h-32 w-full rounded-xl bg-muted" />
                </div>
              </div>
            </div>
            <div className="hidden lg:block lg:col-span-4 xl:col-span-3 space-y-4">
              <div className="h-56 rounded-2xl border border-border bg-surface animate-pulse" />
              <div className="h-40 rounded-2xl border border-border bg-surface animate-pulse" />
            </div>
          </div>
        </div>
      </main>
    );
  }

  if (error || !post) {
    return (
      <main className="min-h-screen bg-background">
        <div className="mx-auto max-w-3xl px-4 py-20 sm:px-6">
          <div className="rounded-2xl border border-border bg-surface p-10 text-center shadow-2xs">
            <h1 className="text-xl font-bold text-foreground mb-2">
              Không tìm thấy bài viết
            </h1>
            <p className="text-sm text-muted-foreground mb-6">
              {error || "Bài viết này không tồn tại hoặc đã bị gỡ bỏ."}
            </p>
            <Link
              href="/qna"
              className="inline-flex items-center gap-2 px-5 py-2.5 bg-primary text-white text-sm font-semibold rounded-full hover:bg-primary/90 transition-colors"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Quay lại Cộng đồng Hỏi đáp</span>
            </Link>
          </div>
        </div>
      </main>
    );
  }

  const isAuthor = Boolean(currentUser?.id && post.author?.userId && currentUser.id === post.author.userId);
  const totalComments = Math.max(post.commentCount ?? 0, comments.length);

  return (
    <main className="min-h-screen bg-background pb-16">
      {/* Top Breadcrumb Bar */}
      <div className="border-b border-border bg-surface/90 backdrop-blur-xs">
        <div className="mx-auto max-w-7xl px-4 py-3.5 sm:px-6 lg:px-8 flex flex-wrap items-center justify-between gap-3">
          <nav className="flex items-center gap-1.5 text-xs text-muted-foreground min-w-0">
            <Link
              href="/qna"
              className="inline-flex items-center gap-1.5 font-semibold text-muted-foreground hover:text-foreground transition-colors shrink-0"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Cộng đồng Hỏi đáp</span>
            </Link>
            {post.category?.name && (
              <>
                <ChevronRight className="w-3.5 h-3.5 shrink-0 opacity-60" />
                <span className="font-medium text-foreground truncate">
                  {post.category.name}
                </span>
              </>
            )}
          </nav>

          <div className="flex items-center gap-2 shrink-0">
            {isAuthor && (
              <Link
                href={`/qna/edit/${post.slug}`}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full border border-border bg-background hover:bg-muted text-xs font-semibold text-foreground transition-colors"
              >
                <Pencil className="w-3.5 h-3.5" />
                <span>Chỉnh sửa</span>
              </Link>
            )}
            <button
              type="button"
              onClick={handleShare}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full border border-border bg-background hover:bg-muted text-xs font-semibold text-foreground transition-colors cursor-pointer"
            >
              {copiedLink ? (
                <>
                  <Check className="w-3.5 h-3.5 text-emerald-500" />
                  <span className="text-emerald-600 dark:text-emerald-400">Đã sao chép</span>
                </>
              ) : (
                <>
                  <Share2 className="w-3.5 h-3.5" />
                  <span>Chia sẻ</span>
                </>
              )}
            </button>
          </div>
        </div>
      </div>

      {/* Main 2-Column Community Layout */}
      <div className="mx-auto max-w-7xl px-4 pt-6 sm:px-6 sm:pt-8 lg:px-8">
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 items-start">
          {/* Left Main Content */}
          <div className="lg:col-span-8 xl:col-span-9 space-y-6 min-w-0">
            {/* Question / Post Card */}
            <article className="rounded-2xl border border-border bg-surface shadow-2xs overflow-hidden">
              <div className="p-5 sm:p-8">
                {/* Status + Category Badges */}
                <div className="flex flex-wrap items-center gap-2 mb-4">
                  {post.isSolved ? (
                    <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20">
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      <span>Đã giải quyết</span>
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-amber-500/10 text-amber-600 dark:text-amber-400 border border-amber-500/20">
                      <Clock className="w-3.5 h-3.5" />
                      <span>Đang thảo luận</span>
                    </span>
                  )}

                  {post.category?.name && (
                    <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-primary/10 text-primary border border-primary/20">
                      <Tag className="w-3.5 h-3.5" />
                      <span>{post.category.name}</span>
                    </span>
                  )}
                </div>

                {/* Title */}
                <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-foreground leading-snug">
                  {post.title}
                </h1>

                {/* Author Row */}
                <div className="mt-5 pb-5 border-b border-border flex flex-wrap items-center justify-between gap-4">
                  <div className="flex items-center gap-3 min-w-0">
                    {post.author?.avatarUrl ? (
                      <Image
                        src={post.author.avatarUrl}
                        alt={post.author.username ?? "avatar"}
                        width={42}
                        height={42}
                        unoptimized
                        className="w-10 h-10 rounded-full object-cover ring-2 ring-border shrink-0"
                      />
                    ) : (
                      <div className="w-10 h-10 rounded-full bg-primary/10 text-primary border border-primary/20 font-bold flex items-center justify-center text-sm shrink-0">
                        {post.author?.username?.charAt(0)?.toUpperCase() || "U"}
                      </div>
                    )}
                    <div className="min-w-0">
                      <div className="font-bold text-sm text-foreground truncate">
                        {post.author?.username || "JavaBuilder User"}
                      </div>
                      <div className="flex items-center gap-2 text-xs text-muted-foreground mt-0.5 flex-wrap">
                        <span>Đăng {formatRelativeTime(post.createdAt) || formatDateTime(post.createdAt)}</span>
                        <span className="opacity-40">•</span>
                        <span>{formatDateTime(post.createdAt)}</span>
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-4 text-xs font-medium text-muted-foreground">
                    <span className="inline-flex items-center gap-1.5 tabular-nums">
                      <Eye className="w-4 h-4 text-muted-foreground/70" />
                      <span>{post.viewCount ?? 0}</span>
                    </span>
                    <button
                      type="button"
                      onClick={scrollToDiscussion}
                      className="inline-flex items-center gap-1.5 tabular-nums hover:text-foreground transition-colors cursor-pointer"
                    >
                      <MessageSquare className="w-4 h-4 text-muted-foreground/70" />
                      <span>{totalComments}</span>
                    </button>
                  </div>
                </div>

                {/* Thumbnail */}
                {post.thumbnailUrl && (
                  <div className="mt-6">
                    <div className="aspect-[16/9] w-full overflow-hidden relative bg-muted rounded-xl border border-border">
                      <Image
                        src={post.thumbnailUrl}
                        alt={post.title}
                        fill
                        unoptimized
                        sizes="(max-width: 768px) 100vw, 850px"
                        className="object-cover"
                      />
                    </div>
                  </div>
                )}

                {/* Markdown Content */}
                <div className="mt-6 w-full">
                  <PublicMarkdownRenderer
                    content={post.content}
                    className="max-w-full break-words"
                  />
                </div>

                {/* Tags & Bottom Bar */}
                <div className="mt-8 pt-5 border-t border-border flex flex-wrap items-center justify-between gap-4">
                  <div className="flex flex-wrap items-center gap-2">
                    {post.tags && post.tags.length > 0 ? (
                      post.tags.map((tag) => (
                        <span
                          key={tag}
                          className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-medium bg-muted text-muted-foreground border border-border/60"
                        >
                          <Hash className="w-3 h-3 opacity-70" />
                          <span>{tag}</span>
                        </span>
                      ))
                    ) : (
                      <span className="text-xs text-muted-foreground">
                        JavaBuilder Q&amp;A Community
                      </span>
                    )}
                  </div>

                  <button
                    type="button"
                    onClick={scrollToDiscussion}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-primary/10 hover:bg-primary/15 text-primary text-xs font-bold transition-colors cursor-pointer"
                  >
                    <MessageSquare className="w-3.5 h-3.5" />
                    <span>Tham gia thảo luận</span>
                  </button>
                </div>
              </div>
            </article>

            {/* Discussion / Answers Section */}
            <section
              id="discussion"
              className="rounded-2xl border border-border bg-surface shadow-2xs p-5 sm:p-8 scroll-mt-24"
            >
              <div className="flex items-center justify-between gap-3 mb-6 pb-4 border-b border-border">
                <div className="flex items-center gap-2.5">
                  <div className="p-2 rounded-xl bg-primary/10 text-primary">
                    <MessageSquare className="w-4 h-4" />
                  </div>
                  <div>
                    <h2 className="text-base font-bold text-foreground flex items-center gap-2">
                      <span>Thảo luận &amp; Câu trả lời</span>
                      <span className="px-2 py-0.5 rounded-full text-xs font-semibold bg-muted text-muted-foreground tabular-nums">
                        {totalComments}
                      </span>
                    </h2>
                    <p className="text-xs text-muted-foreground mt-0.5">
                      Chia sẻ góc nhìn, giải pháp hoặc kinh nghiệm thực tế của bạn
                    </p>
                  </div>
                </div>
              </div>

              <CommentList
                comments={comments}
                onAddComment={async (c: string) => await addComment(c)}
                onReplyComment={async (id: string, content: string) =>
                  await replyToComment(id, content)
                }
                onDeleteComment={async (id: string) => await deleteComment(id)}
                onLoadReplies={loadReplies}
                onLoadMore={loadMoreComments}
                isLoading={isLoadingComments}
                isSubmitting={false}
                hasMore={hasMore}
              />
            </section>
          </div>

          {/* Right Sticky Sidebar */}
          <aside className="lg:col-span-4 xl:col-span-3 space-y-5 lg:sticky lg:top-24">
            {/* Post Metadata Card */}
            <div className="rounded-2xl border border-border bg-surface p-5 shadow-2xs space-y-4">
              <h3 className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
                Thông tin thảo luận
              </h3>

              <div className="flex items-center gap-3">
                {post.author?.avatarUrl ? (
                  <Image
                    src={post.author.avatarUrl}
                    alt={post.author.username ?? "avatar"}
                    width={40}
                    height={40}
                    unoptimized
                    className="w-10 h-10 rounded-full object-cover ring-2 ring-border shrink-0"
                  />
                ) : (
                  <div className="w-10 h-10 rounded-full bg-primary/10 text-primary border border-primary/20 font-bold flex items-center justify-center text-sm shrink-0">
                    {post.author?.username?.charAt(0)?.toUpperCase() || "U"}
                  </div>
                )}
                <div className="min-w-0">
                  <div className="text-sm font-bold text-foreground truncate">
                    {post.author?.username || "JavaBuilder User"}
                  </div>
                  <div className="text-xs text-muted-foreground">Tác giả bài viết</div>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2.5 pt-3 border-t border-border">
                <div className="rounded-xl bg-muted/50 border border-border/60 p-3">
                  <div className="text-[11px] text-muted-foreground">Lượt xem</div>
                  <div className="text-base font-bold text-foreground tabular-nums mt-0.5">
                    {post.viewCount ?? 0}
                  </div>
                </div>
                <div className="rounded-xl bg-muted/50 border border-border/60 p-3">
                  <div className="text-[11px] text-muted-foreground">Thảo luận</div>
                  <div className="text-base font-bold text-foreground tabular-nums mt-0.5">
                    {totalComments}
                  </div>
                </div>
              </div>

              <div className="space-y-2 pt-3 border-t border-border text-xs text-muted-foreground">
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5">
                    <Calendar className="w-3.5 h-3.5" />
                    <span>Ngày đăng</span>
                  </span>
                  <span className="font-medium text-foreground">
                    {formatDateTime(post.createdAt)}
                  </span>
                </div>
                {post.category?.name && (
                  <div className="flex items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1.5">
                      <Tag className="w-3.5 h-3.5" />
                      <span>Chuyên mục</span>
                    </span>
                    <span className="font-semibold text-primary truncate max-w-[140px]">
                      {post.category.name}
                    </span>
                  </div>
                )}
              </div>
            </div>

            {/* Community CTA Card */}
            <div className="rounded-2xl border border-border bg-surface p-5 shadow-2xs space-y-3">
              <h3 className="text-sm font-bold text-foreground">
                Bạn có câu hỏi kỹ thuật?
              </h3>
              <p className="text-xs leading-relaxed text-muted-foreground">
                Đặt câu hỏi kèm đoạn code hoặc log lỗi để nhận phân tích thực chiến từ cộng đồng JavaBuilder.
              </p>
              <Link
                href="/qna/new"
                className="w-full inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl bg-primary hover:bg-primary/90 text-white text-xs font-bold transition-colors shadow-2xs"
              >
                <Plus className="w-4 h-4 stroke-[2.5]" />
                <span>Đặt câu hỏi mới</span>
              </Link>
              <Link
                href="/qna"
                className="w-full inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl border border-border bg-background hover:bg-muted text-xs font-semibold text-foreground transition-colors"
              >
                <span>Xem tất cả thảo luận</span>
              </Link>
            </div>
          </aside>
        </div>
      </div>
    </main>
  );
}
