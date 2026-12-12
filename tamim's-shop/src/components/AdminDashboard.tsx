import React, { useEffect, useMemo, useState } from 'react';
import {
  Activity,
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  BadgeCheck,
  BarChart3,
  Bell,
  BookOpen,
  Building2,
  Calendar,
  Check,
  CheckCircle2,
  Copy,
  Edit3,
  ExternalLink,
  Eye,
  EyeOff,
  FileSignature,
  FileText,
  Globe,
  Image as ImageIcon,
  Lock,
  LogOut,
  Mail,
  MapPin,
  Menu,
  MessageSquareQuote,
  Monitor,
  Moon,
  Package,
  Phone,
  Plus,
  Search,
  Settings,
  ShieldCheck,
  Smartphone,
  Star,
  Sun,
  Tag,
  Trash2,
  Users,
  X,
  XCircle,
} from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { ASSET_IMAGES, resolveImageUrl } from '../data/seedData';
import type {
  CouponScope,
  Course,
  CourseLesson,
  CourseLevel,
  Enrollment,
  PaymentMethod,
  ShopItemType,
} from '../types/shop';
import { isAuthorizedAdminEmail } from '../lib/firebase';
import { getCourseDiscountInfo } from '../utils/discount';
import { extractYouTubeId, formatBDT, getYouTubeEmbedUrl } from '../utils/youtube';
import { PaymentBrandLogo } from './BrandLogos';
import { ImageUploadField } from './ImageUploadField';
import { InvoiceModal, TamimSignatureGraphic } from './InvoiceModal';

type AdminPage =
  | 'analytics'
  | 'live'
  | 'approvals'
  | 'invoices'
  | 'courses'
  | 'products'
  | 'coupons'
  | 'students'
  | 'reviews'
  | 'clients'
  | 'showreel'
  | 'inbox'
  | 'signature'
  | 'settings';

type EditorStep = 'info' | 'media' | 'lessons';

const PAGE_TITLES: Record<AdminPage, string> = {
  analytics: 'Overview & Sales Analytics',
  live: 'Live Visitors & Active Pages',
  approvals: 'Orders & TrxID Queue',
  invoices: 'Invoices Registry',
  courses: 'Video Courses Catalog',
  products: 'Digital Products & Kits',
  coupons: 'Discounts & Promo Coupons',
  students: 'Students & Membership IDs',
  reviews: 'Student & Client Reviews',
  clients: 'Partner Clients',
  showreel: 'Showreel & Home Gallery',
  inbox: 'Messages Inbox',
  signature: 'Signature & Brand Portrait',
  settings: 'Payment & Security Settings',
};

const THUMBNAIL_PRESETS = [
  { label: 'AI & Neural Art', url: ASSET_IMAGES.courseAi },
  { label: 'Web Architecture', url: ASSET_IMAGES.courseWeb },
  { label: 'Design & Office', url: ASSET_IMAGES.courseDesign },
];

