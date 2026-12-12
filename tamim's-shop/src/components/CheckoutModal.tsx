import React, { useEffect, useState } from 'react';
import {
  AlertCircle,
  ArrowLeft,
  Check,
  CheckCircle2,
  Copy,
  FileText,
  Lock,
  ShieldCheck,
  Tag,
} from 'lucide-react';
import { motion } from 'motion/react';
import { useStore } from '../context/StoreContext';
import type { Enrollment, PaymentMethod } from '../types/shop';
import { getCourseDiscountInfo } from '../utils/discount';
import { formatBDT } from '../utils/youtube';
import { BkashLogo, NagadLogo, PaymentBrandLogo, RocketLogo } from './BrandLogos';
import { InvoiceModal } from './InvoiceModal';
import { LocationFields } from './LocationFields';

const WALLET_GUIDES: Record<PaymentMethod, { name: string; ussd: string; steps: string[] }> = {
  bkash: {
    name: 'bKash',
    ussd: '*247#',
    steps: [
      'Open bKash App or dial *247#',
      'Choose "Send Money" and enter the wallet number',
      'Enter exact payable amount & confirm with PIN',
      'Copy the TrxID from your confirmation SMS',
    ],
  },
  nagad: {
    name: 'Nagad',
    ussd: '*167#',
    steps: [
      'Open Nagad App or dial *167#',
      'Choose "Send Money" and enter the wallet number',
      'Enter exact payable amount & confirm with PIN',
      'Copy the Transaction ID (TrxID) below',
    ],
  },
  rocket: {
    name: 'Rocket',
    ussd: '*322#',
    steps: [
      'Open Rocket App or dial *322#',
      'Choose "Send Money" and enter the wallet number',
      'Enter exact payable amount & confirm with PIN',
      'Copy the TxnId from the confirmation receipt',
    ],
  },
};

