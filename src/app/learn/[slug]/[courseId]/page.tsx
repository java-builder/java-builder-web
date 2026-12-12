"use client";

import { useState, useEffect, useCallback, useRef, useMemo } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import { courseApi, lessonApi } from "@/services/course.service";
import { enrollmentApi } from "@/services/enrollment.service";
import toast from "react-hot-toast";
import {
  CourseDetailResponse,
  LessonDetailResponse,
  ChapterDetailResponse,
} from "@/types/course";
import { useCurrentUser } from "@/hooks/useCurrentUser";
import { useAuth } from "@/contexts/AuthContext";
import { LearnSidebar, LearnHeader, LessonContent } from "@/components/learn";
import { API } from "@/api/api";
import { Check, Lock, ShoppingBag, UserPlus } from "lucide-react";

export default function LearnCoursePage() {
  const params = useParams();
  const router = useRouter();
  const courseId = params?.courseId as string;
  const slug = params?.slug as string;
  const { isAuthenticated, isLoading: authLoading } = useAuth();
  const { data: currentUser, isLoading: userLoading } = useCurrentUser();

  const [course, setCourse] = useState<CourseDetailResponse | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [accessDenied, setAccessDenied] = useState(false);
  const [isEnrollingFree, setIsEnrollingFree] = useState(false);
  const [isLessonLocked, setIsLessonLocked] = useState(false);

  const [currentLesson, setCurrentLesson] =
    useState<LessonDetailResponse | null>(null);
  const [currentChapter, setCurrentChapter] =
    useState<ChapterDetailResponse | null>(null);
  const [chapterLessons, setChapterLessons] = useState<
    Record<string, LessonDetailResponse[]>
  >({});
  const [expandedChapters, setExpandedChapters] = useState<Set<string>>(
    new Set()
  );
  const [loadingChapters, setLoadingChapters] = useState<Set<string>>(
    new Set()
  );
  const [isLoadingLesson, setIsLoadingLesson] = useState(false);

  const [initialTime, setInitialTime] = useState<number>(0);
  const currentTimeRef = useRef<number>(0);
  const lastSavedTimeRef = useRef<number>(0);
  const isCompletedRef = useRef<boolean>(false);
  const saveIntervalRef = useRef<NodeJS.Timeout | null>(null);
  const fetchedCourseIdRef = useRef<string | null>(null);

  const loadChapterLessons = useCallback(
    async (chapterId: string, selectFirst = false) => {
      if (chapterLessons[chapterId]) {
        if (selectFirst && chapterLessons[chapterId].length > 0) {
          const firstLesson = chapterLessons[chapterId][0];
          const lessonDetail = await lessonApi.getById(firstLesson.id);
          if (lessonDetail.data) {
            setCurrentLesson(lessonDetail.data);
          }
        }
        return;
      }

      setLoadingChapters((prev) => new Set(prev).add(chapterId));
      try {
        const response = await lessonApi.getByChapterId(chapterId);
        if (response.data) {
          setChapterLessons((prev) => ({
            ...prev,
            [chapterId]: response.data || [],
          }));

          if (selectFirst && response.data?.length) {
            const lessonDetail = await lessonApi.getById(response.data[0].id);
            if (lessonDetail.data) {
              setCurrentLesson(lessonDetail.data);
            }
          }
        }
      } finally {
        setLoadingChapters((prev) => {
          const newSet = new Set(prev);
          newSet.delete(chapterId);
          return newSet;
        });
      }
    },
    [chapterLessons]
  );

  const initializeCourse = useCallback(async () => {
    if (!courseId || authLoading || (isAuthenticated && userLoading)) return;

    if (!isAuthenticated || !currentUser) {
      router.push(`/courses/${slug}`);
      return;
    }

    if (fetchedCourseIdRef.current === courseId) return;
    fetchedCourseIdRef.current = courseId;

    try {
      setIsLoading(true);
      const courseResult = await courseApi.getById(courseId);

      if (courseResult.code !== 200 || !courseResult.data) {
        router.push(`/courses/${slug}`);
        return;
      }

      const courseData = courseResult.data;
      setCourse(courseData);

      const isFreeCourse = !courseData.price || courseData.price === 0;
      const canFullAccess = Boolean(
        courseData.isEnrolled || courseData.isPremiumUser
      );

      if (canFullAccess) {
        if (courseData.chapters?.length) {
          const firstChapter = courseData.chapters[0];
          setExpandedChapters(new Set([firstChapter.id]));
          setCurrentChapter(firstChapter);
          await loadChapterLessons(firstChapter.id, true);
        }
        return;
      }

      // Free courses require enrolling first (like Udemy) so progress and certificates are tracked
      if (isFreeCourse) {
        setAccessDenied(true);
        return;
      }

      // Paid course without enrollment/premium: allow entry if any lesson has isFreePreview
      const chapters = courseData.chapters || [];
      if (chapters.length === 0) {
        setAccessDenied(true);
        return;
      }

      const lessonsMap: Record<string, LessonDetailResponse[]> = {};
      let previewChapter: ChapterDetailResponse | null = null;
      let previewLesson: LessonDetailResponse | null = null;

      const firstRes = await lessonApi.getByChapterId(chapters[0].id);
      const firstLessons = firstRes.data || [];
      lessonsMap[chapters[0].id] = firstLessons;
      const firstPreview = firstLessons.find((l) => Boolean(l.isFreePreview));
      if (firstPreview) {
        previewChapter = chapters[0];
        previewLesson = firstPreview;
      } else if (chapters.length > 1) {
        const restResults = await Promise.all(
          chapters.slice(1).map(async (ch) => {
            try {
              const res = await lessonApi.getByChapterId(ch.id);
              return { chapter: ch, lessons: res.data || [] };
            } catch {
              return { chapter: ch, lessons: [] as LessonDetailResponse[] };
            }
          })
        );
        for (const item of restResults) {
          lessonsMap[item.chapter.id] = item.lessons;
          if (!previewLesson) {
            const found = item.lessons.find((l) => Boolean(l.isFreePreview));
            if (found) {
              previewChapter = item.chapter;
              previewLesson = found;
            }
          }
        }
      }

      setChapterLessons((prev) => ({ ...prev, ...lessonsMap }));

      if (!previewChapter || !previewLesson) {
        setAccessDenied(true);
        return;
      }

      setExpandedChapters(new Set([previewChapter.id]));
      setCurrentChapter(previewChapter);
      const previewDetail = await lessonApi.getById(previewLesson.id);
      if (previewDetail.data) {
        setCurrentLesson(previewDetail.data);
        setIsLessonLocked(false);
      } else {
        setCurrentLesson(previewLesson);
        setIsLessonLocked(true);
      }
    } catch (error) {
      console.error("Failed to initialize course:", error);
      router.push(`/courses/${slug}`);
    } finally {
      setIsLoading(false);
    }
  }, [
    courseId,
    slug,
    currentUser,
    userLoading,
    isAuthenticated,
    authLoading,
    router,
    loadChapterLessons,
  ]);

  useEffect(() => {
    initializeCourse();
  }, [initializeCourse]);

  const saveProgress = useCallback(async () => {
    if (!currentLesson || currentTimeRef.current === lastSavedTimeRef.current)
      return;
    try {
      await lessonApi.updateProgress({
        lessonId: currentLesson.id,
        watchedSeconds: currentTimeRef.current,
      });
      lastSavedTimeRef.current = currentTimeRef.current;
    } catch {
      /* Silent */
    }
  }, [currentLesson]);

  useEffect(() => {
    if (currentLesson?.videoUrl) {
      saveIntervalRef.current = setInterval(saveProgress, 60000);
    }
    return () => {
      if (saveIntervalRef.current) clearInterval(saveIntervalRef.current);
      saveProgress();
    };
  }, [currentLesson, saveProgress]);

  useEffect(() => {
    const handleBeforeUnload = () => {
      if (currentLesson && currentTimeRef.current > 0) {
        navigator.sendBeacon(
          API.LESSON_PROGRESS,
          JSON.stringify({
            lessonId: currentLesson.id,
            watchedSeconds: currentTimeRef.current,
          })
        );
      }
    };
    window.addEventListener("beforeunload", handleBeforeUnload);
    return () => window.removeEventListener("beforeunload", handleBeforeUnload);
  }, [currentLesson]);

  const handleTimeUpdate = useCallback(
    (time: number, duration: number) => {
      currentTimeRef.current = time;
      if (!isCompletedRef.current && duration > 0 && time >= duration * 0.9) {
        isCompletedRef.current = true;
        if (currentLesson) {
          lessonApi
            .updateProgress({
              lessonId: currentLesson.id,
              watchedSeconds: time,
              completed: true,
            })
            .then(() => {
              setChapterLessons((prev) => {
                const updated = { ...prev };
                for (const chapterId in updated) {
                  updated[chapterId] = updated[chapterId].map((lesson) =>
                    lesson.id === currentLesson.id
                      ? { ...lesson, completed: true }
                      : lesson
                  );
                }
                return updated;
              });
            })
            .catch(() => {});
        }
      }
    },
    [currentLesson]
  );

  const toggleChapter = useCallback(
    async (chapter: ChapterDetailResponse) => {
      setExpandedChapters((prev) => {
        const newExpanded = new Set(prev);
        if (newExpanded.has(chapter.id)) {
          newExpanded.delete(chapter.id);
        } else {
          newExpanded.add(chapter.id);
          if (!chapterLessons[chapter.id]) {
            loadChapterLessons(chapter.id);
          }
        }
        return newExpanded;
      });
    },
    [chapterLessons, loadChapterLessons]
  );

  const resetProgressTracking = useCallback(() => {
    setInitialTime(0);
    currentTimeRef.current = 0;
    lastSavedTimeRef.current = 0;
    isCompletedRef.current = false;
  }, []);

  const hasFullAccess = useMemo(() => {
    if (!course) return false;
    return Boolean(course.isEnrolled || course.isPremiumUser);
  }, [course]);

  const handleEnrollFreeCourse = useCallback(async () => {
    if (!course || isEnrollingFree) return;
    setIsEnrollingFree(true);
    try {
      await enrollmentApi.enrollFreeCourse(course.id);
      toast.success("Đăng ký khóa học thành công!");
      setCourse((prev) => (prev ? { ...prev, isEnrolled: true } : prev));
      setAccessDenied(false);
      if (course.chapters?.length) {
        const firstChapter = course.chapters[0];
        setExpandedChapters(new Set([firstChapter.id]));
        setCurrentChapter(firstChapter);
        await loadChapterLessons(firstChapter.id, true);
      }
    } catch {
      toast.error("Không thể đăng ký khóa học. Vui lòng thử lại.");
    } finally {
      setIsEnrollingFree(false);
    }
  }, [course, isEnrollingFree, loadChapterLessons]);

  const openLesson = useCallback(
    async (lesson: LessonDetailResponse, chapter: ChapterDetailResponse) => {
      await saveProgress();
      setCurrentChapter(chapter);
      resetProgressTracking();

      if (!hasFullAccess && !lesson.isFreePreview) {
        setCurrentLesson(lesson);
        setIsLessonLocked(true);
        setIsLoadingLesson(false);
        return;
      }

      setIsLoadingLesson(true);
      try {
        const response = await lessonApi.getById(lesson.id);
        if (response.data) {
          setCurrentLesson(response.data);
          setIsLessonLocked(false);
        }
      } catch {
        setCurrentLesson(lesson);
        setIsLessonLocked(true);
      } finally {
        setIsLoadingLesson(false);
      }
    },
    [hasFullAccess, saveProgress, resetProgressTracking]
  );

  const selectLesson = useCallback(
    async (lesson: LessonDetailResponse, chapter: ChapterDetailResponse) => {
      if (currentLesson?.id === lesson.id) return;

      await openLesson(lesson, chapter);

      if (window.innerWidth < 1024) {
        setSidebarOpen(false);
      }
    },
    [currentLesson?.id, openLesson]
  );

  const allLessons = useMemo(() => {
    if (!course?.chapters) return [];
    const all: {
      lesson: LessonDetailResponse;
      chapter: ChapterDetailResponse;
    }[] = [];
    course.chapters.forEach((chapter) => {
      (chapterLessons[chapter.id] || []).forEach((lesson) =>
        all.push({ lesson, chapter })
      );
    });
    return all;
  }, [course?.chapters, chapterLessons]);

  const currentLessonIndex = useMemo(() => {
    if (!currentLesson) return -1;
    return allLessons.findIndex((item) => item.lesson.id === currentLesson.id);
  }, [allLessons, currentLesson]);

  const totalLessons = useMemo(() => allLessons.length, [allLessons]);
  const completedCount = useMemo(
    () => allLessons.filter((item) => item.lesson.completed).length,
    [allLessons]
  );

  const navigateLesson = useCallback(
    async (direction: "next" | "prev") => {
      if (currentLessonIndex === -1) return;

      const newIndex =
        direction === "next" ? currentLessonIndex + 1 : currentLessonIndex - 1;

      if (newIndex >= 0 && newIndex < allLessons.length) {
        const { lesson, chapter } = allLessons[newIndex];
        await openLesson(lesson, chapter);

        if (!expandedChapters.has(chapter.id)) {
          setExpandedChapters((prev) => new Set(prev).add(chapter.id));
        }
      }
    },
    [currentLessonIndex, allLessons, openLesson, expandedChapters]
  );

  const canPrev = currentLessonIndex > 0;
  const canNext =
    currentLessonIndex >= 0 && currentLessonIndex < allLessons.length - 1;

  const handleCloseSidebar = useCallback(() => setSidebarOpen(false), []);
  const handleToggleSidebar = useCallback(
    () => setSidebarOpen((prev) => !prev),
    []
  );
  const handlePrev = useCallback(
    () => navigateLesson("prev"),
    [navigateLesson]
  );
  const handleNext = useCallback(
    () => navigateLesson("next"),
    [navigateLesson]
  );

  if (isLoading || userLoading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-11 w-11 border-2 border-primary border-t-transparent mx-auto mb-3" />
          <p className="text-sm font-medium text-text-muted">
            Đang tải khóa học...
          </p>
        </div>
      </div>
    );
  }

  if (!course) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <p className="text-text-muted mb-4">Không tìm thấy khóa học</p>
          <Link
            href="/my-courses"
            className="text-primary font-semibold hover:underline"
          >
            Quay lại khóa học của tôi
          </Link>
        </div>
      </div>
    );
  }

  if (accessDenied) {
    const isFree = !course.price || course.price === 0;
    return (
      <div className="min-h-screen bg-background flex items-center justify-center p-4">
        <div className="max-w-xl w-full bg-surface rounded-2xl border border-border shadow-xl p-8 text-center">
          <div
            className={`inline-flex items-center justify-center w-16 h-16 rounded-2xl mb-6 border ${
              isFree
                ? "bg-success/10 text-success border-success/20"
                : "bg-primary-soft text-primary border-primary/20"
            }`}
          >
            {isFree ? (
              <UserPlus className="w-8 h-8" />
            ) : (
              <Lock className="w-8 h-8" />
            )}
          </div>

          <h1 className="text-2xl font-bold text-foreground mb-3">
            {isFree ? "Tham gia khóa học miễn phí" : "Nội dung này đã được khóa"}
          </h1>

          <p className="text-text-muted mb-6 text-sm sm:text-base leading-relaxed">
            Để bắt đầu học khóa &quot;
            <span className="font-semibold text-foreground">{course.title}</span>
            &quot;, vui lòng{" "}
            {isFree ? "đăng ký tham gia khóa học" : "đăng ký mua khóa học"} để
            mở khóa toàn bộ hệ thống bài giảng video, bài tập thực hành và nhận
            hỗ trợ từ giảng viên.
          </p>

          {course.thumbnailUrl && (
            <div className="mb-6 rounded-2xl overflow-hidden relative w-full aspect-video border border-border bg-background">
              <Image
                src={course.thumbnailUrl}
                alt={course.title}
                fill
                className="object-contain"
                sizes="(max-width: 512px) 100vw, 512px"
              />
            </div>
          )}

          <div className="flex flex-col sm:flex-row gap-3 justify-center items-center">
            {isFree ? (
              <>
                <button
                  type="button"
                  onClick={handleEnrollFreeCourse}
                  disabled={isEnrollingFree}
                  className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-8 py-3 font-semibold rounded-full transition-all text-sm cursor-pointer shadow-sm hover:shadow active:scale-95 bg-primary hover:bg-primary-hover text-white disabled:opacity-60 disabled:cursor-not-allowed"
                >
                  <UserPlus className="w-4 h-4" />
                  <span>
                    {isEnrollingFree
                      ? "Đang đăng ký..."
                      : "Tham gia khóa học miễn phí"}
                  </span>
                </button>
                <Link
                  href={`/courses/${slug}`}
                  className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3 font-semibold rounded-full transition-all text-sm border border-border bg-background hover:bg-muted text-foreground"
                >
                  <span>Xem chi tiết khóa học</span>
                </Link>
              </>
            ) : (
              <Link
                href={`/courses/${slug}`}
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-8 py-3 font-semibold rounded-full transition-all text-sm cursor-pointer shadow-sm hover:shadow active:scale-95 bg-primary hover:bg-primary-hover text-white"
              >
                <ShoppingBag className="w-4 h-4" />
                <span>Mua khóa học để truy cập</span>
              </Link>
            )}
          </div>

          <div className="mt-8 pt-6 border-t border-border flex flex-col sm:flex-row items-center justify-center gap-4 sm:gap-6 text-xs font-semibold text-text-muted">
            <div className="flex items-center gap-1.5">
              <Check className="w-4 h-4 text-primary" />
              <span>Sở hữu trọn đời</span>
            </div>
            <div className="flex items-center gap-1.5">
              <Check className="w-4 h-4 text-primary" />
              <span>Hỗ trợ học tập 24/7</span>
            </div>
            <div className="flex items-center gap-1.5">
              <Check className="w-4 h-4 text-primary" />
              <span>Tài liệu & Mã nguồn</span>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="h-screen bg-background flex flex-col lg:flex-row overflow-hidden">
      <LearnSidebar
        courseTitle={course.title}
        chapters={course.chapters || []}
        chapterLessons={chapterLessons}
        expandedChapters={expandedChapters}
        loadingChapters={loadingChapters}
        currentLessonId={currentLesson?.id}
        hasFullAccess={hasFullAccess}
        isOpen={sidebarOpen}
        onClose={handleCloseSidebar}
        onToggleChapter={toggleChapter}
        onSelectLesson={selectLesson}
      />

      <main className="flex-1 flex flex-col min-w-0 h-full overflow-hidden">
        <LearnHeader
          courseSlug={slug}
          chapterName={currentChapter?.chapterName}
          lessonName={currentLesson?.lessonName}
          canPrev={canPrev}
          canNext={canNext}
          completedCount={completedCount}
          totalLessons={totalLessons}
          onToggleSidebar={handleToggleSidebar}
          onPrev={handlePrev}
          onNext={handleNext}
        />

        <div className="flex-1 overflow-y-auto">
          <LessonContent
            lesson={currentLesson}
            initialTime={initialTime}
            canNext={canNext}
            isLoading={isLoadingLesson}
            isLocked={isLessonLocked}
            courseSlug={slug}
            onTimeUpdate={handleTimeUpdate}
            onNext={handleNext}
          />
        </div>
      </main>
    </div>
  );
}
