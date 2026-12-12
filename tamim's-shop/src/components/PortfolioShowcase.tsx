import React, { useEffect, useState } from 'react';
import {
  ArrowUpRight,
  ChevronLeft,
  ChevronRight,
  Maximize2,
  MessageSquare,
  Pause,
  Play,
  X,
} from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { useStore } from '../context/StoreContext';
import { ASSET_IMAGES, resolveImageUrl } from '../data/seedData';
import type { ShowreelFrame } from '../types/shop';
import { FabLogo } from './BrandLogos';

const ANIMATED_ROLES = [
  'AI Researcher',
  'Web Developer',
  'Graphic Designer',
  'UI Architect',
];

const MARQUEE_ITEMS = [
  'Web Engineering',
  'AI Research',
  'Graphic Design',
  'UI Architecture',
  'Digital Products',
  'Worldwide Delivery',
];

const CAPABILITY_GROUPS = [
  {
    num: '01',
    title: 'Office Productivity',
    items: ['PowerPoint', 'Word', 'Excel'],
  },
  {
    num: '02',
    title: 'Web Engineering',
    items: ['HTML5 & CSS3', 'JavaScript', 'React Basics', 'Logic'],
  },
  {
    num: '03',
    title: 'AI & Research',
    items: ['AI Research', 'Prompt Engineering', 'Data Analysis'],
  },
  {
    num: '04',
    title: 'Design & Creative',
    items: ['Graphics Design', 'UI / UX Layouts', 'Visual Media'],
  },
  {
    num: '05',
    title: 'Academic STEM',
    items: ['Physics', 'Chemistry', 'Higher Math', 'Biology', 'ICT'],
  },
];

