import React, { useEffect, useMemo, useState } from 'react';
import {
  AlertCircle,
  ArrowLeft,
  BadgeCheck,
  BookOpen,
  Building2,
  Calendar,
  Check,
  CheckCircle2,
  Clock,
  Copy,
  FileText,
  Globe,
  Loader2,
  Lock,
  LogOut,
  MapPin,
  Package,
  Phone,
  PlayCircle,
  ShieldCheck,
  Truck,
  User,
} from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { ASSET_IMAGES, resolveImageUrl } from '../data/seedData';
import type { Enrollment, PaymentMethod } from '../types/shop';
import { validateStrongPassword } from '../utils/discount';
import { formatBDT } from '../utils/youtube';
import { PaymentBrandLogo } from './BrandLogos';
import { InvoiceModal } from './InvoiceModal';
import { LocationFields } from './LocationFields';

export function StudentDashboard() {
  const {
    activeStudent,
    loginStudent,
    registerStudent,
    resetStudentPassword,
    loginWithGoogle,
    logoutStudent,
    updateStudentProfile,
    enrollments,
    courses,
    resubmitEnrollmentTrx,
    openClassroom,
    navigate,
  } = useStore();

  const [authMode, setAuthMode] = useState<'login' | 'register' | 'forgot'>('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [name, setName] = useState('');
  const [dateOfBirth, setDateOfBirth] = useState('');
  const [phone, setPhone] = useState('');
  const [country, setCountry] = useState('Bangladesh');
  const [city, setCity] = useState('Dhaka');
  const [location, setLocation] = useState('');
  const [institution, setInstitution] = useState('');
  const [authSubmitting, setAuthSubmitting] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);
  const [authFieldErrors, setAuthFieldErrors] = useState<Record<string, string>>({});
  const [authInfoMessage, setAuthInfoMessage] = useState<string | null>(null);

  const [tab, setTab] = useState<'library' | 'tracker' | 'profile'>('library');
  const [copiedId, setCopiedId] = useState(false);

  const [resubmitTarget, setResubmitTarget] = useState<Enrollment | null>(null);
  const [resubmitMethod, setResubmitMethod] = useState<PaymentMethod>('bkash');
  const [resubmitSender, setResubmitSender] = useState('');
  const [resubmitTrx, setResubmitTrx] = useState('');
  const [invoiceTarget, setInvoiceTarget] = useState<Enrollment | null>(null);

  // Comprehensive profile form fields (all required)
  const [profileName, setProfileName] = useState(activeStudent?.name ?? '');
  const [profilePhone, setProfilePhone] = useState(activeStudent?.phone ?? '');
  const [profileDob, setProfileDob] = useState(activeStudent?.dateOfBirth ?? '');
  const [profileCountry, setProfileCountry] = useState(activeStudent?.country ?? 'Bangladesh');
  const [profileCity, setProfileCity] = useState(activeStudent?.city ?? 'Dhaka');
  const [profileLocation, setProfileLocation] = useState(activeStudent?.location ?? '');
  const [profileInstitution, setProfileInstitution] = useState(activeStudent?.institution ?? '');
  const [profileBio, setProfileBio] = useState(activeStudent?.bio ?? '');
  const [profileErrors, setProfileErrors] = useState<Record<string, string>>({});
  const [profileFormError, setProfileFormError] = useState<string | null>(null);

  useEffect(() => {
    if (activeStudent) {
      setProfileName(activeStudent.name);
      setProfilePhone(activeStudent.phone);
      setProfileDob(activeStudent.dateOfBirth ?? '');
      setProfileCountry(activeStudent.country ?? 'Bangladesh');
      setProfileCity(activeStudent.city ?? 'Dhaka');
      setProfileLocation(activeStudent.location ?? '');
      setProfileInstitution(activeStudent.institution ?? '');
      setProfileBio(activeStudent.bio ?? '');
      setProfileErrors({});
      setProfileFormError(null);
    }
  }, [activeStudent]);

  // Strictly purchased/submitted items only — never show unpurchased catalog items
  const myEnrollments = useMemo(
    () =>
      activeStudent
        ? enrollments.filter(
            (e) =>
              e.studentId === activeStudent.id ||
              (activeStudent.uid && e.studentId === activeStudent.uid) ||
              e.studentEmail.toLowerCase() === activeStudent.email.toLowerCase()
          )
        : [],
    [enrollments, activeStudent]
  );

  const myCourseEnrollments = useMemo(
    () =>
      myEnrollments.filter((enr) => {
        const item = courses.find((c) => c.id === enr.courseId);
        return (item?.itemType ?? enr.itemType) !== 'product';
      }),
    [myEnrollments, courses]
  );

  const myProductEnrollments = useMemo(
    () =>
      myEnrollments.filter((enr) => {
        const item = courses.find((c) => c.id === enr.courseId);
        return (item?.itemType ?? enr.itemType) === 'product';
      }),
    [myEnrollments, courses]
  );

  const getEnrollmentThumbnail = (enr: Enrollment): string => {
    const item = courses.find((c) => c.id === enr.courseId);
    const isProduct = (item?.itemType ?? enr.itemType) === 'product';
    return resolveImageUrl(
      item?.thumbnail || enr.courseThumbnail,
      isProduct ? ASSET_IMAGES.courseDesign : ASSET_IMAGES.courseAi
    );
  };

  const approvedCount = myEnrollments.filter((e) => e.status === 'approved').length;
  const pendingCount = myEnrollments.filter((e) => e.status === 'pending').length;

  const clearProfileError = (field: string) => {
    setProfileErrors((prev) => {
      if (!prev[field]) return prev;
      const next = { ...prev };
      delete next[field];
      return next;
    });
  };

  const handleCopyMembershipId = async () => {
    if (!activeStudent?.membershipId) return;
    try {
      await navigator.clipboard.writeText(activeStudent.membershipId);
      setCopiedId(true);
      setTimeout(() => setCopiedId(false), 1600);
    } catch {
      // Ignore clipboard failures
    }
  };

  const clearAuthFieldError = (field: string) => {
    setAuthFieldErrors((prev) => {
      if (!prev[field]) return prev;
      const next = { ...prev };
      delete next[field];
      return next;
    });
  };

  const strength = validateStrongPassword(password);
  const passwordsMatch = password.length > 0 && password === confirmPassword;

  const handleAuthSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError(null);
    setAuthInfoMessage(null);

    const emailValid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());

    if (authMode === 'forgot') {
      if (!emailValid) {
        setAuthFieldErrors({ email: 'Invalid email address.' });
        setAuthError('Invalid email address. Please enter your registered email.');
        return;
      }
      setAuthFieldErrors({});
      setAuthSubmitting(true);
      try {
        const res = await resetStudentPassword(email);
        if (!res.ok) {
          setAuthError(res.error ?? 'Could not send reset email.');
          return;
        }
        setAuthInfoMessage(`Password reset link sent to ${email.trim().toLowerCase()}.`);
      } finally {
        setAuthSubmitting(false);
      }
      return;
    }

    if (authMode === 'login') {
      const errs: Record<string, string> = {};
      if (!emailValid) errs.email = 'Invalid email address.';
      if (!password) errs.password = 'Invalid password.';
      setAuthFieldErrors(errs);
      if (Object.keys(errs).length > 0) {
        setAuthError('Invalid login credentials. Please check the fields highlighted in red.');
        return;
      }
      setAuthSubmitting(true);
      try {
        const res = await loginStudent(email, password);
        if (!res.ok) setAuthError(res.error ?? 'Invalid email or password.');
      } finally {
        setAuthSubmitting(false);
      }
      return;
    }

    const errs: Record<string, string> = {};
    if (!name.trim() || name.trim().length < 2) errs.name = 'Invalid full name.';
    if (!dateOfBirth) errs.dateOfBirth = 'Invalid or missing date of birth.';
    if (!phone.trim() || phone.trim().length < 7) errs.phone = 'Invalid mobile number.';
    if (!country.trim()) errs.country = 'Invalid country.';
    if (!city.trim()) errs.city = 'Invalid city / district.';
    if (!location.trim()) errs.location = 'Invalid full location / address.';
    if (!institution.trim()) errs.institution = 'Invalid institution / profession.';
    if (!emailValid) errs.email = 'Invalid email address.';
    if (!strength.valid) errs.password = strength.error ?? 'Invalid password.';
    if (!passwordsMatch) errs.confirmPassword = 'Invalid confirmation — passwords do not match.';

    setAuthFieldErrors(errs);
    if (Object.keys(errs).length > 0) {
      setAuthError('Invalid sign-up details. Please complete all fields highlighted in red.');
      return;
    }

    setAuthSubmitting(true);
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
      if (!res.ok) setAuthError(res.error ?? 'Invalid details — sign up failed.');
    } finally {
      setAuthSubmitting(false);
    }
  };

  const handleGoogleAuth = async () => {
    setAuthError(null);
    setAuthFieldErrors({});
    setAuthInfoMessage(null);
    setAuthSubmitting(true);
    try {
      const res = await loginWithGoogle();
      if (!res.ok) setAuthError(res.error ?? 'Google sign in failed.');
    } finally {
      setAuthSubmitting(false);
    }
  };

  if (!activeStudent) {
    return (
      <section className="py-14 md:py-20">
        <div className="max-w-xl mx-auto px-5">
          <div className="glass-light rounded-2xl p-7 md:p-8 space-y-6">
            <div className="space-y-1.5">
              <p className="text-xs font-mono text-blue-700 dark:text-blue-400">
                My Dashboard
              </p>
              <h1 className="font-display text-2xl font-bold text-slate-950 dark:text-white">
                {authMode === 'login'
                  ? 'Sign In to My Dashboard'
                  : authMode === 'register'
                  ? 'Create Your Account'
                  : 'Reset Password'}
              </h1>
              <p className="text-xs text-slate-600 dark:text-slate-400">
                {authMode === 'forgot'
                  ? 'Enter your email address to receive a password reset link.'
                  : 'Access My Dashboard to view your Membership ID, track orders, and watch unlocked courses.'}
              </p>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => {
                  setAuthMode('login');
                  setAuthError(null);
                  setAuthFieldErrors({});
                  setAuthInfoMessage(null);
                }}
                className={`py-2.5 px-4 rounded-xl text-xs font-semibold border transition-colors cursor-pointer ${
                  authMode === 'login' || authMode === 'forgot'
                    ? 'bg-slate-950 dark:bg-blue-600 text-white border-transparent shadow-sm'
                    : 'bg-white/80 dark:bg-white/5 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-white/15 hover:border-blue-700'
                }`}
              >
                Login
              </button>
              <button
                type="button"
                onClick={() => {
                  setAuthMode('register');
                  setAuthError(null);
                  setAuthFieldErrors({});
                  setAuthInfoMessage(null);
                }}
                className={`py-2.5 px-4 rounded-xl text-xs font-semibold border transition-colors cursor-pointer ${
                  authMode === 'register'
                    ? 'bg-blue-700 dark:bg-blue-600 text-white border-transparent shadow-sm'
                    : 'bg-white/80 dark:bg-white/5 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-white/15 hover:border-blue-700'
                }`}
              >
                Sign Up
              </button>
            </div>

            {authError && (
              <div className="p-3.5 rounded-xl bg-rose-50 dark:bg-rose-500/15 border border-rose-500 text-xs font-semibold text-rose-700 dark:text-rose-300 flex items-start gap-2">
                <AlertCircle className="w-4 h-4 text-rose-600 dark:text-rose-400 shrink-0 mt-0.5" />
                <span>{authError}</span>
              </div>
            )}

            {authInfoMessage && (
              <div className="p-3 rounded-lg bg-emerald-50 dark:bg-emerald-500/15 border border-emerald-200 dark:border-emerald-500/30 text-xs text-emerald-700 dark:text-emerald-300">
                {authInfoMessage}
              </div>
            )}

            <form onSubmit={handleAuthSubmit} noValidate className="space-y-4">
              {authMode === 'register' && (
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
                          clearAuthFieldError('name');
                        }}
                        placeholder="Your full name"
                        className={`w-full px-3.5 py-2.5 rounded-lg bg-white dark:bg-slate-950/70 border text-sm text-slate-900 dark:text-white focus:outline-none ${
                          authFieldErrors.name
                            ? 'border-rose-500 ring-1 ring-rose-500/30'
                            : 'border-slate-200 dark:border-white/15 focus:border-blue-700 dark:focus:border-blue-400'
                        }`}
                      />
                      {authFieldErrors.name && (
                        <p className="mt-1 text-[11px] font-semibold text-rose-600 dark:text-rose-400">
                          {authFieldErrors.name}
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
                            clearAuthFieldError('dateOfBirth');
                          }}
                          className={`w-full pl-9 pr-3.5 py-2.5 rounded-lg bg-white dark:bg-slate-950/70 border text-sm font-mono text-slate-900 dark:text-white focus:outline-none ${
                            authFieldErrors.dateOfBirth
                              ? 'border-rose-500 ring-1 ring-rose-500/30'
                              : 'border-slate-200 dark:border-white/15 focus:border-blue-700 dark:focus:border-blue-400'
                          }`}
                        />
                      </div>
                      {authFieldErrors.dateOfBirth && (
                        <p className="mt-1 text-[11px] font-semibold text-rose-600 dark:text-rose-400">
                          {authFieldErrors.dateOfBirth}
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
                          clearAuthFieldError('phone');
                        }}
                        placeholder="01XXXXXXXXX"
                        className={`w-full px-3.5 py-2.5 rounded-lg bg-white dark:bg-slate-950/70 border text-sm font-mono text-slate-900 dark:text-white focus:outline-none ${
                          authFieldErrors.phone
                            ? 'border-rose-500 ring-1 ring-rose-500/30'
                            : 'border-slate-200 dark:border-white/15 focus:border-blue-700 dark:focus:border-blue-400'
                        }`}
                      />
                      {authFieldErrors.phone && (
                        <p className="mt-1 text-[11px] font-semibold text-rose-600 dark:text-rose-400">
                          {authFieldErrors.phone}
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
                          clearAuthFieldError('country');
                        }}
                        onCityChange={(val) => {
                          setCity(val);
                          clearAuthFieldError('city');
                        }}
                        onFullLocationChange={(val) => {
                          setLocation(val);
                          clearAuthFieldError('location');
                        }}
                        countryError={authFieldErrors.country}
                        cityError={authFieldErrors.city}
                        locationError={authFieldErrors.location}
                        darkInput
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
                            clearAuthFieldError('institution');
                          }}
                          placeholder="School, University, or Company"
                          className={`w-full pl-9 pr-3.5 py-2.5 rounded-lg bg-white dark:bg-slate-950/70 border text-sm text-slate-900 dark:text-white focus:outline-none ${
                            authFieldErrors.institution
                              ? 'border-rose-500 ring-1 ring-rose-500/30'
                              : 'border-slate-200 dark:border-white/15 focus:border-blue-700 dark:focus:border-blue-400'
                          }`}
                        />
                      </div>
                      {authFieldErrors.institution && (
                        <p className="mt-1 text-[11px] font-semibold text-rose-600 dark:text-rose-400">
                          {authFieldErrors.institution}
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
                    clearAuthFieldError('email');
                  }}
                  placeholder="you@example.com"
                  className={`w-full px-3.5 py-2.5 rounded-lg bg-white dark:bg-slate-950/70 border text-sm text-slate-900 dark:text-white focus:outline-none ${
                    authFieldErrors.email
                      ? 'border-rose-500 ring-1 ring-rose-500/30'
                      : 'border-slate-200 dark:border-white/15 focus:border-blue-700 dark:focus:border-blue-400'
                  }`}
                />
                {authFieldErrors.email && (
                  <p className="mt-1 text-[11px] font-semibold text-rose-600 dark:text-rose-400">
                    {authFieldErrors.email}
                  </p>
                )}
              </div>

              {authMode !== 'forgot' && (
                <div className={authMode === 'register' ? 'grid grid-cols-1 sm:grid-cols-2 gap-4' : ''}>
                  <div>
                    <div className="flex items-center justify-between mb-1.5">
                      <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">
                        Password *
                      </label>
                      {authMode === 'login' && (
                        <button
                          type="button"
                          onClick={() => {
                            setAuthMode('forgot');
                            setAuthError(null);
                            setAuthFieldErrors({});
                            setAuthInfoMessage(null);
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
                      minLength={authMode === 'register' ? 8 : undefined}
                      value={password}
                      onChange={(e) => {
                        setPassword(e.target.value);
                        clearAuthFieldError('password');
                      }}
                      placeholder="••••••••"
                      className={`w-full px-3.5 py-2.5 rounded-lg bg-white dark:bg-slate-950/70 border text-sm text-slate-900 dark:text-white focus:outline-none ${
                        authFieldErrors.password
                          ? 'border-rose-500 ring-1 ring-rose-500/30'
                          : 'border-slate-200 dark:border-white/15 focus:border-blue-700 dark:focus:border-blue-400'
                      }`}
                    />
                    {authFieldErrors.password && (
                      <p className="mt-1 text-[11px] font-semibold text-rose-600 dark:text-rose-400">
                        {authFieldErrors.password}
                      </p>
                    )}
                  </div>

                  {authMode === 'register' && (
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
                          clearAuthFieldError('confirmPassword');
                        }}
                        placeholder="Re-enter password"
                        className={`w-full px-3.5 py-2.5 rounded-lg bg-white dark:bg-slate-950/70 border text-sm text-slate-900 dark:text-white focus:outline-none ${
                          authFieldErrors.confirmPassword
                            ? 'border-rose-500 ring-1 ring-rose-500/30'
                            : 'border-slate-200 dark:border-white/15 focus:border-blue-700 dark:focus:border-blue-400'
                        }`}
                      />
                      {authFieldErrors.confirmPassword && (
                        <p className="mt-1 text-[11px] font-semibold text-rose-600 dark:text-rose-400">
                          {authFieldErrors.confirmPassword}
                        </p>
                      )}
                    </div>
                  )}
                </div>
              )}

              {authMode === 'register' && (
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
                disabled={authSubmitting}
                className="w-full py-2.5 rounded-lg bg-blue-700 hover:bg-blue-800 dark:bg-blue-600 dark:hover:bg-blue-500 disabled:opacity-60 text-white text-sm font-semibold transition-colors inline-flex items-center justify-center gap-2 cursor-pointer"
              >
                {authSubmitting && <Loader2 className="w-4 h-4 animate-spin" />}
                {authMode === 'login'
                  ? 'Login'
                  : authMode === 'register'
                  ? 'Sign Up & Create Account'
                  : 'Send Reset Link'}
              </button>

              {authMode === 'forgot' && (
                <button
                  type="button"
                  onClick={() => {
                    setAuthMode('login');
                    setAuthError(null);
                    setAuthFieldErrors({});
                    setAuthInfoMessage(null);
                  }}
                  className="w-full py-2 rounded-lg text-xs font-semibold text-slate-600 dark:text-slate-300 hover:text-slate-950 dark:hover:text-white cursor-pointer"
                >
                  Back to Login
                </button>
              )}
            </form>

            {authMode !== 'forgot' && (
              <div className="pt-4 border-t border-slate-200 dark:border-white/10">
                <button
                  type="button"
                  disabled={authSubmitting}
                  onClick={handleGoogleAuth}
                  className="w-full py-2.5 px-3 rounded-lg bg-white dark:bg-white/10 hover:bg-slate-50 dark:hover:bg-white/15 border border-slate-200 dark:border-white/15 text-xs font-semibold text-slate-800 dark:text-white transition-colors inline-flex items-center justify-center gap-2 cursor-pointer"
                >
                  Continue with Google
                </button>
              </div>
            )}
          </div>
        </div>
      </section>
    );
  }

  const initials = activeStudent.name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase())
    .join('');

  const renderPurchasedCard = (enr: Enrollment) => {
    const item = courses.find((c) => c.id === enr.courseId);
    const totalLessons = item?.lessons.length ?? 0;
    const doneLessons = enr.completedLessonIds.length;
    const isApproved = enr.status === 'approved';
    const isPending = enr.status === 'pending';
    const isProduct = (item?.itemType ?? enr.itemType) === 'product';
    const thumbSrc = getEnrollmentThumbnail(enr);

    return (
      <div
        key={enr.id}
        className="glass-light rounded-2xl overflow-hidden flex flex-col justify-between transition-all hover:border-blue-400 dark:hover:border-blue-500/40"
      >
        {/* Always Display Purchased Course / Product Thumbnail */}
        <div
          onClick={() => {
            if (isApproved) openClassroom(enr.id);
          }}
          className={`aspect-[16/9] w-full bg-slate-900 overflow-hidden relative ${
            isApproved ? 'cursor-pointer' : ''
          }`}
        >
          <img
            src={thumbSrc}
            alt={enr.courseTitle}
            referrerPolicy="no-referrer"
            loading="lazy"
            decoding="async"
            onError={(e) => {
              const target = e.currentTarget;
              const fallback = isProduct ? ASSET_IMAGES.courseDesign : ASSET_IMAGES.courseAi;
              if (target.src !== fallback) {
                target.src = fallback;
              }
            }}
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-slate-950/80 via-slate-950/15 to-transparent" />
          <div className="absolute top-3 right-3">
            <span
              className={`px-2.5 py-1 rounded-lg text-[11px] font-mono font-bold backdrop-blur-md shadow-sm ${
                isApproved
                  ? 'bg-emerald-600/95 text-white'
                  : isPending
                  ? 'bg-amber-400/95 text-slate-950'
                  : 'bg-rose-600/95 text-white'
              }`}
            >
              {isApproved ? 'Unlocked' : isPending ? 'Pending' : 'Rejected'}
            </span>
          </div>
          <div className="absolute bottom-3 left-4 right-4 flex items-center justify-between gap-2">
            <span className="px-2.5 py-1 rounded-md bg-slate-950/80 backdrop-blur-md text-[11px] font-mono font-semibold text-white">
              {isProduct ? 'Digital Product' : 'Video Course'}
            </span>
            {totalLessons > 0 && (
              <span className="text-[11px] font-mono text-white/95 bg-slate-950/75 px-2 py-0.5 rounded-md">
                {totalLessons} {totalLessons === 1 ? 'Module' : 'Modules'}
              </span>
            )}
          </div>
        </div>

        <div className="p-6 flex-1 flex flex-col justify-between gap-5">
          <div className="space-y-3">
            <div className="flex items-center justify-between gap-2">
              <span className="inline-flex rounded-md px-1.5 py-0.5 dark:bg-white/95">
                <PaymentBrandLogo method={enr.paymentMethod} className="h-5" />
              </span>
              <span className="text-[11px] font-mono font-semibold text-slate-500 dark:text-slate-400">
                {enr.id}
              </span>
            </div>

            <h3
              onClick={() => {
                if (isApproved) openClassroom(enr.id);
              }}
              className={`font-display text-lg font-bold text-slate-950 dark:text-white leading-snug ${
                isApproved ? 'cursor-pointer hover:text-blue-700 dark:hover:text-blue-400' : ''
              }`}
            >
              {enr.courseTitle}
            </h3>

            <div className="grid grid-cols-2 gap-2 text-xs font-mono text-slate-600 dark:text-slate-400 bg-slate-50 dark:bg-white/5 rounded-xl p-3 border border-slate-200/70 dark:border-white/10">
              <div>
                <div className="text-[10px] text-slate-400">TrxID</div>
                <div className="font-semibold text-blue-700 dark:text-blue-400 truncate">
                  {enr.trxId}
                </div>
              </div>
              <div className="text-right">
                <div className="text-[10px] text-slate-400">Amount</div>
                <div className="font-semibold text-slate-950 dark:text-white tabular-nums">
                  {formatBDT(enr.finalAmount)}
                </div>
              </div>
            </div>

            {isPending && (
              <div className="p-3 rounded-xl bg-amber-50 dark:bg-amber-500/10 border border-amber-200 dark:border-amber-500/25 flex items-start gap-2.5 text-xs text-amber-800 dark:text-amber-300">
                <Clock className="w-4 h-4 shrink-0 mt-0.5" />
                <span>Verification in progress. Access unlocks immediately after Admin review.</span>
              </div>
            )}

            {enr.status === 'rejected' && (
              <div className="p-3 rounded-xl bg-rose-50 dark:bg-rose-500/10 border border-rose-200 dark:border-rose-500/25 flex items-start gap-2.5 text-xs text-rose-800 dark:text-rose-300">
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                <span>{enr.rejectionNote || 'TrxID verification failed. Please resubmit.'}</span>
              </div>
            )}

            {isApproved && totalLessons > 0 && (
              <div className="space-y-1.5 pt-1">
                <div className="flex justify-between text-xs text-slate-500 dark:text-slate-400 font-mono tabular-nums">
                  <span>Completion</span>
                  <span>
                    {doneLessons}/{totalLessons} modules
                  </span>
                </div>
                <div className="h-1.5 rounded-full bg-slate-200 dark:bg-white/10 overflow-hidden">
                  <div
                    className="h-full bg-blue-700 dark:bg-blue-500 transition-all"
                    style={{
                      width: `${Math.round((doneLessons / totalLessons) * 100)}%`,
                    }}
                  />
                </div>
              </div>
            )}
          </div>

          <div className="space-y-2.5">
            {isApproved ? (
              <button
                type="button"
                onClick={() => openClassroom(enr.id)}
                className="w-full py-2.5 rounded-xl bg-slate-950 dark:bg-blue-600 hover:bg-blue-700 dark:hover:bg-blue-500 text-white text-xs font-semibold inline-flex items-center justify-center gap-2 transition-colors cursor-pointer"
              >
                <PlayCircle className="w-4 h-4" />
                {isProduct ? 'Continue to Digital Kit' : 'Continue to the Course'}
              </button>
            ) : enr.status === 'rejected' ? (
              <button
                type="button"
                onClick={() => {
                  setResubmitTarget(enr);
                  setResubmitMethod(enr.paymentMethod);
                  setResubmitSender(enr.senderNumber);
                  setResubmitTrx('');
                }}
                className="w-full py-2.5 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-semibold cursor-pointer"
              >
                Resubmit TrxID
              </button>
            ) : (
              <button
                type="button"
                onClick={() => setTab('tracker')}
                className="w-full py-2.5 rounded-xl bg-slate-100 dark:bg-white/5 border border-slate-200 dark:border-white/10 text-slate-600 dark:text-slate-300 hover:border-blue-500 text-xs font-semibold inline-flex items-center justify-center gap-2 transition-colors cursor-pointer"
              >
                <Lock className="w-3.5 h-3.5" />
                Track Verification Status
              </button>
            )}

            <button
              type="button"
              onClick={() => setInvoiceTarget(enr)}
              className="w-full py-2 rounded-xl border border-slate-200 dark:border-white/15 bg-white/70 dark:bg-white/5 hover:border-blue-600 text-slate-700 dark:text-slate-200 text-xs font-semibold inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
            >
              <FileText className="w-3.5 h-3.5 text-blue-700 dark:text-blue-400" />
              View / Print Invoice
            </button>
          </div>
        </div>
      </div>
    );
  };

  return (
    <section className="py-10 md:py-14">
      <div className="max-w-[1200px] mx-auto px-4 md:px-8 space-y-8">
        {/* Executive Member Summary Banner with Membership ID */}
        <div className="rounded-3xl overflow-hidden border border-slate-200/80 dark:border-white/10 shadow-lg">
          <div className="bg-slate-950 text-white p-6 md:p-8 relative overflow-hidden">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -top-24 -right-24 w-72 h-72 rounded-full bg-blue-600/25 blur-3xl"
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -bottom-24 -left-24 w-64 h-64 rounded-full bg-blue-500/15 blur-3xl"
            />

            <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
              <div className="flex items-start sm:items-center gap-4">
                <div className="w-14 h-14 rounded-2xl bg-blue-600/20 border border-blue-400/40 flex items-center justify-center font-display text-xl font-bold text-blue-300 shrink-0">
                  {initials || 'TS'}
                </div>
                <div className="space-y-1.5">
                  <div className="text-[11px] font-mono uppercase tracking-wider text-blue-300">
                    My Dashboard
                  </div>
                  <div className="flex flex-wrap items-center gap-2.5">
                    <h1 className="font-display text-2xl md:text-3xl font-bold tracking-tight">
                      {activeStudent.name}
                    </h1>
                    <button
                      type="button"
                      onClick={handleCopyMembershipId}
                      title="Copy Membership ID"
                      className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-blue-600/20 border border-blue-400/40 text-xs font-mono font-semibold text-blue-300 hover:bg-blue-600/30 transition-colors cursor-pointer"
                    >
                      <BadgeCheck className="w-3.5 h-3.5 text-blue-400" />
                      ID: {activeStudent.membershipId}
                      {copiedId ? (
                        <Check className="w-3 h-3 text-emerald-400" />
                      ) : (
                        <Copy className="w-3 h-3 opacity-75" />
                      )}
                    </button>
                  </div>
                  <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-300">
                    <span>{activeStudent.email}</span>
                    {activeStudent.phone && (
                      <span className="inline-flex items-center gap-1 font-mono">
                        <Phone className="w-3.5 h-3.5 text-blue-400" />
                        {activeStudent.phone}
                      </span>
                    )}
                    {activeStudent.location && (
                      <span className="inline-flex items-center gap-1">
                        <MapPin className="w-3.5 h-3.5 text-blue-400" />
                        {activeStudent.location}
                      </span>
                    )}
                  </div>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2.5 shrink-0">
                <button
                  type="button"
                  onClick={() => navigate('courses')}
                  className="px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold transition-colors cursor-pointer"
                >
                  Browse Courses
                </button>
                <button
                  type="button"
                  onClick={() => navigate('products')}
                  className="px-4 py-2 rounded-lg bg-white/10 hover:bg-white/15 border border-white/15 text-white text-xs font-semibold transition-colors cursor-pointer"
                >
                  Browse Products
                </button>
                <button
                  type="button"
                  onClick={() => {
                    logoutStudent();
                    navigate('home');
                  }}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-white/5 hover:bg-white/15 border border-white/10 text-slate-200 text-xs font-medium cursor-pointer"
                >
                  <LogOut className="w-3.5 h-3.5" />
                  Logout
                </button>
              </div>
            </div>
          </div>

          {/* Quick Member Stats Strip */}
          <div className="glass-light px-6 py-4 grid grid-cols-2 sm:grid-cols-4 gap-4 border-t border-slate-200/80 dark:border-white/10">
            <div>
              <div className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
                Membership ID
              </div>
              <div className="font-mono text-sm font-bold text-blue-700 dark:text-blue-400 mt-0.5">
                {activeStudent.membershipId}
              </div>
            </div>
            <div>
              <div className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
                Purchased Items
              </div>
              <div className="font-mono text-sm font-bold text-slate-950 dark:text-white mt-0.5 tabular-nums">
                {myEnrollments.length}
              </div>
            </div>
            <div>
              <div className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
                Unlocked Access
              </div>
              <div className="font-mono text-sm font-bold text-emerald-700 dark:text-emerald-400 mt-0.5 tabular-nums">
                {approvedCount}
              </div>
            </div>
            <div>
              <div className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
                Pending Verification
              </div>
              <div className="font-mono text-sm font-bold text-amber-600 dark:text-amber-400 mt-0.5 tabular-nums">
                {pendingCount}
              </div>
            </div>
          </div>
        </div>

        {/* Simple Horizontal Navigation Bar */}
        <div className="glass-light rounded-2xl p-2 grid grid-cols-3 gap-2">
          <button
            type="button"
            onClick={() => setTab('library')}
            className={`flex items-center justify-center gap-2 px-3 py-3 rounded-xl text-xs sm:text-sm font-semibold transition-colors cursor-pointer ${
              tab === 'library'
                ? 'bg-slate-950 dark:bg-blue-600 text-white shadow-sm'
                : 'text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-white/5'
            }`}
          >
            <BookOpen className="w-4 h-4 shrink-0" />
            <span className="truncate">My Courses</span>
            <span className="hidden sm:inline font-mono text-xs opacity-75">
              ({myEnrollments.length})
            </span>
          </button>

          <button
            type="button"
            onClick={() => setTab('tracker')}
            className={`flex items-center justify-center gap-2 px-3 py-3 rounded-xl text-xs sm:text-sm font-semibold transition-colors cursor-pointer ${
              tab === 'tracker'
                ? 'bg-slate-950 dark:bg-blue-600 text-white shadow-sm'
                : 'text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-white/5'
            }`}
          >
            <Truck className="w-4 h-4 shrink-0" />
            <span className="truncate">Order Status</span>
            {pendingCount > 0 && (
              <span className="font-mono text-[11px] px-1.5 py-0.5 rounded bg-amber-400 text-slate-950 font-bold">
                {pendingCount}
              </span>
            )}
          </button>

          <button
            type="button"
            onClick={() => setTab('profile')}
            className={`flex items-center justify-center gap-2 px-3 py-3 rounded-xl text-xs sm:text-sm font-semibold transition-colors cursor-pointer ${
              tab === 'profile'
                ? 'bg-slate-950 dark:bg-blue-600 text-white shadow-sm'
                : 'text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-white/5'
            }`}
          >
            <User className="w-4 h-4 shrink-0" />
            <span className="truncate">My Profile</span>
          </button>
        </div>

        {/* Main Content Area */}
        <div className="space-y-8">
            {/* TAB 1: Purchased-Only Courses & Digital Products */}
            {tab === 'library' && (
              <>
                {myEnrollments.length === 0 ? (
                  <div className="glass-light rounded-2xl p-10 text-center space-y-4">
                    <BookOpen className="w-10 h-10 text-blue-700 dark:text-blue-400 mx-auto" />
                    <h2 className="font-display text-xl font-bold text-slate-950 dark:text-white">
                      Your library is empty
                    </h2>
                    <p className="text-sm text-slate-600 dark:text-slate-400 max-w-md mx-auto">
                      Only courses and digital products you purchase appear here. Enroll in a course
                      or product to unlock full access inside My Dashboard.
                    </p>
                    <div className="flex flex-wrap justify-center gap-3 pt-2">
                      <button
                        type="button"
                        onClick={() => navigate('courses')}
                        className="px-5 py-2.5 rounded-xl bg-slate-950 dark:bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold cursor-pointer"
                      >
                        Explore Courses
                      </button>
                      <button
                        type="button"
                        onClick={() => navigate('products')}
                        className="px-5 py-2.5 rounded-xl border border-slate-300 dark:border-white/15 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-white/5 text-xs font-semibold cursor-pointer"
                      >
                        Explore Products
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="space-y-10">
                    {/* Purchased Video Courses */}
                    {myCourseEnrollments.length > 0 && (
                      <div className="space-y-4">
                        <div className="flex items-center justify-between border-b border-slate-200 dark:border-white/10 pb-3">
                          <div className="flex items-center gap-2.5">
                            <PlayCircle className="w-5 h-5 text-blue-700 dark:text-blue-400" />
                            <h2 className="font-display text-xl font-bold text-slate-950 dark:text-white">
                              Enrolled Video Courses ({myCourseEnrollments.length})
                            </h2>
                          </div>
                        </div>
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                          {myCourseEnrollments.map(renderPurchasedCard)}
                        </div>
                      </div>
                    )}

                    {/* Purchased Digital Products */}
                    {myProductEnrollments.length > 0 && (
                      <div className="space-y-4">
                        <div className="flex items-center justify-between border-b border-slate-200 dark:border-white/10 pb-3">
                          <div className="flex items-center gap-2.5">
                            <Package className="w-5 h-5 text-blue-700 dark:text-blue-400" />
                            <h2 className="font-display text-xl font-bold text-slate-950 dark:text-white">
                              Purchased Digital Products ({myProductEnrollments.length})
                            </h2>
                          </div>
                        </div>
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                          {myProductEnrollments.map(renderPurchasedCard)}
                        </div>
                      </div>
                    )}
                  </div>
                )}
              </>
            )}

            {/* TAB 2: Visual Order & Payment Track System */}
            {tab === 'tracker' && (
              <div className="space-y-5">
                <div className="glass-light rounded-2xl p-6">
                  <h2 className="font-display text-xl font-bold text-slate-950 dark:text-white">
                    Order &amp; Verification Track System
                  </h2>
                  <p className="text-xs text-slate-600 dark:text-slate-400 mt-1">
                    Real-time milestone progress for every TrxID submission under Membership ID{' '}
                    <span className="font-mono font-semibold text-blue-700 dark:text-blue-400">
                      {activeStudent.membershipId}
                    </span>
                    .
                  </p>
                </div>

                {myEnrollments.length === 0 ? (
                  <div className="glass-light rounded-2xl p-10 text-center text-sm text-slate-500 dark:text-slate-400">
                    No orders to track yet.
                  </div>
                ) : (
                  <div className="space-y-4">
                    {myEnrollments.map((enr) => {
                      const isApproved = enr.status === 'approved';
                      const isRejected = enr.status === 'rejected';
                      const step1Done = true;
                      const step2Done = isApproved || isRejected;
                      const step3Done = isApproved;

                      return (
                        <div key={enr.id} className="glass-light rounded-2xl p-6 space-y-5">
                          <div className="flex flex-wrap items-start justify-between gap-4 border-b border-slate-200 dark:border-white/10 pb-4">
                            <div className="flex items-center gap-3.5 min-w-0">
                              <img
                                src={getEnrollmentThumbnail(enr)}
                                alt={enr.courseTitle}
                                referrerPolicy="no-referrer"
                                loading="lazy"
                                decoding="async"
                                className="w-20 h-14 sm:w-24 sm:h-16 rounded-xl object-cover border border-slate-200 dark:border-white/15 shrink-0"
                              />
                              <div className="space-y-1 min-w-0">
                                <div className="flex items-center gap-2.5">
                                  <span className="font-mono text-xs font-semibold text-blue-700 dark:text-blue-400">
                                    {enr.id}
                                  </span>
                                  <span className="text-xs text-slate-400">·</span>
                                  <span className="text-xs text-slate-500 dark:text-slate-400">
                                    {new Date(enr.createdAt).toLocaleDateString('en-GB', {
                                      day: '2-digit',
                                      month: 'short',
                                      year: 'numeric',
                                    })}
                                  </span>
                                </div>
                                <h3 className="font-display text-base sm:text-lg font-bold text-slate-950 dark:text-white truncate">
                                  {enr.courseTitle}
                                </h3>
                              </div>
                            </div>

                            <div className="flex items-center gap-3">
                              <span className="inline-flex rounded-md px-2 py-0.5 dark:bg-white/95">
                                <PaymentBrandLogo method={enr.paymentMethod} className="h-5" />
                              </span>
                              <span
                                className={`px-3 py-1 rounded-lg text-xs font-semibold ${
                                  isApproved
                                    ? 'bg-emerald-50 dark:bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-500/30'
                                    : isRejected
                                    ? 'bg-rose-50 dark:bg-rose-500/15 text-rose-700 dark:text-rose-300 border border-rose-200 dark:border-rose-500/30'
                                    : 'bg-amber-50 dark:bg-amber-500/15 text-amber-700 dark:text-amber-300 border border-amber-200 dark:border-amber-500/30'
                                }`}
                              >
                                {isApproved
                                  ? 'Access Unlocked'
                                  : isRejected
                                  ? 'Verification Failed'
                                  : 'Verifying Payment'}
                              </span>
                            </div>
                          </div>

                          {/* 3-Step Visual Progress Pipeline */}
                          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                            {/* Step 1 */}
                            <div className="rounded-xl p-4 border border-blue-200 dark:border-blue-500/30 bg-blue-50/50 dark:bg-blue-950/25 space-y-1.5">
                              <div className="flex items-center gap-2 text-xs font-semibold text-blue-700 dark:text-blue-400">
                                <CheckCircle2 className="w-4 h-4 shrink-0" />
                                <span>1. Order &amp; TrxID Submitted</span>
                              </div>
                              <p className="text-[11px] font-mono text-slate-600 dark:text-slate-300">
                                TrxID: {enr.trxId}
                              </p>
                              <p className="text-[11px] text-slate-500 dark:text-slate-400">
                                Sender: {enr.senderNumber}
                              </p>
                            </div>

                            {/* Step 2 */}
                            <div
                              className={`rounded-xl p-4 border space-y-1.5 ${
                                isRejected
                                  ? 'border-rose-200 dark:border-rose-500/30 bg-rose-50/50 dark:bg-rose-950/20'
                                  : step2Done
                                  ? 'border-blue-200 dark:border-blue-500/30 bg-blue-50/50 dark:bg-blue-950/25'
                                  : 'border-amber-200 dark:border-amber-500/30 bg-amber-50/50 dark:bg-amber-950/20'
                              }`}
                            >
                              <div
                                className={`flex items-center gap-2 text-xs font-semibold ${
                                  isRejected
                                    ? 'text-rose-700 dark:text-rose-300'
                                    : step2Done
                                    ? 'text-blue-700 dark:text-blue-400'
                                    : 'text-amber-700 dark:text-amber-300'
                                }`}
                              >
                                {isRejected ? (
                                  <AlertCircle className="w-4 h-4 shrink-0" />
                                ) : step2Done ? (
                                  <CheckCircle2 className="w-4 h-4 shrink-0" />
                                ) : (
                                  <Clock className="w-4 h-4 shrink-0" />
                                )}
                                <span>2. Admin Verification</span>
                              </div>
                              <p className="text-[11px] text-slate-600 dark:text-slate-300">
                                {isRejected
                                  ? enr.rejectionNote || 'TrxID mismatch. Resubmit below.'
                                  : step2Done
                                  ? 'Wallet transaction verified by Tamim Admin.'
                                  : 'Queued for manual TrxID verification.'}
                              </p>
                            </div>

                            {/* Step 3 */}
                            <div
                              className={`rounded-xl p-4 border space-y-1.5 ${
                                step3Done
                                  ? 'border-emerald-200 dark:border-emerald-500/30 bg-emerald-50/50 dark:bg-emerald-950/25'
                                  : 'border-slate-200 dark:border-white/10 bg-slate-50/60 dark:bg-white/5'
                              }`}
                            >
                              <div
                                className={`flex items-center gap-2 text-xs font-semibold ${
                                  step3Done
                                    ? 'text-emerald-700 dark:text-emerald-300'
                                    : 'text-slate-500 dark:text-slate-400'
                                }`}
                              >
                                {step3Done ? (
                                  <ShieldCheck className="w-4 h-4 shrink-0" />
                                ) : (
                                  <Lock className="w-4 h-4 shrink-0" />
                                )}
                                <span>3. Access Unlocked</span>
                              </div>
                              <p className="text-[11px] text-slate-600 dark:text-slate-400">
                                {step3Done
                                  ? 'All modules & video lessons are active in My Library.'
                                  : 'Unlocks automatically right after approval.'}
                              </p>
                            </div>
                          </div>

                          {/* Metadata Footer & Action */}
                          <div className="flex flex-wrap items-center justify-between gap-3 pt-2 text-xs text-slate-600 dark:text-slate-400">
                            <div className="flex flex-wrap items-center gap-4">
                              <span>
                                Payable:{' '}
                                <strong className="font-mono text-slate-950 dark:text-white">
                                  {formatBDT(enr.finalAmount)}
                                </strong>
                              </span>
                              {enr.couponCode && (
                                <span>
                                  Coupon:{' '}
                                  <strong className="font-mono text-blue-700 dark:text-blue-400">
                                    {enr.couponCode}
                                  </strong>
                                </span>
                              )}
                              {enr.studentLocation && (
                                <span className="inline-flex items-center gap-1">
                                  <MapPin className="w-3.5 h-3.5 text-blue-700 dark:text-blue-400" />
                                  {enr.studentLocation}
                                </span>
                              )}
                            </div>

                            <div className="flex flex-wrap items-center gap-2">
                              <button
                                type="button"
                                onClick={() => setInvoiceTarget(enr)}
                                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 dark:border-white/15 bg-white/80 dark:bg-white/5 hover:border-blue-600 text-slate-700 dark:text-slate-200 text-xs font-semibold cursor-pointer"
                              >
                                <FileText className="w-3.5 h-3.5 text-blue-700 dark:text-blue-400" />
                                Invoice
                              </button>
                              {isRejected && (
                                <button
                                  type="button"
                                  onClick={() => {
                                    setResubmitTarget(enr);
                                    setResubmitMethod(enr.paymentMethod);
                                    setResubmitSender(enr.senderNumber);
                                    setResubmitTrx('');
                                  }}
                                  className="px-4 py-1.5 rounded-lg bg-rose-600 hover:bg-rose-700 text-white text-xs font-semibold cursor-pointer"
                                >
                                  Resubmit TrxID
                                </button>
                              )}
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            )}

            {/* TAB 3: Rich Editable Profile & Membership Identity (All Fields Required) */}
            {tab === 'profile' && (
              <div className="glass-light rounded-2xl p-6 md:p-8 space-y-6">
                <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 dark:border-white/10 pb-5">
                  <div>
                    <h2 className="font-display text-xl font-bold text-slate-950 dark:text-white">
                      Member Profile &amp; Preferences
                    </h2>
                    <p className="text-xs text-slate-600 dark:text-slate-400 mt-1">
                      All personal, phone, date of birth, location, and academic details are
                      required for your official student profile and invoices.
                    </p>
                  </div>
                  <div className="px-3.5 py-2 rounded-xl bg-blue-50 dark:bg-blue-500/15 border border-blue-200 dark:border-blue-500/30 text-xs font-mono font-semibold text-blue-700 dark:text-blue-300">
                    Membership ID: {activeStudent.membershipId}
                  </div>
                </div>

                {profileFormError && (
                  <div className="p-3.5 rounded-xl bg-rose-50 dark:bg-rose-500/15 border border-rose-500 text-xs font-semibold text-rose-700 dark:text-rose-300 flex items-center gap-2">
                    <AlertCircle className="w-4 h-4 shrink-0" />
                    <span>{profileFormError}</span>
                  </div>
                )}

                <form
                  noValidate
                  onSubmit={(e) => {
                    e.preventDefault();
                    setProfileFormError(null);
                    const errs: Record<string, string> = {};
                    if (!profileName.trim() || profileName.trim().length < 2) {
                      errs.name = 'Full name is required.';
                    }
                    if (!profilePhone.trim() || profilePhone.trim().length < 7) {
                      errs.phone = 'Valid phone number is required.';
                    }
                    if (!profileDob.trim()) {
                      errs.dateOfBirth = 'Date of birth is required.';
                    }
                    if (!profileCountry.trim()) {
                      errs.country = 'Country is required.';
                    }
                    if (!profileCity.trim()) {
                      errs.city = 'City / district is required.';
                    }
                    if (!profileLocation.trim()) {
                      errs.location = 'Full location / address is required.';
                    }
                    if (!profileInstitution.trim()) {
                      errs.institution = 'Institution / organization is required.';
                    }
                    if (!profileBio.trim()) {
                      errs.bio = 'Learning goals / short bio is required.';
                    }

                    setProfileErrors(errs);
                    if (Object.keys(errs).length > 0) {
                      setProfileFormError(
                        'Please fill in every required profile field highlighted in red before saving.'
                      );
                      return;
                    }

                    updateStudentProfile({
                      name: profileName.trim(),
                      phone: profilePhone.trim(),
                      dateOfBirth: profileDob.trim(),
                      city: profileCity.trim(),
                      location: profileLocation.trim(),
                      country: profileCountry.trim(),
                      institution: profileInstitution.trim(),
                      bio: profileBio.trim(),
                    });
                  }}
                  className="space-y-5"
                >
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                    <div>
                      <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                        Full Name *
                      </label>
                      <input
                        type="text"
                        required
                        value={profileName}
                        onChange={(e) => {
                          setProfileName(e.target.value);
                          clearProfileError('name');
                        }}
                        placeholder="Your full name"
                        className={`w-full px-3.5 py-2.5 rounded-lg bg-white dark:bg-slate-950/70 border text-sm text-slate-900 dark:text-white focus:outline-none ${
                          profileErrors.name
                            ? 'border-rose-500 ring-1 ring-rose-500/30'
                            : 'border-slate-200 dark:border-white/15 focus:border-blue-700 dark:focus:border-blue-400'
                        }`}
                      />
                      {profileErrors.name && (
                        <p className="mt-1 text-[11px] font-semibold text-rose-600 dark:text-rose-400">
                          {profileErrors.name}
                        </p>
                      )}
                    </div>

                    <div>
                      <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                        Email Address (Verified)
                      </label>
                      <input
                        type="email"
                        disabled
                        value={activeStudent.email}
                        className="w-full px-3.5 py-2.5 rounded-lg bg-slate-100 dark:bg-white/5 border border-slate-200 dark:border-white/10 text-sm text-slate-500 dark:text-slate-400 cursor-not-allowed"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                        Phone Number *
                      </label>
                      <input
                        type="tel"
                        required
                        value={profilePhone}
                        onChange={(e) => {
                          setProfilePhone(e.target.value);
                          clearProfileError('phone');
                        }}
                        placeholder="01XXXXXXXXX"
                        className={`w-full px-3.5 py-2.5 rounded-lg bg-white dark:bg-slate-950/70 border text-sm font-mono text-slate-900 dark:text-white focus:outline-none ${
                          profileErrors.phone
                            ? 'border-rose-500 ring-1 ring-rose-500/30'
                            : 'border-slate-200 dark:border-white/15 focus:border-blue-700 dark:focus:border-blue-400'
                        }`}
                      />
                      {profileErrors.phone && (
                        <p className="mt-1 text-[11px] font-semibold text-rose-600 dark:text-rose-400">
                          {profileErrors.phone}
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
                          value={profileDob}
                          onChange={(e) => {
                            setProfileDob(e.target.value);
                            clearProfileError('dateOfBirth');
                          }}
                          className={`w-full pl-9 pr-3.5 py-2.5 rounded-lg bg-white dark:bg-slate-950/70 border text-sm font-mono text-slate-900 dark:text-white focus:outline-none ${
                            profileErrors.dateOfBirth
                              ? 'border-rose-500 ring-1 ring-rose-500/30'
                              : 'border-slate-200 dark:border-white/15 focus:border-blue-700 dark:focus:border-blue-400'
                          }`}
                        />
                      </div>
                      {profileErrors.dateOfBirth && (
                        <p className="mt-1 text-[11px] font-semibold text-rose-600 dark:text-rose-400">
                          {profileErrors.dateOfBirth}
                        </p>
                      )}
                    </div>

                    <div className="md:col-span-2 grid grid-cols-1 sm:grid-cols-2 gap-5">
                      <LocationFields
                        country={profileCountry}
                        city={profileCity}
                        fullLocation={profileLocation}
                        onCountryChange={(val) => {
                          setProfileCountry(val);
                          clearProfileError('country');
                        }}
                        onCityChange={(val) => {
                          setProfileCity(val);
                          clearProfileError('city');
                        }}
                        onFullLocationChange={(val) => {
                          setProfileLocation(val);
                          clearProfileError('location');
                        }}
                        countryError={profileErrors.country}
                        cityError={profileErrors.city}
                        locationError={profileErrors.location}
                        required={true}
                        darkInput
                      />
                    </div>

                    <div className="md:col-span-2">
                      <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                        Institution / Organization *
                      </label>
                      <div className="relative">
                        <Building2 className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                        <input
                          type="text"
                          required
                          value={profileInstitution}
                          onChange={(e) => {
                            setProfileInstitution(e.target.value);
                            clearProfileError('institution');
                          }}
                          placeholder="University, Agency, or Company"
                          className={`w-full pl-9 pr-3.5 py-2.5 rounded-lg bg-white dark:bg-slate-950/70 border text-sm text-slate-900 dark:text-white focus:outline-none ${
                            profileErrors.institution
                              ? 'border-rose-500 ring-1 ring-rose-500/30'
                              : 'border-slate-200 dark:border-white/15 focus:border-blue-700 dark:focus:border-blue-400'
                          }`}
                        />
                      </div>
                      {profileErrors.institution && (
                        <p className="mt-1 text-[11px] font-semibold text-rose-600 dark:text-rose-400">
                          {profileErrors.institution}
                        </p>
                      )}
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                      Learning Goals / Short Bio *
                    </label>
                    <textarea
                      required
                      rows={3}
                      value={profileBio}
                      onChange={(e) => {
                        setProfileBio(e.target.value);
                        clearProfileError('bio');
                      }}
                      placeholder="Share your learning goals, stack interests, or project focus..."
                      className={`w-full px-3.5 py-2.5 rounded-lg bg-white dark:bg-slate-950/70 border text-sm text-slate-900 dark:text-white focus:outline-none ${
                        profileErrors.bio
                          ? 'border-rose-500 ring-1 ring-rose-500/30'
                          : 'border-slate-200 dark:border-white/15 focus:border-blue-700 dark:focus:border-blue-400'
                      }`}
                    />
                    {profileErrors.bio && (
                      <p className="mt-1 text-[11px] font-semibold text-rose-600 dark:text-rose-400">
                        {profileErrors.bio}
                      </p>
                    )}
                  </div>

                  <div className="flex items-center justify-end gap-3 pt-2 border-t border-slate-200 dark:border-white/10">
                    <button
                      type="submit"
                      className="px-6 py-2.5 rounded-xl bg-slate-950 dark:bg-blue-600 hover:bg-blue-700 dark:hover:bg-blue-500 text-white text-xs font-semibold transition-colors cursor-pointer"
                    >
                      Save Profile Details
                    </button>
                  </div>
                </form>
              </div>
            )}
          </div>
      </div>

      {/* Resubmit TrxID Modal */}
      {resubmitTarget && (
        <div
          className="fixed inset-0 z-50 bg-slate-950/60 dark:bg-black/75 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setResubmitTarget(null)}
        >
          <div
            className="w-full max-w-md glass-modal rounded-2xl p-6 space-y-4"
            onClick={(e) => e.stopPropagation()}
          >
            <h3 className="font-display text-lg font-bold text-slate-950 dark:text-white">
              Resubmit Payment TrxID
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              {resubmitTarget.courseTitle}
            </p>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                resubmitEnrollmentTrx(
                  resubmitTarget.id,
                  resubmitMethod,
                  resubmitSender,
                  resubmitTrx
                );
                setResubmitTarget(null);
              }}
              className="space-y-3"
            >
              <div className="grid grid-cols-3 gap-2">
                {(['bkash', 'nagad', 'rocket'] as PaymentMethod[]).map((m) => (
                  <button
                    key={m}
                    type="button"
                    onClick={() => setResubmitMethod(m)}
                    className={`p-2 rounded-lg border flex justify-center cursor-pointer ${
                      resubmitMethod === m
                        ? 'border-blue-700 dark:border-blue-400 bg-blue-50 dark:bg-white/95'
                        : 'border-slate-200 dark:border-white/15 bg-white dark:bg-white/90'
                    }`}
                  >
                    <PaymentBrandLogo method={m} className="h-6" />
                  </button>
                ))}
              </div>
              <input
                type="tel"
                required
                value={resubmitSender}
                onChange={(e) => setResubmitSender(e.target.value)}
                placeholder="Sender Mobile Number"
                className="w-full px-3.5 py-2.5 rounded-lg bg-white dark:bg-slate-950/70 border border-slate-200 dark:border-white/15 text-sm font-mono text-slate-900 dark:text-white"
              />
              <input
                type="text"
                required
                value={resubmitTrx}
                onChange={(e) => setResubmitTrx(e.target.value.toUpperCase())}
                placeholder="New TrxID"
                className="w-full px-3.5 py-2.5 rounded-lg bg-white dark:bg-slate-950/70 border border-slate-200 dark:border-white/15 text-sm font-mono uppercase text-slate-900 dark:text-white"
              />
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setResubmitTarget(null)}
                  className="px-4 py-2 rounded-lg text-xs text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-white/10 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-lg bg-blue-700 dark:bg-blue-600 text-white text-xs font-semibold cursor-pointer"
                >
                  Submit for Review
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
      {invoiceTarget && (
        <InvoiceModal
          enrollment={invoiceTarget}
          onClose={() => setInvoiceTarget(null)}
        />
      )}
    </section>
  );
}
