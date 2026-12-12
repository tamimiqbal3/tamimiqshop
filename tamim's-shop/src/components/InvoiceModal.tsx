import React from 'react';
import { BadgeCheck, Printer, ShieldCheck, X } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { ASSET_IMAGES, resolveImageUrl } from '../data/seedData';
import type { Enrollment } from '../types/shop';
import { formatBDT } from '../utils/youtube';
import { PaymentBrandLogo } from './BrandLogos';

export function TamimSignatureGraphic({
  signerName = 'MD. Tamim Iqbal',
  signatureImageUrl,
}: {
  signerName?: string;
  signatureImageUrl?: string;
}) {
  return (
    <div className="inline-flex flex-col items-end">
      <div className="relative h-16 flex items-end justify-end pr-2">
        {signatureImageUrl ? (
          <img
            src={signatureImageUrl}
            alt={`${signerName} signature`}
            referrerPolicy="no-referrer"
            className="h-14 w-auto max-w-[200px] object-contain"
          />
        ) : (
          <svg
            viewBox="0 0 240 68"
            className="h-14 w-auto text-slate-950 dark:text-blue-200"
            fill="none"
            aria-label={`${signerName} authorized signature`}
          >
            {/* Calligraphic pen stroke for Tamim Iqbal */}
            <path
              d="M16 24 C34 15, 62 12, 86 15 C64 16, 48 18, 46 21 C41 31, 35 45, 31 54"
              stroke="currentColor"
              strokeWidth="2.4"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <path
              d="M52 43 C58 34, 66 33, 66 41 C66 47, 56 49, 53 45 C61 45, 68 41, 74 37 C76 44, 79 44, 83 37 C86 35, 89 43, 93 38 C97 34, 100 44, 105 38 C109 34, 113 43, 118 39"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <path
              d="M132 19 C139 14, 146 13, 144 22 C141 31, 134 43, 131 50 C137 46, 145 38, 152 38 C158 38, 154 47, 161 45 C167 43, 173 35, 177 25 C175 36, 172 47, 177 48 C184 48, 193 37, 204 37"
              stroke="currentColor"
              strokeWidth="2.1"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <path
              d="M24 59 C76 53, 146 51, 220 55"
              stroke="#1D4ED8"
              strokeWidth="1.9"
              strokeLinecap="round"
            />
            <circle cx="96" cy="28" r="1.6" fill="#1D4ED8" />
          </svg>
        )}
      </div>
      <div className="border-t border-slate-300 dark:border-white/20 pt-1.5 text-right min-w-[190px]">
        <div className="font-display text-xs font-bold text-slate-950 dark:text-white">
          {signerName}
        </div>
        <div className="text-[11px] text-slate-500 dark:text-slate-400">
          Founder &amp; Authorized Signatory · Tamim&apos;s Shop
        </div>
      </div>
    </div>
  );
}

