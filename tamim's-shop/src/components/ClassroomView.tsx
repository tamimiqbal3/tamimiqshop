import React, { useEffect, useState } from 'react';
import { ArrowLeft, CheckCircle2, PlayCircle } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { ASSET_IMAGES, resolveImageUrl } from '../data/seedData';
import { getYouTubeEmbedUrl } from '../utils/youtube';

export function ClassroomView() {
  const {
    activeStudent,
    enrollments,
    courses,
    classroomEnrollmentId,
    closeClassroom,
    toggleLessonComplete,
    navigate,
  } = useStore();

  const enrollment = activeStudent
    ? enrollments.find(
        (e) =>
          e.id === classroomEnrollmentId &&
          e.status === 'approved' &&
          (e.studentId === activeStudent.id ||
            (activeStudent.uid && e.studentId === activeStudent.uid) ||
            e.studentEmail.toLowerCase() === activeStudent.email.toLowerCase())
      )
    : undefined;

  const course = enrollment ? courses.find((c) => c.id === enrollment.courseId) : undefined;
  const [activeLessonId, setActiveLessonId] = useState<string | null>(null);

  useEffect(() => {
    if (course && course.lessons.length > 0) {
      const stillValid = activeLessonId && course.lessons.some((l) => l.id === activeLessonId);
      if (!stillValid) {
        setActiveLessonId(course.lessons[0].id);
      }
    }
  }, [course, activeLessonId]);

  if (!activeStudent || !enrollment || !course) {
    return (
      <div className="min-h-screen bg-[#F4F7FB] dark:bg-[#05070C] text-slate-950 dark:text-white flex items-center justify-center p-6">
        <div className="max-w-md w-full glass-light rounded-2xl p-8 text-center space-y-4">
          <h1 className="font-display text-xl font-bold text-slate-950 dark:text-white">
            Classroom Unavailable
          </h1>
          <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
            Please sign in and select an approved course from My Dashboard to enter the classroom.
          </p>
          <button
            type="button"
            onClick={() => navigate('student-dashboard')}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-blue-700 hover:bg-blue-800 dark:bg-blue-600 text-white text-xs font-semibold cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            Back to My Dashboard
          </button>
        </div>
      </div>
    );
  }

  const currentLesson =
    course.lessons.find((l) => l.id === activeLessonId) ?? course.lessons[0];
  const embedUrl = currentLesson ? getYouTubeEmbedUrl(currentLesson.youtubeUrl) : null;
  const completedCount = enrollment.completedLessonIds.length;
  const totalCount = course.lessons.length;
  const progressPct = totalCount > 0 ? Math.round((completedCount / totalCount) * 100) : 0;
  const isProduct = course.itemType === 'product';
  const courseThumb = resolveImageUrl(
    course.thumbnail || enrollment.courseThumbnail,
    isProduct ? ASSET_IMAGES.courseDesign : ASSET_IMAGES.courseAi
  );

  return (
    <div className="min-h-screen bg-[#F4F7FB] dark:bg-[#05070C] text-slate-950 dark:text-white flex flex-col">
      {/* Minimal Distraction-Free Classroom Bar */}
      <header className="sticky top-0 z-20 bg-white/95 dark:bg-[#090D18]/95 backdrop-blur-xl border-b border-slate-200 dark:border-white/10">
        <div className="max-w-[1320px] mx-auto px-4 md:px-8 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={closeClassroom}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-100 dark:bg-white/10 hover:bg-slate-200 dark:hover:bg-white/15 text-xs font-semibold text-slate-800 dark:text-white shrink-0 cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              Back
            </button>
            <img
              src={courseThumb}
              alt={course.title}
              decoding="async"
              className="hidden sm:block w-11 h-8 rounded-md object-cover border border-slate-200 dark:border-white/15 shrink-0"
            />
            <span className="font-display text-sm md:text-base font-bold text-slate-950 dark:text-white truncate">
              {course.title}
            </span>
          </div>

          <div className="flex items-center gap-3 shrink-0 text-xs font-mono font-semibold text-blue-700 dark:text-blue-400 tabular-nums">
            <span>
              {completedCount}/{totalCount} Done ({progressPct}%)
            </span>
          </div>
        </div>
      </header>

      {/* Pure Classroom Workspace */}
      <main className="flex-1 max-w-[1320px] w-full mx-auto px-4 md:px-8 py-6 md:py-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Video Player & Current Lesson Notes */}
          <div className="lg:col-span-8 space-y-5">
            <div className="bg-white dark:bg-[#0D1322] border border-slate-200 dark:border-white/10 rounded-2xl overflow-hidden shadow-sm">
              <div className="aspect-video w-full bg-slate-950">
                {embedUrl ? (
                  <iframe
                    src={embedUrl}
                    title={currentLesson?.title ?? course.title}
                    className="w-full h-full"
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                    allowFullScreen
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-sm text-slate-400 px-6 text-center">
                    No video link attached to this module yet.
                  </div>
                )}
              </div>

              {currentLesson && (
                <div className="p-5 md:p-6 space-y-4">
                  <div className="flex flex-wrap items-start justify-between gap-4">
                    <div className="min-w-0">
                      <p className="text-xs font-mono text-blue-700 dark:text-blue-400">
                        {currentLesson.duration}
                      </p>
                      <h1 className="font-display text-xl md:text-2xl font-bold text-slate-950 dark:text-white mt-0.5">
                        {currentLesson.title}
                      </h1>
                    </div>

                    <button
                      type="button"
                      onClick={() => toggleLessonComplete(enrollment.id, currentLesson.id)}
                      className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                        enrollment.completedLessonIds.includes(currentLesson.id)
                          ? 'bg-emerald-50 dark:bg-emerald-500/15 border border-emerald-200 dark:border-emerald-500/30 text-emerald-700 dark:text-emerald-300'
                          : 'bg-blue-700 hover:bg-blue-800 dark:bg-blue-600 dark:hover:bg-blue-500 text-white'
                      }`}
                    >
                      <CheckCircle2 className="w-4 h-4" />
                      {enrollment.completedLessonIds.includes(currentLesson.id)
                        ? 'Completed'
                        : 'Mark Complete'}
                    </button>
                  </div>

                  {currentLesson.notes && (
                    <div className="pt-4 border-t border-slate-200 dark:border-white/10">
                      <h2 className="text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                        Class Notes &amp; Resources
                      </h2>
                      <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed whitespace-pre-line">
                        {currentLesson.notes}
                      </p>
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>

          {/* Class Playlist */}
          <aside className="lg:col-span-4 bg-white dark:bg-[#0D1322] border border-slate-200 dark:border-white/10 rounded-2xl p-5 space-y-4 shadow-sm">
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <h2 className="font-display text-base font-bold text-slate-950 dark:text-white">
                  {isProduct ? 'Modules' : 'Class Lessons'}
                </h2>
                <span className="text-xs font-mono text-slate-500 dark:text-slate-400">
                  {totalCount} {totalCount === 1 ? 'part' : 'parts'}
                </span>
              </div>
              <div className="h-1.5 w-full rounded-full bg-slate-200 dark:bg-white/10 overflow-hidden">
                <div
                  className="h-full bg-blue-700 dark:bg-blue-500 transition-all duration-300"
                  style={{ width: `${progressPct}%` }}
                />
              </div>
            </div>

            <div className="divide-y divide-slate-200 dark:divide-white/10 border-t border-slate-200 dark:border-white/10">
              {course.lessons.map((lesson) => {
                const isCurrent = currentLesson?.id === lesson.id;
                const isDone = enrollment.completedLessonIds.includes(lesson.id);
                return (
                  <button
                    key={lesson.id}
                    type="button"
                    onClick={() => setActiveLessonId(lesson.id)}
                    className={`w-full text-left py-3 px-2.5 rounded-lg transition-colors flex items-start justify-between gap-3 cursor-pointer ${
                      isCurrent
                        ? 'bg-blue-50 dark:bg-blue-500/15 text-blue-900 dark:text-white'
                        : 'hover:bg-slate-50 dark:hover:bg-white/5 text-slate-700 dark:text-slate-300'
                    }`}
                  >
                    <div className="flex items-start gap-2.5 min-w-0">
                      <PlayCircle
                        className={`w-4 h-4 shrink-0 mt-0.5 ${
                          isCurrent ? 'text-blue-700 dark:text-blue-400' : 'text-slate-400'
                        }`}
                      />
                      <div className="min-w-0">
                        <div className="text-xs font-medium leading-snug">{lesson.title}</div>
                        <div className="text-[11px] font-mono text-slate-500 dark:text-slate-400 mt-1 tabular-nums">
                          {lesson.duration}
                        </div>
                      </div>
                    </div>
                    {isDone && (
                      <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
                    )}
                  </button>
                );
              })}
            </div>
          </aside>
        </div>
      </main>
    </div>
  );
}
