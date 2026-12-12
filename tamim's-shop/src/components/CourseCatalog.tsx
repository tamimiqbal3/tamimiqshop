import React, { useMemo, useState } from 'react';
import { ArrowRight, PlayCircle } from 'lucide-react';
import { motion } from 'motion/react';
import { useStore } from '../context/StoreContext';
import type { Course } from '../types/shop';
import { getCourseDiscountInfo } from '../utils/discount';
import { formatBDT } from '../utils/youtube';

function ShopItemCard({ item, index }: { item: Course; index: number }) {
  const { navigate, openCheckout, enrollments, activeStudent } = useStore();
  const [imgError, setImgError] = useState(false);

  const studentEnrollment = activeStudent
    ? enrollments.find((e) => e.studentId === activeStudent.id && e.courseId === item.id)
    : undefined;

  const isProduct = item.itemType === 'product';
  const discountInfo = getCourseDiscountInfo(item);

  return (
    <motion.article
      initial={{ opacity: 0, y: 22 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.2 }}
      transition={{ duration: 0.42, delay: index * 0.08, ease: [0.16, 1, 0.3, 1] }}
      whileHover={{ y: -4 }}
      className="glass-light rounded-2xl overflow-hidden flex flex-col justify-between transition-shadow duration-300 hover:shadow-xl"
    >
      <div>
        <button
          type="button"
          onClick={() => navigate('course-detail', item.id)}
          className="w-full aspect-video bg-slate-100 dark:bg-slate-900 relative overflow-hidden block cursor-pointer group"
        >
          {!imgError && item.thumbnail ? (
            <img
              src={item.thumbnail}
              alt={item.title}
              referrerPolicy="no-referrer"
              loading="lazy"
              decoding="async"
              onError={() => setImgError(true)}
              className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-[1.04]"
            />
          ) : (
            <div className="w-full h-full flex flex-col items-center justify-center p-6 bg-gradient-to-br from-blue-50 via-white to-slate-100 dark:from-blue-950/50 dark:via-slate-950 dark:to-slate-900 text-center">
              <PlayCircle className="w-10 h-10 text-blue-700 dark:text-blue-400 mb-2" />
              <span className="font-display text-sm font-medium text-slate-800 dark:text-slate-100 line-clamp-2">
                {item.title}
              </span>
            </div>
          )}
          <div className="absolute inset-0 bg-gradient-to-t from-slate-950/75 via-transparent to-transparent" />

          {discountInfo.hasDiscount && (
            <div className="absolute top-3 left-3 flex flex-wrap items-center gap-1.5 z-10">
              <span className="px-2.5 py-1 rounded-md bg-rose-600 text-white font-mono text-[11px] font-bold tracking-wide shadow-md">
                DISCOUNT {discountInfo.percent}%
              </span>
              {discountInfo.expiresAt && (
                <span className="px-2 py-1 rounded-md bg-slate-950/85 text-white/95 font-mono text-[10px]">
                  Until {discountInfo.expiresAt}
                </span>
              )}
            </div>
          )}

          <div className="absolute bottom-3 left-4 right-4 flex items-center justify-between text-xs text-white/95">
            <span className="font-mono tabular-nums">
              {isProduct ? 'Digital Kit' : `${item.lessons.length} Video Lessons`}
            </span>
            <span>{item.level}</span>
          </div>
        </button>

        <div className="p-4 sm:p-6 space-y-2.5">
          <div className="text-xs font-semibold text-blue-700 dark:text-blue-400">
            {item.category}
          </div>

          <h3 className="font-display text-base sm:text-lg font-bold text-slate-950 dark:text-white leading-snug">
            <button
              type="button"
              onClick={() => navigate('course-detail', item.id)}
              className="text-left hover:text-blue-700 dark:hover:text-blue-400 transition-colors cursor-pointer"
            >
              {item.title}
            </button>
          </h3>

          <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed line-clamp-2">
            {item.shortDescription}
          </p>
        </div>
      </div>

      <div className="px-4 sm:px-6 pb-5 sm:pb-6 pt-3.5 border-t border-slate-200/70 dark:border-white/10 flex items-center justify-between gap-2.5">
        <div className="flex items-baseline gap-2">
          <span className="font-mono text-lg font-bold text-slate-950 dark:text-white tabular-nums">
            {formatBDT(discountInfo.effectivePrice)}
          </span>
          {discountInfo.hasDiscount && discountInfo.originalPrice > discountInfo.effectivePrice && (
            <span className="font-mono text-xs text-slate-400 dark:text-slate-500 line-through tabular-nums">
              {formatBDT(discountInfo.originalPrice)}
            </span>
          )}
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => navigate('course-detail', item.id)}
            className="px-3 py-2 rounded-lg text-xs font-semibold text-slate-700 dark:text-slate-300 hover:text-slate-950 dark:hover:text-white hover:bg-slate-200/60 dark:hover:bg-white/10 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            Details
          </button>
          {studentEnrollment?.status === 'approved' ? (
            <button
              type="button"
              onClick={() => navigate('student-dashboard')}
              className="px-4 py-2 rounded-lg bg-blue-700 hover:bg-blue-800 dark:bg-blue-600 text-white text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Open
            </button>
          ) : studentEnrollment?.status === 'pending' ? (
            <button
              type="button"
              onClick={() => navigate('student-dashboard')}
              className="px-4 py-2 rounded-lg bg-slate-200 dark:bg-white/10 text-slate-800 dark:text-slate-200 text-xs font-semibold whitespace-nowrap shrink-0 cursor-pointer"
            >
              Pending
            </button>
          ) : (
            <button
              type="button"
              onClick={() => openCheckout(item.id)}
              className="px-4 py-2 rounded-lg bg-slate-950 dark:bg-blue-600 hover:bg-blue-700 dark:hover:bg-blue-500 text-white text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              {isProduct ? 'Buy Now' : 'Enroll Now'}
            </button>
          )}
        </div>
      </div>
    </motion.article>
  );
}

