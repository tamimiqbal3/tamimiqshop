import React, { useMemo, useState } from 'react';
import { ArrowLeft, Quote, Star, X } from 'lucide-react';
import { motion } from 'motion/react';
import { useStore } from '../context/StoreContext';

export function ReviewsSection() {
  const { reviews, courses, activeStudent, submitReview, navigate } = useStore();
  const [showReviewModal, setShowReviewModal] = useState(false);

  const [authorName, setAuthorName] = useState(activeStudent?.name ?? '');
  const [authorRole, setAuthorRole] = useState('');
  const [organization, setOrganization] = useState('');
  const [courseId, setCourseId] = useState(courses[0]?.id ?? '');
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');

  const approvedReviews = useMemo(
    () => reviews.filter((r) => r.isApproved),
    [reviews]
  );

  const averageRating = useMemo(() => {
    if (approvedReviews.length === 0) return '0.0';
    const sum = approvedReviews.reduce((acc, r) => acc + r.rating, 0);
    return (sum / approvedReviews.length).toFixed(1);
  }, [approvedReviews]);

  const handleReviewSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!authorName.trim() || !comment.trim()) return;
    const chosenCourse = courses.find((c) => c.id === courseId);
    submitReview({
      authorName,
      authorRole: authorRole || 'Learner',
      organization: organization || 'Independent',
      courseId: chosenCourse?.id,
      courseTitle: chosenCourse?.title ?? 'General Mentorship',
      rating,
      comment,
      autoApprove: true,
    });
    setAuthorRole('');
    setOrganization('');
    setComment('');
    setRating(5);
    setShowReviewModal(false);
  };

  return (
    <>
      <motion.section
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
        className="py-12 md:py-16 min-h-[72vh]"
      >
        <div className="max-w-[1200px] mx-auto px-4 md:px-8 space-y-10">
          <button
            type="button"
            onClick={() => navigate('home')}
            className="inline-flex items-center gap-2 text-xs font-semibold text-slate-600 dark:text-slate-300 hover:text-slate-950 dark:hover:text-white cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            Back to Home
          </button>

          <div className="flex flex-col md:flex-row md:items-end justify-between gap-5">
            <div className="space-y-2 max-w-2xl">
              <p className="text-xs font-mono font-semibold text-blue-700 dark:text-blue-400 uppercase tracking-wider">
                Student &amp; Client Reviews
              </p>
              <h1 className="font-display text-3xl md:text-4xl font-bold text-slate-950 dark:text-white tracking-tight">
                Verified Reviews &amp; Outcomes
              </h1>
              <div className="flex flex-wrap items-center gap-3 text-sm text-slate-600 dark:text-slate-300">
                <span className="inline-flex items-center gap-1.5 font-mono font-bold text-slate-950 dark:text-white tabular-nums">
                  <Star className="w-4 h-4 text-blue-700 dark:text-blue-400 fill-blue-700 dark:fill-blue-400" />
                  {averageRating} / 5.0
                </span>
                <span aria-hidden="true" className="text-slate-300 dark:text-slate-600">
                  ·
                </span>
                <span>
                  {approvedReviews.length} verified{' '}
                  {approvedReviews.length === 1 ? 'review' : 'reviews'}
                </span>
              </div>
            </div>

            <button
              type="button"
              onClick={() => {
                setAuthorName(activeStudent?.name ?? '');
                setShowReviewModal(true);
              }}
              className="px-5 py-2.5 rounded-xl bg-slate-950 dark:bg-blue-600 hover:bg-blue-700 dark:hover:bg-blue-500 text-white text-xs font-semibold transition-colors self-start md:self-auto whitespace-nowrap shrink-0 cursor-pointer"
            >
              Write a Review
            </button>
          </div>

          {approvedReviews.length === 0 ? (
            <div className="glass-light rounded-2xl p-12 text-center space-y-3">
              <p className="font-display text-lg font-bold text-slate-950 dark:text-white">
                No reviews yet
              </p>
              <p className="text-xs text-slate-500 dark:text-slate-400 max-w-md mx-auto">
                Be the first student or client to share feedback on Tamim&apos;s Shop.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {approvedReviews.map((review, idx) => {
              const initials = review.authorName
                .split(' ')
                .map((n) => n[0])
                .join('')
                .slice(0, 2)
                .toUpperCase();

              return (
                <motion.article
                  key={review.id}
                  initial={{ opacity: 0, y: 14 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.35, delay: idx * 0.06 }}
                  className="glass-light rounded-2xl p-6 flex flex-col justify-between gap-6"
                >
                  <div className="space-y-4">
                    <div className="flex items-center justify-between gap-2">
                      <Quote className="w-7 h-7 text-blue-200 dark:text-blue-500/30 fill-blue-100 dark:fill-blue-500/20" />
                      <div
                        className="flex items-center gap-0.5"
                        aria-label={`${review.rating} out of 5 stars`}
                      >
                        {Array.from({ length: 5 }).map((_, i) => (
                          <Star
                            key={i}
                            className={`w-4 h-4 ${
                              i < review.rating
                                ? 'text-blue-700 dark:text-blue-400 fill-blue-700 dark:fill-blue-400'
                                : 'text-slate-300 dark:text-slate-700'
                            }`}
                          />
                        ))}
                      </div>
                    </div>

                    <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
                      &ldquo;{review.comment}&rdquo;
                    </p>
                  </div>

                  <div className="pt-4 border-t border-slate-200/70 dark:border-white/10 space-y-3">
                    <p className="text-[11px] font-semibold text-blue-700 dark:text-blue-400 truncate">
                      {review.courseTitle}
                    </p>

                    <div className="flex items-center gap-3">
                      <div className="w-9 h-9 rounded-full bg-slate-950 dark:bg-blue-600 text-white font-display font-bold text-xs flex items-center justify-center shrink-0">
                        {initials}
                      </div>
                      <div className="min-w-0">
                        <div className="text-sm font-bold text-slate-950 dark:text-white truncate">
                          {review.authorName}
                        </div>
                        <div className="text-xs text-slate-500 dark:text-slate-400 truncate">
                          {review.authorRole} <span aria-hidden="true">·</span>{' '}
                          {review.organization}
                        </div>
                      </div>
                    </div>
                  </div>
                </motion.article>
              );
            })}
            </div>
          )}
        </div>
      </motion.section>

      {showReviewModal && (
        <div
          className="fixed inset-0 z-50 bg-slate-950/60 dark:bg-black/75 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setShowReviewModal(false)}
        >
          <div
            className="w-full max-w-lg glass-modal rounded-2xl p-6 md:p-7 space-y-5"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between">
              <h3 className="font-display text-xl font-bold text-slate-950 dark:text-white">
                Submit a Review
              </h3>
              <button
                type="button"
                onClick={() => setShowReviewModal(false)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-800 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-white/10 cursor-pointer"
                aria-label="Close modal"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleReviewSubmit} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                    Your Name
                  </label>
                  <input
                    type="text"
                    required
                    value={authorName}
                    onChange={(e) => setAuthorName(e.target.value)}
                    placeholder="Full name"
                    className="w-full px-3.5 py-2.5 rounded-lg bg-white dark:bg-slate-950/70 border border-slate-200 dark:border-white/15 text-sm text-slate-900 dark:text-white focus:outline-none focus:border-blue-700"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                    Role
                  </label>
                  <input
                    type="text"
                    value={authorRole}
                    onChange={(e) => setAuthorRole(e.target.value)}
                    placeholder="e.g. Student / Developer"
                    className="w-full px-3.5 py-2.5 rounded-lg bg-white dark:bg-slate-950/70 border border-slate-200 dark:border-white/15 text-sm text-slate-900 dark:text-white focus:outline-none focus:border-blue-700"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                    Institution / Company
                  </label>
                  <input
                    type="text"
                    value={organization}
                    onChange={(e) => setOrganization(e.target.value)}
                    placeholder="University or Studio"
                    className="w-full px-3.5 py-2.5 rounded-lg bg-white dark:bg-slate-950/70 border border-slate-200 dark:border-white/15 text-sm text-slate-900 dark:text-white focus:outline-none focus:border-blue-700"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                    Item
                  </label>
                  <select
                    value={courseId}
                    onChange={(e) => setCourseId(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-lg bg-white dark:bg-slate-950/70 border border-slate-200 dark:border-white/15 text-sm text-slate-900 dark:text-white focus:outline-none focus:border-blue-700"
                  >
                    {courses.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.title}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                  Rating
                </label>
                <div className="flex items-center gap-2">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <button
                      key={star}
                      type="button"
                      onClick={() => setRating(star)}
                      className="p-1 cursor-pointer"
                    >
                      <Star
                        className={`w-6 h-6 transition-colors ${
                          star <= rating
                            ? 'text-blue-700 dark:text-blue-400 fill-blue-700 dark:fill-blue-400'
                            : 'text-slate-300 dark:text-slate-700'
                        }`}
                      />
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                  Your Review
                </label>
                <textarea
                  required
                  rows={3}
                  value={comment}
                  onChange={(e) => setComment(e.target.value)}
                  placeholder="Share your experience..."
                  className="w-full px-3.5 py-2.5 rounded-lg bg-white dark:bg-slate-950/70 border border-slate-200 dark:border-white/15 text-sm text-slate-900 dark:text-white focus:outline-none focus:border-blue-700"
                />
              </div>

              <div className="flex justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setShowReviewModal(false)}
                  className="px-4 py-2 rounded-lg text-sm text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-white/10 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-lg bg-blue-700 hover:bg-blue-800 dark:bg-blue-600 text-white text-sm font-semibold cursor-pointer"
                >
                  Publish Review
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
}