export function AdminDashboard() {
  const {
    isAdminAuthenticated,
    firebaseUserEmail,
    loginAdminWithGoogle,
    logoutAdmin,
    navigate,
    theme,
    toggleTheme,
    liveVisitors,
    courses,
    saveCourse,
    deleteCourse,
    toggleCoursePublished,
    students,
    enrollments,
    approveEnrollment,
    rejectEnrollment,
    coupons,
    saveCoupon,
    deleteCoupon,
    toggleCouponActive,
    clients,
    saveClient,
    deleteClient,
    showreelFrames,
    saveShowreelFrame,
    deleteShowreelFrame,
    reviews,
    submitReview,
    toggleReviewApproved,
    deleteReview,
    messages,
    markMessageRead,
    deleteMessage,
    paymentSettings,
    updatePaymentSettings,
  } = useStore();

  const [adminAuthSubmitting, setAdminAuthSubmitting] = useState(false);
  const [adminAuthError, setAdminAuthError] = useState<string | null>(null);
  const [avatarSrc, setAvatarSrc] = useState(
    resolveImageUrl(paymentSettings.heroPortraitUrl, ASSET_IMAGES.portrait01)
  );

  const [activePage, setActivePage] = useState<AdminPage>('analytics');
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);
  const [notificationsOpen, setNotificationsOpen] = useState(false);

  // Approvals & Invoices state
  const [approvalFilter, setApprovalFilter] = useState<'all' | 'pending' | 'approved' | 'rejected'>(
    'pending'
  );
  const [approvalSearch, setApprovalSearch] = useState('');
  const [invoiceSearch, setInvoiceSearch] = useState('');
  const [studentSearch, setStudentSearch] = useState('');
  const [catalogSearch, setCatalogSearch] = useState('');
  const [rejectingId, setRejectingId] = useState<string | null>(null);
  const [rejectReason, setRejectReason] = useState('');
  const [invoiceTarget, setInvoiceTarget] = useState<Enrollment | null>(null);

  // 3-Step Course / Product Editor
  const [showCourseEditor, setShowCourseEditor] = useState(false);
  const [editorStep, setEditorStep] = useState<EditorStep>('info');
  const [editingCourseId, setEditingCourseId] = useState<string | null>(null);
  const [cItemType, setCItemType] = useState<ShopItemType>('course');
  const [cTitle, setCTitle] = useState('');
  const [cCategory, setCCategory] = useState('AI & Research');
  const [cLevel, setCLevel] = useState<CourseLevel>('Beginner');
  const [cPrice, setCPrice] = useState('1200');
  const [cOriginalPrice, setCOriginalPrice] = useState('1200');
  const [cDiscountPercent, setCDiscountPercent] = useState('0');
  const [cDiscountExpiresAt, setCDiscountExpiresAt] = useState('');
  const [cThumbnail, setCThumbnail] = useState(ASSET_IMAGES.courseAi);
  const [cShortDesc, setCShortDesc] = useState('');
  const [cFullDesc, setCFullDesc] = useState('');
  const [cHighlights, setCHighlights] = useState('');
  const [cPublished, setCPublished] = useState(true);
  const [cLessons, setCLessons] = useState<CourseLesson[]>([]);
  const [previewLessonId, setPreviewLessonId] = useState<string | null>(null);

  // Coupons state
  const [cpnCode, setCpnCode] = useState('');
  const [cpnType, setCpnType] = useState<'percent' | 'fixed'>('percent');
  const [cpnValue, setCpnValue] = useState('20');
  const [cpnScope, setCpnScope] = useState<CouponScope>('all');
  const [cpnTargetCourseId, setCpnTargetCourseId] = useState(courses[0]?.id ?? '');
  const [cpnMaxUses, setCpnMaxUses] = useState('100');
  const [cpnExpiry, setCpnExpiry] = useState('2027-12-31');
  const [cpnDesc, setCpnDesc] = useState('');

  // Clients state
  const [cliName, setCliName] = useState('');
  const [cliOrg, setCliOrg] = useState('');
  const [cliSector, setCliSector] = useState('Technology & Design');
  const [cliProject, setCliProject] = useState('');
  const [cliLogoUrl, setCliLogoUrl] = useState('');

  // Showreel state
  const [srTitle, setSrTitle] = useState('');
  const [srCaption, setSrCaption] = useState('');
  const [srCategory, setSrCategory] = useState('Showcase');
  const [srImageUrl, setSrImageUrl] = useState('');

  // Reviews state
  const [revAuthor, setRevAuthor] = useState('');
  const [revRole, setRevRole] = useState('');
  const [revOrg, setRevOrg] = useState('');
  const [revCourseId, setRevCourseId] = useState(courses[0]?.id ?? '');
  const [revRating, setRevRating] = useState(5);
  const [revComment, setRevComment] = useState('');

  // Signature, Portrait & Payment Settings
  const [sBkash, setSBkash] = useState(paymentSettings.bkashNumber);
  const [sNagad, setSNagad] = useState(paymentSettings.nagadNumber);
  const [sRocket, setSRocket] = useState(paymentSettings.rocketNumber);
  const [sAccountType, setSAccountType] = useState(paymentSettings.accountType);
  const [sPortraitUrl, setSPortraitUrl] = useState(
    paymentSettings.heroPortraitUrl || ASSET_IMAGES.portrait01
  );
  const [sSigName, setSSigName] = useState(paymentSettings.signatureName || 'MD. Tamim Iqbal');
  const [sSigImg, setSSigImg] = useState(paymentSettings.signatureImageUrl || '');
  const [sFirestoreArchive, setSFirestoreArchive] = useState(
    Boolean(paymentSettings.enableFirestoreArchive)
  );

  useEffect(() => {
    setSBkash(paymentSettings.bkashNumber);
    setSNagad(paymentSettings.nagadNumber);
    setSRocket(paymentSettings.rocketNumber);
    setSAccountType(paymentSettings.accountType);
    setSPortraitUrl(paymentSettings.heroPortraitUrl || ASSET_IMAGES.portrait01);
    setSSigName(paymentSettings.signatureName || 'MD. Tamim Iqbal');
    setSSigImg(paymentSettings.signatureImageUrl || '');
    setSFirestoreArchive(Boolean(paymentSettings.enableFirestoreArchive));
    setAvatarSrc(resolveImageUrl(paymentSettings.heroPortraitUrl, ASSET_IMAGES.portrait01));
  }, [paymentSettings]);

  const coursesOnly = useMemo(
    () => courses.filter((c) => (c.itemType ?? 'course') === 'course'),
    [courses]
  );
  const productsOnly = useMemo(
    () => courses.filter((c) => c.itemType === 'product'),
    [courses]
  );

  const activeCatalogList = useMemo(() => {
    const base = activePage === 'products' ? productsOnly : coursesOnly;
    const q = catalogSearch.trim().toLowerCase();
    if (!q) return base;
    return base.filter(
      (item) =>
        item.title.toLowerCase().includes(q) || item.category.toLowerCase().includes(q)
    );
  }, [activePage, coursesOnly, productsOnly, catalogSearch]);

  const analytics = useMemo(() => {
    const approved = enrollments.filter((e) => e.status === 'approved');
    const pending = enrollments.filter((e) => e.status === 'pending');
    const rejected = enrollments.filter((e) => e.status === 'rejected');
    const totalRevenue = approved.reduce((sum, e) => sum + e.finalAmount, 0);
    const totalDiscounts = approved.reduce((sum, e) => sum + e.discountAmount, 0);

    const byCourse = courses.map((course) => {
      const courseApproved = approved.filter((e) => e.courseId === course.id);
      const coursePending = pending.filter((e) => e.courseId === course.id);
      const revenue = courseApproved.reduce((sum, e) => sum + e.finalAmount, 0);
      return {
        course,
        approvedCount: courseApproved.length,
        pendingCount: coursePending.length,
        revenue,
      };
    });

    const byMethod: Record<PaymentMethod, { count: number; revenue: number }> = {
      bkash: { count: 0, revenue: 0 },
      nagad: { count: 0, revenue: 0 },
      rocket: { count: 0, revenue: 0 },
    };
    approved.forEach((e) => {
      byMethod[e.paymentMethod].count += 1;
      byMethod[e.paymentMethod].revenue += e.finalAmount;
    });

    return {
      approvedCount: approved.length,
      pendingCount: pending.length,
      rejectedCount: rejected.length,
      pendingList: pending,
      totalRevenue,
      totalDiscounts,
      byCourse,
      byMethod,
    };
  }, [enrollments, courses]);

  const filteredApprovals = useMemo(() => {
    const q = approvalSearch.trim().toLowerCase();
    return enrollments.filter((e) => {
      const matchesStatus = approvalFilter === 'all' || e.status === approvalFilter;
      const matchesQuery =
        !q ||
        e.id.toLowerCase().includes(q) ||
        e.studentName.toLowerCase().includes(q) ||
        e.studentEmail.toLowerCase().includes(q) ||
        e.trxId.toLowerCase().includes(q) ||
        e.courseTitle.toLowerCase().includes(q);
      return matchesStatus && matchesQuery;
    });
  }, [enrollments, approvalFilter, approvalSearch]);

  const filteredInvoices = useMemo(() => {
    const q = invoiceSearch.trim().toLowerCase();
    return enrollments.filter((e) => {
      if (!q) return true;
      return (
        e.id.toLowerCase().includes(q) ||
        e.studentName.toLowerCase().includes(q) ||
        e.studentEmail.toLowerCase().includes(q) ||
        e.trxId.toLowerCase().includes(q) ||
        e.courseTitle.toLowerCase().includes(q)
      );
    });
  }, [enrollments, invoiceSearch]);

  const filteredStudents = useMemo(() => {
    const q = studentSearch.trim().toLowerCase();
    if (!q) return students;
    return students.filter(
      (s) =>
        s.name.toLowerCase().includes(q) ||
        s.email.toLowerCase().includes(q) ||
        s.membershipId.toLowerCase().includes(q) ||
        (s.location ?? '').toLowerCase().includes(q) ||
        s.phone.toLowerCase().includes(q)
    );
  }, [students, studentSearch]);

  const unreadInbox = messages.filter((m) => !m.isRead && m.type === 'inquiry').length;
  const inquiryMessages = messages.filter((m) => m.type === 'inquiry');
  const totalNotificationsCount = analytics.pendingCount + unreadInbox;

  const sortedVisitors = useMemo(
    () => [...liveVisitors].sort((a, b) => b.lastSeen - a.lastSeen),
    [liveVisitors]
  );

  const pagePresenceSummary = useMemo(() => {
    const map = new Map<string, { pageLabel: string; pagePath: string; count: number }>();
    sortedVisitors.forEach((v) => {
      const key = `${v.pageLabel}::${v.pagePath}`;
      const existing = map.get(key);
      if (existing) {
        existing.count += 1;
      } else {
        map.set(key, {
          pageLabel: v.pageLabel || 'Home',
          pagePath: v.pagePath || '/',
          count: 1,
        });
      }
    });
    return Array.from(map.values()).sort((a, b) => b.count - a.count);
  }, [sortedVisitors]);

  const formatSecondsAgo = (ts: number) => {
    const diff = Math.max(0, Math.round((Date.now() - ts) / 1000));
    if (diff < 8) return 'Live now';
    if (diff < 60) return `${diff}s ago`;
    return `${Math.floor(diff / 60)}m ago`;
  };

  const getOrderThumbnail = (enr: Enrollment) => {
    const item = courses.find((c) => c.id === enr.courseId);
    const isProduct = (item?.itemType ?? enr.itemType) === 'product';
    const fallback = isProduct ? ASSET_IMAGES.courseDesign : ASSET_IMAGES.courseAi;
    return resolveImageUrl(item?.thumbnail || enr.courseThumbnail, fallback);
  };

  const openNewCourseEditor = (defaultType: ShopItemType = 'course') => {
    setActivePage(defaultType === 'product' ? 'products' : 'courses');
    setEditingCourseId(null);
    setEditorStep('info');
    setCItemType(defaultType);
    setCTitle('');
    setCCategory(defaultType === 'product' ? 'Digital Product' : 'AI & Research');
    setCLevel('Beginner');
    setCPrice(defaultType === 'product' ? '650' : '1200');
    setCOriginalPrice(defaultType === 'product' ? '650' : '1200');
    setCDiscountPercent('0');
    setCDiscountExpiresAt('');
    setCThumbnail(defaultType === 'product' ? ASSET_IMAGES.courseDesign : ASSET_IMAGES.courseAi);
    setCShortDesc('');
    setCFullDesc('');
    setCHighlights('');
    setCPublished(true);
    setCLessons([
      {
        id: `les-${Date.now()}`,
        title:
          defaultType === 'product'
            ? '01. Digital Kit Setup & Walkthrough'
            : '01. Course Introduction & Setup',
        youtubeUrl: '',
        duration: '15:00',
        notes: '',
      },
    ]);
    setPreviewLessonId(null);
    setShowCourseEditor(true);
  };

  const openEditCourseEditor = (course: Course) => {
    const type = course.itemType ?? 'course';
    setActivePage(type === 'product' ? 'products' : 'courses');
    setEditingCourseId(course.id);
    setEditorStep('info');
    setCItemType(type);
    setCTitle(course.title);
    setCCategory(course.category);
    setCLevel(course.level);
    setCPrice(String(course.price));
    setCOriginalPrice(String(course.originalPrice || course.price));
    setCDiscountPercent(String(course.discountPercent ?? 0));
    setCDiscountExpiresAt(course.discountExpiresAt ?? '');
    setCThumbnail(course.thumbnail);
    setCShortDesc(course.shortDescription);
    setCFullDesc(course.fullDescription);
    setCHighlights(course.highlights.join('\n'));
    setCPublished(course.isPublished);
    setCLessons(course.lessons.map((l) => ({ ...l })));
    setPreviewLessonId(null);
    setShowCourseEditor(true);
  };

  const handleDuplicateCourse = (course: Course) => {
    saveCourse({
      itemType: course.itemType ?? 'course',
      title: `${course.title} (Copy)`,
      category: course.category,
      shortDescription: course.shortDescription,
      fullDescription: course.fullDescription,
      price: course.price,
      originalPrice: course.originalPrice,
      discountPercent: course.discountPercent,
      discountExpiresAt: course.discountExpiresAt,
      thumbnail: course.thumbnail,
      level: course.level,
      instructor: course.instructor,
      highlights: [...course.highlights],
      lessons: course.lessons.map((l, idx) => ({ ...l, id: `les-${Date.now()}-${idx}` })),
      isPublished: false,
    });
  };

  const handleSaveCourseSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!cTitle.trim()) {
      setEditorStep('info');
      return;
    }
    const pct = Math.min(95, Math.max(0, Math.round(Number(cDiscountPercent) || 0)));
    const origNum = Math.max(0, Number(cOriginalPrice) || Number(cPrice) || 0);
    const saleNum =
      pct > 0
        ? Math.max(0, Math.round(origNum * (1 - pct / 100)))
        : Math.max(0, Number(cPrice) || origNum);

    saveCourse({
      id: editingCourseId ?? undefined,
      itemType: cItemType,
      title: cTitle.trim(),
      category: cCategory.trim() || (cItemType === 'product' ? 'Digital Product' : 'AI & Research'),
      shortDescription: cShortDesc.trim() || cFullDesc.trim().slice(0, 140),
      fullDescription: cFullDesc.trim() || cShortDesc.trim(),
      price: saleNum,
      originalPrice: origNum,
      discountPercent: pct > 0 ? pct : 0,
      discountExpiresAt: pct > 0 && cDiscountExpiresAt.trim() ? cDiscountExpiresAt.trim() : undefined,
      thumbnail: cThumbnail.trim() || ASSET_IMAGES.courseAi,
      level: cLevel,
      instructor: 'MD. Tamim Iqbal',
      highlights: cHighlights
        .split('\n')
        .map((s) => s.trim())
        .filter(Boolean),
      lessons: cLessons.filter((l) => l.title.trim()),
      isPublished: cPublished,
    });
    setShowCourseEditor(false);
  };

  const addLessonRow = () => {
    const nextNum = String(cLessons.length + 1).padStart(2, '0');
    setCLessons((prev) => [
      ...prev,
      {
        id: `les-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
        title: `${nextNum}. New Video Lesson`,
        youtubeUrl: '',
        duration: '20:00',
        notes: '',
      },
    ]);
  };

  const updateLessonField = (id: string, field: keyof CourseLesson, value: string) => {
    setCLessons((prev) => prev.map((l) => (l.id === id ? { ...l, [field]: value } : l)));
  };

  const moveLesson = (idx: number, dir: -1 | 1) => {
    const target = idx + dir;
    if (target < 0 || target >= cLessons.length) return;
    const copy = [...cLessons];
    const [item] = copy.splice(idx, 1);
    copy.splice(target, 0, item);
    setCLessons(copy);
  };

  const removeLesson = (id: string) => {
    setCLessons((prev) => prev.filter((l) => l.id !== id));
  };

  const switchAdminPage = (page: AdminPage) => {
    setActivePage(page);
    setMobileSidebarOpen(false);
    setNotificationsOpen(false);
    if (page !== 'courses' && page !== 'products') {
      setShowCourseEditor(false);
    }
  };

  // =========================================================================
  // ADMIN LOGIN GATE (Google OAuth Only — Never Displays Owner Email in UI)
  // =========================================================================
  if (!isAdminAuthenticated) {
    const nonAdminSignedIn =
      Boolean(firebaseUserEmail) && !isAuthorizedAdminEmail(firebaseUserEmail);

    const handleAdminGoogleSubmit = async () => {
      setAdminAuthError(null);
      setAdminAuthSubmitting(true);
      try {
        const res = await loginAdminWithGoogle();
        if (!res.ok) {
          setAdminAuthError(res.error ?? 'Invalid admin account. Google sign-in denied.');
        }
      } finally {
        setAdminAuthSubmitting(false);
      }
    };

    return (
      <div className="min-h-screen bg-[#F4F7FB] dark:bg-[#05070C] text-slate-950 dark:text-white relative overflow-x-hidden flex flex-col justify-center py-10 md:py-16">
        <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-0 overflow-hidden">
          <div className="absolute -top-36 -left-32 w-[560px] h-[560px] rounded-full bg-blue-600/[0.15] dark:bg-blue-600/[0.25] blur-[140px]" />
          <div className="absolute -bottom-36 -right-32 w-[540px] h-[540px] rounded-full bg-violet-600/[0.12] dark:bg-indigo-500/[0.22] blur-[140px]" />
        </div>

        <div className="relative z-10 max-w-[1040px] w-full mx-auto px-4 md:px-8 space-y-6">
          <div className="flex items-center justify-between gap-4">
            <button
              type="button"
              onClick={() => navigate('home')}
              className="inline-flex items-center gap-2 text-xs font-semibold text-slate-600 dark:text-slate-300 hover:text-slate-950 dark:hover:text-white cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4" />
              Back to Home
            </button>

            <button
              type="button"
              onClick={toggleTheme}
              aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
              className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-lg border border-slate-200 dark:border-white/15 bg-white/90 dark:bg-white/10 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:border-blue-600 cursor-pointer"
            >
              {theme === 'dark' ? (
                <Sun className="w-3.5 h-3.5 text-amber-400" />
              ) : (
                <Moon className="w-3.5 h-3.5 text-indigo-600" />
              )}
              {theme === 'dark' ? 'Light Mode' : 'Dark Mode'}
            </button>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 rounded-3xl overflow-hidden border border-slate-200/80 dark:border-white/15 shadow-2xl">
            <div className="lg:col-span-5 bg-gradient-to-br from-slate-950 via-blue-950 to-indigo-950 text-white p-8 md:p-10 flex flex-col justify-between gap-10 relative overflow-hidden">
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -top-24 -right-24 w-72 h-72 rounded-full bg-cyan-500/20 blur-3xl"
              />
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -bottom-24 -left-24 w-64 h-64 rounded-full bg-violet-500/20 blur-3xl"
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
                    className="w-11 h-11 rounded-full object-cover object-top border-2 border-cyan-400/60"
                  />
                  <div>
                    <div className="font-display text-base font-bold tracking-tight">
                      Tamim&apos;s Shop
                    </div>
                    <div className="text-xs text-cyan-300">Operations Workspace</div>
                  </div>
                </div>

                <div className="space-y-3">
                  <h1 className="font-display text-2xl sm:text-3xl font-bold leading-tight">
                    Manage Courses, Products, Live Traffic &amp; Orders
                  </h1>
                  <p className="text-sm text-slate-300 leading-relaxed">
                    Restricted exclusively to the verified store owner via Google Sign-In
                    authentication.
                  </p>
                </div>
              </div>

              <div className="relative z-10 space-y-3 pt-6 border-t border-white/15 text-xs text-slate-200">
                <div className="flex items-center gap-2.5">
                  <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0" />
                  <span>Google OAuth Verification Required</span>
                </div>
                <div className="flex items-center gap-2.5">
                  <Lock className="w-4 h-4 text-cyan-400 shrink-0" />
                  <span>Protected by Realtime Database Rules</span>
                </div>
              </div>
            </div>

            <div className="lg:col-span-7 glass-light p-7 sm:p-10 flex flex-col justify-center space-y-6">
              <div>
                <p className="text-xs font-mono font-semibold text-blue-700 dark:text-cyan-400">
                  Authorized Access Only
                </p>
                <h2 className="font-display text-2xl font-bold text-slate-950 dark:text-white mt-1">
                  Owner Sign In
                </h2>
                <p className="text-xs text-slate-600 dark:text-slate-300 mt-1.5 leading-relaxed">
                  Continue with your verified Google account to unlock orders, invoices, catalog
                  publishing, and signature branding.
                </p>
              </div>

              {nonAdminSignedIn && (
                <div className="p-3.5 rounded-xl bg-rose-50 dark:bg-rose-500/15 border border-rose-500 text-xs font-medium text-rose-700 dark:text-rose-300">
                  Invalid admin account. Access is restricted to the authorized owner account only.
                </div>
              )}

              {adminAuthError && (
                <div className="p-3.5 rounded-xl bg-rose-50 dark:bg-rose-500/15 border border-rose-500 text-xs font-medium text-rose-700 dark:text-rose-300">
                  {adminAuthError}
                </div>
              )}

              <button
                type="button"
                disabled={adminAuthSubmitting}
                onClick={handleAdminGoogleSubmit}
                className="w-full py-3.5 px-5 rounded-xl bg-blue-700 hover:bg-blue-800 dark:bg-blue-600 dark:hover:bg-blue-500 disabled:opacity-60 text-white text-sm font-semibold shadow-sm transition-colors inline-flex items-center justify-center gap-3 cursor-pointer"
              >
                <span className="w-6 h-6 rounded-full bg-white flex items-center justify-center shrink-0">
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
                </span>
                {adminAuthSubmitting ? 'Verifying Google Account...' : 'Continue with Google'}
                <ArrowRight className="w-4 h-4" />
              </button>

              <div className="pt-4 border-t border-slate-200/80 dark:border-white/10 flex items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400">
                <span>Google OAuth Only</span>
                <button
                  type="button"
                  onClick={() => navigate('student-dashboard')}
                  className="font-semibold text-blue-700 dark:text-blue-400 hover:text-slate-950 dark:hover:text-white transition-colors cursor-pointer"
                >
                  Go to My Dashboard →
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // =========================================================================
  // DEDICATED 14-PAGE SEPARATED ADMIN WORKSPACE (Grouped Cleanly)
  // =========================================================================
  const navGroups: {
    groupLabel: string;
    items: {
      id: AdminPage;
      label: string;
      icon: React.ComponentType<{ className?: string }>;
      iconColor: string;
      activeClass: string;
      badge?: number;
      pulseDot?: boolean;
    }[];
  }[] = [
    {
      groupLabel: 'Analytics & Traffic',
      items: [
        {
          id: 'analytics',
          label: 'Overview & Sales',
          icon: BarChart3,
          iconColor: 'text-blue-700 dark:text-blue-400',
          activeClass: 'bg-blue-700 dark:bg-blue-600 text-white shadow-sm',
        },
        {
          id: 'live',
          label: 'Live Visitors',
          icon: Activity,
          iconColor: 'text-emerald-700 dark:text-emerald-400',
          activeClass: 'bg-emerald-700 dark:bg-emerald-600 text-white shadow-sm',
          badge: liveVisitors.length,
          pulseDot: true,
        },
      ],
    },
    {
      groupLabel: 'Orders & Billing',
      items: [
        {
          id: 'approvals',
          label: 'Orders & TrxIDs',
          icon: ShieldCheck,
          iconColor: 'text-rose-700 dark:text-rose-400',
          activeClass: 'bg-rose-600 text-white shadow-sm',
          badge: analytics.pendingCount,
        },
        {
          id: 'invoices',
          label: 'Invoices Registry',
          icon: FileText,
          iconColor: 'text-indigo-700 dark:text-indigo-400',
          activeClass: 'bg-indigo-700 dark:bg-indigo-600 text-white shadow-sm',
          badge: enrollments.length,
        },
      ],
    },
    {
      groupLabel: 'Catalog & Promos',
      items: [
        {
          id: 'courses',
          label: 'Video Courses',
          icon: BookOpen,
          iconColor: 'text-sky-700 dark:text-sky-400',
          activeClass: 'bg-sky-700 dark:bg-sky-600 text-white shadow-sm',
          badge: coursesOnly.length,
        },
        {
          id: 'products',
          label: 'Digital Products',
          icon: Package,
          iconColor: 'text-violet-700 dark:text-violet-400',
          activeClass: 'bg-violet-700 dark:bg-violet-600 text-white shadow-sm',
          badge: productsOnly.length,
        },
        {
          id: 'coupons',
          label: 'Promo Coupons',
          icon: Tag,
          iconColor: 'text-amber-700 dark:text-amber-400',
          activeClass: 'bg-amber-600 text-white shadow-sm',
          badge: coupons.length,
        },
      ],
    },
    {
      groupLabel: 'Community & Showcase',
      items: [
        {
          id: 'students',
          label: 'Students & IDs',
          icon: Users,
          iconColor: 'text-cyan-700 dark:text-cyan-400',
          activeClass: 'bg-cyan-700 dark:bg-cyan-600 text-white shadow-sm',
          badge: students.length,
        },
        {
          id: 'reviews',
          label: 'Reviews & Ratings',
          icon: MessageSquareQuote,
          iconColor: 'text-pink-700 dark:text-pink-400',
          activeClass: 'bg-pink-700 dark:bg-pink-600 text-white shadow-sm',
          badge: reviews.length,
        },
        {
          id: 'clients',
          label: 'Partner Clients',
          icon: Building2,
          iconColor: 'text-teal-700 dark:text-teal-400',
          activeClass: 'bg-teal-700 dark:bg-teal-600 text-white shadow-sm',
          badge: clients.length,
        },
        {
          id: 'showreel',
          label: 'Showreel Gallery',
          icon: ImageIcon,
          iconColor: 'text-blue-700 dark:text-sky-400',
          activeClass: 'bg-slate-900 dark:bg-blue-600 text-white shadow-sm',
          badge: showreelFrames.length,
        },
        {
          id: 'inbox',
          label: 'Messages Inbox',
          icon: Mail,
          iconColor: 'text-orange-700 dark:text-orange-400',
          activeClass: 'bg-orange-600 text-white shadow-sm',
          badge: unreadInbox,
        },
      ],
    },
    {
      groupLabel: 'Configuration',
      items: [
        {
          id: 'signature',
          label: 'Signature & Branding',
          icon: FileSignature,
          iconColor: 'text-indigo-700 dark:text-indigo-400',
          activeClass: 'bg-indigo-700 dark:bg-indigo-600 text-white shadow-sm',
        },
        {
          id: 'settings',
          label: 'Payment Settings',
          icon: Settings,
          iconColor: 'text-slate-600 dark:text-slate-300',
          activeClass: 'bg-slate-900 dark:bg-slate-700 text-white shadow-sm',
        },
      ],
    },
  ];

  const cardCls =
    'bg-white dark:bg-[#0D1322] rounded-2xl border border-slate-200/90 dark:border-white/10 shadow-sm';
  const inputCls =
    'w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-950/70 border border-slate-200 dark:border-white/15 text-sm text-slate-950 dark:text-white placeholder-slate-400 focus:outline-none focus:border-blue-600 dark:focus:border-blue-400';

  const SidebarContent = (
    <div className="flex flex-col h-full justify-between p-4 bg-white dark:bg-[#070B14] border-r border-slate-200 dark:border-white/10">
      <div className="space-y-4 overflow-y-auto pr-1">
        <div className="px-2 pt-1 pb-2 border-b border-slate-200/80 dark:border-white/10 flex items-center justify-between">
          <div>
            <div className="font-display text-base font-bold text-slate-950 dark:text-white tracking-tight">
              Tamim&apos;s <span className="text-blue-700 dark:text-blue-400">Shop</span>
            </div>
            <div className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
              Admin Console
            </div>
          </div>
          <button
            type="button"
            onClick={() => switchAdminPage('live')}
            className="inline-flex items-center gap-1.5 px-2 py-1 rounded-lg bg-emerald-50 dark:bg-emerald-500/15 border border-emerald-200 dark:border-emerald-500/30 text-[10px] font-mono font-bold text-emerald-700 dark:text-emerald-300 cursor-pointer"
          >
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
            {liveVisitors.length} live
          </button>
        </div>

        <div className="space-y-4">
          {navGroups.map((group) => (
            <div key={group.groupLabel} className="space-y-1">
              <div className="px-3 text-[10px] font-mono font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500">
                {group.groupLabel}
              </div>
              <nav className="space-y-0.5">
                {group.items.map((item) => {
                  const Icon = item.icon;
                  const active = activePage === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => switchAdminPage(item.id)}
                      className={`w-full flex items-center justify-between px-3 py-2 rounded-xl text-left transition-all cursor-pointer ${
                        active
                          ? item.activeClass
                          : 'text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-white/[0.06]'
                      }`}
                    >
                      <span className="flex items-center gap-2.5 min-w-0">
                        <Icon
                          className={`w-4 h-4 shrink-0 ${active ? 'text-white' : item.iconColor}`}
                        />
                        <span className="text-xs font-semibold truncate">{item.label}</span>
                      </span>

                      {typeof item.badge === 'number' && (item.badge > 0 || item.id === 'live') && (
                        <span
                          className={`px-1.5 py-0.5 rounded-md font-mono text-[10px] font-bold shrink-0 ${
                            active
                              ? 'bg-white/25 text-white'
                              : item.id === 'approvals' || item.id === 'inbox'
                              ? 'bg-rose-600 text-white'
                              : 'bg-slate-200/80 dark:bg-white/10 text-slate-700 dark:text-slate-200'
                          }`}
                        >
                          {item.badge}
                        </span>
                      )}
                    </button>
                  );
                })}
              </nav>
            </div>
          ))}
        </div>
      </div>

      <div className="space-y-2 pt-3 border-t border-slate-200 dark:border-white/10">
        <button
          type="button"
          onClick={() => navigate('home')}
          className="w-full flex items-center justify-center gap-2 px-3 py-2 rounded-xl bg-slate-100 dark:bg-white/5 hover:bg-slate-200/70 dark:hover:bg-white/10 text-xs font-semibold text-slate-700 dark:text-slate-200 transition-colors cursor-pointer"
        >
          <ExternalLink className="w-3.5 h-3.5" />
          View Storefront
        </button>
        <button
          type="button"
          onClick={() => {
            logoutAdmin();
            navigate('home');
          }}
          className="w-full flex items-center justify-center gap-2 px-3 py-2 rounded-xl bg-rose-50 dark:bg-rose-500/10 hover:bg-rose-100 dark:hover:bg-rose-500/20 text-xs font-semibold text-rose-700 dark:text-rose-300 transition-colors cursor-pointer"
        >
          <LogOut className="w-3.5 h-3.5" />
          Sign Out
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-[#F4F7FB] dark:bg-[#05070C] text-slate-950 dark:text-white flex transition-colors">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:block w-[265px] shrink-0 sticky top-0 h-screen">
        {SidebarContent}
      </aside>

      {/* Mobile Sidebar Overlay */}
      {mobileSidebarOpen && (
        <div
          className="fixed inset-0 z-50 lg:hidden bg-slate-950/60 backdrop-blur-sm flex"
          onClick={() => setMobileSidebarOpen(false)}
        >
          <div className="w-[265px] h-full" onClick={(e) => e.stopPropagation()}>
            {SidebarContent}
          </div>
        </div>
      )}

      {/* Main Content */}
      <div className="flex-1 min-w-0 flex flex-col">
        {/* Top Bar */}
        <header className="sticky top-0 z-30 bg-white/95 dark:bg-[#090D18]/95 backdrop-blur-xl border-b border-slate-200 dark:border-white/10 px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileSidebarOpen(true)}
              aria-label="Open menu"
              className="lg:hidden p-2 rounded-lg border border-slate-200 dark:border-white/15 text-slate-700 dark:text-slate-200 cursor-pointer"
            >
              <Menu className="w-4 h-4" />
            </button>
            <h1 className="font-display text-lg font-bold text-slate-950 dark:text-white truncate">
              {PAGE_TITLES[activePage]}
            </h1>
          </div>

          <div className="flex items-center gap-2 sm:gap-3">
            <button
              type="button"
              onClick={() => openNewCourseEditor('course')}
              className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-blue-700 hover:bg-blue-800 dark:bg-blue-600 text-white text-xs font-semibold cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              New Course
            </button>

            <button
              type="button"
              onClick={toggleTheme}
              aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 dark:border-white/15 bg-slate-50 dark:bg-white/5 hover:border-blue-500 text-xs font-semibold text-slate-700 dark:text-slate-200 cursor-pointer"
            >
              {theme === 'dark' ? (
                <Sun className="w-3.5 h-3.5 text-amber-400" />
              ) : (
                <Moon className="w-3.5 h-3.5 text-indigo-600" />
              )}
              <span className="hidden md:inline">{theme === 'dark' ? 'Light' : 'Dark'}</span>
            </button>

            <div className="relative">
              <button
                type="button"
                onClick={() => setNotificationsOpen((prev) => !prev)}
                aria-label="Notifications"
                className="relative p-2 rounded-lg border border-slate-200 dark:border-white/15 bg-slate-50 dark:bg-white/5 hover:border-blue-500 text-slate-700 dark:text-slate-200 cursor-pointer"
              >
                <Bell className="w-4 h-4" />
                {totalNotificationsCount > 0 && (
                  <span className="absolute -top-1 -right-1 min-w-[18px] h-[18px] px-1 rounded-full bg-rose-600 text-white font-mono text-[10px] font-bold flex items-center justify-center">
                    {totalNotificationsCount}
                  </span>
                )}
              </button>

              {notificationsOpen && (
                <div className="absolute right-0 mt-2 w-80 sm:w-96 rounded-2xl bg-white dark:bg-[#0D1322] border border-slate-200 dark:border-white/15 shadow-2xl p-4 space-y-3 z-50">
                  <div className="flex items-center justify-between border-b border-slate-200 dark:border-white/10 pb-2.5">
                    <span className="text-xs font-bold text-slate-950 dark:text-white">
                      Notifications ({totalNotificationsCount})
                    </span>
                    <button
                      type="button"
                      onClick={() => setNotificationsOpen(false)}
                      className="text-slate-400 hover:text-slate-700 dark:hover:text-white cursor-pointer"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>

                  {totalNotificationsCount === 0 ? (
                    <p className="text-xs text-slate-500 dark:text-slate-400 py-5 text-center">
                      All clear! No pending orders or unread inquiries.
                    </p>
                  ) : (
                    <div className="space-y-2 max-h-72 overflow-y-auto pr-1">
                      {analytics.pendingList.slice(0, 5).map((enr) => (
                        <button
                          key={enr.id}
                          type="button"
                          onClick={() => {
                            setApprovalFilter('pending');
                            switchAdminPage('approvals');
                          }}
                          className="w-full text-left p-2.5 rounded-xl bg-amber-50 dark:bg-amber-500/10 border border-amber-200 dark:border-amber-500/25 hover:border-amber-400 flex items-center gap-3 cursor-pointer"
                        >
                          <img
                            src={getOrderThumbnail(enr)}
                            alt={enr.courseTitle}
                            className="w-11 h-9 rounded-lg object-cover shrink-0 bg-slate-900"
                          />
                          <div className="min-w-0 flex-1">
                            <div className="text-xs font-semibold text-slate-950 dark:text-white truncate">
                              {enr.studentName} ordered {enr.courseTitle}
                            </div>
                            <div className="text-[11px] font-mono text-amber-800 dark:text-amber-300 mt-0.5">
                              {enr.id} · {formatBDT(enr.finalAmount)} · {enr.trxId}
                            </div>
                          </div>
                        </button>
                      ))}

                      {unreadInbox > 0 && (
                        <button
                          type="button"
                          onClick={() => switchAdminPage('inbox')}
                          className="w-full text-left p-3 rounded-xl bg-emerald-50 dark:bg-emerald-500/10 border border-emerald-200 dark:border-emerald-500/25 text-xs font-semibold text-emerald-800 dark:text-emerald-300 cursor-pointer"
                        >
                          {unreadInbox} unread message{unreadInbox === 1 ? '' : 's'} in Inbox →
                        </button>
                      )}
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-[1320px] w-full mx-auto space-y-6">
          {/* ============================================================= */}
          {/* PAGE 1: OVERVIEW & SALES ANALYTICS                              */}
          {/* ============================================================= */}
          {activePage === 'analytics' && (
            <div className="space-y-6">
              <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
                <div className="rounded-2xl p-5 text-white bg-gradient-to-br from-blue-700 to-indigo-800 shadow-sm">
                  <div className="text-xs text-blue-100">Approved Revenue</div>
                  <div className="font-mono text-2xl sm:text-3xl font-bold mt-2 tabular-nums">
                    {formatBDT(analytics.totalRevenue)}
                  </div>
                  <div className="text-[11px] text-blue-100/85 mt-1">
                    {analytics.approvedCount} verified transactions
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    setApprovalFilter('pending');
                    switchAdminPage('approvals');
                  }}
                  className="text-left rounded-2xl p-5 bg-white dark:bg-[#0D1322] border border-slate-200 dark:border-white/10 hover:border-rose-500 shadow-sm cursor-pointer"
                >
                  <div className="text-xs text-slate-500 dark:text-slate-400">
                    Pending Approvals
                  </div>
                  <div className="font-mono text-2xl sm:text-3xl font-bold text-slate-950 dark:text-white mt-2 tabular-nums">
                    {analytics.pendingCount}
                  </div>
                  <div className="text-[11px] font-medium text-rose-600 dark:text-rose-400 mt-1">
                    Review TrxID Queue →
                  </div>
                </button>

                <button
                  type="button"
                  onClick={() => switchAdminPage('live')}
                  className="text-left rounded-2xl p-5 bg-white dark:bg-[#0D1322] border border-slate-200 dark:border-white/10 hover:border-emerald-500 shadow-sm cursor-pointer"
                >
                  <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
                    <span>Live Visitors</span>
                    <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                  </div>
                  <div className="font-mono text-2xl sm:text-3xl font-bold text-slate-950 dark:text-white mt-2 tabular-nums">
                    {liveVisitors.length}
                  </div>
                  <div className="text-[11px] text-emerald-700 dark:text-emerald-400 mt-1">
                    View Live Pages →
                  </div>
                </button>

                <button
                  type="button"
                  onClick={() => switchAdminPage('students')}
                  className="text-left rounded-2xl p-5 bg-white dark:bg-[#0D1322] border border-slate-200 dark:border-white/10 hover:border-cyan-500 shadow-sm cursor-pointer"
                >
                  <div className="text-xs text-slate-500 dark:text-slate-400">
                    Registered Students
                  </div>
                  <div className="font-mono text-2xl sm:text-3xl font-bold text-slate-950 dark:text-white mt-2 tabular-nums">
                    {students.length}
                  </div>
                  <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-1">
                    {coursesOnly.length} courses · {productsOnly.length} products
                  </div>
                </button>
              </div>

              {/* Payment Gateway Revenue Breakdown */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {(['bkash', 'nagad', 'rocket'] as PaymentMethod[]).map((method) => (
                  <div key={method} className={`${cardCls} p-5 space-y-3`}>
                    <div className="flex items-center justify-between">
                      <span className="inline-flex rounded-lg px-2 py-1 dark:bg-white/95">
                        <PaymentBrandLogo method={method} className="h-6" />
                      </span>
                      <span className="font-mono text-xs text-slate-500 dark:text-slate-400">
                        {analytics.byMethod[method].count} orders
                      </span>
                    </div>
                    <div className="font-mono text-xl font-bold text-slate-950 dark:text-white tabular-nums">
                      {formatBDT(analytics.byMethod[method].revenue)}
                    </div>
                  </div>
                ))}
              </div>

              {/* Course / Product Revenue Table */}
              <div className={`${cardCls} p-5 md:p-6 space-y-4`}>
                <div className="flex items-center justify-between">
                  <h2 className="font-display text-base font-bold text-slate-950 dark:text-white">
                    Catalog Revenue Breakdown
                  </h2>
                  <button
                    type="button"
                    onClick={() => switchAdminPage('courses')}
                    className="text-xs font-semibold text-blue-700 dark:text-blue-400 hover:underline cursor-pointer"
                  >
                    Manage Catalog →
                  </button>
                </div>

                {analytics.byCourse.length === 0 ? (
                  <p className="text-xs text-slate-500 dark:text-slate-400 py-8 text-center">
                    No courses or digital products created yet.
                  </p>
                ) : (
                  <div className="divide-y divide-slate-200 dark:divide-white/10">
                    {analytics.byCourse.map(({ course, approvedCount, pendingCount, revenue }) => (
                      <div
                        key={course.id}
                        className="py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          <img
                            src={resolveImageUrl(
                              course.thumbnail,
                              course.itemType === 'product'
                                ? ASSET_IMAGES.courseDesign
                                : ASSET_IMAGES.courseAi
                            )}
                            alt={course.title}
                            className="w-14 h-10 rounded-lg object-cover bg-slate-900 shrink-0"
                          />
                          <div className="min-w-0">
                            <div className="text-sm font-semibold text-slate-950 dark:text-white truncate">
                              {course.title}
                            </div>
                            <div className="text-xs text-slate-500 dark:text-slate-400">
                              {approvedCount} approved · {pendingCount} pending
                            </div>
                          </div>
                        </div>
                        <div className="font-mono text-sm font-bold text-blue-700 dark:text-blue-400 shrink-0">
                          {formatBDT(revenue)}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* ============================================================= */}
          {/* PAGE 2: LIVE VISITORS                                         */}
          {/* ============================================================= */}
          {activePage === 'live' && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
              <div className={`${cardCls} lg:col-span-5 p-5 md:p-6 space-y-4`}>
                <div className="flex items-center justify-between">
                  <h2 className="font-display text-base font-bold text-slate-950 dark:text-white">
                    Active Pages ({pagePresenceSummary.length})
                  </h2>
                  <span className="font-mono text-xs text-emerald-600 dark:text-emerald-400 font-bold">
                    {liveVisitors.length} online
                  </span>
                </div>

                {pagePresenceSummary.length === 0 ? (
                  <p className="text-xs text-slate-500 dark:text-slate-400 py-8 text-center">
                    No active visitors right now.
                  </p>
                ) : (
                  <div className="space-y-2.5">
                    {pagePresenceSummary.map((row) => (
                      <div
                        key={`${row.pageLabel}-${row.pagePath}`}
                        className="p-3 rounded-xl bg-slate-50 dark:bg-white/[0.03] border border-slate-200/80 dark:border-white/10 flex items-center justify-between gap-3"
                      >
                        <div className="min-w-0">
                          <div className="text-xs font-semibold text-slate-950 dark:text-white truncate">
                            {row.pageLabel}
                          </div>
                          <div className="text-[11px] font-mono text-slate-500 dark:text-slate-400 truncate">
                            {row.pagePath}
                          </div>
                        </div>
                        <span className="px-2.5 py-1 rounded-lg bg-emerald-100 dark:bg-emerald-500/20 text-emerald-800 dark:text-emerald-300 font-mono text-xs font-bold">
                          {row.count}
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div className={`${cardCls} lg:col-span-7 p-5 md:p-6 space-y-4`}>
                <h2 className="font-display text-base font-bold text-slate-950 dark:text-white">
                  Active Visitor Sessions ({sortedVisitors.length})
                </h2>

                {sortedVisitors.length === 0 ? (
                  <p className="text-xs text-slate-500 dark:text-slate-400 py-8 text-center">
                    Live visitor sessions appear here automatically.
                  </p>
                ) : (
                  <div className="divide-y divide-slate-200 dark:divide-white/10">
                    {sortedVisitors.map((v) => (
                      <div key={v.id} className="py-3.5 flex items-center justify-between gap-3">
                        <div className="flex items-center gap-3 min-w-0">
                          <div className="w-9 h-9 rounded-lg bg-slate-100 dark:bg-white/10 flex items-center justify-center shrink-0">
                            {v.deviceType === 'Mobile' ? (
                              <Smartphone className="w-4 h-4 text-blue-600 dark:text-blue-400" />
                            ) : (
                              <Monitor className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
                            )}
                          </div>
                          <div className="min-w-0">
                            <div className="text-xs font-semibold text-slate-950 dark:text-white truncate">
                              {v.visitorName}
                            </div>
                            <div className="text-[11px] font-mono text-slate-500 dark:text-slate-400 truncate">
                              {v.pageLabel} ({v.pagePath})
                            </div>
                          </div>
                        </div>
                        <span className="text-[11px] font-mono text-emerald-700 dark:text-emerald-300 shrink-0">
                          {formatSecondsAgo(v.lastSeen)}
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* ============================================================= */}
          {/* PAGE 3: ORDERS & TRXID APPROVAL QUEUE                         */}
          {/* ============================================================= */}
          {activePage === 'approvals' && (
            <div className="space-y-5">
              <div className={`${cardCls} p-4 flex flex-col md:flex-row md:items-center justify-between gap-4`}>
                <div className="flex flex-wrap gap-2">
                  {(
                    [
                      { id: 'pending', label: `Pending (${analytics.pendingCount})` },
                      { id: 'approved', label: `Approved (${analytics.approvedCount})` },
                      { id: 'rejected', label: `Rejected (${analytics.rejectedCount})` },
                      { id: 'all', label: `All (${enrollments.length})` },
                    ] as const
                  ).map((f) => (
                    <button
                      key={f.id}
                      type="button"
                      onClick={() => setApprovalFilter(f.id)}
                      className={`px-3.5 py-2 rounded-xl text-xs font-semibold cursor-pointer ${
                        approvalFilter === f.id
                          ? 'bg-slate-950 dark:bg-blue-600 text-white'
                          : 'bg-slate-100 dark:bg-white/5 text-slate-600 dark:text-slate-300'
                      }`}
                    >
                      {f.label}
                    </button>
                  ))}
                </div>

                <div className="relative w-full md:w-72">
                  <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    type="text"
                    value={approvalSearch}
                    onChange={(e) => setApprovalSearch(e.target.value)}
                    placeholder="Search ID, TrxID, or student..."
                    className={`${inputCls} pl-9 text-xs`}
                  />
                </div>
              </div>

              {filteredApprovals.length === 0 ? (
                <div className={`${cardCls} p-12 text-center space-y-2`}>
                  <ShieldCheck className="w-9 h-9 text-slate-400 mx-auto" />
                  <div className="font-display text-base font-bold text-slate-950 dark:text-white">
                    No {approvalFilter === 'all' ? '' : approvalFilter} orders found
                  </div>
                </div>
              ) : (
                <div className="space-y-3">
                  {filteredApprovals.map((enr) => {
                    const isApproved = enr.status === 'approved';
                    const isPending = enr.status === 'pending';
                    return (
                      <div
                        key={enr.id}
                        className={`${cardCls} p-4 sm:p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4`}
                      >
                        <div className="flex flex-col sm:flex-row sm:items-center gap-4 min-w-0">
                          <img
                            src={getOrderThumbnail(enr)}
                            alt={enr.courseTitle}
                            className="w-full sm:w-32 h-24 sm:h-20 rounded-xl object-cover bg-slate-900 border border-slate-200 dark:border-white/10 shrink-0"
                          />
                          <div className="space-y-1.5 min-w-0">
                            <div className="flex flex-wrap items-center gap-2">
                              <span className="font-mono text-xs font-bold text-slate-950 dark:text-white bg-slate-100 dark:bg-white/10 px-2 py-0.5 rounded">
                                {enr.id}
                              </span>
                              <span
                                className={`px-2 py-0.5 rounded-md text-[10px] font-mono font-bold uppercase ${
                                  isApproved
                                    ? 'bg-emerald-100 dark:bg-emerald-500/20 text-emerald-800 dark:text-emerald-300'
                                    : isPending
                                    ? 'bg-amber-100 dark:bg-amber-500/20 text-amber-800 dark:text-amber-300'
                                    : 'bg-rose-100 dark:bg-rose-500/20 text-rose-800 dark:text-rose-300'
                                }`}
                              >
                                {enr.status}
                              </span>
                              <span className="inline-flex rounded px-1.5 py-0.5 dark:bg-white/95">
                                <PaymentBrandLogo method={enr.paymentMethod} className="h-4" />
                              </span>
                              <span className="font-mono text-xs font-bold text-blue-700 dark:text-blue-400">
                                {enr.trxId}
                              </span>
                              <span className="font-mono text-xs font-bold text-slate-950 dark:text-white">
                                {formatBDT(enr.finalAmount)}
                              </span>
                            </div>

                            <h3 className="font-display text-sm sm:text-base font-bold text-slate-950 dark:text-white truncate">
                              {enr.courseTitle}
                            </h3>

                            <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-500 dark:text-slate-400">
                              <span className="font-medium text-slate-800 dark:text-slate-200">
                                {enr.studentName}
                              </span>
                              <span>{enr.studentEmail}</span>
                              <span className="font-mono">Sender: {enr.senderNumber}</span>
                              {enr.studentCountry && (
                                <span className="inline-flex items-center gap-1">
                                  <MapPin className="w-3 h-3" />
                                  {[enr.studentCity, enr.studentCountry].filter(Boolean).join(', ')}
                                </span>
                              )}
                            </div>
                          </div>
                        </div>

                        <div className="flex flex-wrap items-center gap-2 shrink-0">
                          {isPending && (
                            <>
                              <button
                                type="button"
                                onClick={() => approveEnrollment(enr.id)}
                                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold cursor-pointer"
                              >
                                <CheckCircle2 className="w-3.5 h-3.5" />
                                Approve &amp; Unlock
                              </button>
                              <button
                                type="button"
                                onClick={() => {
                                  setRejectingId(enr.id);
                                  setRejectReason('');
                                }}
                                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-rose-50 dark:bg-rose-500/15 text-rose-700 dark:text-rose-300 text-xs font-semibold cursor-pointer"
                              >
                                <XCircle className="w-3.5 h-3.5" />
                                Reject
                              </button>
                            </>
                          )}
                          <button
                            type="button"
                            onClick={() => setInvoiceTarget(enr)}
                            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-slate-200 dark:border-white/15 bg-slate-50 dark:bg-white/5 hover:border-blue-600 text-xs font-semibold text-slate-700 dark:text-slate-200 cursor-pointer"
                          >
                            <FileText className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400" />
                            Invoice
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}

          {/* ============================================================= */}
          {/* PAGE 4: DEDICATED INVOICES REGISTRY                           */}
          {/* ============================================================= */}
          {activePage === 'invoices' && (
            <div className={`${cardCls} p-5 md:p-6 space-y-5`}>
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <h2 className="font-display text-base font-bold text-slate-950 dark:text-white">
                    Invoices &amp; Official Receipts ({filteredInvoices.length})
                  </h2>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    Every order receives a serial TD-YYYY-NNNN invoice stamped with your signature.
                  </p>
                </div>
                <div className="relative w-full sm:w-72">
                  <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    type="text"
                    value={invoiceSearch}
                    onChange={(e) => setInvoiceSearch(e.target.value)}
                    placeholder="Search invoice ID or TrxID..."
                    className={`${inputCls} pl-9 text-xs`}
                  />
                </div>
              </div>

              {filteredInvoices.length === 0 ? (
                <p className="text-xs text-slate-500 dark:text-slate-400 py-10 text-center">
                  No invoices generated yet.
                </p>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead className="border-b border-slate-200 dark:border-white/10 text-slate-500 dark:text-slate-400 font-mono">
                      <tr>
                        <th className="py-3 pr-4">Invoice / Order ID</th>
                        <th className="py-3 pr-4">Student</th>
                        <th className="py-3 pr-4">Item</th>
                        <th className="py-3 pr-4">TrxID</th>
                        <th className="py-3 pr-4">Amount</th>
                        <th className="py-3 pr-4">Status</th>
                        <th className="py-3 text-right">Action</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-200 dark:divide-white/10">
                      {filteredInvoices.map((enr) => (
                        <tr key={enr.id}>
                          <td className="py-3.5 pr-4 font-mono font-bold text-slate-950 dark:text-white">
                            {enr.id}
                          </td>
                          <td className="py-3.5 pr-4">
                            <div className="font-semibold text-slate-900 dark:text-white">
                              {enr.studentName}
                            </div>
                            <div className="text-[11px] text-slate-500">{enr.studentEmail}</div>
                          </td>
                          <td className="py-3.5 pr-4 text-slate-700 dark:text-slate-300">
                            {enr.courseTitle}
                          </td>
                          <td className="py-3.5 pr-4 font-mono text-blue-700 dark:text-blue-400">
                            {enr.trxId}
                          </td>
                          <td className="py-3.5 pr-4 font-mono font-bold">
                            {formatBDT(enr.finalAmount)}
                          </td>
                          <td className="py-3.5 pr-4">
                            <span
                              className={`px-2 py-0.5 rounded text-[10px] font-mono font-bold uppercase ${
                                enr.status === 'approved'
                                  ? 'bg-emerald-100 dark:bg-emerald-500/20 text-emerald-800 dark:text-emerald-300'
                                  : enr.status === 'pending'
                                  ? 'bg-amber-100 dark:bg-amber-500/20 text-amber-800 dark:text-amber-300'
                                  : 'bg-rose-100 dark:bg-rose-500/20 text-rose-800 dark:text-rose-300'
                              }`}
                            >
                              {enr.status}
                            </span>
                          </td>
                          <td className="py-3.5 text-right">
                            <button
                              type="button"
                              onClick={() => setInvoiceTarget(enr)}
                              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-950 dark:bg-blue-600 text-white text-[11px] font-semibold cursor-pointer"
                            >
                              <FileText className="w-3 h-3" />
                              Open PDF
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          )}

          {/* ============================================================= */}
          {/* PAGES 5 & 6: SEPARATE VIDEO COURSES & DIGITAL PRODUCTS        */}
          {/* ============================================================= */}
          {(activePage === 'courses' || activePage === 'products') && (
            <div className="space-y-5">
              {showCourseEditor ? (
                <div className={`${cardCls} p-5 sm:p-7 space-y-6`}>
                  <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 dark:border-white/10 pb-4">
                    <div>
                      <h2 className="font-display text-lg font-bold text-slate-950 dark:text-white">
                        {editingCourseId
                          ? `Edit ${cItemType === 'product' ? 'Digital Product' : 'Video Course'}`
                          : `Create New ${
                              cItemType === 'product' ? 'Digital Product' : 'Video Course'
                            }`}
                      </h2>
                      <p className="text-xs text-slate-500 dark:text-slate-400">
                        Upload a cover image from your device or paste a URL, configure pricing,
                        and add video modules.
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => setShowCourseEditor(false)}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-slate-100 dark:bg-white/5 text-xs font-semibold text-slate-700 dark:text-slate-200 cursor-pointer"
                    >
                      <ArrowLeft className="w-3.5 h-3.5" />
                      Back to List
                    </button>
                  </div>

                  {/* 3-Step Editor Navigation */}
                  <div className="grid grid-cols-3 gap-2 p-1.5 rounded-xl bg-slate-100 dark:bg-white/[0.04]">
                    {(
                      [
                        { id: 'info', label: '1. Details & Price' },
                        { id: 'media', label: '2. Discount & Cover Upload' },
                        { id: 'lessons', label: `3. Modules (${cLessons.length})` },
                      ] as const
                    ).map((step) => (
                      <button
                        key={step.id}
                        type="button"
                        onClick={() => setEditorStep(step.id)}
                        className={`py-2.5 px-3 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                          editorStep === step.id
                            ? 'bg-slate-950 dark:bg-blue-600 text-white shadow-sm'
                            : 'text-slate-600 dark:text-slate-300 hover:bg-white/60 dark:hover:bg-white/5'
                        }`}
                      >
                        {step.label}
                      </button>
                    ))}
                  </div>

                  <form onSubmit={handleSaveCourseSubmit} className="space-y-6">
                    {editorStep === 'info' && (
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                          <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                            Item Type
                          </label>
                          <div className="grid grid-cols-2 gap-2">
                            {(['course', 'product'] as const).map((t) => (
                              <button
                                key={t}
                                type="button"
                                onClick={() => setCItemType(t)}
                                className={`py-2.5 rounded-xl border text-xs font-semibold capitalize cursor-pointer ${
                                  cItemType === t
                                    ? 'border-blue-600 bg-blue-50 dark:bg-blue-500/15 text-blue-700 dark:text-blue-300'
                                    : 'border-slate-200 dark:border-white/15 text-slate-600 dark:text-slate-300'
                                }`}
                              >
                                {t === 'course' ? 'Video Course' : 'Digital Product'}
                              </button>
                            ))}
                          </div>
                        </div>

                        <div>
                          <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                            Storefront Visibility
                          </label>
                          <button
                            type="button"
                            onClick={() => setCPublished((v) => !v)}
                            className={`w-full py-2.5 px-3.5 rounded-xl border text-xs font-semibold inline-flex items-center justify-between cursor-pointer ${
                              cPublished
                                ? 'border-emerald-300 dark:border-emerald-500/30 bg-emerald-50 dark:bg-emerald-500/10 text-emerald-800 dark:text-emerald-300'
                                : 'border-slate-200 dark:border-white/15 text-slate-600 dark:text-slate-300'
                            }`}
                          >
                            <span>
                              {cPublished ? 'Published (Visible to customers)' : 'Hidden Draft'}
                            </span>
                            {cPublished ? (
                              <Eye className="w-4 h-4" />
                            ) : (
                              <EyeOff className="w-4 h-4" />
                            )}
                          </button>
                        </div>

                        <div className="md:col-span-2">
                          <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                            Title *
                          </label>
                          <input
                            type="text"
                            required
                            value={cTitle}
                            onChange={(e) => setCTitle(e.target.value)}
                            placeholder="e.g., AI Engineering & Prompt Systems"
                            className={inputCls}
                          />
                        </div>

                        <div>
                          <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                            Category
                          </label>
                          <input
                            type="text"
                            value={cCategory}
                            onChange={(e) => setCCategory(e.target.value)}
                            placeholder="AI & Research, Web Development..."
                            className={inputCls}
                          />
                        </div>

                        <div className="grid grid-cols-2 gap-3">
                          <div>
                            <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                              Difficulty Level
                            </label>
                            <select
                              value={cLevel}
                              onChange={(e) => setCLevel(e.target.value as CourseLevel)}
                              className={inputCls}
                            >
                              <option value="Beginner">Beginner</option>
                              <option value="Intermediate">Intermediate</option>
                              <option value="Advanced">Advanced</option>
                            </select>
                          </div>
                          <div>
                            <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                              Regular Price (BDT)
                            </label>
                            <input
                              type="number"
                              min={0}
                              value={cOriginalPrice}
                              onChange={(e) => {
                                setCOriginalPrice(e.target.value);
                                if (Number(cDiscountPercent) === 0) {
                                  setCPrice(e.target.value);
                                }
                              }}
                              className={`${inputCls} font-mono`}
                            />
                          </div>
                        </div>

                        <div className="md:col-span-2">
                          <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                            Short Card Summary
                          </label>
                          <input
                            type="text"
                            value={cShortDesc}
                            onChange={(e) => setCShortDesc(e.target.value)}
                            placeholder="Brief one-line overview..."
                            className={inputCls}
                          />
                        </div>

                        <div className="md:col-span-2">
                          <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                            Full Description
                          </label>
                          <textarea
                            rows={3}
                            value={cFullDesc}
                            onChange={(e) => setCFullDesc(e.target.value)}
                            placeholder="Detailed overview shown on the item page..."
                            className={inputCls}
                          />
                        </div>

                        <div className="md:col-span-2">
                          <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                            Key Highlights (one per line)
                          </label>
                          <textarea
                            rows={3}
                            value={cHighlights}
                            onChange={(e) => setCHighlights(e.target.value)}
                            placeholder={'Lifetime access\nSource files included\nCertificate ready'}
                            className={inputCls}
                          />
                        </div>
                      </div>
                    )}

                    {editorStep === 'media' && (
                      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                        <div className="lg:col-span-7 space-y-5">
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                            <div>
                              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                                Sale Discount % (0 = No discount)
                              </label>
                              <input
                                type="number"
                                min={0}
                                max={95}
                                value={cDiscountPercent}
                                onChange={(e) => setCDiscountPercent(e.target.value)}
                                className={`${inputCls} font-mono`}
                              />
                            </div>
                            <div>
                              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                                Discount Valid Until
                              </label>
                              <input
                                type="date"
                                value={cDiscountExpiresAt}
                                onChange={(e) => setCDiscountExpiresAt(e.target.value)}
                                className={`${inputCls} font-mono`}
                              />
                            </div>
                          </div>

                          <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-white/[0.03] border border-slate-200 dark:border-white/10 text-xs flex items-center justify-between">
                            <span className="text-slate-600 dark:text-slate-300">
                              Effective Storefront Price:
                            </span>
                            <span className="font-mono text-base font-bold text-blue-700 dark:text-blue-400">
                              {formatBDT(
                                Number(cDiscountPercent) > 0
                                  ? Math.round(
                                      (Number(cOriginalPrice) || 0) *
                                        (1 - Math.min(95, Number(cDiscountPercent)) / 100)
                                    )
                                  : Number(cOriginalPrice) || Number(cPrice) || 0
                              )}
                            </span>
                          </div>

                          <ImageUploadField
                            label="Cover Thumbnail Image (File Upload or URL)"
                            value={cThumbnail}
                            onChange={setCThumbnail}
                            maxWidth={1200}
                            maxHeight={800}
                            helperText="Shown on Storefront Cards, Checkout & My Dashboard."
                          />

                          <div>
                            <div className="text-[11px] font-medium text-slate-500 dark:text-slate-400 mb-2">
                              Or Pick a Built-in Preset Thumbnail:
                            </div>
                            <div className="grid grid-cols-3 gap-2">
                              {THUMBNAIL_PRESETS.map((preset) => (
                                <button
                                  key={preset.label}
                                  type="button"
                                  onClick={() => setCThumbnail(preset.url)}
                                  className={`p-1.5 rounded-xl border text-left transition-all cursor-pointer ${
                                    cThumbnail === preset.url
                                      ? 'border-blue-600 ring-2 ring-blue-500/25'
                                      : 'border-slate-200 dark:border-white/10'
                                  }`}
                                >
                                  <img
                                    src={preset.url}
                                    alt={preset.label}
                                    className="w-full h-14 object-cover rounded-lg"
                                  />
                                  <div className="text-[10px] font-medium text-slate-700 dark:text-slate-300 mt-1 truncate">
                                    {preset.label}
                                  </div>
                                </button>
                              ))}
                            </div>
                          </div>
                        </div>

                        <div className="lg:col-span-5 space-y-2">
                          <div className="text-xs font-medium text-slate-700 dark:text-slate-300">
                            Storefront Card Thumbnail Preview
                          </div>
                          <div className="aspect-[16/9] rounded-2xl overflow-hidden bg-slate-900 border border-slate-200 dark:border-white/10 relative">
                            <img
                              src={resolveImageUrl(cThumbnail, ASSET_IMAGES.courseAi)}
                              alt="Thumbnail preview"
                              className="w-full h-full object-cover"
                            />
                            {Number(cDiscountPercent) > 0 && (
                              <span className="absolute top-3 left-3 px-2.5 py-1 rounded-lg bg-rose-600 text-white font-mono text-xs font-bold">
                                -{cDiscountPercent}% OFF
                              </span>
                            )}
                          </div>
                        </div>
                      </div>
                    )}

                    {editorStep === 'lessons' && (
                      <div className="space-y-4">
                        <div className="flex items-center justify-between">
                          <div>
                            <div className="text-sm font-bold text-slate-950 dark:text-white">
                              Curriculum Modules &amp; Video Links
                            </div>
                            <div className="text-xs text-slate-500 dark:text-slate-400">
                              Paste YouTube links and lesson notes for your classroom playlist.
                            </div>
                          </div>
                          <button
                            type="button"
                            onClick={addLessonRow}
                            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-blue-700 hover:bg-blue-800 dark:bg-blue-600 text-white text-xs font-semibold cursor-pointer"
                          >
                            <Plus className="w-3.5 h-3.5" />
                            Add Module
                          </button>
                        </div>

                        <div className="space-y-3">
                          {cLessons.map((lesson, idx) => {
                            const ytId = extractYouTubeId(lesson.youtubeUrl);
                            return (
                              <div
                                key={lesson.id}
                                className="p-4 rounded-xl border border-slate-200 dark:border-white/10 bg-slate-50/70 dark:bg-white/[0.02] space-y-3"
                              >
                                <div className="flex items-center justify-between gap-2">
                                  <span className="text-xs font-mono font-bold text-blue-700 dark:text-blue-400">
                                    Module #{idx + 1}
                                  </span>
                                  <div className="flex items-center gap-1">
                                    <button
                                      type="button"
                                      onClick={() => moveLesson(idx, -1)}
                                      disabled={idx === 0}
                                      className="p-1.5 rounded-lg hover:bg-slate-200 dark:hover:bg-white/10 disabled:opacity-30 cursor-pointer"
                                    >
                                      <ArrowUp className="w-3.5 h-3.5" />
                                    </button>
                                    <button
                                      type="button"
                                      onClick={() => moveLesson(idx, 1)}
                                      disabled={idx === cLessons.length - 1}
                                      className="p-1.5 rounded-lg hover:bg-slate-200 dark:hover:bg-white/10 disabled:opacity-30 cursor-pointer"
                                    >
                                      <ArrowDown className="w-3.5 h-3.5" />
                                    </button>
                                    <button
                                      type="button"
                                      onClick={() => removeLesson(lesson.id)}
                                      className="p-1.5 rounded-lg text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-500/15 cursor-pointer"
                                    >
                                      <Trash2 className="w-3.5 h-3.5" />
                                    </button>
                                  </div>
                                </div>

                                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                                  <input
                                    type="text"
                                    value={lesson.title}
                                    onChange={(e) =>
                                      updateLessonField(lesson.id, 'title', e.target.value)
                                    }
                                    placeholder="Lesson Title"
                                    className={`${inputCls} sm:col-span-2 text-xs`}
                                  />
                                  <input
                                    type="text"
                                    value={lesson.duration}
                                    onChange={(e) =>
                                      updateLessonField(lesson.id, 'duration', e.target.value)
                                    }
                                    placeholder="Duration (e.g., 18:00)"
                                    className={`${inputCls} font-mono text-xs`}
                                  />
                                  <div className="sm:col-span-2 flex gap-2">
                                    <input
                                      type="text"
                                      value={lesson.youtubeUrl}
                                      onChange={(e) =>
                                        updateLessonField(lesson.id, 'youtubeUrl', e.target.value)
                                      }
                                      placeholder="YouTube Link"
                                      className={`${inputCls} font-mono text-xs`}
                                    />
                                    {ytId && (
                                      <button
                                        type="button"
                                        onClick={() =>
                                          setPreviewLessonId(
                                            previewLessonId === lesson.id ? null : lesson.id
                                          )
                                        }
                                        className="px-3 rounded-xl bg-slate-900 dark:bg-white/10 text-white text-xs font-semibold shrink-0 cursor-pointer"
                                      >
                                        {previewLessonId === lesson.id ? 'Hide' : 'Preview'}
                                      </button>
                                    )}
                                  </div>
                                  <input
                                    type="text"
                                    value={lesson.notes}
                                    onChange={(e) =>
                                      updateLessonField(lesson.id, 'notes', e.target.value)
                                    }
                                    placeholder="Module notes..."
                                    className={`${inputCls} text-xs`}
                                  />
                                </div>

                                {previewLessonId === lesson.id && ytId && (
                                  <div className="aspect-video rounded-xl overflow-hidden bg-black">
                                    <iframe
                                      src={getYouTubeEmbedUrl(lesson.youtubeUrl) ?? ''}
                                      title={lesson.title}
                                      className="w-full h-full"
                                      allowFullScreen
                                    />
                                  </div>
                                )}
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    )}

                    <div className="flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-slate-200 dark:border-white/10">
                      <div className="flex items-center gap-2">
                        {editorStep !== 'info' && (
                          <button
                            type="button"
                            onClick={() =>
                              setEditorStep(editorStep === 'lessons' ? 'media' : 'info')
                            }
                            className="px-4 py-2 rounded-xl border border-slate-200 dark:border-white/15 text-xs font-semibold text-slate-700 dark:text-slate-200 cursor-pointer"
                          >
                            ← Previous
                          </button>
                        )}
                        {editorStep !== 'lessons' && (
                          <button
                            type="button"
                            onClick={() =>
                              setEditorStep(editorStep === 'info' ? 'media' : 'lessons')
                            }
                            className="px-4 py-2 rounded-xl bg-slate-100 dark:bg-white/10 text-xs font-semibold text-slate-800 dark:text-white cursor-pointer"
                          >
                            Next Step →
                          </button>
                        )}
                      </div>

                      <button
                        type="submit"
                        className="inline-flex items-center gap-2 px-6 py-2.5 rounded-xl bg-blue-700 hover:bg-blue-800 dark:bg-blue-600 text-white text-xs font-semibold shadow-sm cursor-pointer"
                      >
                        <Check className="w-4 h-4" />
                        Save {cItemType === 'product' ? 'Product' : 'Course'}
                      </button>
                    </div>
                  </form>
                </div>
              ) : (
                <>
                  <div className={`${cardCls} p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4`}>
                    <div className="relative w-full sm:w-72">
                      <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                      <input
                        type="text"
                        value={catalogSearch}
                        onChange={(e) => setCatalogSearch(e.target.value)}
                        placeholder={`Search ${activePage === 'products' ? 'products' : 'courses'}...`}
                        className={`${inputCls} pl-9 text-xs`}
                      />
                    </div>
                    <button
                      type="button"
                      onClick={() =>
                        openNewCourseEditor(activePage === 'products' ? 'product' : 'course')
                      }
                      className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl bg-blue-700 hover:bg-blue-800 dark:bg-blue-600 text-white text-xs font-semibold cursor-pointer"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      Add {activePage === 'products' ? 'Digital Product' : 'Video Course'}
                    </button>
                  </div>

                  {activeCatalogList.length === 0 ? (
                    <div className={`${cardCls} p-12 text-center space-y-3`}>
                      {activePage === 'products' ? (
                        <Package className="w-10 h-10 text-violet-600 dark:text-violet-400 mx-auto" />
                      ) : (
                        <BookOpen className="w-10 h-10 text-blue-600 dark:text-blue-400 mx-auto" />
                      )}
                      <div className="font-display text-lg font-bold text-slate-950 dark:text-white">
                        No {activePage === 'products' ? 'digital products' : 'video courses'} added yet
                      </div>
                      <p className="text-xs text-slate-500 dark:text-slate-400">
                        Click Add above to upload a cover thumbnail and publish your first item.
                      </p>
                    </div>
                  ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
                      {activeCatalogList.map((item) => {
                        const discount = getCourseDiscountInfo(item);
                        const isProduct = item.itemType === 'product';
                        return (
                          <div
                            key={item.id}
                            className={`${cardCls} overflow-hidden flex flex-col justify-between`}
                          >
                            <div>
                              <div className="aspect-[16/9] bg-slate-900 relative overflow-hidden">
                                <img
                                  src={resolveImageUrl(
                                    item.thumbnail,
                                    isProduct ? ASSET_IMAGES.courseDesign : ASSET_IMAGES.courseAi
                                  )}
                                  alt={item.title}
                                  loading="lazy"
                                  decoding="async"
                                  className="w-full h-full object-cover"
                                />
                                {discount.hasDiscount && (
                                  <span className="absolute top-3 left-3 px-2 py-0.5 rounded-md bg-rose-600 text-white text-[10px] font-mono font-bold">
                                    -{discount.percent}%
                                  </span>
                                )}
                                <span
                                  className={`absolute top-3 right-3 px-2 py-0.5 rounded-md text-[10px] font-mono font-bold ${
                                    item.isPublished
                                      ? 'bg-emerald-600 text-white'
                                      : 'bg-slate-700 text-white'
                                  }`}
                                >
                                  {item.isPublished ? 'Published' : 'Draft'}
                                </span>
                              </div>

                              <div className="p-4 space-y-2">
                                <div className="text-[11px] font-mono text-slate-500 dark:text-slate-400">
                                  {item.category} · {item.lessons.length} module
                                  {item.lessons.length === 1 ? '' : 's'}
                                </div>
                                <h3 className="font-display text-base font-bold text-slate-950 dark:text-white leading-snug">
                                  {item.title}
                                </h3>
                                <div className="flex items-center gap-2 font-mono text-sm font-bold text-blue-700 dark:text-blue-400">
                                  <span>{formatBDT(discount.effectivePrice)}</span>
                                  {discount.hasDiscount && (
                                    <span className="text-xs line-through text-slate-400 font-normal">
                                      {formatBDT(discount.originalPrice)}
                                    </span>
                                  )}
                                </div>
                              </div>
                            </div>

                            <div className="px-4 pb-4 pt-2 border-t border-slate-100 dark:border-white/5 flex items-center justify-between gap-2">
                              <div className="flex items-center gap-1.5">
                                <button
                                  type="button"
                                  onClick={() => openEditCourseEditor(item)}
                                  className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-slate-950 dark:bg-blue-600 text-white text-xs font-semibold cursor-pointer"
                                >
                                  <Edit3 className="w-3 h-3" />
                                  Edit
                                </button>
                                <button
                                  type="button"
                                  onClick={() => handleDuplicateCourse(item)}
                                  className="p-1.5 rounded-lg bg-slate-100 dark:bg-white/5 text-slate-600 dark:text-slate-300 cursor-pointer"
                                  title="Duplicate"
                                >
                                  <Copy className="w-3.5 h-3.5" />
                                </button>
                              </div>

                              <div className="flex items-center gap-1.5">
                                <button
                                  type="button"
                                  onClick={() => toggleCoursePublished(item.id)}
                                  className="px-2.5 py-1.5 rounded-lg bg-slate-100 dark:bg-white/5 text-[11px] font-semibold text-slate-700 dark:text-slate-200 cursor-pointer"
                                >
                                  {item.isPublished ? 'Hide' : 'Publish'}
                                </button>
                                <button
                                  type="button"
                                  onClick={() => deleteCourse(item.id)}
                                  className="p-1.5 rounded-lg bg-rose-50 dark:bg-rose-500/15 text-rose-600 dark:text-rose-400 cursor-pointer"
                                  aria-label={`Delete ${item.title}`}
                                >
                                  <Trash2 className="w-3.5 h-3.5" />
                                </button>
                              </div>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </>
              )}
            </div>
          )}

          {/* ============================================================= */}
          {/* PAGE 7: PROMO COUPONS                                         */}
          {/* ============================================================= */}
          {activePage === 'coupons' && (
            <div className={`${cardCls} p-5 md:p-7 space-y-6`}>
              <div className="text-xs text-slate-500 dark:text-slate-400">
                Coupons remain hidden from the public storefront and are distributed directly by
                instructors. Items already carrying an active discount automatically block coupon
                stacking.
              </div>

              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  if (!cpnCode.trim()) return;
                  saveCoupon({
                    code: cpnCode.trim().toUpperCase(),
                    discountType: cpnType,
                    discountValue: Number(cpnValue) || 10,
                    scope: cpnScope,
                    targetCourseId: cpnScope === 'specific' ? cpnTargetCourseId : undefined,
                    maxUses: Number(cpnMaxUses) || 50,
                    expiryDate: cpnExpiry || '2027-12-31',
                    isActive: true,
                    description: cpnDesc.trim() || 'Private Promo Code',
                  });
                  setCpnCode('');
                  setCpnDesc('');
                }}
                className="grid grid-cols-1 sm:grid-cols-3 gap-3 pb-5 border-b border-slate-200 dark:border-white/10"
              >
                <input
                  type="text"
                  required
                  value={cpnCode}
                  onChange={(e) => setCpnCode(e.target.value.toUpperCase())}
                  placeholder="COUPON CODE"
                  className={`${inputCls} font-mono uppercase text-xs`}
                />
                <select
                  value={cpnType}
                  onChange={(e) => setCpnType(e.target.value as 'percent' | 'fixed')}
                  className={`${inputCls} text-xs`}
                >
                  <option value="percent">Percent (%)</option>
                  <option value="fixed">Fixed BDT</option>
                </select>
                <input
                  type="number"
                  required
                  min={1}
                  value={cpnValue}
                  onChange={(e) => setCpnValue(e.target.value)}
                  placeholder="Value"
                  className={`${inputCls} font-mono text-xs`}
                />
                <select
                  value={cpnScope}
                  onChange={(e) => setCpnScope(e.target.value as CouponScope)}
                  className={`${inputCls} text-xs`}
                >
                  <option value="all">Entire Storefront</option>
                  <option value="courses">Video Courses Only</option>
                  <option value="products">Digital Products Only</option>
                  <option value="specific">Single Specific Item</option>
                </select>
                {cpnScope === 'specific' ? (
                  <select
                    value={cpnTargetCourseId}
                    onChange={(e) => setCpnTargetCourseId(e.target.value)}
                    className={`${inputCls} text-xs sm:col-span-2`}
                  >
                    {courses.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.title}
                      </option>
                    ))}
                  </select>
                ) : (
                  <input
                    type="text"
                    value={cpnDesc}
                    onChange={(e) => setCpnDesc(e.target.value)}
                    placeholder="Internal note..."
                    className={`${inputCls} text-xs sm:col-span-2`}
                  />
                )}
                <input
                  type="number"
                  min={1}
                  value={cpnMaxUses}
                  onChange={(e) => setCpnMaxUses(e.target.value)}
                  placeholder="Max Uses"
                  className={`${inputCls} font-mono text-xs`}
                />
                <input
                  type="date"
                  value={cpnExpiry}
                  onChange={(e) => setCpnExpiry(e.target.value)}
                  className={`${inputCls} font-mono text-xs`}
                />
                <button
                  type="submit"
                  className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl bg-blue-700 hover:bg-blue-800 dark:bg-blue-600 text-white text-xs font-semibold cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                  Create Coupon
                </button>
              </form>

              {coupons.length === 0 ? (
                <p className="text-xs text-slate-500 dark:text-slate-400 py-8 text-center">
                  No coupons created yet.
                </p>
              ) : (
                <div className="divide-y divide-slate-200 dark:divide-white/10">
                  {coupons.map((c) => (
                    <div key={c.id} className="py-3.5 flex items-center justify-between gap-4">
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="font-mono text-sm font-bold text-slate-950 dark:text-white">
                            {c.code}
                          </span>
                          <span className="px-2 py-0.5 rounded bg-blue-50 dark:bg-blue-500/15 text-blue-700 dark:text-blue-300 font-mono text-[11px] font-bold">
                            {c.discountType === 'percent'
                              ? `${c.discountValue}% OFF`
                              : `${formatBDT(c.discountValue)} OFF`}
                          </span>
                        </div>
                        <div className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                          Used {c.usedCount}/{c.maxUses} · Expires {c.expiryDate}
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => toggleCouponActive(c.id)}
                          className={`px-3 py-1 rounded-lg text-[11px] font-semibold cursor-pointer ${
                            c.isActive
                              ? 'bg-emerald-50 dark:bg-emerald-500/15 text-emerald-700 dark:text-emerald-300'
                              : 'bg-slate-100 dark:bg-white/5 text-slate-500'
                          }`}
                        >
                          {c.isActive ? 'Active' : 'Paused'}
                        </button>
                        <button
                          type="button"
                          onClick={() => deleteCoupon(c.id)}
                          className="p-2 rounded-lg bg-rose-50 dark:bg-rose-500/15 text-rose-600 dark:text-rose-400 cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* ============================================================= */}
          {/* PAGE 8: STUDENTS & SERIAL TD MEMBERSHIP IDS                   */}
          {/* ============================================================= */}
          {activePage === 'students' && (
            <div className={`${cardCls} p-5 md:p-6 space-y-5`}>
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <h2 className="font-display text-base font-bold text-slate-950 dark:text-white">
                    Registered Students ({students.length})
                  </h2>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    Each student receives an automatic serial TD-YYYY-NNNN Membership ID.
                  </p>
                </div>
                <div className="relative w-full sm:w-72">
                  <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    type="text"
                    value={studentSearch}
                    onChange={(e) => setStudentSearch(e.target.value)}
                    placeholder="Search TD ID, name, or email..."
                    className={`${inputCls} pl-9 text-xs`}
                  />
                </div>
              </div>

              {filteredStudents.length === 0 ? (
                <p className="text-xs text-slate-500 dark:text-slate-400 py-10 text-center">
                  No registered students yet.
                </p>
              ) : (
                <div className="divide-y divide-slate-200 dark:divide-white/10">
                  {filteredStudents.map((st) => {
                    const stOrders = enrollments.filter((e) => e.studentId === st.id);
                    const approvedSpent = stOrders
                      .filter((e) => e.status === 'approved')
                      .reduce((sum, e) => sum + e.finalAmount, 0);
                    return (
                      <div
                        key={st.id}
                        className="py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                      >
                        <div className="space-y-1">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="font-semibold text-sm text-slate-950 dark:text-white">
                              {st.name}
                            </span>
                            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-blue-50 dark:bg-blue-500/15 font-mono text-[11px] font-semibold text-blue-700 dark:text-blue-300">
                              <BadgeCheck className="w-3 h-3" />
                              {st.membershipId}
                            </span>
                          </div>
                          <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-500 dark:text-slate-400">
                            <span>{st.email}</span>
                            {st.phone && (
                              <span className="inline-flex items-center gap-1 font-mono">
                                <Phone className="w-3 h-3" />
                                {st.phone}
                              </span>
                            )}
                            {st.dateOfBirth && (
                              <span className="inline-flex items-center gap-1 font-mono">
                                <Calendar className="w-3 h-3" />
                                {st.dateOfBirth}
                              </span>
                            )}
                            {(st.city || st.country) && (
                              <span className="inline-flex items-center gap-1">
                                <Globe className="w-3 h-3" />
                                {[st.city, st.country].filter(Boolean).join(', ')}
                              </span>
                            )}
                          </div>
                        </div>
                        <div className="text-left sm:text-right font-mono text-xs shrink-0">
                          <div className="font-bold text-slate-950 dark:text-white">
                            {formatBDT(approvedSpent)}
                          </div>
                          <div className="text-slate-500 dark:text-slate-400">
                            {stOrders.length} order{stOrders.length === 1 ? '' : 's'}
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}

          {/* ============================================================= */}
          {/* PAGE 9: REVIEWS & RATINGS                                     */}
          {/* ============================================================= */}
          {activePage === 'reviews' && (
            <div className={`${cardCls} p-5 md:p-7 space-y-6`}>
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  if (!revAuthor.trim() || !revComment.trim()) return;
                  const chosen = courses.find((c) => c.id === revCourseId);
                  submitReview({
                    authorName: revAuthor,
                    authorRole: revRole || 'Student',
                    organization: revOrg || 'Bangladesh',
                    courseId: chosen?.id,
                    courseTitle: chosen?.title ?? 'General',
                    rating: revRating,
                    comment: revComment,
                    autoApprove: true,
                  });
                  setRevAuthor('');
                  setRevRole('');
                  setRevOrg('');
                  setRevComment('');
                }}
                className="grid grid-cols-1 sm:grid-cols-3 gap-3 pb-5 border-b border-slate-200 dark:border-white/10"
              >
                <input
                  type="text"
                  required
                  value={revAuthor}
                  onChange={(e) => setRevAuthor(e.target.value)}
                  placeholder="Reviewer Name *"
                  className={`${inputCls} text-xs`}
                />
                <input
                  type="text"
                  value={revRole}
                  onChange={(e) => setRevRole(e.target.value)}
                  placeholder="Role / Batch"
                  className={`${inputCls} text-xs`}
                />
                <input
                  type="text"
                  value={revOrg}
                  onChange={(e) => setRevOrg(e.target.value)}
                  placeholder="Institution / Organization"
                  className={`${inputCls} text-xs`}
                />
                <select
                  value={revCourseId}
                  onChange={(e) => setRevCourseId(e.target.value)}
                  className={`${inputCls} text-xs sm:col-span-2`}
                >
                  <option value="">General Storefront Review</option>
                  {courses.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.title}
                    </option>
                  ))}
                </select>
                <select
                  value={revRating}
                  onChange={(e) => setRevRating(Number(e.target.value))}
                  className={`${inputCls} text-xs`}
                >
                  {[5, 4, 3, 2, 1].map((n) => (
                    <option key={n} value={n}>
                      {n} Stars
                    </option>
                  ))}
                </select>
                <textarea
                  required
                  rows={2}
                  value={revComment}
                  onChange={(e) => setRevComment(e.target.value)}
                  placeholder="Review testimonial..."
                  className={`${inputCls} sm:col-span-3 text-xs`}
                />
                <div className="sm:col-span-3 flex justify-end">
                  <button
                    type="submit"
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-blue-700 dark:bg-blue-600 text-white text-xs font-semibold cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    Publish Review
                  </button>
                </div>
              </form>

              {reviews.length === 0 ? (
                <p className="text-xs text-slate-500 dark:text-slate-400 py-8 text-center">
                  No reviews added yet.
                </p>
              ) : (
                <div className="divide-y divide-slate-200 dark:divide-white/10">
                  {reviews.map((r) => (
                    <div key={r.id} className="py-4 flex items-start justify-between gap-4">
                      <div className="space-y-1">
                        <div className="flex items-center gap-2 text-xs">
                          <span className="font-semibold text-slate-950 dark:text-white">
                            {r.authorName}
                          </span>
                          <span className="text-slate-500 dark:text-slate-400">
                            · {r.authorRole}
                          </span>
                          <span className="inline-flex items-center gap-0.5 text-blue-700 dark:text-blue-400 font-mono font-semibold">
                            <Star className="w-3 h-3 fill-blue-700 dark:fill-blue-400" /> {r.rating}
                          </span>
                        </div>
                        <p className="text-xs text-slate-600 dark:text-slate-300">
                          &ldquo;{r.comment}&rdquo;
                        </p>
                      </div>
                      <div className="flex items-center gap-2 shrink-0">
                        <button
                          type="button"
                          onClick={() => toggleReviewApproved(r.id)}
                          className={`px-3 py-1 rounded-lg text-[11px] font-semibold cursor-pointer ${
                            r.isApproved
                              ? 'bg-emerald-50 dark:bg-emerald-500/15 text-emerald-700 dark:text-emerald-300'
                              : 'bg-slate-100 dark:bg-white/5 text-slate-500'
                          }`}
                        >
                          {r.isApproved ? 'Visible' : 'Hidden'}
                        </button>
                        <button
                          type="button"
                          onClick={() => deleteReview(r.id)}
                          className="p-2 rounded-lg bg-rose-50 dark:bg-rose-500/15 text-rose-600 dark:text-rose-400 cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* ============================================================= */}
          {/* PAGE 10: PARTNER CLIENTS (WITH FILE UPLOAD)                   */}
          {/* ============================================================= */}
          {activePage === 'clients' && (
            <div className={`${cardCls} p-5 md:p-7 space-y-6`}>
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  if (!cliName.trim()) return;
                  saveClient({
                    name: cliName.trim(),
                    organization: cliOrg.trim() || cliName.trim(),
                    sector: cliSector.trim() || 'Partner',
                    projectTitle: cliProject.trim() || 'Brand Collaboration',
                    year: String(new Date().getFullYear()),
                    outcome: 'Verified Partner',
                    logoUrl: cliLogoUrl.trim() || undefined,
                  });
                  setCliName('');
                  setCliOrg('');
                  setCliProject('');
                  setCliLogoUrl('');
                }}
                className="space-y-4 pb-5 border-b border-slate-200 dark:border-white/10"
              >
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <input
                    type="text"
                    required
                    value={cliName}
                    onChange={(e) => setCliName(e.target.value)}
                    placeholder="Client / Brand Name *"
                    className={`${inputCls} text-xs`}
                  />
                  <input
                    type="text"
                    value={cliOrg}
                    onChange={(e) => setCliOrg(e.target.value)}
                    placeholder="Organization"
                    className={`${inputCls} text-xs`}
                  />
                  <input
                    type="text"
                    value={cliSector}
                    onChange={(e) => setCliSector(e.target.value)}
                    placeholder="Industry / Sector"
                    className={`${inputCls} text-xs`}
                  />
                  <input
                    type="text"
                    value={cliProject}
                    onChange={(e) => setCliProject(e.target.value)}
                    placeholder="Project Delivered"
                    className={`${inputCls} text-xs`}
                  />
                </div>

                <ImageUploadField
                  label="Client Logo Image (File Upload or URL)"
                  value={cliLogoUrl}
                  onChange={setCliLogoUrl}
                  maxWidth={600}
                  maxHeight={600}
                  preserveTransparency={true}
                  previewClassName="w-14 h-14 object-contain bg-white rounded-xl p-1"
                  allowClear={true}
                  clearLabel="Clear Logo"
                />

                <div className="flex justify-end">
                  <button
                    type="submit"
                    className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl bg-blue-700 hover:bg-blue-800 dark:bg-blue-600 text-white text-xs font-semibold cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    Add Partner Client
                  </button>
                </div>
              </form>

              {clients.length === 0 ? (
                <p className="text-xs text-slate-500 dark:text-slate-400 py-8 text-center">
                  No partner clients added yet.
                </p>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                  {clients.map((cli) => (
                    <div
                      key={cli.id}
                      className="p-4 rounded-xl border border-slate-200 dark:border-white/10 bg-slate-50/70 dark:bg-white/[0.03] flex items-center justify-between gap-3"
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        {cli.logoUrl ? (
                          <img
                            src={resolveImageUrl(cli.logoUrl)}
                            alt={cli.name}
                            className="w-11 h-11 rounded-lg object-contain bg-white p-1 border border-slate-200 shrink-0"
                          />
                        ) : (
                          <div className="w-11 h-11 rounded-lg bg-blue-50 dark:bg-blue-500/15 flex items-center justify-center shrink-0">
                            <Building2 className="w-5 h-5 text-blue-700 dark:text-blue-400" />
                          </div>
                        )}
                        <div className="min-w-0">
                          <div className="text-xs font-bold text-slate-950 dark:text-white truncate">
                            {cli.name}
                          </div>
                          <div className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                            {cli.organization}
                          </div>
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => deleteClient(cli.id)}
                        className="p-2 rounded-lg bg-rose-50 dark:bg-rose-500/15 text-rose-600 dark:text-rose-400 cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* ============================================================= */}
          {/* PAGE 11: SHOWREEL & HOME GALLERY (WITH FILE UPLOAD)           */}
          {/* ============================================================= */}
          {activePage === 'showreel' && (
            <div className={`${cardCls} p-5 md:p-7 space-y-6`}>
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  if (!srTitle.trim()) return;
                  saveShowreelFrame({
                    indexLabel: `Frame ${String(showreelFrames.length + 1).padStart(2, '0')}`,
                    title: srTitle.trim(),
                    caption: srCaption.trim() || 'Featured Showcase',
                    category: srCategory.trim() || 'Showcase',
                    imageUrl: srImageUrl.trim() || ASSET_IMAGES.moment04,
                  });
                  setSrTitle('');
                  setSrCaption('');
                  setSrImageUrl('');
                }}
                className="space-y-4 pb-5 border-b border-slate-200 dark:border-white/10"
              >
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <input
                    type="text"
                    required
                    value={srTitle}
                    onChange={(e) => setSrTitle(e.target.value)}
                    placeholder="Frame Title *"
                    className={`${inputCls} text-xs`}
                  />
                  <input
                    type="text"
                    value={srCategory}
                    onChange={(e) => setSrCategory(e.target.value)}
                    placeholder="Category (e.g., Showcase, Portrait)"
                    className={`${inputCls} text-xs`}
                  />
                  <input
                    type="text"
                    value={srCaption}
                    onChange={(e) => setSrCaption(e.target.value)}
                    placeholder="Short Caption"
                    className={`${inputCls} text-xs`}
                  />
                </div>

                <ImageUploadField
                  label="Showreel Gallery Image (File Upload or URL)"
                  value={srImageUrl}
                  onChange={setSrImageUrl}
                  maxWidth={1600}
                  maxHeight={1000}
                  previewClassName="w-28 h-18 object-cover rounded-xl"
                  allowClear={true}
                  clearLabel="Clear Image"
                />

                <div className="flex justify-end">
                  <button
                    type="submit"
                    className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl bg-blue-700 hover:bg-blue-800 dark:bg-blue-600 text-white text-xs font-semibold cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    Add Gallery Frame
                  </button>
                </div>
              </form>

              {showreelFrames.length === 0 ? (
                <p className="text-xs text-slate-500 dark:text-slate-400 py-8 text-center">
                  No gallery frames added yet. Upload frames above to show the gallery on Home.
                </p>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                  {showreelFrames.map((frame) => (
                    <div
                      key={frame.id}
                      className="rounded-xl border border-slate-200 dark:border-white/10 overflow-hidden bg-slate-50/70 dark:bg-white/[0.03]"
                    >
                      <div className="aspect-[16/10] bg-slate-900 relative overflow-hidden">
                        <img
                          src={resolveImageUrl(frame.imageUrl, ASSET_IMAGES.moment04)}
                          alt={frame.title}
                          className="w-full h-full object-cover"
                        />
                        <span className="absolute top-2 left-2 px-2 py-0.5 rounded bg-slate-950/80 text-white font-mono text-[10px]">
                          {frame.indexLabel} · {frame.category}
                        </span>
                      </div>
                      <div className="p-3.5 flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <div className="text-xs font-semibold text-slate-950 dark:text-white truncate">
                            {frame.title}
                          </div>
                          <div className="text-[11px] text-slate-500 dark:text-slate-400 truncate mt-0.5">
                            {frame.caption}
                          </div>
                        </div>
                        <button
                          type="button"
                          onClick={() => deleteShowreelFrame(frame.id)}
                          className="p-2 rounded-lg bg-rose-50 dark:bg-rose-500/15 text-rose-600 dark:text-rose-400 shrink-0 cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* ============================================================= */}
          {/* PAGE 12: MESSAGES INBOX                                       */}
          {/* ============================================================= */}
          {activePage === 'inbox' && (
            <div className={`${cardCls} p-5 md:p-6 space-y-5`}>
              <div>
                <h2 className="font-display text-base font-bold text-slate-950 dark:text-white">
                  Contact Messages ({inquiryMessages.length})
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                  Inquiries submitted through your website Contact page.
                </p>
              </div>

              {inquiryMessages.length === 0 ? (
                <p className="text-xs text-slate-500 dark:text-slate-400 py-10 text-center">
                  No messages yet.
                </p>
              ) : (
                <div className="divide-y divide-slate-200 dark:divide-white/10">
                  {inquiryMessages.map((msg) => (
                    <div
                      key={msg.id}
                      className="py-4 flex flex-col sm:flex-row sm:items-start justify-between gap-4"
                    >
                      <div className="space-y-1.5">
                        <div className="flex flex-wrap items-center gap-2 text-xs">
                          <Mail className="w-3.5 h-3.5 text-blue-700 dark:text-blue-400" />
                          <span className="font-semibold text-slate-950 dark:text-white">
                            {msg.name}
                          </span>
                          <a
                            href={`mailto:${msg.email}`}
                            className="text-blue-700 dark:text-blue-400 hover:underline"
                          >
                            {msg.email}
                          </a>
                          {!msg.isRead && (
                            <span className="px-2 py-0.5 rounded bg-rose-600 text-white text-[10px] font-bold">
                              Unread
                            </span>
                          )}
                        </div>
                        <div className="text-xs font-semibold text-slate-800 dark:text-slate-200">
                          {msg.subject}
                        </div>
                        <p className="text-xs text-slate-600 dark:text-slate-300">{msg.message}</p>
                      </div>
                      <div className="flex items-center gap-2 shrink-0">
                        {!msg.isRead && (
                          <button
                            type="button"
                            onClick={() => markMessageRead(msg.id)}
                            className="px-3 py-1.5 rounded-lg bg-blue-50 dark:bg-blue-500/15 text-blue-700 dark:text-blue-300 text-xs font-semibold cursor-pointer"
                          >
                            Mark Read
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => deleteMessage(msg.id)}
                          className="p-2 rounded-lg bg-rose-50 dark:bg-rose-500/15 text-rose-600 dark:text-rose-400 cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* ============================================================= */}
          {/* PAGE 13: SIGNATURE & BRANDING (DEDICATED IMAGE FILE UPLOADS)  */}
          {/* ============================================================= */}
          {activePage === 'signature' && (
            <div className={`${cardCls} p-5 md:p-7 space-y-6`}>
              <div>
                <h2 className="font-display text-lg font-bold text-slate-950 dark:text-white">
                  Authorized Signature &amp; Owner Portrait
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                  Upload your handwritten signature image (transparent PNG supported) for every
                  student invoice and update your homepage portrait photo.
                </p>
              </div>

              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  updatePaymentSettings({
                    ...paymentSettings,
                    bkashNumber: sBkash,
                    nagadNumber: sNagad,
                    rocketNumber: sRocket,
                    accountType: sAccountType,
                    heroPortraitUrl: sPortraitUrl.trim() || ASSET_IMAGES.portrait01,
                    signatureName: sSigName.trim() || 'MD. Tamim Iqbal',
                    signatureImageUrl: sSigImg.trim() || undefined,
                    enableFirestoreArchive: sFirestoreArchive,
                  });
                }}
                className="space-y-6"
              >
                <div>
                  <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                    Authorized Signatory Name
                  </label>
                  <input
                    type="text"
                    value={sSigName}
                    onChange={(e) => setSSigName(e.target.value)}
                    placeholder="MD. Tamim Iqbal"
                    className={inputCls}
                  />
                </div>

                <ImageUploadField
                  label="Upload Your Signature Image (PNG / JPG / WebP — Transparent PNG recommended)"
                  value={sSigImg}
                  onChange={setSSigImg}
                  maxWidth={700}
                  maxHeight={260}
                  preserveTransparency={true}
                  previewClassName="h-14 w-auto max-w-[200px] object-contain bg-white rounded-xl p-1.5"
                  allowClear={true}
                  clearLabel="Revert to Default Calligraphy"
                  helperText="Appears automatically on all generated and printed student invoices."
                />

                <div className="rounded-2xl border border-slate-200 dark:border-white/10 bg-slate-50/80 dark:bg-white/[0.03] p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div className="text-xs text-slate-600 dark:text-slate-300">
                    <div className="font-semibold text-slate-950 dark:text-white">
                      Live Invoice Signature Preview
                    </div>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                      Rendered at the bottom of every customer invoice.
                    </p>
                  </div>
                  <TamimSignatureGraphic
                    signerName={sSigName || 'MD. Tamim Iqbal'}
                    signatureImageUrl={sSigImg.trim() || undefined}
                  />
                </div>

                <div className="pt-4 border-t border-slate-200 dark:border-white/10">
                  <ImageUploadField
                    label="Owner Hero Portrait Photo (File Upload or URL)"
                    value={sPortraitUrl}
                    onChange={setSPortraitUrl}
                    maxWidth={900}
                    maxHeight={1100}
                    previewClassName="w-16 h-16 object-cover object-top rounded-full"
                    helperText="Displayed on the homepage hero card, Contact page, and Invoice header."
                  />
                </div>

                <div className="flex justify-end pt-2">
                  <button
                    type="submit"
                    className="inline-flex items-center gap-2 px-6 py-2.5 rounded-xl bg-blue-700 hover:bg-blue-800 dark:bg-blue-600 text-white text-xs font-semibold cursor-pointer"
                  >
                    <Check className="w-4 h-4" />
                    Save Signature &amp; Portrait
                  </button>
                </div>
              </form>
            </div>
          )}

          {/* ============================================================= */}
          {/* PAGE 14: PAYMENT & SECURITY SETTINGS (PROFESSIONAL, NO RESET) */}
          {/* ============================================================= */}
          {activePage === 'settings' && (
            <div className={`${cardCls} p-5 md:p-7 space-y-6`}>
              <div className="border-b border-slate-200 dark:border-white/10 pb-4">
                <h2 className="font-display text-lg font-bold text-slate-950 dark:text-white">
                  Mobile Banking Numbers &amp; Storefront Settings
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                  Configure your active bKash, Nagad, and Rocket numbers displayed during customer
                  checkout.
                </p>
              </div>

              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  updatePaymentSettings({
                    bkashNumber: sBkash,
                    nagadNumber: sNagad,
                    rocketNumber: sRocket,
                    accountType: sAccountType,
                    adminPassword: paymentSettings.adminPassword,
                    heroPortraitUrl: sPortraitUrl.trim() || ASSET_IMAGES.portrait01,
                    signatureName: sSigName.trim() || 'MD. Tamim Iqbal',
                    signatureImageUrl: sSigImg.trim() || undefined,
                    enableFirestoreArchive: sFirestoreArchive,
                  });
                }}
                className="grid grid-cols-1 sm:grid-cols-2 gap-5"
              >
                <div>
                  <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                    bKash Number
                  </label>
                  <input
                    type="text"
                    value={sBkash}
                    onChange={(e) => setSBkash(e.target.value)}
                    className={`${inputCls} font-mono`}
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                    Nagad Number
                  </label>
                  <input
                    type="text"
                    value={sNagad}
                    onChange={(e) => setSNagad(e.target.value)}
                    className={`${inputCls} font-mono`}
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                    Rocket Number
                  </label>
                  <input
                    type="text"
                    value={sRocket}
                    onChange={(e) => setSRocket(e.target.value)}
                    className={`${inputCls} font-mono`}
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                    Account Type
                  </label>
                  <select
                    value={sAccountType}
                    onChange={(e) => setSAccountType(e.target.value as 'Personal' | 'Merchant')}
                    className={inputCls}
                  >
                    <option value="Personal">Personal (Send Money)</option>
                    <option value="Merchant">Merchant (Payment)</option>
                  </select>
                </div>

                <div className="sm:col-span-2 rounded-xl border border-indigo-200 dark:border-indigo-500/25 bg-gradient-to-r from-blue-50 to-indigo-50 dark:from-blue-950/35 dark:to-indigo-950/35 p-4">
                  <div className="text-xs font-semibold text-slate-950 dark:text-white flex items-center gap-2">
                    <ShieldCheck className="w-4 h-4 text-indigo-600 dark:text-cyan-400" />
                    Owner Google Authentication Lock Active
                  </div>
                  <p className="text-xs text-slate-600 dark:text-slate-300 mt-1">
                    Workspace management is strictly locked to authorized store owner Google
                    accounts.
                  </p>
                </div>

                <div className="sm:col-span-2">
                  <label className="inline-flex items-center gap-2.5 text-xs text-slate-700 dark:text-slate-200 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={sFirestoreArchive}
                      onChange={(e) => setSFirestoreArchive(e.target.checked)}
                      className="w-4 h-4 accent-blue-700"
                    />
                    Mirror approved invoices &amp; settings lightly to Cloud Firestore
                  </label>
                </div>

                <div className="sm:col-span-2 flex justify-end">
                  <button
                    type="submit"
                    className="inline-flex items-center gap-2 px-6 py-2.5 rounded-xl bg-blue-700 hover:bg-blue-800 dark:bg-blue-600 text-white text-xs font-semibold cursor-pointer"
                  >
                    <Check className="w-4 h-4" />
                    Save Settings
                  </button>
                </div>
              </form>
            </div>
          )}
        </main>
      </div>

      {/* Reject Reason Modal */}
      {rejectingId && (
        <div
          className="fixed inset-0 z-50 bg-slate-950/60 dark:bg-black/75 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setRejectingId(null)}
        >
          <div
            className="w-full max-w-md glass-modal rounded-2xl p-6 space-y-4"
            onClick={(e) => e.stopPropagation()}
          >
            <h3 className="font-display text-lg font-bold text-slate-950 dark:text-white">
              Reject Order TrxID
            </h3>
            <p className="text-xs text-slate-600 dark:text-slate-300">
              Provide a brief reason so the student can verify and resubmit their TrxID.
            </p>
            <textarea
              rows={3}
              value={rejectReason}
              onChange={(e) => setRejectReason(e.target.value)}
              placeholder="e.g., TrxID not found in statement or amount mismatch."
              className={`${inputCls} text-xs`}
            />
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setRejectingId(null)}
                className="px-4 py-2 rounded-xl text-xs text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-white/10 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => {
                  rejectEnrollment(rejectingId, rejectReason);
                  setRejectingId(null);
                }}
                className="px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-semibold cursor-pointer"
              >
                Confirm Rejection
              </button>
            </div>
          </div>
        </div>
      )}

      {invoiceTarget && (
        <InvoiceModal enrollment={invoiceTarget} onClose={() => setInvoiceTarget(null)} />
      )}
    </div>
  );
}