export function InvoiceModal({
  enrollment,
  onClose,
}: {
  enrollment: Enrollment;
  onClose: () => void;
}) {
  const { courses, students, paymentSettings } = useStore();

  const item = courses.find((c) => c.id === enrollment.courseId);
  const student = students.find((s) => s.id === enrollment.studentId);
  const invoiceNumber = enrollment.id.startsWith('TD-')
    ? enrollment.id
    : `INV-${enrollment.id.replace('enr-', '').toUpperCase()}`;
  const isApproved = enrollment.status === 'approved';
  const isRejected = enrollment.status === 'rejected';
  const receiverNumber =
    enrollment.paymentMethod === 'bkash'
      ? paymentSettings.bkashNumber
      : enrollment.paymentMethod === 'nagad'
      ? paymentSettings.nagadNumber
      : paymentSettings.rocketNumber;

  const formattedDate = new Date(enrollment.createdAt).toLocaleDateString('en-GB', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });

  const portraitUrl = resolveImageUrl(paymentSettings.heroPortraitUrl, ASSET_IMAGES.portrait01);

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-950/75 backdrop-blur-sm flex items-start sm:items-center justify-center p-3 sm:p-6 overflow-y-auto"
      onClick={onClose}
    >
      <div
        id="invoice-print-area"
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-3xl bg-white dark:bg-[#0B101D] border border-slate-200 dark:border-white/15 rounded-2xl shadow-2xl overflow-hidden my-4"
      >
        {/* Top Action Bar (Hidden in Print) */}
        <div className="no-print px-5 sm:px-8 py-3.5 bg-slate-50 dark:bg-white/5 border-b border-slate-200 dark:border-white/10 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2 text-xs font-mono font-semibold text-blue-700 dark:text-blue-400">
            <ShieldCheck className="w-4 h-4" />
            Official Invoice · {invoiceNumber}
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-slate-950 dark:bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold transition-colors cursor-pointer"
            >
              <Printer className="w-3.5 h-3.5" />
              Print / Save PDF
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close invoice"
              className="p-1.5 rounded-lg text-slate-500 hover:text-slate-950 dark:text-slate-300 dark:hover:text-white hover:bg-slate-200/70 dark:hover:bg-white/10 cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Formal Invoice Document Body */}
        <div className="p-5 sm:p-8 md:p-10 space-y-8 text-slate-900 dark:text-slate-100">
          {/* Header Row */}
          <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-6 border-b border-slate-200 dark:border-white/10 pb-6">
            <div className="flex items-center gap-3.5">
              <img
                src={portraitUrl}
                alt="MD. Tamim Iqbal"
                referrerPolicy="no-referrer"
                decoding="async"
                className="w-12 h-12 rounded-full object-cover object-top border border-blue-600/40"
              />
              <div>
                <div className="font-display text-xl font-bold tracking-tight text-slate-950 dark:text-white">
                  Tamim&apos;s <span className="text-blue-700 dark:text-blue-400">Shop</span>
                </div>
                <div className="text-xs text-slate-500 dark:text-slate-400">
                  MD. Tamim Iqbal · Rajshahi, Bangladesh
                </div>
                <div className="text-[11px] font-mono text-slate-400">imtamimiqbal</div>
              </div>
            </div>

            <div className="sm:text-right space-y-1">
              <div className="text-[11px] font-mono uppercase tracking-widest text-slate-400">
                Payment Invoice
              </div>
              <div className="font-mono text-lg font-bold text-slate-950 dark:text-white">
                {invoiceNumber}
              </div>
              <div className="text-xs text-slate-500 dark:text-slate-400">
                Issued: <span className="font-mono">{formattedDate}</span>
              </div>
              <div className="pt-1">
                <span
                  className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-md text-[11px] font-mono font-bold uppercase ${
                    isApproved
                      ? 'bg-emerald-50 dark:bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-500/30'
                      : isRejected
                      ? 'bg-rose-50 dark:bg-rose-500/15 text-rose-700 dark:text-rose-300 border border-rose-200 dark:border-rose-500/30'
                      : 'bg-amber-50 dark:bg-amber-500/15 text-amber-700 dark:text-amber-300 border border-amber-200 dark:border-amber-500/30'
                  }`}
                >
                  {isApproved
                    ? 'Paid & Verified'
                    : isRejected
                    ? 'Rejected'
                    : 'Pending Verification'}
                </span>
              </div>
            </div>
          </div>

          {/* Bill To + Payment Details Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 text-xs">
            <div className="rounded-xl bg-slate-50 dark:bg-white/[0.03] border border-slate-200/80 dark:border-white/10 p-4 space-y-1.5">
              <div className="text-[11px] font-mono uppercase tracking-wider text-slate-400">
                Billed To
              </div>
              <div className="font-display text-sm font-bold text-slate-950 dark:text-white">
                {enrollment.studentName}
              </div>
              {student?.membershipId && (
                <div className="font-mono text-blue-700 dark:text-blue-400 font-semibold">
                  Membership ID: {student.membershipId}
                </div>
              )}
              <div className="text-slate-600 dark:text-slate-300">{enrollment.studentEmail}</div>
              <div className="font-mono text-slate-600 dark:text-slate-300">
                {enrollment.studentPhone}
              </div>
              {(enrollment.studentLocation || student?.location) && (
                <div className="text-slate-500 dark:text-slate-400">
                  {enrollment.studentLocation || student?.location}
                </div>
              )}
            </div>

            <div className="rounded-xl bg-slate-50 dark:bg-white/[0.03] border border-slate-200/80 dark:border-white/10 p-4 space-y-2">
              <div className="text-[11px] font-mono uppercase tracking-wider text-slate-400">
                Mobile Banking Reference
              </div>
              <div className="flex items-center justify-between gap-2">
                <span className="text-slate-500 dark:text-slate-400">Method</span>
                <span className="inline-flex rounded px-1.5 py-0.5 dark:bg-white/95">
                  <PaymentBrandLogo method={enrollment.paymentMethod} className="h-5" />
                </span>
              </div>
              <div className="flex items-center justify-between gap-2">
                <span className="text-slate-500 dark:text-slate-400">TrxID</span>
                <span className="font-mono font-bold text-blue-700 dark:text-blue-400">
                  {enrollment.trxId}
                </span>
              </div>
              <div className="flex items-center justify-between gap-2">
                <span className="text-slate-500 dark:text-slate-400">Sender Wallet</span>
                <span className="font-mono text-slate-800 dark:text-slate-200">
                  {enrollment.senderNumber}
                </span>
              </div>
              <div className="flex items-center justify-between gap-2">
                <span className="text-slate-500 dark:text-slate-400">Merchant / Receiver</span>
                <span className="font-mono text-slate-800 dark:text-slate-200">
                  {receiverNumber} ({paymentSettings.accountType})
                </span>
              </div>
            </div>
          </div>

          {/* Itemized Table */}
          <div className="rounded-xl border border-slate-200 dark:border-white/10 overflow-hidden">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-950 text-white">
                <tr>
                  <th className="py-3 px-4 font-semibold">Item Description</th>
                  <th className="py-3 px-4 font-semibold hidden sm:table-cell">Category</th>
                  <th className="py-3 px-4 font-semibold text-right">Amount</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 dark:divide-white/10">
                <tr>
                  <td className="py-4 px-4">
                    <div className="font-semibold text-slate-950 dark:text-white text-sm">
                      {enrollment.courseTitle}
                    </div>
                    <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                      {item?.itemType === 'product'
                        ? 'Digital Product & Resource Kit'
                        : 'Video Course Access & Modules'}
                    </div>
                  </td>
                  <td className="py-4 px-4 text-slate-600 dark:text-slate-300 hidden sm:table-cell">
                    {item?.category || 'Digital Education'}
                  </td>
                  <td className="py-4 px-4 text-right font-mono font-semibold text-slate-950 dark:text-white tabular-nums">
                    {formatBDT(enrollment.originalAmount)}
                  </td>
                </tr>
              </tbody>
            </table>

            <div className="bg-slate-50/80 dark:bg-white/[0.03] border-t border-slate-200 dark:border-white/10 px-4 py-4 space-y-2 text-xs">
              <div className="flex justify-between text-slate-600 dark:text-slate-300">
                <span>Subtotal</span>
                <span className="font-mono tabular-nums">
                  {formatBDT(enrollment.originalAmount)}
                </span>
              </div>
              {enrollment.discountAmount > 0 && (
                <div className="flex justify-between text-blue-700 dark:text-blue-400">
                  <span>
                    Promo Discount {enrollment.couponCode ? `(${enrollment.couponCode})` : ''}
                  </span>
                  <span className="font-mono tabular-nums">
                    -{formatBDT(enrollment.discountAmount)}
                  </span>
                </div>
              )}
              <div className="flex justify-between items-baseline pt-2 border-t border-slate-200 dark:border-white/10">
                <span className="font-display text-sm font-bold text-slate-950 dark:text-white">
                  Total Paid
                </span>
                <span className="font-mono text-xl font-bold text-blue-700 dark:text-blue-400 tabular-nums">
                  {formatBDT(enrollment.finalAmount)}
                </span>
              </div>
            </div>
          </div>

          {/* Official Seal & Tamim's Authorized Signature */}
          <div className="pt-4 border-t border-slate-200 dark:border-white/10 flex flex-col sm:flex-row sm:items-end justify-between gap-6">
            <div className="flex items-center gap-3 text-xs text-slate-500 dark:text-slate-400">
              <div className="w-11 h-11 rounded-full border-2 border-blue-700/40 dark:border-blue-400/40 flex items-center justify-center shrink-0">
                <BadgeCheck className="w-5 h-5 text-blue-700 dark:text-blue-400" />
              </div>
              <div>
                <div className="font-semibold text-slate-800 dark:text-slate-200">
                  Electronically Verified Invoice
                </div>
                <div className="text-[11px]">
                  Valid for course access &amp; official purchase record at Tamim&apos;s Shop.
                </div>
              </div>
            </div>

            <TamimSignatureGraphic
              signerName={paymentSettings.signatureName || 'MD. Tamim Iqbal'}
              signatureImageUrl={paymentSettings.signatureImageUrl}
            />
          </div>
        </div>
      </div>
    </div>
  );
}