export function CourseCatalog({ mode = 'both' }: { mode?: 'both' | 'courses' | 'products' }) {
  const { courses, navigate } = useStore();

  const publishedCourses = useMemo(
    () => courses.filter((c) => c.isPublished && (c.itemType ?? 'course') === 'course'),
    [courses]
  );

  const publishedProducts = useMemo(
    () => courses.filter((c) => c.isPublished && c.itemType === 'product'),
    [courses]
  );

  const showCourses = mode === 'both' || mode === 'courses';
  const showProducts = mode === 'both' || mode === 'products';

  return (
    <motion.div
      key={mode}
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
    >
      {/* Section A: Video Courses */}
      {showCourses && (
        <section id="courses-section" className="py-14 md:py-18">
          <div className="max-w-[1200px] mx-auto px-4 md:px-8 space-y-8">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
              <div className="space-y-1.5 max-w-xl">
                <p className="text-xs font-mono font-semibold text-blue-700 dark:text-blue-400 uppercase tracking-wider">
                  Tamim&apos;s Shop · Courses
                </p>
                <h2 className="font-display text-2xl md:text-3xl font-bold text-slate-950 dark:text-white tracking-tight">
                  Video Courses
                </h2>
              </div>

              {mode === 'both' && (
                <button
                  type="button"
                  onClick={() => navigate('courses')}
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-xl glass-light text-xs font-semibold text-slate-900 dark:text-white hover:text-blue-700 dark:hover:text-blue-400 transition-colors self-start sm:self-auto whitespace-nowrap shrink-0 cursor-pointer"
                >
                  All Courses
                  <ArrowRight className="w-3.5 h-3.5 text-blue-700 dark:text-blue-400" />
                </button>
              )}
            </div>

            {publishedCourses.length === 0 ? (
              <div className="glass-light rounded-2xl p-10 text-center space-y-2">
                <p className="font-display text-base font-bold text-slate-950 dark:text-white">
                  No video courses published yet
                </p>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  New courses added from the workspace will appear here automatically.
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {publishedCourses.map((course, idx) => (
                  <ShopItemCard key={course.id} item={course} index={idx} />
                ))}
              </div>
            )}
          </div>
        </section>
      )}

      {/* Section B: Digital Products */}
      {showProducts && (
        <section
          id="products-section"
          className="py-14 md:py-18 border-t border-slate-200/70 dark:border-white/10"
        >
          <div className="max-w-[1200px] mx-auto px-4 md:px-8 space-y-8">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
              <div className="space-y-1.5 max-w-xl">
                <p className="text-xs font-mono font-semibold text-blue-700 dark:text-blue-400 uppercase tracking-wider">
                  Tamim&apos;s Shop · Products
                </p>
                <h2 className="font-display text-2xl md:text-3xl font-bold text-slate-950 dark:text-white tracking-tight">
                  Digital Products &amp; Kits
                </h2>
              </div>

              {mode === 'both' && (
                <button
                  type="button"
                  onClick={() => navigate('products')}
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-xl glass-light text-xs font-semibold text-slate-900 dark:text-white hover:text-blue-700 dark:hover:text-blue-400 transition-colors self-start sm:self-auto whitespace-nowrap shrink-0 cursor-pointer"
                >
                  All Products
                  <ArrowRight className="w-3.5 h-3.5 text-blue-700 dark:text-blue-400" />
                </button>
              )}
            </div>

            {publishedProducts.length === 0 ? (
              <div className="glass-light rounded-2xl p-10 text-center space-y-2">
                <p className="font-display text-base font-bold text-slate-950 dark:text-white">
                  No digital products published yet
                </p>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Digital kits, templates, and resources will appear here once published.
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {publishedProducts.map((product, idx) => (
                  <ShopItemCard key={product.id} item={product} index={idx} />
                ))}
              </div>
            )}
          </div>
        </section>
      )}
    </motion.div>
  );
}
