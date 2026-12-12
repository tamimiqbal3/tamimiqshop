import React, { useState } from 'react';
import type { PaymentMethod } from '../types/shop';

export const PAYMENT_LOGO_URLS: Record<PaymentMethod, string> = {
  bkash:
    'https://static.vecteezy.com/system/resources/thumbnails/068/706/001/small_2x/bkash-logo-horizontal-bangla-mobile-banking-app-icon-free-png.png',
  nagad: 'https://www.logo.wine/a/logo/Nagad/Nagad-Logo.wine.svg',
  rocket:
    'https://static.vecteezy.com/system/resources/previews/068/706/013/non_2x/rocket-color-logo-mobile-banking-icon-free-png.png',
};

/**
 * bKash Logo (User-provided asset with clean vector fallback)
 */
export function BkashLogo({ className = 'h-8' }: { className?: string }) {
  const [failed, setFailed] = useState(false);

  if (!failed) {
    return (
      <img
        src={PAYMENT_LOGO_URLS.bkash}
        alt="bKash"
        referrerPolicy="no-referrer"
        loading="lazy"
        decoding="async"
        onError={() => setFailed(true)}
        className={`${className} w-auto max-w-[130px] object-contain select-none`}
      />
    );
  }

  return (
    <svg
      viewBox="0 0 132 40"
      className={className}
      role="img"
      aria-label="bKash"
      fill="none"
    >
      <g transform="translate(6, 5)">
        <path d="M16 4L25 14L15 17L16 4Z" fill="#E2136E" />
        <path d="M25 14L33 10L26 21L15 17L25 14Z" fill="#C90F60" />
        <path d="M15 17L26 21L19 29L10 23L15 17Z" fill="#E2136E" />
        <path d="M4 13L16 4L15 17L4 13Z" fill="#F03D8C" />
        <path d="M26 21L33 19L28 26L26 21Z" fill="#A60B4E" />
      </g>
      <text
        x="46"
        y="26"
        fill="#E2136E"
        fontFamily="Plus Jakarta Sans, Inter, sans-serif"
        fontWeight="700"
        fontSize="18"
        letterSpacing="-0.03em"
      >
        bKash
      </text>
    </svg>
  );
}

/**
 * Nagad Logo (User-provided asset with clean vector fallback)
 */
export function NagadLogo({ className = 'h-8' }: { className?: string }) {
  const [failed, setFailed] = useState(false);

  if (!failed) {
    return (
      <img
        src={PAYMENT_LOGO_URLS.nagad}
        alt="Nagad"
        referrerPolicy="no-referrer"
        loading="lazy"
        decoding="async"
        onError={() => setFailed(true)}
        className={`${className} w-auto max-w-[130px] object-contain select-none`}
      />
    );
  }

  return (
    <svg
      viewBox="0 0 132 40"
      className={className}
      role="img"
      aria-label="Nagad"
      fill="none"
    >
      <g transform="translate(6, 6)">
        <circle cx="14" cy="14" r="13" fill="#ED1C24" />
        <path
          d="M14 4C18.8 9 20.2 14.8 14 24C7.8 14.8 9.2 9 14 4Z"
          fill="#F7941D"
        />
        <path
          d="M14 9.5C16.4 12.2 17 15.6 14 20.8C11 15.6 11.6 12.2 14 9.5Z"
          fill="#FFFFFF"
          fillOpacity="0.95"
        />
      </g>
      <text
        x="42"
        y="26"
        fill="#EA580C"
        fontFamily="Plus Jakarta Sans, Inter, sans-serif"
        fontWeight="700"
        fontSize="18"
        letterSpacing="-0.02em"
      >
        Nagad
      </text>
    </svg>
  );
}

/**
 * DBBL Rocket Logo (User-provided asset with clean vector fallback)
 */
export function RocketLogo({ className = 'h-8' }: { className?: string }) {
  const [failed, setFailed] = useState(false);

  if (!failed) {
    return (
      <img
        src={PAYMENT_LOGO_URLS.rocket}
        alt="Rocket"
        referrerPolicy="no-referrer"
        loading="lazy"
        decoding="async"
        onError={() => setFailed(true)}
        className={`${className} w-auto max-w-[130px] object-contain select-none`}
      />
    );
  }

  return (
    <svg
      viewBox="0 0 136 40"
      className={className}
      role="img"
      aria-label="Rocket"
      fill="none"
    >
      <g transform="translate(6, 6)">
        <circle cx="14" cy="14" r="13" fill="#8C3494" />
        <circle cx="14" cy="14" r="10.5" stroke="#FFFFFF" strokeOpacity="0.35" strokeWidth="1" />
        <path d="M14 6L20 15.5H16V22H12V15.5H8L14 6Z" fill="#FFFFFF" />
      </g>
      <text
        x="41"
        y="26"
        fill="#8C3494"
        fontFamily="Plus Jakarta Sans, Inter, sans-serif"
        fontWeight="700"
        fontSize="17.5"
        letterSpacing="-0.02em"
      >
        Rocket
      </text>
    </svg>
  );
}

