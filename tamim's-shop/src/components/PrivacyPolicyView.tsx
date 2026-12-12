import React from 'react';
import { ArrowLeft, Shield } from 'lucide-react';
import { useStore } from '../context/StoreContext';

export function PrivacyPolicyView() {
  const { navigate } = useStore();

  return (
    <section className="py-12 md:py-16">
      <div className="max-w-4xl mx-auto px-5 md:px-8 space-y-8">
        <button
          type="button"
          onClick={() => navigate('home')}
          className="inline-flex items-center gap-2 text-xs font-medium text-slate-600 dark:text-slate-300 hover:text-slate-950 dark:hover:text-white cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Home
        </button>

        <div className="glass-light rounded-2xl p-7 md:p-10 space-y-8">
          <div className="space-y-2 border-b border-slate-200 dark:border-white/10 pb-6">
            <div className="inline-flex items-center gap-2 text-xs font-mono text-blue-700 dark:text-blue-400">
              <Shield className="w-4 h-4" />
              Legal &amp; Data Protection
            </div>
            <h1 className="font-display text-3xl md:text-4xl font-bold text-slate-950 dark:text-white">
              Privacy Policy — Tamim&apos;s Shop
            </h1>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Effective Date: December 2026 <span aria-hidden="true">·</span> Operator: MD. Tamim Iqbal, Rajshahi, Bangladesh
            </p>
          </div>

          <div className="space-y-6 text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
            <div className="space-y-2">
              <h2 className="font-display text-lg font-semibold text-slate-950 dark:text-white">
                1. Information We Collect
              </h2>
              <p>
                When you register for a member account, enroll in a course, order a digital
                product, submit a review, or send a contact inquiry on Tamim&apos;s Shop, we
                collect only the details necessary to deliver your learning experience: your full
                name, Membership ID, email address, mobile number, city/location, progress, and
                payment verification references.
              </p>
            </div>

            <div className="space-y-2">
              <h2 className="font-display text-lg font-semibold text-slate-950 dark:text-white">
                2. bKash, Nagad &amp; Rocket Payment Verification
              </h2>
              <p>
                Tamim&apos;s Shop never stores your mobile banking PIN, OTP, or wallet credentials.
                At checkout, you only provide the sender mobile number and the official Transaction
                ID (TrxID) generated after you send the payable amount. This TrxID is reviewed
                strictly by the platform administrator to verify payment and unlock access.
              </p>
            </div>

            <div className="space-y-2">
              <h2 className="font-display text-lg font-semibold text-slate-950 dark:text-white">
                3. Embedded Video Lessons &amp; YouTube Privacy Mode
              </h2>
              <p>
                Approved video courses stream directly inside the Dashboard Classroom using
                YouTube&apos;s privacy-enhanced embed player (
                <span className="font-mono text-blue-700 dark:text-blue-400">youtube-nocookie.com</span>
                ). Video links remain locked and inaccessible prior to manual enrollment approval.
              </p>
            </div>

            <div className="space-y-2">
              <h2 className="font-display text-lg font-semibold text-slate-950 dark:text-white">
                4. Local Storage &amp; Browser Data
              </h2>
              <p>
                Your account session, Membership ID, enrollments, lesson completion progress, and
                theme preference are persisted locally in your browser&apos;s{' '}
                <span className="font-mono text-blue-700 dark:text-blue-400">localStorage</span>.
                You may clear or reset your stored data at any time through your browser settings
                or the Admin Settings panel.
              </p>
            </div>

            <div className="space-y-2">
              <h2 className="font-display text-lg font-semibold text-slate-950 dark:text-white">
                5. Refunds, Disputes &amp; Contact
              </h2>
              <p>
                If you submit an incorrect Transaction ID or encounter a verification issue, you
                may resubmit an updated TrxID from your Order Track System inside the Dashboard or
                reach out directly via the Contact page.
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
