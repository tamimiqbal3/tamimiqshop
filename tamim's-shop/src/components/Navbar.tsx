import React, { useState } from 'react';
import { Menu, Moon, Sun, X } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { ASSET_IMAGES, resolveImageUrl } from '../data/seedData';
import type { AppView } from '../types/shop';

export function Navbar() {
  const {
    currentView,
    navigate,
    openAuth,
    activeStudent,
    paymentSettings,
    theme,
    toggleTheme,
  } = useStore();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [avatarSrc, setAvatarSrc] = useState(
    resolveImageUrl(paymentSettings.heroPortraitUrl, ASSET_IMAGES.portrait01)
  );

  const handleNav = (view: AppView) => {
    setMobileOpen(false);
    navigate(view);
  };

  const handleAuthNav = (mode: 'login' | 'register') => {
    setMobileOpen(false);
    openAuth(mode);
  };

  const navLinks: { label: string; view: AppView; isActive: boolean }[] = [
    { label: 'Home', view: 'home', isActive: currentView === 'home' },
    {
      label: 'Courses',
      view: 'courses',
      isActive: currentView === 'courses' || currentView === 'course-detail',
    },
    { label: 'Products', view: 'products', isActive: currentView === 'products' },
    { label: 'Reviews', view: 'reviews', isActive: currentView === 'reviews' },
    { label: 'Contact', view: 'contact', isActive: currentView === 'contact' },
  ];

  return (
    <header className="sticky top-0 z-40 glass-header transition-colors">
      <div className="max-w-[1200px] mx-auto px-4 md:px-8 h-16 flex items-center justify-between gap-4 md:gap-6">
        {/* Brand Identity with Tamim's Photo Logo */}
        <button
          type="button"
          onClick={() => handleNav('home')}
          className="flex items-center gap-2.5 sm:gap-3 whitespace-nowrap shrink-0 cursor-pointer group"
        >
          <img
            src={avatarSrc}
            alt="MD. Tamim Iqbal"
            referrerPolicy="no-referrer"
            decoding="async"
            fetchPriority="high"
            onError={() => {
              if (avatarSrc !== ASSET_IMAGES.portraitFallback) {
                setAvatarSrc(ASSET_IMAGES.portraitFallback);
              }
            }}
            className="w-9 h-9 rounded-full object-cover object-top border border-slate-300 dark:border-blue-500/40 group-hover:border-blue-700 dark:group-hover:border-blue-400 transition-colors"
          />
          <span className="font-display text-base sm:text-lg font-bold tracking-tight text-slate-950 dark:text-white">
            Tamim&apos;s <span className="text-blue-700 dark:text-blue-400">Shop</span>
          </span>
        </button>

        {/* Clean Formal Navigation */}
        <nav className="hidden md:flex items-center gap-7 text-sm font-medium text-slate-600 dark:text-slate-300">
          {navLinks.map((item) => (
            <button
              key={item.view}
              type="button"
              onClick={() => handleNav(item.view)}
              className={`transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                item.isActive
                  ? 'text-blue-700 dark:text-blue-400 font-semibold'
                  : 'hover:text-slate-950 dark:hover:text-white'
              }`}
            >
              {item.label}
            </button>
          ))}
        </nav>

        {/* Theme Toggle + Login / Sign Up / Dashboard CTA */}
        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={toggleTheme}
            aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
            title={theme === 'dark' ? 'Light Mode' : 'Dark Mode'}
            className="p-2 rounded-lg border border-slate-200 dark:border-white/15 bg-white/80 dark:bg-white/5 text-slate-700 dark:text-slate-200 hover:border-blue-700 dark:hover:border-blue-400 hover:text-blue-700 dark:hover:text-blue-400 transition-colors cursor-pointer"
          >
            {theme === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
          </button>

          {activeStudent ? (
            <button
              type="button"
              onClick={() => handleNav('student-dashboard')}
              className={`inline-flex items-center justify-center px-3.5 sm:px-5 py-2 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                currentView === 'student-dashboard'
                  ? 'bg-blue-700 text-white'
                  : 'text-white bg-slate-950 dark:bg-blue-600 hover:bg-blue-700 dark:hover:bg-blue-500'
              }`}
            >
              My Dashboard
            </button>
          ) : (
            <>
              <button
                type="button"
                onClick={() => handleAuthNav('login')}
                className="inline-flex items-center justify-center px-3 sm:px-4 py-2 text-xs font-semibold text-slate-800 dark:text-slate-200 border border-slate-200 dark:border-white/15 bg-white/80 dark:bg-white/5 hover:border-blue-700 dark:hover:border-blue-400 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                Login
              </button>
              <button
                type="button"
                onClick={() => handleAuthNav('register')}
                className="inline-flex items-center justify-center px-3.5 sm:px-5 py-2 text-xs font-semibold text-white bg-blue-700 dark:bg-blue-600 hover:bg-blue-800 dark:hover:bg-blue-500 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                Sign Up
              </button>
            </>
          )}

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            className="md:hidden p-2 rounded-lg text-slate-700 dark:text-slate-200 hover:text-slate-950 dark:hover:text-white hover:bg-slate-100/80 dark:hover:bg-white/10 transition-colors"
            aria-label="Toggle navigation menu"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Navigation Drawer */}
      {mobileOpen && (
        <div className="md:hidden border-t border-slate-200/80 dark:border-white/10 bg-white/95 dark:bg-[#070B14]/95 backdrop-blur-xl px-4 py-3 space-y-1">
          {navLinks.map((item) => (
            <button
              key={item.view}
              type="button"
              onClick={() => handleNav(item.view)}
              className={`block w-full text-left py-2.5 px-3 rounded-lg text-sm font-medium ${
                item.isActive
                  ? 'bg-blue-50 dark:bg-blue-500/15 text-blue-700 dark:text-blue-400 font-semibold'
                  : 'text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-white/5'
              }`}
            >
              {item.label}
            </button>
          ))}
          {activeStudent ? (
            <div className="pt-2 border-t border-slate-200/70 dark:border-white/10">
              <button
                type="button"
                onClick={() => handleNav('student-dashboard')}
                className="w-full py-2.5 px-3 rounded-lg bg-slate-950 dark:bg-blue-600 text-xs font-semibold text-white text-center cursor-pointer"
              >
                Open My Dashboard
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-2 pt-2 border-t border-slate-200/70 dark:border-white/10">
              <button
                type="button"
                onClick={() => handleAuthNav('login')}
                className="py-2.5 rounded-lg border border-slate-200 dark:border-white/15 text-xs font-semibold text-slate-800 dark:text-white"
              >
                Login
              </button>
              <button
                type="button"
                onClick={() => handleAuthNav('register')}
                className="py-2.5 rounded-lg bg-blue-700 dark:bg-blue-600 text-xs font-semibold text-white"
              >
                Sign Up
              </button>
            </div>
          )}
        </div>
      )}
    </header>
  );
}
