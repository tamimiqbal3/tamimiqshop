import React, { useEffect, useState } from 'react';
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  Building2,
  Calendar,
  Check,
  Loader2,
  ShieldCheck,
} from 'lucide-react';
import { motion } from 'motion/react';
import { useStore } from '../context/StoreContext';
import { ASSET_IMAGES, resolveImageUrl } from '../data/seedData';
import { validateStrongPassword } from '../utils/discount';
import { LocationFields } from './LocationFields';

export function LoginPage() {
  const {
    authModeIntent,
    pendingCheckoutCourseId,
    clearPendingCheckout,
    openCheckout,
    loginStudent,
    registerStudent,
    resetStudentPassword,
    loginWithGoogle,
    navigate,
    paymentSettings,
  } = useStore();

  const [mode, setMode] = useState<'login' | 'register' | 'forgot'>(authModeIntent);
  const [name, setName] = useState('');
  const [dateOfBirth, setDateOfBirth] = useState('');
  const [phone, setPhone] = useState('');
  const [country, setCountry] = useState('Bangladesh');
  const [city, setCity] = useState('Dhaka');
  const [location, setLocation] = useState('');
  const [institution, setInstitution] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [infoMessage, setInfoMessage] = useState<string | null>(null);
  const [avatarSrc, setAvatarSrc] = useState(
    resolveImageUrl(paymentSettings.heroPortraitUrl, ASSET_IMAGES.portrait01)
  );

  useEffect(() => {
    setMode(authModeIntent);
    setError(null);
    setFieldErrors({});
    setInfoMessage(null);
  }, [authModeIntent]);

  const clearFieldError = (field: string) => {
    setFieldErrors((prev) => {
      if (!prev[field]) return prev;
      const next = { ...prev };
      delete next[field];
      return next;
    });
  };

  const strength = validateStrongPassword(password);
  const passwordsMatch = password.length > 0 && password === confirmPassword;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setInfoMessage(null);

    const emailValid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());

    if (mode === 'forgot') {
      if (!emailValid) {
        setFieldErrors({ email: 'Invalid email address.' });
        setError('Invalid email address. Please enter your registered email.');
        return;
      }
      setFieldErrors({});
      setSubmitting(true);
      try {
        const res = await resetStudentPassword(email);
        if (!res.ok) {
          setError(res.error ?? 'Could not send reset email.');
          return;
        }
        setInfoMessage(`Password reset link sent to ${email.trim().toLowerCase()}.`);
      } finally {
        setSubmitting(false);
      }
      return;
    }

    if (mode === 'login') {
      const errs: Record<string, string> = {};
      if (!emailValid) errs.email = 'Invalid email address.';
      if (!password) errs.password = 'Invalid password — enter your password.';
      setFieldErrors(errs);
      if (Object.keys(errs).length > 0) {
        setError('Invalid login credentials. Please check the fields marked in red.');
        return;
      }
      setSubmitting(true);
      try {
        const res = await loginStudent(email, password);
        if (!res.ok) {
          setError(res.error ?? 'Invalid email or password.');
          return;
        }
        if (pendingCheckoutCourseId) {
          const target = pendingCheckoutCourseId;
          clearPendingCheckout();
          openCheckout(target);
        } else {
          navigate('student-dashboard');
        }
      } finally {
        setSubmitting(false);
      }
      return;
    }

    // Full validation for Sign Up
    const errs: Record<string, string> = {};
    if (!name.trim() || name.trim().length < 2) errs.name = 'Invalid full name.';
    if (!dateOfBirth) errs.dateOfBirth = 'Invalid or missing date of birth.';
    if (!phone.trim() || phone.trim().length < 7) errs.phone = 'Invalid mobile number.';
    if (!country.trim()) errs.country = 'Invalid country name.';
    if (!city.trim()) errs.city = 'Invalid city / district.';
    if (!location.trim()) errs.location = 'Invalid full location / address.';
    if (!institution.trim()) errs.institution = 'Invalid institution / profession.';
    if (!emailValid) errs.email = 'Invalid email address.';
    if (!strength.valid) errs.password = strength.error ?? 'Invalid password.';
    if (!passwordsMatch) errs.confirmPassword = 'Invalid confirmation — passwords do not match.';

    setFieldErrors(errs);
    if (Object.keys(errs).length > 0) {
      setError('Invalid sign-up details. Please complete all fields highlighted in red.');
      return;
    }

    setSubmitting(true);
    try {
      const res = await registerStudent({
        name,
        email,
        phone,
        dateOfBirth,
        city: city.trim(),
        location,
        country,
        institution,
        password,
        confirmPassword,
      });
      if (!res.ok) {
        setError(res.error ?? 'Invalid details — sign up failed.');
        return;
      }
      if (pendingCheckoutCourseId) {
        const target = pendingCheckoutCourseId;
        clearPendingCheckout();
        openCheckout(target);
      } else {
        navigate('student-dashboard');
      }
    } finally {
      setSubmitting(false);
    }
  };

  const handleGoogleAuth = async () => {
    setError(null);
    setFieldErrors({});
    setInfoMessage(null);
    setSubmitting(true);
    try {
      const res = await loginWithGoogle();
      if (!res.ok) {
        setError(res.error ?? 'Google sign in failed.');
        return;
      }
      if (pendingCheckoutCourseId) {
        const target = pendingCheckoutCourseId;
        clearPendingCheckout();
        openCheckout(target);
      } else {
        navigate('student-dashboard');
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <motion.section
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
      className="py-10 md:py-16"
    >
      <div className="max-w-[1060px] mx-auto px-4 md:px-8 space-y-6">
        <button
          type="button"
          onClick={() => navigate('home')}
          className="inline-flex items-center gap-2 text-xs font-semibold text-slate-600 dark:text-slate-300 hover:text-slate-950 dark:hover:text-white cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Home
        </button>

        <div className="grid grid-cols-1 lg:grid-cols-12 rounded-3xl overflow-hidden border border-slate-200/80 dark:border-white/15 shadow-xl">
          {/* Left Architectural Black & Blue Brand Panel */}
          <div className="lg:col-span-5 bg-slate-950 text-white p-8 md:p-10 flex flex-col justify-between gap-10 relative overflow-hidden">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -top-24 -right-24 w-72 h-72 rounded-full bg-blue-600/25 blur-3xl"
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -bottom-24 -left-24 w-64 h-64 rounded-full bg-blue-500/15 blur-3xl"
            />

            <div className="relative z-10 space-y-6">
              <div className="flex items-center gap-3">
                <img
                  src={avatarSrc}
                  alt="MD. Tamim Iqbal"
                  referrerPolicy="no-referrer"
                  decoding="async"
                  onError={() => {
                    if (avatarSrc !== ASSET_IMAGES.portraitFallback) {
                      setAvatarSrc(ASSET_IMAGES.portraitFallback);
                    }
                  }}
                  className="w-11 h-11 rounded-full object-cover object-top border border-blue-500/50"
                />
                <div>
                  <div className="font-display text-base font-bold tracking-tight">
                    Tamim&apos;s Shop
                  </div>
                  <div className="text-xs text-blue-400">Member Account &amp; Library</div>
                </div>
              </div>

              <div className="space-y-3">
                <h1 className="font-display text-2xl sm:text-3xl font-bold leading-tight">
                  Access Your Courses &amp; Digital Products
                </h1>
                <p className="text-sm text-slate-400 leading-relaxed">
                  Sign in or create your account to access My Dashboard, receive your Membership
                  ID, track order approvals, watch HD lessons, and download official signed
                  invoices.
                </p>
              </div>
            </div>

            <div className="relative z-10 space-y-2.5 pt-6 border-t border-white/10 text-xs text-slate-300">
              <div className="flex items-center gap-2.5">
                <ShieldCheck className="w-4 h-4 text-blue-400 shrink-0" />
                <span>Dedicated Membership ID &amp; Real-Time Order Tracker</span>
              </div>
            </div>
          </div>

          {/* Right Frosted Glass Auth Form */}
          <div className="lg:col-span-7 glass-light p-6 sm:p-10 space-y-6">
            {pendingCheckoutCourseId && (
              <div className="p-3.5 rounded-xl bg-blue-50 dark:bg-blue-500/15 border border-blue-300 dark:border-blue-500/35 text-xs font-medium text-blue-900 dark:text-blue-200">
                Sign In or Sign Up below to continue to Checkout and complete your enrollment /
                order.
              </div>
            )}
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <h2 className="font-display text-2xl font-bold text-slate-950 dark:text-white">
                  {mode === 'login'
                    ? 'Login'
                    : mode === 'register'
                    ? 'Sign Up'
                    : 'Reset Password'}
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                  {mode === 'login'
                    ? 'Enter your email and password to open My Dashboard.'
                    : mode === 'register'
                    ? 'Complete all fields below to create your account.'
                    : 'Enter your registered email address to receive a password reset link.'}
                </p>
              </div>
            </div>

            {/* Button-style Auth Switch */}
            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => {
                  setMode('login');
                  setError(null);
                  setInfoMessage(null);
                }}
                className={`py-2.5 px-4 rounded-xl text-xs font-semibold border transition-colors cursor-pointer ${
                  mode === 'login' || mode === 'forgot'
                    ? 'bg-slate-950 dark:bg-blue-600 text-white border-transparent shadow-sm'
                    : 'bg-white/80 dark:bg-white/5 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-white/15 hover:border-blue-700'
                }`}
              >
                Login
              </button>
              <button
                type="button"
                onClick={() => {
                  setMode('register');
                  setError(null);
                  setInfoMessage(null);
                }}
                className={`py-2.5 px-4 rounded-xl text-xs font-semibold border transition-colors cursor-pointer ${
                  mode === 'register'
                    ? 'bg-blue-700 dark:bg-blue-600 text-white border-transparent shadow-sm'
                    : 'bg-white/80 dark:bg-white/5 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-white/15 hover:border-blue-700'
                }`}
              >
                Sign Up
              </button>
            </div>

            {error && (
              <div className="p-3.5 rounded-xl bg-rose-50 dark:bg-rose-500/15 border border-rose-500 text-rose-700 dark:text-rose-300 text-xs font-semibold flex items-start gap-2">
                <AlertCircle className="w-4 h-4 text-rose-600 dark:text-rose-400 shrink-0 mt-0.5" />
                <span>{error}</span>
              </div>
            )}

            {infoMessage && (
              <div className="p-3 rounded-lg bg-emerald-50 dark:bg-emerald-500/15 border border-emerald-200 dark:border-emerald-500/30 text-emerald-700 dark:text-emerald-300 text-xs">
                {infoMessage}
              </div>
            )}

            <form onSubmit={handleSubmit} noValidate className="space-y-4">
              {mode === 'register' && (
                <>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                        Full Name *
                      </label>
                      <input
                        type="text"
                        required
                        value={name}
                        onChange={(e) => {
                          setName(e.target.value);
                          clearFieldError('name');
                        }}
                        placeholder="Your full name"
                        className={`w-full px-3.5 py-2.5 rounded-lg bg-white/85 dark:bg-slate-950/70 border text-sm text-slate-950 dark:text-white focus:outline-none ${
                          fieldErrors.name
                            ? 'border-rose-500 ring-1 ring-rose-500/30'
                            : 'border-slate-200 dark:border-white/15 focus:border-blue-700 dark:focus:border-blue-400'
                        }`}
                      />
                      {fieldErrors.name && (
                        <p className="mt-1 text-[11px] font-semibold text-rose-600 dark:text-rose-400">
                          {fieldErrors.name}
                        </p>
                      )}
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                        Date of Birth *
                      </label>
                      <div className="relative">
                        <Calendar className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                        <input
                          type="date"
                          required
                          value={dateOfBirth}
                          onChange={(e) => {
                            setDateOfBirth(e.target.value);
                            clearFieldError('dateOfBirth');
                          }}
                          className={`w-full pl-9 pr-3.5 py-2.5 rounded-lg bg-white/85 dark:bg-slate-950/70 border text-sm font-mono text-slate-950 dark:text-white focus:outline-none ${
                            fieldErrors.dateOfBirth
                              ? 'border-rose-500 ring-1 ring-rose-500/30'
                              : 'border-slate-200 dark:border-white/15 focus:border-blue-700 dark:focus:border-blue-400'
                          }`}
                        />
                      </div>
                      {fieldErrors.dateOfBirth && (
                        <p className="mt-1 text-[11px] font-semibold text-rose-600 dark:text-rose-400">
                          {fieldErrors.dateOfBirth}
                        </p>
                      )}
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                        Mobile Number *
                      </label>
                      <input
                        type="tel"
                        required
                        value={phone}
                        onChange={(e) => {
                          setPhone(e.target.value);
                          clearFieldError('phone');
                        }}
                        placeholder="01XXXXXXXXX"
                        className={`w-full px-3.5 py-2.5 rounded-lg bg-white/85 dark:bg-slate-950/70 border text-sm font-mono text-slate-950 dark:text-white focus:outline-none ${
                          fieldErrors.phone
                            ? 'border-rose-500 ring-1 ring-rose-500/30'
                            : 'border-slate-200 dark:border-white/15 focus:border-blue-700 dark:focus:border-blue-400'
                        }`}
                      />
                      {fieldErrors.phone && (
                        <p className="mt-1 text-[11px] font-semibold text-rose-600 dark:text-rose-400">
                          {fieldErrors.phone}
                        </p>
                      )}
                    </div>
                    <div className="sm:col-span-2 grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <LocationFields
                        country={country}
                        city={city}
                        fullLocation={location}
                        onCountryChange={(val) => {
                          setCountry(val);
                          clearFieldError('country');
                        }}
                        onCityChange={(val) => {
                          setCity(val);
                          clearFieldError('city');
                        }}
                        onFullLocationChange={(val) => {
                          setLocation(val);
                          clearFieldError('location');
                        }}
                        countryError={fieldErrors.country}
                        cityError={fieldErrors.city}
                        locationError={fieldErrors.location}
                      />
                    </div>
                    <div className="sm:col-span-2">
                      <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                        Institution / Profession *
                      </label>
                      <div className="relative">
                        <Building2 className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                        <input
                          type="text"
                          required
                          value={institution}
                          onChange={(e) => {
                            setInstitution(e.target.value);
                            clearFieldError('institution');
                          }}
                          placeholder="School, University, or Company"
                          className={`w-full pl-9 pr-3.5 py-2.5 rounded-lg bg-white/85 dark:bg-slate-950/70 border text-sm text-slate-950 dark:text-white focus:outline-none ${
                            fieldErrors.institution
                              ? 'border-rose-500 ring-1 ring-rose-500/30'
                              : 'border-slate-200 dark:border-white/15 focus:border-blue-700 dark:focus:border-blue-400'
                          }`}
                        />
                      </div>
                      {fieldErrors.institution && (
                        <p className="mt-1 text-[11px] font-semibold text-rose-600 dark:text-rose-400">
                          {fieldErrors.institution}
                        </p>
                      )}
                    </div>
                  </div>

                </>
              )}

              <div>
                <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                  Email Address *
                </label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    clearFieldError('email');
                  }}
                  placeholder="you@example.com"
                  className={`w-full px-3.5 py-2.5 rounded-lg bg-white/85 dark:bg-slate-950/70 border text-sm text-slate-950 dark:text-white focus:outline-none ${
                    fieldErrors.email
                      ? 'border-rose-500 ring-1 ring-rose-500/30'
                      : 'border-slate-200 dark:border-white/15 focus:border-blue-700 dark:focus:border-blue-400'
                  }`}
                />
                {fieldErrors.email && (
                  <p className="mt-1 text-[11px] font-semibold text-rose-600 dark:text-rose-400">
                    {fieldErrors.email}
                  </p>
                )}
              </div>

              {mode !== 'forgot' && (
                <div className={mode === 'register' ? 'grid grid-cols-1 sm:grid-cols-2 gap-4' : ''}>
                  <div>
                    <div className="flex items-center justify-between mb-1.5">
                      <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">
                        Password *
                      </label>
                      {mode === 'login' && (
                        <button
                          type="button"
                          onClick={() => {
                            setMode('forgot');
                            setError(null);
                            setFieldErrors({});
                            setInfoMessage(null);
                          }}
                          className="text-[11px] font-semibold text-blue-700 dark:text-blue-400 hover:underline cursor-pointer"
                        >
                          Forgot Password?
                        </button>
                      )}
                    </div>
                    <input
                      type="password"
                      required
                      minLength={mode === 'register' ? 8 : undefined}
                      value={password}
                      onChange={(e) => {
                        setPassword(e.target.value);
                        clearFieldError('password');
                      }}
                      placeholder="••••••••"
                      className={`w-full px-3.5 py-2.5 rounded-lg bg-white/85 dark:bg-slate-950/70 border text-sm text-slate-950 dark:text-white focus:outline-none ${
                        fieldErrors.password
                          ? 'border-rose-500 ring-1 ring-rose-500/30'
                          : 'border-slate-200 dark:border-white/15 focus:border-blue-700 dark:focus:border-blue-400'
                      }`}
                    />
                    {fieldErrors.password && (
                      <p className="mt-1 text-[11px] font-semibold text-rose-600 dark:text-rose-400">
                        {fieldErrors.password}
                      </p>
                    )}
                  </div>

                  {mode === 'register' && (
                    <div>
                      <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                        Confirm Password *
                      </label>
                      <input
                        type="password"
                        required
                        minLength={8}
                        value={confirmPassword}
                        onChange={(e) => {
                          setConfirmPassword(e.target.value);
                          clearFieldError('confirmPassword');
                        }}
                        placeholder="Re-enter password"
                        className={`w-full px-3.5 py-2.5 rounded-lg bg-white/85 dark:bg-slate-950/70 border text-sm text-slate-950 dark:text-white focus:outline-none ${
                          fieldErrors.confirmPassword
                            ? 'border-rose-500 ring-1 ring-rose-500/30'
                            : 'border-slate-200 dark:border-white/15 focus:border-blue-700 dark:focus:border-blue-400'
                        }`}
                      />
                      {fieldErrors.confirmPassword && (
                        <p className="mt-1 text-[11px] font-semibold text-rose-600 dark:text-rose-400">
                          {fieldErrors.confirmPassword}
                        </p>
                      )}
                    </div>
                  )}
                </div>
              )}

              {mode === 'register' && (
                <div className="rounded-xl border border-slate-200/80 dark:border-white/10 bg-slate-50/80 dark:bg-white/[0.03] p-3 grid grid-cols-2 sm:grid-cols-3 gap-2 text-[11px]">
                  {[
                    { label: 'Min 8 characters', ok: strength.checks.minLength },
                    { label: 'Uppercase (A-Z)', ok: strength.checks.hasUpper },
                    { label: 'Lowercase (a-z)', ok: strength.checks.hasLower },
                    { label: 'Special (@#$!)', ok: strength.checks.hasSpecial },
                    { label: 'Passwords match', ok: passwordsMatch },
                  ].map((rule) => (
                    <div
                      key={rule.label}
                      className={`inline-flex items-center gap-1.5 font-medium ${
                        rule.ok
                          ? 'text-emerald-700 dark:text-emerald-400'
                          : 'text-slate-500 dark:text-slate-400'
                      }`}
                    >
                      <Check className={`w-3.5 h-3.5 ${rule.ok ? 'opacity-100' : 'opacity-30'}`} />
                      {rule.label}
                    </div>
                  ))}
                </div>
              )}

              <button
                type="submit"
                disabled={submitting}
                className="w-full py-3 rounded-xl bg-blue-700 hover:bg-blue-800 dark:bg-blue-600 dark:hover:bg-blue-500 disabled:opacity-60 text-white text-sm font-semibold transition-colors inline-flex items-center justify-center gap-2 cursor-pointer"
              >
                {submitting && <Loader2 className="w-4 h-4 animate-spin" />}
                {mode === 'login'
                  ? 'Login to My Dashboard'
                  : mode === 'register'
                  ? 'Sign Up & Create Account'
                  : 'Send Reset Link'}
                {!submitting && <ArrowRight className="w-4 h-4" />}
              </button>

              {mode === 'forgot' && (
                <button
                  type="button"
                  onClick={() => {
                    setMode('login');
                    setError(null);
                    setFieldErrors({});
                    setInfoMessage(null);
                  }}
                  className="w-full py-2 rounded-lg text-xs font-semibold text-slate-600 dark:text-slate-300 hover:text-slate-950 dark:hover:text-white cursor-pointer"
                >
                  Back to Login
                </button>
              )}
            </form>

            {mode !== 'forgot' && (
              <div className="pt-4 border-t border-slate-200/80 dark:border-white/10">
                <button
                  type="button"
                  disabled={submitting}
                  onClick={handleGoogleAuth}
                  className="w-full py-2.5 px-4 rounded-xl bg-white dark:bg-white/10 hover:bg-slate-50 dark:hover:bg-white/15 border border-slate-200 dark:border-white/15 text-xs font-semibold text-slate-800 dark:text-white transition-colors inline-flex items-center justify-center gap-2 cursor-pointer"
                >
                  <svg className="w-4 h-4" viewBox="0 0 24 24" aria-hidden="true">
                    <path
                      fill="#4285F4"
                      d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                    />
                    <path
                      fill="#34A853"
                      d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                    />
                    <path
                      fill="#FBBC05"
                      d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
                    />
                    <path
                      fill="#EA4335"
                      d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
                    />
                  </svg>
                  Continue with Google
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </motion.section>
  );
}