export function CheckoutModal() {
  const {
    checkoutCourseId,
    selectedCourseId,
    closeCheckout,
    courses,
    activeStudent,
    paymentSettings,
    validateCoupon,
    submitEnrollment,
    navigate,
    openAuth,
  } = useStore();

  const targetId = checkoutCourseId ?? selectedCourseId;
  const course = courses.find((c) => c.id === targetId) ?? courses[0];

  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('bkash');
  const [couponInput, setCouponInput] = useState('');
  const [appliedCouponCode, setAppliedCouponCode] = useState<string | null>(null);
  const [discountAmount, setDiscountAmount] = useState(0);
  const [couponError, setCouponError] = useState<string | null>(null);

  const [studentName, setStudentName] = useState(activeStudent?.name ?? '');
  const [studentEmail, setStudentEmail] = useState(activeStudent?.email ?? '');
  const [studentPhone, setStudentPhone] = useState(activeStudent?.phone ?? '');
  const [studentCountry, setStudentCountry] = useState(activeStudent?.country ?? 'Bangladesh');
  const [studentCity, setStudentCity] = useState(activeStudent?.city ?? 'Dhaka');
  const [studentLocation, setStudentLocation] = useState(activeStudent?.location ?? '');
  const [senderNumber, setSenderNumber] = useState('');
  const [trxId, setTrxId] = useState('');
  const [copied, setCopied] = useState(false);
  const [submittedReceipt, setSubmittedReceipt] = useState<Enrollment | null>(null);
  const [showInvoice, setShowInvoice] = useState(false);
  const [checkoutError, setCheckoutError] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});

  const clearFieldError = (field: string) => {
    setFieldErrors((prev) => {
      if (!prev[field]) return prev;
      const next = { ...prev };
      delete next[field];
      return next;
    });
  };

  useEffect(() => {
    if (activeStudent) {
      setStudentName(activeStudent.name);
      setStudentEmail(activeStudent.email);
      setStudentPhone(activeStudent.phone);
      setStudentCountry(activeStudent.country || 'Bangladesh');
      setStudentCity(activeStudent.city || 'Dhaka');
      setStudentLocation(activeStudent.location ?? '');
    }
  }, [activeStudent, targetId]);

  useEffect(() => {
    setCouponInput('');
    setAppliedCouponCode(null);
    setDiscountAmount(0);
    setCouponError(null);
    setSenderNumber('');
    setTrxId('');
    setSubmittedReceipt(null);
  }, [targetId]);

  if (!course) {
    return (
      <section className="py-16">
        <div className="max-w-[1100px] mx-auto px-4 md:px-8 text-center space-y-4">
          <p className="text-sm text-slate-600 dark:text-slate-400">
            No item selected for checkout.
          </p>
          <button
            type="button"
            onClick={() => navigate('courses')}
            className="px-5 py-2.5 rounded-xl bg-blue-700 text-white text-xs font-semibold cursor-pointer"
          >
            Browse Courses
          </button>
        </div>
      </section>
    );
  }

  const discountInfo = getCourseDiscountInfo(course);
  const finalAmount = Math.max(0, discountInfo.effectivePrice - discountAmount);

  const targetWalletNumber =
    paymentMethod === 'bkash'
      ? paymentSettings.bkashNumber
      : paymentMethod === 'nagad'
      ? paymentSettings.nagadNumber
      : paymentSettings.rocketNumber;

  const guide = WALLET_GUIDES[paymentMethod];

  const handleApplyCoupon = () => {
    const res = validateCoupon(couponInput, discountInfo.effectivePrice, course);
    if (!res.valid || !res.coupon) {
      setCouponError(res.error ?? 'Invalid coupon.');
      setAppliedCouponCode(null);
      setDiscountAmount(0);
      return;
    }
    setCouponError(null);
    setAppliedCouponCode(res.coupon.code);
    setDiscountAmount(res.discountAmount);
  };

  const handleCopyNumber = async () => {
    try {
      await navigator.clipboard.writeText(targetWalletNumber);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // Ignore clipboard failures
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const errs: Record<string, string> = {};
    if (!studentName.trim() || studentName.trim().length < 2) {
      errs.studentName = 'Invalid full name.';
    }
    if (!studentEmail.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(studentEmail.trim())) {
      errs.studentEmail = 'Invalid email address.';
    }
    if (!studentPhone.trim() || studentPhone.trim().length < 7) {
      errs.studentPhone = 'Invalid mobile number.';
    }
    if (!studentCountry.trim()) {
      errs.studentCountry = 'Invalid country.';
    }
    if (!studentCity.trim()) {
      errs.studentCity = 'Invalid city / district.';
    }
    if (!studentLocation.trim()) {
      errs.studentLocation = 'Invalid full location / address.';
    }
    if (!senderNumber.trim() || senderNumber.trim().length < 7) {
      errs.senderNumber = 'Invalid sender wallet number.';
    }
    if (!trxId.trim() || trxId.trim().length < 4) {
      errs.trxId = 'Invalid Transaction ID (TrxID).';
    }

    setFieldErrors(errs);
    if (Object.keys(errs).length > 0) {
      setCheckoutError('Invalid payment details. Please correct the fields highlighted in red.');
      return;
    }
    setCheckoutError(null);

    const created = submitEnrollment({
      courseId: course.id,
      studentName,
      studentEmail,
      studentPhone: studentPhone || senderNumber,
      studentCountry: studentCountry.trim(),
      studentCity: studentCity.trim(),
      studentLocation: studentLocation.trim() || undefined,
      paymentMethod,
      senderNumber,
      trxId,
      couponCode: appliedCouponCode,
    });
    if (created) {
      setSubmittedReceipt(created);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  return (
    <motion.section
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.38, ease: [0.16, 1, 0.3, 1] }}
      className="py-10 md:py-16"
    >
      <div className="max-w-[1140px] mx-auto px-4 md:px-8 space-y-8">
        {/* Top Navigation Row */}
        <div className="flex flex-wrap items-center justify-between gap-4">
          <button
            type="button"
            onClick={closeCheckout}
            className="inline-flex items-center gap-2 text-xs font-semibold text-slate-600 dark:text-slate-300 hover:text-slate-950 dark:hover:text-white cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            Back to {course.itemType === 'product' ? 'Product' : 'Course'} Details
          </button>

          <div className="inline-flex items-center gap-2 text-xs font-mono text-blue-700 dark:text-blue-400">
            <Lock className="w-3.5 h-3.5" />
            Verified Mobile Banking Checkout
          </div>
        </div>

        {submittedReceipt ? (
          <div className="max-w-2xl mx-auto glass-light rounded-3xl p-7 md:p-10 space-y-6">
            <div className="text-center space-y-2.5">
              <CheckCircle2 className="w-12 h-12 text-blue-700 dark:text-blue-400 mx-auto" />
              <p className="text-xs font-mono uppercase tracking-wider text-blue-700 dark:text-blue-400">
                Payment Verification Queued
              </p>
              <h1 className="font-display text-2xl md:text-3xl font-bold text-slate-950 dark:text-white">
                Order Submitted Successfully
              </h1>
              <p className="text-sm text-slate-600 dark:text-slate-300 max-w-md mx-auto">
                Your payment reference is queued for Admin verification. Access unlocks
                automatically once approved.
              </p>
            </div>

            <div className="rounded-2xl border border-slate-200 dark:border-white/10 bg-slate-50/80 dark:bg-white/5 p-6 space-y-3.5 text-xs">
              <div className="flex items-center justify-between">
                <span className="text-slate-500 dark:text-slate-400">Order Reference</span>
                <span className="font-mono font-semibold text-slate-950 dark:text-white">
                  {submittedReceipt.id}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-slate-500 dark:text-slate-400">Item</span>
                <span className="font-semibold text-slate-950 dark:text-white text-right max-w-[260px] truncate">
                  {submittedReceipt.courseTitle}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-slate-500 dark:text-slate-400">Payment Method</span>
                <span className="inline-flex rounded-md px-2 py-0.5 dark:bg-white/95">
                  <PaymentBrandLogo method={submittedReceipt.paymentMethod} className="h-5" />
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-slate-500 dark:text-slate-400">Transaction ID (TrxID)</span>
                <span className="font-mono font-bold text-blue-700 dark:text-blue-400">
                  {submittedReceipt.trxId}
                </span>
              </div>
              {submittedReceipt.studentLocation && (
                <div className="flex items-center justify-between">
                  <span className="text-slate-500 dark:text-slate-400">Location</span>
                  <span className="text-slate-900 dark:text-slate-200">
                    {submittedReceipt.studentLocation}
                  </span>
                </div>
              )}
              <div className="flex items-center justify-between">
                <span className="text-slate-500 dark:text-slate-400">Total Paid</span>
                <span className="font-mono font-bold text-slate-950 dark:text-white tabular-nums">
                  {formatBDT(submittedReceipt.finalAmount)}
                </span>
              </div>
              <div className="flex items-center justify-between pt-3 border-t border-slate-200 dark:border-white/10">
                <span className="text-slate-500 dark:text-slate-400">Verification Status</span>
                <span className="font-semibold text-blue-700 dark:text-blue-400">
                  Pending Admin Approval
                </span>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <button
                type="button"
                onClick={() => setShowInvoice(true)}
                className="py-3 rounded-xl border border-blue-200 dark:border-blue-500/30 bg-blue-50/70 dark:bg-blue-950/30 text-sm font-semibold text-blue-700 dark:text-blue-300 hover:bg-blue-100/80 dark:hover:bg-blue-950/50 inline-flex items-center justify-center gap-2 cursor-pointer"
              >
                <FileText className="w-4 h-4" />
                View Invoice
              </button>
              <button
                type="button"
                onClick={() => navigate('courses')}
                className="py-3 rounded-xl border border-slate-300 dark:border-white/15 text-sm font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-white/5 cursor-pointer"
              >
                Continue Browsing
              </button>
              <button
                type="button"
                onClick={() => navigate('student-dashboard')}
                className="py-3 rounded-xl bg-slate-950 dark:bg-blue-600 hover:bg-blue-700 dark:hover:bg-blue-500 text-white text-sm font-semibold cursor-pointer"
              >
                Open My Dashboard
              </button>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            {/* Left Column: Order Summary, Item Card & Promo Coupon */}
            <aside className="lg:col-span-5 space-y-6 lg:sticky lg:top-24">
              <div className="glass-light rounded-2xl overflow-hidden">
                {course.thumbnail && (
                  <div className="aspect-[16/9] w-full bg-slate-900 relative overflow-hidden">
                    <img
                      src={course.thumbnail}
                      alt={course.title}
                      referrerPolicy="no-referrer"
                      decoding="async"
                      className="w-full h-full object-cover"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-slate-950/75 via-transparent to-transparent" />
                    <div className="absolute bottom-3 left-4 right-4 flex items-center justify-between text-xs text-white/95">
                      <span className="font-mono">
                        {course.itemType === 'product' ? 'Digital Product' : 'Video Course'}
                      </span>
                      <span>{course.level}</span>
                    </div>
                  </div>
                )}

                <div className="p-6 space-y-5">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <p className="text-xs font-semibold text-blue-700 dark:text-blue-400">
                        {course.category}
                      </p>
                      {discountInfo.hasDiscount && (
                        <span className="px-2 py-0.5 rounded bg-rose-600 text-white font-mono text-[10px] font-bold">
                          DISCOUNT {discountInfo.percent}%
                        </span>
                      )}
                    </div>
                    <h1 className="font-display text-xl font-bold text-slate-950 dark:text-white mt-1 leading-snug">
                      {course.title}
                    </h1>
                    <p className="text-xs text-slate-600 dark:text-slate-400 mt-1.5 line-clamp-2">
                      {course.shortDescription}
                    </p>
                  </div>

                  {/* Coupon Box (Unavailable when item already has active discount) */}
                  {discountInfo.hasDiscount ? (
                    <div className="bg-rose-50/80 dark:bg-rose-950/30 border border-rose-200 dark:border-rose-500/30 rounded-xl p-4 space-y-1">
                      <div className="text-xs font-semibold text-rose-700 dark:text-rose-300">
                        {discountInfo.percent}% Active Discount Applied
                        {discountInfo.expiresAt ? ` (Valid until ${discountInfo.expiresAt})` : ''}
                      </div>
                      <p className="text-[11px] text-rose-600 dark:text-rose-400">
                        Coupons are not applicable on items that already have an active discount.
                      </p>
                    </div>
                  ) : (
                    <div className="bg-slate-50 dark:bg-white/5 border border-slate-200 dark:border-white/10 rounded-xl p-4 space-y-3">
                      <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
                        Teacher Coupon Code
                      </label>
                      <div className="flex gap-2">
                        <div className="relative flex-1">
                          <Tag className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                          <input
                            type="text"
                            value={couponInput}
                            onChange={(e) => setCouponInput(e.target.value.toUpperCase())}
                            placeholder="Enter coupon code"
                            className="w-full pl-9 pr-3 py-2 rounded-lg bg-white dark:bg-slate-950/70 border border-slate-200 dark:border-white/15 text-xs font-mono uppercase text-slate-900 dark:text-white placeholder:normal-case placeholder:text-slate-400 focus:outline-none focus:border-blue-700 dark:focus:border-blue-400"
                          />
                        </div>
                        <button
                          type="button"
                          onClick={handleApplyCoupon}
                          className="px-4 py-2 rounded-lg bg-slate-950 dark:bg-blue-600 hover:bg-blue-700 text-xs font-semibold text-white transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                        >
                          Apply
                        </button>
                      </div>

                      {couponError && (
                        <p className="text-xs text-rose-600 dark:text-rose-400 font-medium">
                          {couponError}
                        </p>
                      )}
                      {appliedCouponCode && (
                        <div className="flex items-center justify-between text-xs text-blue-700 dark:text-blue-400">
                          <span>
                            Coupon <span className="font-mono font-semibold">{appliedCouponCode}</span>{' '}
                            applied
                          </span>
                          <button
                            type="button"
                            onClick={() => {
                              setAppliedCouponCode(null);
                              setDiscountAmount(0);
                              setCouponInput('');
                            }}
                            className="text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white underline cursor-pointer"
                          >
                            Remove
                          </button>
                        </div>
                      )}
                    </div>
                  )}

                  {/* Price Breakdown */}
                  <div className="space-y-2.5 pt-2 border-t border-slate-200 dark:border-white/10 text-sm">
                    <div className="flex items-center justify-between text-slate-600 dark:text-slate-300">
                      <span>Subtotal</span>
                      <span className="font-mono tabular-nums">
                        {formatBDT(discountInfo.effectivePrice)}
                      </span>
                    </div>
                    {discountAmount > 0 && (
                      <div className="flex items-center justify-between text-blue-700 dark:text-blue-400">
                        <span>Coupon Discount</span>
                        <span className="font-mono tabular-nums">-{formatBDT(discountAmount)}</span>
                      </div>
                    )}
                    <div className="flex items-center justify-between pt-2.5 border-t border-slate-200 dark:border-white/10 font-bold text-slate-950 dark:text-white">
                      <span>Total Payable</span>
                      <span className="font-mono text-2xl text-blue-700 dark:text-blue-400 tabular-nums">
                        {formatBDT(finalAmount)}
                      </span>
                    </div>
                  </div>

                  {activeStudent && (
                    <div className="pt-3 border-t border-slate-200 dark:border-white/10 flex flex-wrap items-center gap-2.5">
                      <span className="inline-flex rounded-lg px-2 py-1 dark:bg-white/95">
                        <BkashLogo className="h-5" />
                      </span>
                      <span className="inline-flex rounded-lg px-2 py-1 dark:bg-white/95">
                        <NagadLogo className="h-5" />
                      </span>
                      <span className="inline-flex rounded-lg px-2 py-1 dark:bg-white/95">
                        <RocketLogo className="h-5" />
                      </span>
                    </div>
                  )}
                </div>
              </div>
            </aside>

            {/* Right Column: Payment Wallet Instructions + Student & TrxID Form */}
            <div className="lg:col-span-7 glass-light rounded-2xl p-6 md:p-8 space-y-6">
              <div>
                <p className="text-xs font-mono text-blue-700 dark:text-blue-400">
                  Tamim&apos;s Shop Checkout
                </p>
                <h2 className="font-display text-2xl font-bold text-slate-950 dark:text-white mt-0.5">
                  Complete Your Payment
                </h2>
                <p className="text-xs text-slate-600 dark:text-slate-400 mt-1">
                  Send the payable amount to our official wallet number below, then submit your
                  TrxID for verification.
                </p>
              </div>

              {!activeStudent ? (
                <div className="rounded-2xl border border-slate-200 dark:border-white/15 bg-slate-50/80 dark:bg-white/[0.03] p-6 sm:p-8 space-y-5 text-center">
                  <div className="w-12 h-12 rounded-2xl bg-slate-950 dark:bg-blue-600 text-white flex items-center justify-center mx-auto">
                    <Lock className="w-5 h-5" />
                  </div>
                  <div className="space-y-2 max-w-md mx-auto">
                    <div className="text-xs font-mono font-semibold uppercase tracking-wider text-rose-600 dark:text-rose-400">
                      Account Required Before Ordering
                    </div>
                    <h3 className="font-display text-xl font-bold text-slate-950 dark:text-white">
                      Please Sign In or Sign Up to{' '}
                      {course.itemType === 'product' ? 'Place Your Order' : 'Enroll'}
                    </h3>
                    <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                      You cannot place an order or enroll without an account. Sign in or create an
                      account first — you&apos;ll be brought right back here to complete payment and
                      receive your Membership ID &amp; official invoice.
                    </p>
                  </div>
                  <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-1">
                    <button
                      type="button"
                      onClick={() => openAuth('login', course.id)}
                      className="w-full sm:w-auto min-w-[150px] px-6 py-3 rounded-xl border border-slate-300 dark:border-white/20 bg-white dark:bg-white/10 hover:border-blue-700 text-sm font-semibold text-slate-900 dark:text-white transition-colors cursor-pointer"
                    >
                      Login
                    </button>
                    <button
                      type="button"
                      onClick={() => openAuth('register', course.id)}
                      className="w-full sm:w-auto min-w-[150px] px-6 py-3 rounded-xl bg-blue-700 hover:bg-blue-800 dark:bg-blue-600 dark:hover:bg-blue-500 text-white text-sm font-semibold transition-colors cursor-pointer"
                    >
                      Sign Up
                    </button>
                  </div>
                </div>
              ) : (
              <form onSubmit={handleSubmit} noValidate className="space-y-6">
                {checkoutError && (
                  <div className="p-3.5 rounded-xl bg-rose-50 dark:bg-rose-500/15 border border-rose-500 text-xs font-semibold text-rose-700 dark:text-rose-300 flex items-start gap-2">
                    <AlertCircle className="w-4 h-4 text-rose-600 dark:text-rose-400 shrink-0 mt-0.5" />
                    <span>{checkoutError}</span>
                  </div>
                )}

                {/* Step 1: Wallet Picker */}
                <div className="space-y-3">
                  <label className="block text-xs font-semibold text-slate-800 dark:text-slate-200">
                    1. Select Mobile Banking Method
                  </label>
                  <div className="grid grid-cols-3 gap-3">
                    {(['bkash', 'nagad', 'rocket'] as PaymentMethod[]).map((method) => (
                      <button
                        key={method}
                        type="button"
                        onClick={() => setPaymentMethod(method)}
                        className={`p-3 rounded-xl border flex items-center justify-center transition-all cursor-pointer ${
                          paymentMethod === method
                            ? 'border-blue-700 dark:border-blue-400 bg-blue-50/80 dark:bg-white/95 ring-2 ring-blue-700/25'
                            : 'border-slate-200 dark:border-white/15 bg-white dark:bg-white/90 hover:bg-slate-50 dark:hover:bg-white'
                        }`}
                      >
                        <PaymentBrandLogo method={method} className="h-7 sm:h-8" />
                      </button>
                    ))}
                  </div>
                </div>

                {/* Wallet Number & Send Money Steps */}
                <div className="p-5 rounded-2xl bg-blue-50/70 dark:bg-blue-950/35 border border-blue-200 dark:border-blue-500/30 space-y-3.5">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div className="text-xs text-slate-700 dark:text-slate-200">
                      Send{' '}
                      <span className="font-mono font-bold text-slate-950 dark:text-white tabular-nums">
                        {formatBDT(finalAmount)}
                      </span>{' '}
                      to {guide.name} ({paymentSettings.accountType}):
                    </div>
                    <div className="flex items-center gap-2.5">
                      <span className="font-mono text-base font-bold text-blue-800 dark:text-blue-400 tabular-nums">
                        {targetWalletNumber}
                      </span>
                      <button
                        type="button"
                        onClick={handleCopyNumber}
                        className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-white/15 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer"
                      >
                        {copied ? (
                          <>
                            <Check className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                            Copied
                          </>
                        ) : (
                          <>
                            <Copy className="w-3.5 h-3.5" /> Copy
                          </>
                        )}
                      </button>
                    </div>
                  </div>
                  <ol className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs text-slate-600 dark:text-slate-300 list-decimal list-inside">
                    {guide.steps.map((s, idx) => (
                      <li key={idx}>{s}</li>
                    ))}
                  </ol>
                </div>

                {/* Step 2: Student, Location & TrxID Details */}
                <div className="space-y-3">
                  <label className="block text-xs font-semibold text-slate-800 dark:text-slate-200">
                    2. Enter Your Details &amp; Transaction Reference
                  </label>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                        Full Name *
                      </label>
                      <input
                        type="text"
                        required
                        value={studentName}
                        onChange={(e) => {
                          setStudentName(e.target.value);
                          clearFieldError('studentName');
                        }}
                        placeholder="Your full name"
                        className={`w-full px-3.5 py-2.5 rounded-lg bg-white dark:bg-slate-950/70 border text-sm text-slate-900 dark:text-white focus:outline-none ${
                          fieldErrors.studentName
                            ? 'border-rose-500 ring-1 ring-rose-500/30'
                            : 'border-slate-200 dark:border-white/15 focus:border-blue-700 dark:focus:border-blue-400'
                        }`}
                      />
                      {fieldErrors.studentName && (
                        <p className="mt-1 text-[11px] font-semibold text-rose-600 dark:text-rose-400">
                          {fieldErrors.studentName}
                        </p>
                      )}
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                        Email Address *
                      </label>
                      <input
                        type="email"
                        required
                        value={studentEmail}
                        onChange={(e) => {
                          setStudentEmail(e.target.value);
                          clearFieldError('studentEmail');
                        }}
                        placeholder="you@example.com"
                        className={`w-full px-3.5 py-2.5 rounded-lg bg-white dark:bg-slate-950/70 border text-sm text-slate-900 dark:text-white focus:outline-none ${
                          fieldErrors.studentEmail
                            ? 'border-rose-500 ring-1 ring-rose-500/30'
                            : 'border-slate-200 dark:border-white/15 focus:border-blue-700 dark:focus:border-blue-400'
                        }`}
                      />
                      {fieldErrors.studentEmail && (
                        <p className="mt-1 text-[11px] font-semibold text-rose-600 dark:text-rose-400">
                          {fieldErrors.studentEmail}
                        </p>
                      )}
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                        Phone Number *
                      </label>
                      <input
                        type="tel"
                        required
                        value={studentPhone}
                        onChange={(e) => {
                          setStudentPhone(e.target.value);
                          clearFieldError('studentPhone');
                        }}
                        placeholder="01XXXXXXXXX"
                        className={`w-full px-3.5 py-2.5 rounded-lg bg-white dark:bg-slate-950/70 border text-sm font-mono text-slate-900 dark:text-white focus:outline-none ${
                          fieldErrors.studentPhone
                            ? 'border-rose-500 ring-1 ring-rose-500/30'
                            : 'border-slate-200 dark:border-white/15 focus:border-blue-700 dark:focus:border-blue-400'
                        }`}
                      />
                      {fieldErrors.studentPhone && (
                        <p className="mt-1 text-[11px] font-semibold text-rose-600 dark:text-rose-400">
                          {fieldErrors.studentPhone}
                        </p>
                      )}
                    </div>
                    <div className="sm:col-span-2 grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <LocationFields
                        country={studentCountry}
                        city={studentCity}
                        fullLocation={studentLocation}
                        onCountryChange={(val) => {
                          setStudentCountry(val);
                          clearFieldError('studentCountry');
                        }}
                        onCityChange={(val) => {
                          setStudentCity(val);
                          clearFieldError('studentCity');
                        }}
                        onFullLocationChange={(val) => {
                          setStudentLocation(val);
                          clearFieldError('studentLocation');
                        }}
                        countryError={fieldErrors.studentCountry}
                        cityError={fieldErrors.studentCity}
                        locationError={fieldErrors.studentLocation}
                        darkInput
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                        Your {guide.name} Payment Number *
                      </label>
                      <input
                        type="tel"
                        required
                        value={senderNumber}
                        onChange={(e) => {
                          setSenderNumber(e.target.value);
                          clearFieldError('senderNumber');
                        }}
                        placeholder="01XXXXXXXXX"
                        className={`w-full px-3.5 py-2.5 rounded-lg bg-white dark:bg-slate-950/70 border text-sm font-mono text-slate-900 dark:text-white focus:outline-none ${
                          fieldErrors.senderNumber
                            ? 'border-rose-500 ring-1 ring-rose-500/30'
                            : 'border-slate-200 dark:border-white/15 focus:border-blue-700 dark:focus:border-blue-400'
                        }`}
                      />
                      {fieldErrors.senderNumber && (
                        <p className="mt-1 text-[11px] font-semibold text-rose-600 dark:text-rose-400">
                          {fieldErrors.senderNumber}
                        </p>
                      )}
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                        Transaction ID (TrxID) *
                      </label>
                      <input
                        type="text"
                        required
                        value={trxId}
                        onChange={(e) => {
                          setTrxId(e.target.value.toUpperCase());
                          clearFieldError('trxId');
                        }}
                        placeholder="e.g. BKH9X42LM8"
                        className={`w-full px-3.5 py-2.5 rounded-lg bg-white dark:bg-slate-950/70 border text-sm font-mono uppercase text-slate-900 dark:text-white focus:outline-none ${
                          fieldErrors.trxId
                            ? 'border-rose-500 ring-1 ring-rose-500/30'
                            : 'border-slate-200 dark:border-white/15 focus:border-blue-700 dark:focus:border-blue-400'
                        }`}
                      />
                      {fieldErrors.trxId && (
                        <p className="mt-1 text-[11px] font-semibold text-rose-600 dark:text-rose-400">
                          {fieldErrors.trxId}
                        </p>
                      )}
                    </div>
                  </div>
                </div>

                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pt-4 border-t border-slate-200 dark:border-white/10">
                  <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                    <ShieldCheck className="w-4 h-4 text-blue-700 dark:text-blue-400 shrink-0" />
                    <span>Unlocks in My Dashboard immediately after Admin verification</span>
                  </div>
                  <button
                    type="submit"
                    className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-slate-950 dark:bg-blue-600 hover:bg-blue-700 dark:hover:bg-blue-500 text-white text-sm font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <ShieldCheck className="w-4 h-4" />
                    Confirm Order
                  </button>
                </div>
              </form>
              )}
            </div>
          </div>
        )}
      </div>
      {showInvoice && submittedReceipt && (
        <InvoiceModal
          enrollment={submittedReceipt}
          onClose={() => setShowInvoice(false)}
        />
      )}
    </motion.section>
  );
}
