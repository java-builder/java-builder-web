import Link from "next/link";
import { SearchX, Home, BookOpen } from "lucide-react";

export default function NotFound() {
  return (
    <div className="min-h-[70vh] flex items-center justify-center px-4 py-16 bg-background text-foreground">
      <div className="w-full max-w-md rounded-2xl border border-border bg-surface p-6 sm:p-8 text-center shadow-sm space-y-5">
        <div className="w-14 h-14 mx-auto rounded-2xl bg-primary-soft dark:bg-primary/15 border border-primary/25 flex items-center justify-center text-primary">
          <SearchX className="w-7 h-7" />
        </div>

        <div className="space-y-2">
          <span className="inline-block text-xs font-bold uppercase tracking-widest text-primary">
            404 • Không tìm thấy trang
          </span>
          <h1 className="text-xl sm:text-2xl font-extrabold tracking-tight text-foreground">
            Trang không tồn tại
          </h1>
          <p className="text-sm text-muted-foreground leading-relaxed">
            Đường dẫn bạn truy cập có thể đã bị di chuyển hoặc không còn tồn tại trên JavaBuilder.
          </p>
        </div>

        <div className="flex flex-wrap items-center justify-center gap-3 pt-1">
          <Link
            href="/"
            className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-full text-sm font-semibold bg-primary text-primary-foreground hover:bg-primary-hover transition-colors"
          >
            <Home className="w-4 h-4" />
            <span>Về trang chủ</span>
          </Link>

          <Link
            href="/courses"
            className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-full text-sm font-semibold bg-background border border-border text-foreground hover:bg-muted transition-colors"
          >
            <BookOpen className="w-4 h-4" />
            <span>Xem khóa học</span>
          </Link>
        </div>
      </div>
    </div>
  );
}