export function PortfolioShowcase() {
  const { navigate, paymentSettings } = useStore();
  const [roleIndex, setRoleIndex] = useState(0);
  const [portraitLightbox, setPortraitLightbox] = useState(false);
  const [portraitSrc, setPortraitSrc] = useState(
    resolveImageUrl(paymentSettings.heroPortraitUrl, ASSET_IMAGES.portrait01)
  );

  useEffect(() => {
    setPortraitSrc(resolveImageUrl(paymentSettings.heroPortraitUrl, ASSET_IMAGES.portrait01));
  }, [paymentSettings.heroPortraitUrl]);

  useEffect(() => {
    const timer = setInterval(() => {
      setRoleIndex((prev) => (prev + 1) % ANIMATED_ROLES.length);
    }, 2600);
    return () => clearInterval(timer);
  }, []);

  return (
    <>
      {/* Hero Section: Frosted Light/Dark Glass, Blue & Black, Portrait First */}
      <section id="home-section" className="relative pt-7 pb-10 md:pt-16 md:pb-16">
        <div className="max-w-[1200px] mx-auto px-4 md:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-14 items-center">
            {/* Portrait Column First */}
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
              className="lg:col-span-5"
            >
              <div className="relative rounded-3xl overflow-hidden glass-light p-2">
                <div className="relative rounded-2xl overflow-hidden aspect-[4/5] bg-slate-100 dark:bg-slate-900">
                  <img
                    src={portraitSrc}
                    alt="MD. TAMIM IQBAL"
                    referrerPolicy="no-referrer"
                    decoding="async"
                    fetchPriority="high"
                    onError={() => {
                      if (portraitSrc !== ASSET_IMAGES.portraitFallback) {
                        setPortraitSrc(ASSET_IMAGES.portraitFallback);
                      }
                    }}
                    className="w-full h-full object-cover object-top"
                  />
                  <div className="absolute inset-x-0 bottom-0 p-4 bg-gradient-to-t from-slate-950/90 via-slate-950/35 to-transparent flex items-center justify-between gap-3">
                    <div>
                      <div className="text-xs font-semibold text-white">MD. TAMIM IQBAL</div>
                      <div className="text-[11px] text-blue-300">imtamimiqbal</div>
                    </div>
                    <button
                      type="button"
                      onClick={() => setPortraitLightbox(true)}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white/90 hover:bg-white text-slate-950 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      <Maximize2 className="w-3.5 h-3.5 text-blue-700" />
                      Expand
                    </button>
                  </div>
                </div>
              </div>
            </motion.div>

            {/* Executive Introduction with Animated Role */}
            <motion.div
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.08, ease: [0.16, 1, 0.3, 1] }}
              className="lg:col-span-7 space-y-5 sm:space-y-6"
            >
              <div className="space-y-2.5 sm:space-y-3">
                <p className="text-[11px] sm:text-xs font-mono font-medium text-blue-700 dark:text-blue-400 uppercase tracking-wider">
                  Based in Rajshahi <span aria-hidden="true">·</span> Working Worldwide
                </p>

                <h1 className="font-display text-3xl sm:text-5xl lg:text-6xl font-bold tracking-tight text-slate-950 dark:text-white leading-[1.06]">
                  MD. TAMIM IQBAL
                </h1>

                <div className="h-8 flex items-center overflow-hidden">
                  <AnimatePresence mode="wait">
                    <motion.p
                      key={ANIMATED_ROLES[roleIndex]}
                      initial={{ opacity: 0, y: 12 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -12 }}
                      transition={{ duration: 0.32, ease: [0.16, 1, 0.3, 1] }}
                      className="font-display text-lg sm:text-2xl font-semibold text-blue-700 dark:text-blue-400"
                    >
                      {ANIMATED_ROLES[roleIndex]}
                    </motion.p>
                  </AnimatePresence>
                </div>
              </div>

              <p className="text-slate-600 dark:text-slate-300 text-sm sm:text-base leading-relaxed max-w-[58ch]">
                Building modern web applications, conducting applied AI research, and delivering
                video courses &amp; digital products for clients across Bangladesh and worldwide.
              </p>

              {/* Current Position Frosted Glass Card */}
              <div className="glass-light rounded-2xl p-3.5 sm:p-4 flex items-center gap-3.5 max-w-xl">
                <FabLogo className="w-10 h-10 shrink-0" />
                <div className="text-xs sm:text-sm text-slate-600 dark:text-slate-300">
                  <div className="text-[11px] font-mono uppercase tracking-wider text-slate-500 dark:text-slate-400">
                    Current Position
                  </div>
                  <div>
                    <span className="font-semibold text-slate-950 dark:text-white">
                      Marketing Executive
                    </span>{' '}
                    at{' '}
                    <span className="font-semibold text-blue-700 dark:text-blue-400">
                      FAB — Fahad Academy For Biology
                    </span>
                  </div>
                </div>
              </div>

              {/* Blue & Black Action Buttons — Mobile Grid + Desktop Flex */}
              <div className="grid grid-cols-2 sm:flex sm:flex-wrap items-center gap-2.5 sm:gap-3 pt-1">
                <button
                  type="button"
                  onClick={() => navigate('courses')}
                  className="col-span-2 sm:col-span-1 inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-slate-950 dark:bg-blue-600 hover:bg-blue-700 dark:hover:bg-blue-500 text-white text-sm font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  Explore Courses
                  <ArrowUpRight className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => navigate('products')}
                  className="inline-flex items-center justify-center gap-2 px-4 sm:px-5 py-3 rounded-xl glass-light hover:border-blue-400 text-slate-950 dark:text-white text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  Digital Products
                </button>
                <button
                  type="button"
                  onClick={() => navigate('contact')}
                  className="inline-flex items-center justify-center gap-2 px-4 sm:px-5 py-3 rounded-xl glass-light hover:border-blue-400 text-slate-800 dark:text-slate-200 text-xs sm:text-sm font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <MessageSquare className="w-4 h-4 text-blue-700 dark:text-blue-400" />
                  Contact
                </button>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Colorful Background Band — Clean Formal Inline Typography */}
      <div className="border-y border-white/15 bg-gradient-to-r from-blue-700 via-indigo-600 to-teal-600 dark:from-blue-900 dark:via-indigo-900 dark:to-teal-900 text-white overflow-hidden py-3.5 shadow-sm">
        <div className="animate-marquee flex items-center gap-8 md:gap-10 text-xs sm:text-sm font-medium tracking-wide">
          {[...MARQUEE_ITEMS, ...MARQUEE_ITEMS, ...MARQUEE_ITEMS, ...MARQUEE_ITEMS].map(
            (label, idx) => (
              <span
                key={`${label}-${idx}`}
                className="inline-flex items-center gap-8 md:gap-10 whitespace-nowrap"
              >
                <span>{label}</span>
                <span className="w-1.5 h-1.5 rounded-full bg-white/50" aria-hidden="true" />
              </span>
            )
          )}
        </div>
      </div>

      {portraitLightbox && (
        <div
          className="fixed inset-0 z-50 bg-slate-950/85 backdrop-blur-md flex items-center justify-center p-4 md:p-8"
          onClick={() => setPortraitLightbox(false)}
        >
          <div
            className="relative w-full max-w-3xl glass-modal rounded-2xl overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setPortraitLightbox(false)}
              className="absolute top-4 right-4 z-20 p-2 rounded-lg bg-white/95 hover:bg-white text-slate-950 border border-slate-200 cursor-pointer"
              aria-label="Close lightbox"
            >
              <X className="w-5 h-5" />
            </button>
            <div className="aspect-[4/3] w-full bg-slate-950">
              <img
                src={portraitSrc}
                alt="MD. TAMIM IQBAL"
                referrerPolicy="no-referrer"
                className="w-full h-full object-contain"
              />
            </div>
          </div>
        </div>
      )}
    </>
  );
}

