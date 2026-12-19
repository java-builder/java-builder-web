"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowLeft, Lock } from "lucide-react";
import toast from "react-hot-toast";
import PostForm from "@/components/posts/PostForm";
import { categoryService } from "@/services/category.service";
import { CategoryDetailResponse, CategoryType } from "@/types/category";
import { postService } from "@/services/post.service";
import { CreatePostRequest, CreatePostResponse } from "@/types/post";
import { ApiResponse } from "@/types/api";
import { useAuth } from "@/contexts/AuthContext";
import AuthRequiredModal from "@/components/ui/auth-required-modal";
import { Button } from "@/components/ui/button";
import { authApi } from "@/services/auth.service";

export default function NewPostPage() {
  const [categories, setCategories] = useState<CategoryDetailResponse[] | null>(
    null
  );
  const router = useRouter();

  const { isAuthenticated, isLoading } = useAuth();
  const [showAuthModal, setShowAuthModal] = useState(false);
  const [checkedAuth, setCheckedAuth] = useState(false);

  useEffect(() => {
    let mounted = true;
    (async () => {
      try {
        const resp = await categoryService.getAll(CategoryType.POST);
        if (mounted) setCategories(resp?.data ?? []);
      } catch (e) {
        console.error("Failed to load categories", e);
        if (mounted) setCategories(null);
      }
    })();
    return () => {
      mounted = false;
    };
  }, []);

  useEffect(() => {
    const hasLocalToken =
      typeof window !== "undefined" && authApi.isAuthenticated();
    if (hasLocalToken) {
      setShowAuthModal(false);
      setCheckedAuth(true);
      return;
    }

    if (!isLoading) {
      setCheckedAuth(true);
      if (!isAuthenticated) {
        setShowAuthModal(true);
      } else {
        setShowAuthModal(false);
      }
    } else {
      setShowAuthModal(false);
    }
  }, [isLoading, isAuthenticated]);

  const localToken = typeof window !== "undefined" && authApi.isAuthenticated();
  const showForm = checkedAuth && (localToken || isAuthenticated);

  const handleCreate = async (data: CreatePostRequest) => {
    try {
      const resp = (await postService.create(
        data
      )) as ApiResponse<CreatePostResponse>;
      const created = resp?.data;
      const slug = created?.slug;
      toast.success("Đã đăng câu hỏi thành công!");
      router.push(slug ? `/qna/${slug}` : "/qna");
    } catch (e) {
      console.error("Create post failed", e);
      toast.error("Không thể đăng câu hỏi. Vui lòng thử lại.");
    }
  };

  return (
    <main className="min-h-screen bg-background pb-16">
      {/* Page Header */}
      <div className="border-b border-border bg-surface">
        <div className="mx-auto max-w-6xl px-4 py-6 sm:px-6 lg:px-8">
          <Link
            href="/qna"
            className="mb-3 inline-flex items-center gap-1.5 text-xs font-medium text-muted-foreground transition-colors hover:text-foreground"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>Quay lại Hỏi đáp</span>
          </Link>

          <h1 className="text-xl font-bold tracking-tight text-foreground sm:text-2xl">
            Đặt câu hỏi mới
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Mô tả rõ vấn đề kèm đoạn code mẫu hoặc log lỗi để nhận phân tích
            chính xác từ cộng đồng.
          </p>
        </div>
      </div>

      {/* Main Content */}
      <div className="mx-auto max-w-6xl px-4 pt-6 sm:px-6 lg:px-8">
        {!checkedAuth ? (
          <div className="rounded-xl border border-border bg-surface p-8 text-center">
            <p className="text-sm text-muted-foreground">
              Đang kiểm tra trạng thái đăng nhập...
            </p>
          </div>
        ) : showForm ? (
          <PostForm categories={categories} onSubmit={handleCreate} />
        ) : (
          <div className="mx-auto max-w-md rounded-2xl border border-border bg-surface p-8 text-center">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl border border-border bg-muted/50 text-muted-foreground">
              <Lock className="h-5 w-5" />
            </div>
            <h2 className="mt-4 text-base font-bold text-foreground">
              Yêu cầu đăng nhập
            </h2>
            <p className="mt-1.5 text-sm text-muted-foreground">
              Bạn cần đăng nhập để đặt câu hỏi với cộng đồng JavaBuilder.
            </p>
            <div className="mt-5 flex items-center justify-center gap-2.5">
              <Button asChild size="sm">
                <Link href="/login">Đăng nhập</Link>
              </Button>
              <Button asChild variant="outline" size="sm">
                <Link href="/qna">Quay lại</Link>
              </Button>
            </div>
          </div>
        )}
      </div>

      <AuthRequiredModal
        isOpen={showAuthModal}
        onClose={() => setShowAuthModal(false)}
      />
    </main>
  );
}