export function PaymentBrandLogo({
  method,
  className = 'h-8',
}: {
  method: PaymentMethod;
  className?: string;
}) {
  if (method === 'bkash') return <BkashLogo className={className} />;
  if (method === 'nagad') return <NagadLogo className={className} />;
  return <RocketLogo className={className} />;
}

export const FAB_LOGO_URL =
  'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTiTF0iG_pB7mR5tM8JpCguuclD_OGya8e5gaQ9v7zZyg&s';

export function FabLogo({ className = 'w-10 h-10' }: { className?: string }) {
  const [failed, setFailed] = useState(false);

  if (!failed) {
    return (
      <img
        src={FAB_LOGO_URL}
        alt="FAB — Fahad Academy For Biology"
        referrerPolicy="no-referrer"
        loading="lazy"
        decoding="async"
        onError={() => setFailed(true)}
        className={`${className} rounded-xl object-cover border border-slate-200/80 dark:border-white/15 bg-white shrink-0 select-none`}
      />
    );
  }

  return (
    <div
      className={`${className} rounded-xl bg-blue-50 dark:bg-blue-950/60 border border-blue-200 dark:border-blue-500/30 flex items-center justify-center font-mono text-xs font-bold text-blue-700 dark:text-blue-300 shrink-0`}
      aria-label="FAB — Fahad Academy For Biology Logo"
    >
      FAB
    </div>
  );
}

/**
 * Pure backgroundless floating client logo mark — Larger Logo-Only Emblem in Blue & Black
 */
export function ClientLogoMark({
  name,
  organization,
  logoUrl,
  index = 0,
}: {
  name: string;
  organization: string;
  logoUrl?: string;
  index?: number;
}) {
  if (logoUrl) {
    return (
      <div
        className="inline-flex items-center justify-center px-5 py-2 opacity-85 hover:opacity-100 transition-opacity shrink-0"
        title={name}
        aria-label={name}
      >
        <img
          src={logoUrl}
          alt={name}
          referrerPolicy="no-referrer"
          loading="lazy"
          decoding="async"
          className="h-12 sm:h-14 w-auto max-w-[170px] object-contain transition-transform duration-300 hover:scale-105"
        />
      </div>
    );
  }

  const abbr = (organization || name)
    .replace(/[^A-Za-z0-9 ]/g, '')
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 3)
    .map((w) => w[0]?.toUpperCase())
    .join('')
    .slice(0, 3);

  const variant = index % 4;

  return (
    <div
      className="inline-flex items-center justify-center px-5 py-2 text-slate-900 dark:text-slate-100 hover:text-blue-700 dark:hover:text-blue-400 transition-all duration-300 hover:scale-105 shrink-0"
      title={name}
      aria-label={name}
    >
      <svg viewBox="0 0 64 56" className="w-16 h-14 sm:w-20 sm:h-16" fill="none" aria-hidden="true">
        {variant === 0 && (
          <>
            <path
              d="M12 44L32 10L52 44H12Z"
              stroke="currentColor"
              strokeWidth="2.6"
              strokeLinejoin="round"
            />
            <circle cx="32" cy="34" r="3.4" fill="#2563EB" />
          </>
        )}
        {variant === 1 && (
          <>
            <rect
              x="12"
              y="10"
              width="40"
              height="36"
              rx="9"
              stroke="currentColor"
              strokeWidth="2.6"
            />
            <path d="M22 28H42" stroke="#2563EB" strokeWidth="2.8" strokeLinecap="round" />
            <circle cx="32" cy="20" r="2.6" fill="currentColor" />
          </>
        )}
        {variant === 2 && (
          <>
            <circle cx="32" cy="28" r="18" stroke="currentColor" strokeWidth="2.6" />
            <circle cx="32" cy="28" r="6" fill="#2563EB" />
            <path d="M32 6V13M32 43V50" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" />
          </>
        )}
        {variant === 3 && (
          <>
            <path
              d="M14 17H50M14 28H38M14 39H50"
              stroke="currentColor"
              strokeWidth="3"
              strokeLinecap="round"
            />
            <circle cx="46" cy="28" r="3.8" fill="#2563EB" />
          </>
        )}
        {abbr && (
          <text
            x="32"
            y="53"
            textAnchor="middle"
            fill="currentColor"
            fillOpacity="0.55"
            fontFamily="JetBrains Mono, monospace"
            fontWeight="700"
            fontSize="8.5"
            letterSpacing="0.14em"
          >
            {abbr}
          </text>
        )}
      </svg>
    </div>
  );
}