export function VisualGalleryAndSkills() {
  const { showreelFrames, paymentSettings } = useStore();
  const [activeIndex, setActiveIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const [lightboxFrame, setLightboxFrame] = useState<ShowreelFrame | null>(null);

  const portraitSrc = resolveImageUrl(paymentSettings.heroPortraitUrl, ASSET_IMAGES.portrait01);

  useEffect(() => {
    if (isPaused || lightboxFrame || showreelFrames.length === 0) return;
    const timer = setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % showreelFrames.length);
    }, 3400);
    return () => clearInterval(timer);
  }, [isPaused, lightboxFrame, showreelFrames.length]);

  const currentFrame = showreelFrames[activeIndex] ?? showreelFrames[0];
  const getFrameSrc = (frame: ShowreelFrame, idx: number) =>
    idx === 0 ? portraitSrc : resolveImageUrl(frame.imageUrl, ASSET_IMAGES.moment04);

  const stepFrame = (dir: -1 | 1) => {
    setActiveIndex((prev) => (prev + dir + showreelFrames.length) % showreelFrames.length);
  };

  return (
    <>
      {/* Captured Moments — Pure Animated Showcase */}
      {showreelFrames.length > 0 && currentFrame && (
        <section className="py-14 md:py-18 border-t border-slate-200/70 dark:border-white/10">
        <div className="max-w-[1200px] mx-auto px-4 md:px-8 space-y-7">
          <div className="flex items-center justify-between gap-4">
            <div>
              <p className="text-xs font-mono font-semibold text-blue-700 dark:text-blue-400 uppercase tracking-wider">
                Showreel
              </p>
              <h2 className="font-display text-2xl md:text-3xl font-bold text-slate-950 dark:text-white tracking-tight mt-0.5">
                Captured Moments
              </h2>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => stepFrame(-1)}
                className="p-2 rounded-lg glass-light text-slate-800 dark:text-slate-200 hover:text-blue-700 dark:hover:text-blue-400 cursor-pointer"
                aria-label="Previous frame"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => stepFrame(1)}
                className="p-2 rounded-lg glass-light text-slate-800 dark:text-slate-200 hover:text-blue-700 dark:hover:text-blue-400 cursor-pointer"
                aria-label="Next frame"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => setIsPaused((p) => !p)}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg glass-light text-xs font-semibold text-slate-800 dark:text-slate-200 hover:text-blue-700 dark:hover:text-blue-400 cursor-pointer"
              >
                {isPaused ? (
                  <Play className="w-3.5 h-3.5 text-blue-700 dark:text-blue-400" />
                ) : (
                  <Pause className="w-3.5 h-3.5 text-slate-950 dark:text-white" />
                )}
                <span className="hidden sm:inline">{isPaused ? 'Resume' : 'Pause'}</span>
              </button>
            </div>
          </div>

          <div
            className="space-y-4"
            onMouseEnter={() => setIsPaused(true)}
            onMouseLeave={() => setIsPaused(false)}
          >
            {/* Full-Width Animated Cinema Stage with Proper Aspect Ratio */}
            <div className="rounded-3xl overflow-hidden glass-light p-2">
              <div className="relative rounded-2xl overflow-hidden aspect-[4/3] sm:aspect-[16/10] md:h-[520px] w-full bg-slate-950">
                <AnimatePresence mode="wait">
                  <motion.div
                    key={currentFrame.id}
                    initial={{ opacity: 0, x: 28, scale: 1.02 }}
                    animate={{ opacity: 1, x: 0, scale: 1 }}
                    exit={{ opacity: 0, x: -28, scale: 0.99 }}
                    transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
                    className="absolute inset-0 flex items-center justify-center overflow-hidden"
                  >
                    {currentFrame.category === 'Portrait' || activeIndex === 0 ? (
                      <>
                        {/* Subtle ambient backdrop so Tamim's portrait keeps its exact natural ratio */}
                        <img
                          src={getFrameSrc(currentFrame, activeIndex)}
                          alt=""
                          aria-hidden="true"
                          referrerPolicy="no-referrer"
                          loading="lazy"
                          decoding="async"
                          className="absolute inset-0 w-full h-full object-cover object-top scale-110 blur-2xl opacity-35"
                        />
                        <div
                          aria-hidden="true"
                          className="absolute inset-0 bg-gradient-to-br from-blue-950/55 via-slate-950/60 to-blue-900/40"
                        />
                        <div className="relative z-10 h-[84%] sm:h-[88%] flex items-center justify-center px-4 pb-8">
                          <img
                            src={getFrameSrc(currentFrame, activeIndex)}
                            alt={currentFrame.title}
                            referrerPolicy="no-referrer"
                            loading="lazy"
                            decoding="async"
                            className="h-full w-auto max-w-full object-contain rounded-2xl border border-white/20 shadow-2xl"
                          />
                        </div>
                      </>
                    ) : (
                      <img
                        src={getFrameSrc(currentFrame, activeIndex)}
                        alt={currentFrame.title}
                        referrerPolicy="no-referrer"
                        loading="lazy"
                        decoding="async"
                        className="w-full h-full object-cover object-center"
                      />
                    )}
                  </motion.div>
                </AnimatePresence>

                <div className="absolute inset-x-0 bottom-0 z-20 p-4 md:p-6 bg-gradient-to-t from-slate-950/90 via-slate-950/35 to-transparent flex items-center justify-between gap-4">
                  <div className="flex items-center gap-3">
                    <span className="font-mono text-xs font-bold text-blue-300 tabular-nums">
                      {currentFrame.indexLabel} / {String(showreelFrames.length).padStart(2, '0')}
                    </span>
                    <span className="text-xs sm:text-sm font-medium text-white">
                      {currentFrame.title}
                    </span>
                  </div>

                  <button
                    type="button"
                    onClick={() =>
                      setLightboxFrame({
                        ...currentFrame,
                        imageUrl: getFrameSrc(currentFrame, activeIndex),
                      })
                    }
                    className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-white/90 hover:bg-white text-slate-950 text-xs font-semibold transition-colors cursor-pointer"
                  >
                    <Maximize2 className="w-3.5 h-3.5 text-blue-700" />
                    Expand
                  </button>
                </div>
              </div>
            </div>

            {/* Smooth Animated Progress Dots */}
            <div className="flex items-center justify-center gap-2 pt-1">
              {showreelFrames.map((frame, idx) => {
                const active = idx === activeIndex;
                return (
                  <button
                    key={frame.id}
                    type="button"
                    onClick={() => setActiveIndex(idx)}
                    aria-label={`View frame ${frame.indexLabel}`}
                    className={`h-2 rounded-full transition-all duration-300 cursor-pointer ${
                      active
                        ? 'w-10 bg-blue-700 dark:bg-blue-500'
                        : 'w-2.5 bg-slate-300 dark:bg-white/20 hover:bg-slate-400 dark:hover:bg-white/35'
                    }`}
                  />
                );
              })}
            </div>
          </div>
        </div>
      </section>
      )}

      {/* Core Skills & Competencies */}
      <section className="py-12 md:py-16 border-t border-slate-200/70 dark:border-white/10">
        <div className="max-w-[1200px] mx-auto px-4 md:px-8 space-y-6">
          <div>
            <p className="text-xs font-mono font-semibold text-blue-700 dark:text-blue-400 uppercase tracking-wider">
              Expertise
            </p>
            <h2 className="font-display text-2xl font-bold text-slate-950 dark:text-white tracking-tight mt-0.5">
              Core Skills &amp; Competencies
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-6">
            {CAPABILITY_GROUPS.map((group) => (
              <div
                key={group.num}
                className="border-t border-slate-300/80 dark:border-white/15 pt-3.5 space-y-2"
              >
                <div className="flex items-center gap-2">
                  <span className="font-mono text-xs font-bold text-blue-700 dark:text-blue-400 tabular-nums">
                    {group.num}
                  </span>
                  <h3 className="font-display text-sm font-bold text-slate-950 dark:text-white">
                    {group.title}
                  </h3>
                </div>
                <ul className="space-y-1 text-xs text-slate-600 dark:text-slate-400">
                  {group.items.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Fullscreen Photo Lightbox */}
      {lightboxFrame && (
        <div
          className="fixed inset-0 z-50 bg-slate-950/85 backdrop-blur-md flex items-center justify-center p-4 md:p-8"
          onClick={() => setLightboxFrame(null)}
        >
          <div
            className="relative w-full max-w-4xl glass-modal rounded-2xl overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setLightboxFrame(null)}
              className="absolute top-4 right-4 z-20 p-2 rounded-lg bg-white/95 hover:bg-white text-slate-950 border border-slate-200 cursor-pointer"
              aria-label="Close lightbox"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="aspect-[16/10] w-full bg-slate-950 relative">
              <img
                src={lightboxFrame.imageUrl || ASSET_IMAGES.moment04}
                alt={lightboxFrame.title}
                referrerPolicy="no-referrer"
                className="w-full h-full object-contain"
              />
            </div>

            <div className="px-6 py-4 bg-white/90 dark:bg-slate-950/95 border-t border-slate-200 dark:border-white/10 flex items-center justify-between gap-4">
              <div>
                <h3 className="font-display text-base font-bold text-slate-950 dark:text-white">
                  {lightboxFrame.title}
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400">{lightboxFrame.caption}</p>
              </div>
              <span className="font-mono text-xs text-blue-700 dark:text-blue-400 font-semibold">
                {lightboxFrame.indexLabel} / {String(showreelFrames.length).padStart(2, '0')}
              </span>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
