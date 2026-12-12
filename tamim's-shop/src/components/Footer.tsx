import React, { useState } from 'react';
import { AlertCircle, ArrowUpRight, CheckCircle2, Info, X } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { ASSET_IMAGES, resolveImageUrl } from '../data/seedData';

export function ToastContainer() {
  const { toasts, dismissToast } = useStore();

  if (toasts.length === 0) return null;

  return (
    <div className="fixed bottom-5 right-5 z-50 flex flex-col gap-2.5 max-w-sm w-full pointer-events-none px-4 sm:px-0">
      {toasts.map((toast) => (
        <div
          key={toast.id}
          className={`pointer-events-auto glass-modal rounded-xl px-4 py-3 flex items-center justify-between gap-3 border ${
            toast.tone === 'error'
              ? 'border-slate-950/20 dark:border-rose-400/30 text-slate-950 dark:text-white'
              : 'border-blue-200 dark:border-blue-500/30 text-slate-950 dark:text-white'
          }`}
        >
          <div className="flex items-center gap-2.5 text-xs font-medium">
            {toast.tone === 'error' ? (
              <AlertCircle className="w-4 h-4 text-slate-950 dark:text-rose-400 shrink-0" />
            ) : toast.tone === 'info' ? (
              <Info className="w-4 h-4 text-blue-700 dark:text-blue-400 shrink-0" />
            ) : (
              <CheckCircle2 className="w-4 h-4 text-blue-700 dark:text-blue-400 shrink-0" />
            )}
            <span>{toast.message}</span>
          </div>
          <button
            type="button"
            onClick={() => dismissToast(toast.id)}
            className="p-1 text-slate-400 hover:text-slate-900 dark:hover:text-white cursor-pointer"
            aria-label="Dismiss notification"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      ))}
    </div>
  );
}

export function Footer() {
  const { navigate, openAuth, activeStudent, paymentSettings } = useStore();
  const [avatarSrc, setAvatarSrc] = useState(
    resolveImageUrl(paymentSettings.heroPortraitUrl, ASSET_IMAGES.portrait01)
  );

  return (
    <footer className="border-t border-slate-200/80 dark:border-white/10 glass-header">
      <div className="max-w-[1200px] mx-auto px-4 md:px-8 py-14">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-10 pb-12 border-b border-slate-200/80 dark:border-white/10">
          {/* Column 1: Brand with Tamim's Photo */}
          <div className="md:col-span-5 space-y-4">
            <div className="flex items-center gap-3">
              <img
                src={avatarSrc}
                alt="MD. Tamim Iqbal"
                referrerPolicy="no-referrer"
                loading="lazy"
                decoding="async"
                onError={() => {
                  if (avatarSrc !== ASSET_IMAGES.portraitFallback) {
                    setAvatarSrc(ASSET_IMAGES.portraitFallback);
                  }
                }}
                className="w-9 h-9 rounded-full object-cover object-top border border-slate-300 dark:border-blue-500/40"
              />
              <span className="font-display text-xl font-bold tracking-tight text-slate-950 dark:text-white">
                Tamim&apos;s <span className="text-blue-700 dark:text-blue-400">Shop</span>
              </span>
            </div>
            <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed max-w-sm">
              Video courses, digital products, and engineering studio by MD. Tamim Iqbal — serving
              learners and clients in Bangladesh and worldwide.
            </p>
            <div className="pt-1">
              <button
                type="button"
                onClick={() => navigate('contact')}
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-blue-700 dark:text-blue-400 hover:text-slate-950 dark:hover:text-white cursor-pointer"
              >
                Contact Me
                <ArrowUpRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          {/* Column 2: Explore */}
          <div className="md:col-span-2 space-y-3">
            <h3 className="text-xs font-bold text-slate-950 dark:text-white uppercase tracking-wider">
              Explore
            </h3>
            <ul className="space-y-2.5 text-sm text-slate-600 dark:text-slate-400">
              <li>
                <button
                  type="button"
                  onClick={() => navigate('home')}
                  className="hover:text-blue-700 dark:hover:text-blue-400 transition-colors cursor-pointer"
                >
                  Home
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => navigate('courses')}
                  className="hover:text-blue-700 dark:hover:text-blue-400 transition-colors cursor-pointer"
                >
                  Courses
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => navigate('products')}
                  className="hover:text-blue-700 dark:hover:text-blue-400 transition-colors cursor-pointer"
                >
                  Products
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => navigate('reviews')}
                  className="hover:text-blue-700 dark:hover:text-blue-400 transition-colors cursor-pointer"
                >
                  Reviews
                </button>
              </li>
            </ul>
          </div>

          {/* Column 3: Account & Support */}
          <div className="md:col-span-2 space-y-3">
            <h3 className="text-xs font-bold text-slate-950 dark:text-white uppercase tracking-wider">
              Account
            </h3>
            <ul className="space-y-2.5 text-sm text-slate-600 dark:text-slate-400">
              <li>
                <button
                  type="button"
                  onClick={() => navigate('student-dashboard')}
                  className="hover:text-blue-700 dark:hover:text-blue-400 transition-colors cursor-pointer"
                >
                  My Dashboard
                </button>
              </li>
              {!activeStudent && (
                <>
                  <li>
                    <button
                      type="button"
                      onClick={() => openAuth('login')}
                      className="hover:text-blue-700 dark:hover:text-blue-400 transition-colors cursor-pointer"
                    >
                      Login
                    </button>
                  </li>
                  <li>
                    <button
                      type="button"
                      onClick={() => openAuth('register')}
                      className="hover:text-blue-700 dark:hover:text-blue-400 transition-colors cursor-pointer"
                    >
                      Sign Up
                    </button>
                  </li>
                </>
              )}
              <li>
                <button
                  type="button"
                  onClick={() => navigate('contact')}
                  className="hover:text-blue-700 dark:hover:text-blue-400 transition-colors cursor-pointer"
                >
                  Contact
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => navigate('privacy-policy')}
                  className="hover:text-blue-700 dark:hover:text-blue-400 transition-colors cursor-pointer"
                >
                  Privacy Policy
                </button>
              </li>
            </ul>
          </div>

          {/* Column 4: Worldwide Delivery */}
          <div className="md:col-span-3 space-y-3">
            <h3 className="text-xs font-bold text-slate-950 dark:text-white uppercase tracking-wider">
              Worldwide Delivery
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
              Instant course dashboard access, digital resources, and global web delivery from
              Bangladesh.
            </p>
            <button
              type="button"
              onClick={() => navigate('contact')}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-blue-700 dark:text-blue-400 hover:underline cursor-pointer"
            >
              Start a Project
              <ArrowUpRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        <div className="pt-6 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs text-slate-500 dark:text-slate-400">
          <p>© {new Date().getFullYear()} Tamim&apos;s Shop — MD. Tamim Iqbal. All rights reserved.</p>
          <p>
            Based in Rajshahi <span aria-hidden="true">·</span> Serving Worldwide
          </p>
        </div>
      </div>
    </footer>
  );
}
