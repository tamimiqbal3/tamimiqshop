import React, { useState } from 'react';
import { ArrowLeft, CheckCircle2, Clock, Lock, PlayCircle, ShieldCheck } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { getCourseDiscountInfo } from '../utils/discount';
import { formatBDT } from '../utils/youtube';

export function CourseDetailView() {
  const {
    courses,
    selectedCourseId,
    navigate,
    openCheckout,
    openAuth,
    activeStudent,
    enrollments,
  } = useStore();
  const [imgError, setImgError] = useState(false);

  const course = courses.find((c) => c.id === selectedCourseId) ?? courses[0];

  if (!course) {
    return (
      <div className="max-w-[1200px] mx-auto px-5 md:px-8 py-20 text-center space-y-4">
        <p className="text-slate-600 dark:text-slate-400">Item not found.</p>
        <button
          type="button"
          onClick={() => navigate('courses')}
          className="px-4 py-2 rounded-lg bg-blue-600 text-white text-sm font-semibold cursor-pointer"
        >
          Back to Courses
        </button>
      </div>
    );
  }

  const enrollment = activeStudent
    ? enrollments.find((e) => e.studentId === activeStudent.id && e.courseId === course.id)
    : undefined;

  const isProduct = course.itemType === 'product';
  const discountInfo = getCourseDiscountInfo(course);

  return (
    <section className="py-10 md:py-16">
      <div className="max-w-[1200px] mx-auto px-5 md:px-8 space-y-8">
        <button
          type="button"
          onClick={() => navigate(isProduct ? 'products' : 'courses')}
          className="inline-flex items-center gap-2 text-xs font-medium text-slate-600 dark:text-slate-300 hover:text-slate-950 dark:hover:text-white transition-colors cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to All {isProduct ? 'Products' : 'Courses'}
        </button>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
          {/* Left Details & Curriculum */}
          <div className="lg:col-span-8 space-y-8">
            <div className="glass-light rounded-2xl overflow-hidden">
              <div className="aspect-[16/9] w-full bg-slate-100 dark:bg-slate-900 relative">
                {!imgError && course.thumbnail ? (
                  <img
                    src={course.thumbnail}
                    alt={course.title}
                    referrerPolicy="no-referrer"
                    decoding="async"
                    fetchPriority="high"
                    onError={() => setImgError(true)}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="w-full h-full flex flex-col items-center justify-center bg-gradient-to-br from-blue-50 via-white to-slate-100 dark:from-blue-950/50 dark:via-slate-950 dark:to-slate-900">
                    <PlayCircle className="w-12 h-12 text-blue-600 dark:text-blue-400 mb-2" />
                    <span className="font-display text-lg text-slate-900 dark:text-white">
                      {course.title}
                    </span>
                  </div>
                )}
                {discountInfo.hasDiscount && (
                  <div className="absolute top-4 left-4 flex flex-wrap items-center gap-2 z-10">
                    <span className="px-3 py-1 rounded-md bg-rose-600 text-white font-mono text-xs font-bold shadow-md">
                      DISCOUNT {discountInfo.percent}%
                    </span>
                    {discountInfo.expiresAt && (
                      <span className="px-2.5 py-1 rounded-md bg-slate-950/85 text-white font-mono text-xs">
                        Ends {discountInfo.expiresAt}
                      </span>
                    )}
                  </div>
                )}
              </div>

              <div className="p-6 md:p-8 space-y-5">
                <div className="text-xs text-blue-700 dark:text-blue-400 font-medium">
                  {course.category} <span aria-hidden="true">·</span> {course.level}{' '}
                  <span aria-hidden="true">·</span> Instructor: {course.instructor}
                </div>

                <h1 className="font-display text-2xl md:text-4xl font-bold text-slate-950 dark:text-white leading-tight">
                  {course.title}
                </h1>

                <p className="text-slate-600 dark:text-slate-300 text-base leading-relaxed whitespace-pre-line">
                  {course.fullDescription}
                </p>

                {course.highlights.length > 0 && (
                  <div className="pt-4 border-t border-slate-200 dark:border-white/10 space-y-3">
                    <h2 className="font-display text-base font-semibold text-slate-950 dark:text-white">
                      {isProduct ? 'What Is Included' : 'What You Will Learn'}
                    </h2>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      {course.highlights.map((h, i) => (
                        <div
                          key={i}
                          className="flex items-start gap-2.5 text-sm text-slate-700 dark:text-slate-300"
                        >
                          <CheckCircle2 className="w-4 h-4 text-blue-700 dark:text-blue-400 shrink-0 mt-0.5" />
                          <span>{h}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Curriculum Preview */}
            <div className="space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <div>
                  <h2 className="font-display text-xl font-bold text-slate-950 dark:text-white">
                    {isProduct ? 'Included Walkthrough & Modules' : 'Course Video Curriculum'}
                  </h2>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                    HD YouTube modules unlock automatically after Admin approves your enrollment.
                  </p>
                </div>
                <span className="font-mono text-xs text-blue-700 dark:text-blue-400 font-semibold tabular-nums">
                  {course.lessons.length} Modules
                </span>
              </div>

              <div className="divide-y divide-slate-200 dark:divide-white/10 border-y border-slate-200 dark:border-white/10">
                {course.lessons.map((lesson, idx) => (
                  <div key={lesson.id} className="py-4 flex items-center justify-between gap-4">
                    <div className="flex items-start gap-3.5 min-w-0">
                      <span className="font-mono text-xs text-slate-400 tabular-nums mt-1">
                        {String(idx + 1).padStart(2, '0')}
                      </span>
                      <div className="min-w-0">
                        <h3 className="text-sm font-medium text-slate-900 dark:text-white">
                          {lesson.title}
                        </h3>
                        <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 line-clamp-1">
                          {lesson.notes}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-3 shrink-0">
                      <span className="inline-flex items-center gap-1 font-mono text-xs text-slate-500 dark:text-slate-400 tabular-nums">
                        <Clock className="w-3.5 h-3.5" />
                        {lesson.duration}
                      </span>
                      {enrollment?.status === 'approved' ? (
                        <PlayCircle className="w-4 h-4 text-blue-700 dark:text-blue-400" />
                      ) : (
                        <Lock
                          className="w-4 h-4 text-slate-400"
                          aria-label="Locked until approved"
                        />
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Right Contiguous Purchase Module */}
          <aside className="lg:col-span-4 lg:sticky lg:top-24 glass-light rounded-2xl p-6 md:p-7 space-y-6">
            <div className="space-y-1">
              <p className="text-xs text-slate-500 dark:text-slate-400">
                {isProduct ? 'Product License Fee' : 'Course Enrollment Fee'}
              </p>
              <div className="flex flex-wrap items-baseline gap-3">
                <span className="font-mono text-3xl font-bold text-slate-950 dark:text-white tabular-nums">
                  {formatBDT(discountInfo.effectivePrice)}
                </span>
                {discountInfo.hasDiscount && discountInfo.originalPrice > discountInfo.effectivePrice && (
                  <span className="font-mono text-sm text-slate-400 dark:text-slate-500 line-through tabular-nums">
                    {formatBDT(discountInfo.originalPrice)}
                  </span>
                )}
                {discountInfo.hasDiscount && (
                  <span className="px-2 py-0.5 rounded bg-rose-600 text-white font-mono text-[11px] font-bold">
                    -{discountInfo.percent}%
                  </span>
                )}
              </div>
              {discountInfo.hasDiscount && discountInfo.expiresAt && (
                <p className="text-xs font-mono text-rose-600 dark:text-rose-400 pt-1">
                  Limited offer valid until {discountInfo.expiresAt}
                </p>
              )}
            </div>

            {enrollment?.status === 'approved' ? (
              <div className="space-y-3">
                <div className="p-3.5 rounded-xl bg-blue-50 dark:bg-blue-500/15 border border-blue-200 dark:border-blue-500/30 text-xs text-blue-800 dark:text-blue-300 font-medium">
                  Approved · Access Unlocked
                </div>
                <button
                  type="button"
                  onClick={() => navigate('student-dashboard')}
                  className="w-full py-3 rounded-xl bg-blue-700 hover:bg-blue-800 dark:bg-blue-600 text-white text-sm font-semibold transition-colors cursor-pointer"
                >
                  Open in My Dashboard
                </button>
              </div>
            ) : enrollment?.status === 'pending' ? (
              <div className="space-y-3">
                <div className="p-3.5 rounded-xl bg-slate-100 dark:bg-white/5 border border-slate-200 dark:border-white/10 text-xs text-slate-800 dark:text-slate-200 space-y-1">
                  <div className="font-semibold">Pending Admin Verification</div>
                  <div className="font-mono text-[11px]">TrxID: {enrollment.trxId}</div>
                </div>
                <button
                  type="button"
                  onClick={() => navigate('student-dashboard')}
                  className="w-full py-3 rounded-xl bg-slate-200 dark:bg-white/10 hover:bg-slate-300 dark:hover:bg-white/15 text-slate-950 dark:text-white text-sm font-semibold transition-colors cursor-pointer"
                >
                  Track in My Dashboard
                </button>
              </div>
            ) : !activeStudent ? (
              <div className="space-y-3">
                <div className="p-3 rounded-xl bg-amber-50 dark:bg-amber-500/15 border border-amber-200 dark:border-amber-500/30 text-xs text-amber-900 dark:text-amber-200">
                  Sign In or Sign Up is required before you can{' '}
                  {isProduct ? 'place an order' : 'enroll'}.
                </div>
                <div className="grid grid-cols-2 gap-2.5">
                  <button
                    type="button"
                    onClick={() => openAuth('login', course.id)}
                    className="py-3 rounded-xl border border-slate-300 dark:border-white/20 bg-white dark:bg-white/10 hover:border-blue-700 text-slate-900 dark:text-white text-xs font-semibold transition-colors cursor-pointer"
                  >
                    Login
                  </button>
                  <button
                    type="button"
                    onClick={() => openAuth('register', course.id)}
                    className="py-3 rounded-xl bg-blue-700 hover:bg-blue-800 dark:bg-blue-600 dark:hover:bg-blue-500 text-white text-xs font-semibold transition-colors cursor-pointer"
                  >
                    Sign Up
                  </button>
                </div>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => openCheckout(course.id)}
                className="w-full py-3.5 rounded-xl bg-slate-950 dark:bg-blue-600 hover:bg-blue-700 dark:hover:bg-blue-500 text-white text-sm font-semibold transition-colors cursor-pointer"
              >
                {isProduct ? 'Buy Now' : 'Enroll Now'}
              </button>
            )}

            <div className="pt-4 border-t border-slate-200 dark:border-white/10 space-y-2.5">
              <div className="flex items-center gap-2 text-xs text-slate-600 dark:text-slate-300">
                <ShieldCheck className="w-4 h-4 text-blue-700 dark:text-blue-400 shrink-0" />
                <span>Verified checkout &amp; TrxID confirmation</span>
              </div>
              <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                Payment wallet numbers and TrxID submission appear during checkout. Access unlocks
                as soon as Admin approves your order.
              </p>
            </div>
          </aside>
        </div>
      </div>

      {/* Mobile Sticky Bar */}
      <div className="lg:hidden fixed bottom-0 inset-x-0 z-30 glass-header px-4 py-3 flex items-center justify-between gap-3">
        <div>
          <div className="text-[11px] text-slate-500 dark:text-slate-400">
            {isProduct ? 'Price' : 'Course Fee'}
          </div>
          <div className="font-mono text-base font-bold text-slate-950 dark:text-white tabular-nums">
            {formatBDT(discountInfo.effectivePrice)}
          </div>
        </div>
        {enrollment?.status === 'approved' ? (
          <button
            type="button"
            onClick={() => navigate('student-dashboard')}
            className="px-5 py-2.5 rounded-lg bg-blue-700 dark:bg-blue-600 text-white text-xs font-semibold"
          >
            My Dashboard
          </button>
        ) : enrollment?.status === 'pending' ? (
          <button
            type="button"
            onClick={() => navigate('student-dashboard')}
            className="px-5 py-2.5 rounded-lg bg-slate-200 dark:bg-white/10 text-slate-900 dark:text-white text-xs font-semibold"
          >
            Pending Approval
          </button>
        ) : !activeStudent ? (
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => openAuth('login', course.id)}
              className="px-4 py-2.5 rounded-lg border border-slate-300 dark:border-white/20 bg-white dark:bg-white/10 text-slate-900 dark:text-white text-xs font-semibold"
            >
              Login
            </button>
            <button
              type="button"
              onClick={() => openAuth('register', course.id)}
              className="px-4 py-2.5 rounded-lg bg-blue-700 dark:bg-blue-600 text-white text-xs font-semibold"
            >
              Sign Up
            </button>
          </div>
        ) : (
          <button
            type="button"
            onClick={() => openCheckout(course.id)}
            className="px-6 py-2.5 rounded-lg bg-slate-950 dark:bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold"
          >
            {isProduct ? 'Buy Now' : 'Enroll Now'}
          </button>
        )}
      </div>
    </section>
  );
}
