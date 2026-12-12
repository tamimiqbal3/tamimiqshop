import React, { createContext, useContext, useEffect, useMemo, useRef, useState } from 'react';
import {
  createUserWithEmailAndPassword,
  onAuthStateChanged,
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut,
  updateProfile,
  type User,
} from 'firebase/auth';
import {
  ASSET_IMAGES,
  INITIAL_CLIENTS,
  INITIAL_COUPONS,
  INITIAL_COURSES,
  INITIAL_ENROLLMENTS,
  INITIAL_MESSAGES,
  INITIAL_PAYMENT_SETTINGS,
  INITIAL_REVIEWS,
  INITIAL_SHOWREEL_FRAMES,
  INITIAL_STUDENTS,
  resolveImageUrl,
} from '../data/seedData';
import type {
  AppView,
  ClientItem,
  ContactMessage,
  Coupon,
  Course,
  Enrollment,
  LiveVisitor,
  PaymentMethod,
  PaymentSettings,
  ReviewItem,
  ShowreelFrame,
  StudentUser,
} from '../types/shop';
import {
  ADMIN_EMAIL,
  auth,
  googleProvider,
  isAuthorizedAdminEmail,
} from '../lib/firebase';
import { getCourseDiscountInfo, validateStrongPassword } from '../utils/discount';
import {
  FIRESTORE_COLLECTIONS,
  mirrorLightRecordToFirestore,
  resetFirestoreToDefaults,
  seedFirestoreIfEmpty,
  subscribeToFirestoreStore,
  subscribeToLivePresence,
  syncDeleteDocument,
  syncSetDocument,
  syncUpdateDocument,
  upsertVisitorPresence,
  type StoreSeedPayload,
} from '../lib/firestoreSync';

const STORAGE_KEY = 'tamims_shop_state_v8';
const THEME_KEY = 'tamims_shop_theme_v1';

interface ParsedRoute {
  view: AppView;
  courseId?: string;
  classroomEnrollmentId?: string;
  authMode?: 'login' | 'register';
}

function parseRouteFromPathname(pathname: string): ParsedRoute {
  const clean = pathname.replace(/\/+$/, '') || '/';
  if (clean === '/' || clean === '/home') return { view: 'home' };
  if (clean === '/courses') return { view: 'courses' };
  if (clean === '/products') return { view: 'products' };
  if (clean === '/reviews') return { view: 'reviews' };
  if (clean === '/contact') return { view: 'contact' };
  if (clean === '/login') return { view: 'login', authMode: 'login' };
  if (clean === '/signup' || clean === '/register') {
    return { view: 'login', authMode: 'register' };
  }
  if (clean === '/dashboard') return { view: 'student-dashboard' };
  if (clean.startsWith('/classroom/')) {
    return { view: 'classroom', classroomEnrollmentId: clean.slice('/classroom/'.length) };
  }
  if (clean === '/classroom') return { view: 'classroom' };
  if (clean === '/privacy-policy') return { view: 'privacy-policy' };
  if (clean === '/admin' || clean === '/admin-dashboard') {
    return { view: 'admin-dashboard' };
  }
  if (clean.startsWith('/course/')) {
    return { view: 'course-detail', courseId: clean.slice('/course/'.length) };
  }
  if (clean.startsWith('/checkout/')) {
    return { view: 'checkout', courseId: clean.slice('/checkout/'.length) };
  }
  return { view: 'home' };
}

function getPathForView(
  view: AppView,
  courseId?: string | null,
  authMode?: 'login' | 'register',
  classroomEnrollmentId?: string | null
): string {
  switch (view) {
    case 'home':
      return '/';
    case 'courses':
      return '/courses';
    case 'products':
      return '/products';
    case 'course-detail':
      return courseId ? `/course/${courseId}` : '/courses';
    case 'checkout':
      return courseId ? `/checkout/${courseId}` : '/courses';
    case 'reviews':
      return '/reviews';
    case 'contact':
      return '/contact';
    case 'login':
      return authMode === 'register' ? '/signup' : '/login';
    case 'student-dashboard':
      return '/dashboard';
    case 'classroom':
      return classroomEnrollmentId ? `/classroom/${classroomEnrollmentId}` : '/classroom';
    case 'privacy-policy':
      return '/privacy-policy';
    case 'admin-dashboard':
      return '/admin';
    default:
      return '/';
  }
}

function generateSequentialTdId(existingIds: (string | undefined)[]): string {
  const year = new Date().getFullYear();
  const pattern = new RegExp(`^TD-${year}-(\\d+)$`, 'i');
  let maxSeq = 0;
  for (const id of existingIds) {
    if (!id) continue;
    const match = pattern.exec(id.trim());
    if (match) {
      const n = parseInt(match[1], 10);
      if (Number.isFinite(n) && n > maxSeq) maxSeq = n;
    }
  }
  const nextSeq = String(maxSeq + 1).padStart(4, '0');
  return `TD-${year}-${nextSeq}`;
}

function formatFirebaseAuthError(error: unknown): string {
  const code =
    typeof error === 'object' && error !== null && 'code' in error
      ? String((error as { code?: string }).code)
      : '';
  switch (code) {
    case 'auth/email-already-in-use':
      return 'An account with this email already exists. Please Sign In.';
    case 'auth/invalid-credential':
    case 'auth/wrong-password':
    case 'auth/user-not-found':
      return 'Invalid email or password.';
    case 'auth/weak-password':
      return 'Password must be at least 6 characters long.';
    case 'auth/invalid-email':
      return 'Please enter a valid email address.';
    case 'auth/operation-not-allowed':
      return 'Enable Email/Password & Google Sign-In in Firebase Console -> Authentication -> Sign-in method.';
    case 'auth/popup-closed-by-user':
      return 'Sign-in popup was closed before finishing.';
    case 'auth/unauthorized-domain':
      return 'Add this domain to Firebase Console -> Authentication -> Settings -> Authorized domains, or use Email & Password.';
    default:
      return error instanceof Error ? error.message : 'Authentication failed. Please try again.';
  }
}

interface PersistedState {
  courses: Course[];
  coupons: Coupon[];
  students: StudentUser[];
  enrollments: Enrollment[];
  clients: ClientItem[];
  reviews: ReviewItem[];
  messages: ContactMessage[];
  paymentSettings: PaymentSettings;
  showreelFrames: ShowreelFrame[];
  activeStudentId: string | null;
  isAdminAuthenticated: boolean;
}

function normalizeCourseAsset(course: Course): Course {
  return {
    ...course,
    thumbnail: resolveImageUrl(course.thumbnail, ASSET_IMAGES.courseAi),
  };
}

function normalizeShowreelAsset(frame: ShowreelFrame): ShowreelFrame {
  return {
    ...frame,
    imageUrl: resolveImageUrl(
      frame.imageUrl,
      frame.category === 'Portrait' ? ASSET_IMAGES.portrait01 : ASSET_IMAGES.moment04
    ),
  };
}

function normalizePaymentSettingsAsset(settings: PaymentSettings): PaymentSettings {
  return {
    ...settings,
    heroPortraitUrl: resolveImageUrl(settings.heroPortraitUrl, ASSET_IMAGES.portrait01),
    signatureImageUrl: settings.signatureImageUrl
      ? resolveImageUrl(settings.signatureImageUrl)
      : undefined,
  };
}

function normalizeClientAsset(client: ClientItem): ClientItem {
  return client.logoUrl
    ? { ...client, logoUrl: resolveImageUrl(client.logoUrl) }
    : client;
}

function normalizeEnrollmentAsset(enr: Enrollment): Enrollment {
  return enr.courseThumbnail
    ? { ...enr, courseThumbnail: resolveImageUrl(enr.courseThumbnail, ASSET_IMAGES.courseAi) }
    : enr;
}

function loadInitialState(): PersistedState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<PersistedState>;
      return {
        courses: (parsed.courses ?? INITIAL_COURSES).map(normalizeCourseAsset),
        coupons: parsed.coupons ?? INITIAL_COUPONS,
        students: parsed.students ?? INITIAL_STUDENTS,
        enrollments: (parsed.enrollments ?? INITIAL_ENROLLMENTS).map(normalizeEnrollmentAsset),
        clients: (parsed.clients ?? INITIAL_CLIENTS).map(normalizeClientAsset),
        reviews: parsed.reviews ?? INITIAL_REVIEWS,
        messages: parsed.messages ?? INITIAL_MESSAGES,
        paymentSettings: normalizePaymentSettingsAsset(
          parsed.paymentSettings ?? INITIAL_PAYMENT_SETTINGS
        ),
        showreelFrames: (parsed.showreelFrames ?? INITIAL_SHOWREEL_FRAMES).map(
          normalizeShowreelAsset
        ),
        activeStudentId: parsed.activeStudentId ?? null,
        isAdminAuthenticated: false,
      };
    }
  } catch {
    // Fall back to defaults if localStorage is corrupted
  }
  return {
    courses: INITIAL_COURSES,
    coupons: INITIAL_COUPONS,
    students: INITIAL_STUDENTS,
    enrollments: INITIAL_ENROLLMENTS,
    clients: INITIAL_CLIENTS,
    reviews: INITIAL_REVIEWS,
    messages: INITIAL_MESSAGES,
    paymentSettings: INITIAL_PAYMENT_SETTINGS,
    showreelFrames: INITIAL_SHOWREEL_FRAMES,
    activeStudentId: null,
    isAdminAuthenticated: false,
  };
}

export interface ToastNotice {
  id: string;
  message: string;
  tone: 'success' | 'error' | 'info';
}

interface StoreContextValue extends PersistedState {
  currentView: AppView;
  selectedCourseId: string | null;
  checkoutCourseId: string | null;
  classroomEnrollmentId: string | null;
  pendingCheckoutCourseId: string | null;
  clearPendingCheckout: () => void;
  showLoginModal: boolean;
  courseCategoryFilter: string;
  courseSearchQuery: string;
  setCourseCategoryFilter: (category: string) => void;
  setCourseSearchQuery: (query: string) => void;
  activeStudent: StudentUser | null;
  liveVisitors: LiveVisitor[];
  toasts: ToastNotice[];
  notify: (message: string, tone?: ToastNotice['tone']) => void;
  dismissToast: (id: string) => void;
  navigate: (view: AppView, courseId?: string) => void;
  openCheckout: (courseId: string) => void;
  closeCheckout: () => void;
  openClassroom: (enrollmentId: string) => void;
  closeClassroom: () => void;
  openLoginModal: () => void;
  closeLoginModal: () => void;

  theme: 'light' | 'dark';
  toggleTheme: () => void;
  authModeIntent: 'login' | 'register';
  openAuth: (mode: 'login' | 'register', resumeCourseId?: string) => void;
  firebaseUserEmail: string | null;

  // Student auth
  loginStudent: (email: string, password: string) => Promise<{ ok: boolean; error?: string }>;
  registerStudent: (payload: {
    name: string;
    email: string;
    phone: string;
    dateOfBirth: string;
    city?: string;
    location: string;
    country: string;
    institution: string;
    preferredWallet?: PaymentMethod;
    password: string;
    confirmPassword: string;
  }) => Promise<{ ok: boolean; error?: string }>;
  resetStudentPassword: (email: string) => Promise<{ ok: boolean; error?: string }>;
  loginWithGoogle: () => Promise<{ ok: boolean; error?: string }>;
  logoutStudent: () => Promise<void>;
  updateStudentProfile: (payload: {
    name: string;
    phone: string;
    dateOfBirth?: string;
    city?: string;
    location?: string;
    country?: string;
    institution?: string;
    bio?: string;
    preferredWallet?: PaymentMethod;
  }) => void;

  // Admin auth (strictly authorized admin accounts)
  loginAdminWithEmail: (
    email: string,
    password: string,
    isFirstTimeSetup?: boolean
  ) => Promise<{ ok: boolean; error?: string }>;
  loginAdminWithGoogle: () => Promise<{ ok: boolean; error?: string }>;
  sendAdminPasswordReset: () => Promise<{ ok: boolean; error?: string }>;
  logoutAdmin: () => Promise<void>;

  // Courses CRUD
  saveCourse: (course: Omit<Course, 'id' | 'createdAt' | 'slug'> & { id?: string }) => void;
  deleteCourse: (courseId: string) => void;
  toggleCoursePublished: (courseId: string) => void;

  // Coupons CRUD & Validation
  validateCoupon: (
    code: string,
    coursePrice: number,
    course?: Course
  ) => {
    valid: boolean;
    coupon?: Coupon;
    discountAmount: number;
    error?: string;
  };
  saveCoupon: (coupon: Omit<Coupon, 'id' | 'usedCount'> & { id?: string; usedCount?: number }) => void;
  deleteCoupon: (couponId: string) => void;
  toggleCouponActive: (couponId: string) => void;

  // Enrollments & Classroom
  submitEnrollment: (payload: {
    courseId: string;
    studentName: string;
    studentEmail: string;
    studentPhone: string;
    studentCountry?: string;
    studentCity?: string;
    studentLocation?: string;
    paymentMethod: PaymentMethod;
    senderNumber: string;
    trxId: string;
    couponCode: string | null;
  }) => Enrollment | null;
  approveEnrollment: (enrollmentId: string) => void;
  rejectEnrollment: (enrollmentId: string, reason: string) => void;
  resubmitEnrollmentTrx: (enrollmentId: string, paymentMethod: PaymentMethod, senderNumber: string, trxId: string) => void;
  toggleLessonComplete: (enrollmentId: string, lessonId: string) => void;

  // Clients, Reviews & Showreel
  saveClient: (client: Omit<ClientItem, 'id'> & { id?: string }) => void;
  deleteClient: (clientId: string) => void;
  saveShowreelFrame: (frame: Omit<ShowreelFrame, 'id'> & { id?: string }) => void;
  deleteShowreelFrame: (frameId: string) => void;
  submitReview: (review: {
    authorName: string;
    authorRole: string;
    organization: string;
    courseId?: string;
    courseTitle: string;
    rating: number;
    comment: string;
    autoApprove?: boolean;
  }) => void;
  toggleReviewApproved: (reviewId: string) => void;
  deleteReview: (reviewId: string) => void;

  // Messages & Settings
  submitMessage: (msg: Omit<ContactMessage, 'id' | 'isRead' | 'createdAt'>) => void;
  markMessageRead: (messageId: string) => void;
  deleteMessage: (messageId: string) => void;
  updatePaymentSettings: (settings: PaymentSettings) => void;
  resetAllDemoData: () => void;
}

const StoreContext = createContext<StoreContextValue | null>(null);

export function StoreProvider({ children }: { children: React.ReactNode }) {
  const initialRoute = useMemo(
    () =>
      typeof window !== 'undefined'
        ? parseRouteFromPathname(window.location.pathname)
        : { view: 'home' as AppView },
    []
  );

  const [state, setState] = useState<PersistedState>(loadInitialState);
  const [currentView, setCurrentView] = useState<AppView>(initialRoute.view);
  const [selectedCourseId, setSelectedCourseId] = useState<string | null>(
    initialRoute.courseId ?? null
  );
  const [checkoutCourseId, setCheckoutCourseId] = useState<string | null>(
    initialRoute.view === 'checkout' ? initialRoute.courseId ?? null : null
  );
  const [classroomEnrollmentId, setClassroomEnrollmentId] = useState<string | null>(
    initialRoute.view === 'classroom' ? initialRoute.classroomEnrollmentId ?? null : null
  );
  const [pendingCheckoutCourseId, setPendingCheckoutCourseId] = useState<string | null>(null);
  const [showLoginModal, setShowLoginModal] = useState(false);
  const [authModeIntent, setAuthModeIntent] = useState<'login' | 'register'>(
    initialRoute.authMode ?? 'login'
  );
  const [firebaseUser, setFirebaseUser] = useState<User | null>(null);
  const [liveVisitors, setLiveVisitors] = useState<LiveVisitor[]>([]);
  const [courseCategoryFilter, setCourseCategoryFilter] = useState<string>('All');
  const [courseSearchQuery, setCourseSearchQuery] = useState<string>('');
  const [toasts, setToasts] = useState<ToastNotice[]>([]);
  const [theme, setTheme] = useState<'light' | 'dark'>(() => {
    try {
      return localStorage.getItem(THEME_KEY) === 'dark' ? 'dark' : 'light';
    } catch {
      return 'light';
    }
  });

  const presenceSessionIdRef = useRef<string>('');
  if (!presenceSessionIdRef.current) {
    try {
      const existing = sessionStorage.getItem('tamims_shop_presence_id');
      if (existing) {
        presenceSessionIdRef.current = existing;
      } else {
        const created = `vis-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`;
        sessionStorage.setItem('tamims_shop_presence_id', created);
        presenceSessionIdRef.current = created;
      }
    } catch {
      presenceSessionIdRef.current = `vis-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`;
    }
  }
  const hasRegisteredDisconnectRef = useRef(false);
  const knownEnrollmentIdsRef = useRef<Set<string> | null>(null);

  useEffect(() => {
    const handlePopState = () => {
      const parsed = parseRouteFromPathname(window.location.pathname);
      setCurrentView(parsed.view);
      if (parsed.courseId) {
        setSelectedCourseId(parsed.courseId);
        if (parsed.view === 'checkout') {
          setCheckoutCourseId(parsed.courseId);
        }
      }
      if (parsed.classroomEnrollmentId) {
        setClassroomEnrollmentId(parsed.classroomEnrollmentId);
      }
      if (parsed.authMode) {
        setAuthModeIntent(parsed.authMode);
      }
    };
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  useEffect(() => {
    document.documentElement.classList.toggle('dark', theme === 'dark');
    try {
      localStorage.setItem(THEME_KEY, theme);
    } catch {
      // Ignore storage errors
    }
  }, [theme]);

  const toggleTheme = () => {
    setTheme((prev) => (prev === 'light' ? 'dark' : 'light'));
  };

  useEffect(() => {
    try {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({ ...state, isAdminAuthenticated: false })
      );
    } catch {
      // Ignore storage quota errors
    }
  }, [state]);

  // Keep Firebase Auth state synchronized for unlimited students + strict authorized admin accounts
  useEffect(() => {
    const unsubscribeAuth = onAuthStateChanged(auth, (user) => {
      setFirebaseUser(user);
      const isAdmin = isAuthorizedAdminEmail(user?.email);

      setState((prev) => {
        if (!user) {
          return {
            ...prev,
            isAdminAuthenticated: false,
          };
        }

        const cleanEmail = (user.email ?? '').trim().toLowerCase();
        const existing = prev.students.find(
          (s) => s.id === user.uid || s.uid === user.uid || s.email.toLowerCase() === cleanEmail
        );

        let nextStudents = prev.students;
        if (!existing && cleanEmail) {
          const autoProfile: StudentUser = {
            id: user.uid,
            uid: user.uid,
            membershipId: generateSequentialTdId(prev.students.map((s) => s.membershipId)),
            name: user.displayName?.trim() || cleanEmail.split('@')[0],
            email: cleanEmail,
            phone: user.phoneNumber ?? '',
            location: '',
            country: 'Bangladesh',
            institution: '',
            bio: '',
            preferredWallet: 'bkash',
            createdAt: new Date().toISOString(),
          };
          nextStudents = [autoProfile, ...prev.students];
          void syncSetDocument(FIRESTORE_COLLECTIONS.students, user.uid, autoProfile);
        }

        return {
          ...prev,
          students: nextStudents,
          activeStudentId: existing ? existing.id : user.uid,
          isAdminAuthenticated: isAdmin,
        };
      });
    });

    return () => unsubscribeAuth();
  }, []);

  // Re-subscribe to Realtime Database scoped to the authenticated role (guest / student uid / admin)
  useEffect(() => {
    let isMounted = true;
    let unsubscribeStore: (() => void) | undefined;
    let unsubscribePresence: (() => void) | undefined;

    const uid = firebaseUser?.uid ?? null;
    const isAdmin = isAuthorizedAdminEmail(firebaseUser?.email);

    const defaultSeedPayload: StoreSeedPayload = {
      courses: INITIAL_COURSES,
      coupons: INITIAL_COUPONS,
      students: INITIAL_STUDENTS,
      enrollments: INITIAL_ENROLLMENTS,
      clients: INITIAL_CLIENTS,
      reviews: INITIAL_REVIEWS,
      messages: INITIAL_MESSAGES,
      showreelFrames: INITIAL_SHOWREEL_FRAMES,
      paymentSettings: INITIAL_PAYMENT_SETTINGS,
    };

    const initRealtimeDatabase = async () => {
      const ready = await seedFirestoreIfEmpty(defaultSeedPayload, isAdmin);
      if (!isMounted || !ready) return;

      unsubscribeStore = subscribeToFirestoreStore(
        {
          onCourses: (courses) =>
            setState((prev) => ({ ...prev, courses: courses.map(normalizeCourseAsset) })),
          onCoupons: (coupons) => setState((prev) => ({ ...prev, coupons })),
          onStudents: (students) => setState((prev) => ({ ...prev, students })),
          onEnrollments: (enrollments) => {
            const normalized = enrollments.map(normalizeEnrollmentAsset);
            if (isAdmin) {
              if (knownEnrollmentIdsRef.current === null) {
                knownEnrollmentIdsRef.current = new Set(normalized.map((e) => e.id));
              } else {
                const incomingNew = normalized.filter(
                  (e) => !knownEnrollmentIdsRef.current!.has(e.id) && e.status === 'pending'
                );
                if (incomingNew.length > 0) {
                  incomingNew.forEach((e) => knownEnrollmentIdsRef.current!.add(e.id));
                  const first = incomingNew[0];
                  notify(
                    `New order received: ${first.courseTitle} (${first.trxId})`,
                    'info'
                  );
                }
              }
            }
            setState((prev) => ({ ...prev, enrollments: normalized }));
          },
          onClients: (clients) =>
            setState((prev) => ({ ...prev, clients: clients.map(normalizeClientAsset) })),
          onReviews: (reviews) => setState((prev) => ({ ...prev, reviews })),
          onMessages: (messages) => setState((prev) => ({ ...prev, messages })),
          onShowreelFrames: (showreelFrames) =>
            setState((prev) => ({
              ...prev,
              showreelFrames: showreelFrames.map(normalizeShowreelAsset),
            })),
          onPaymentSettings: (paymentSettings) =>
            setState((prev) => ({
              ...prev,
              paymentSettings: normalizePaymentSettingsAsset(paymentSettings),
            })),
        },
        { uid, isAdmin }
      );

      if (isAdmin) {
        unsubscribePresence = subscribeToLivePresence((visitors) => {
          if (isMounted) setLiveVisitors(visitors);
        });
      } else {
        setLiveVisitors([]);
      }
    };

    void initRealtimeDatabase();

    return () => {
      isMounted = false;
      if (unsubscribeStore) unsubscribeStore();
      if (unsubscribePresence) unsubscribePresence();
    };
  }, [firebaseUser?.uid, firebaseUser?.email]);

  // Live visitor page tracking -> writes current visitor location & page into RTDB presence node
  useEffect(() => {
    const getPageLabel = (): string => {
      const courseTitle = selectedCourseId
        ? state.courses.find((c) => c.id === selectedCourseId)?.title
        : undefined;
      switch (currentView) {
        case 'home':
          return 'Home Page';
        case 'courses':
          return 'Video Courses Catalog';
        case 'products':
          return 'Digital Products Catalog';
        case 'course-detail':
          return courseTitle ? `Viewing: ${courseTitle}` : 'Item Details';
        case 'checkout':
          return courseTitle ? `Checkout: ${courseTitle}` : 'Payment Checkout';
        case 'reviews':
          return 'Client & Student Reviews';
        case 'contact':
          return 'Contact & Support';
        case 'login':
          return authModeIntent === 'register' ? 'Sign Up Page' : 'Login Page';
        case 'student-dashboard':
          return 'My Dashboard';
        case 'classroom':
          return 'Course Classroom';
        case 'admin-dashboard':
          return 'Admin Workspace';
        case 'privacy-policy':
          return 'Privacy Policy';
        default:
          return 'Storefront';
      }
    };

    const currentVisitor = state.students.find(
      (s) => s.id === state.activeStudentId || (firebaseUser?.uid && s.uid === firebaseUser.uid)
    );

    const publishPresence = () => {
      const deviceType: 'Mobile' | 'Desktop' =
        typeof window !== 'undefined' && window.innerWidth < 768 ? 'Mobile' : 'Desktop';
      const pagePath =
        typeof window !== 'undefined'
          ? window.location.pathname
          : getPathForView(currentView, selectedCourseId, authModeIntent);

      void upsertVisitorPresence(
        presenceSessionIdRef.current,
        {
          pageView: currentView,
          pageLabel: getPageLabel(),
          pagePath,
          visitorName: currentVisitor?.name || firebaseUser?.displayName || 'Guest Visitor',
          visitorEmail: currentVisitor?.email || firebaseUser?.email || undefined,
          isAdmin: isAuthorizedAdminEmail(firebaseUser?.email),
          deviceType,
        },
        !hasRegisteredDisconnectRef.current
      );
      hasRegisteredDisconnectRef.current = true;
    };

    publishPresence();
    const heartbeat = window.setInterval(publishPresence, 25000);
    return () => window.clearInterval(heartbeat);
  }, [
    currentView,
    selectedCourseId,
    authModeIntent,
    state.activeStudentId,
    state.students,
    state.courses,
    firebaseUser?.uid,
    firebaseUser?.email,
    firebaseUser?.displayName,
  ]);

  const notify = (message: string, tone: ToastNotice['tone'] = 'success') => {
    const id = `toast-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    setToasts((prev) => [...prev, { id, message, tone }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3800);
  };

  const dismissToast = (id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  };

  const pushUrl = (
    view: AppView,
    courseId?: string | null,
    authMode?: 'login' | 'register',
    classroomId?: string | null
  ) => {
    try {
      const targetPath = getPathForView(view, courseId, authMode, classroomId);
      if (window.location.pathname !== targetPath) {
        window.history.pushState({}, '', targetPath);
      }
    } catch {
      // Ignore history errors
    }
  };

  const navigate = (view: AppView, courseId?: string) => {
    setCurrentView(view);
    if (courseId !== undefined) {
      setSelectedCourseId(courseId);
    }
    pushUrl(view, courseId ?? selectedCourseId, authModeIntent, classroomEnrollmentId);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const clearPendingCheckout = () => setPendingCheckoutCourseId(null);

  const openCheckout = (courseId: string) => {
    setSelectedCourseId(courseId);
    setCheckoutCourseId(courseId);
    const signedIn = Boolean(firebaseUser?.uid || state.activeStudentId);
    setPendingCheckoutCourseId(signedIn ? null : courseId);
    setCurrentView('checkout');
    pushUrl('checkout', courseId);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const closeCheckout = () => {
    const targetCourse = state.courses.find((c) => c.id === checkoutCourseId);
    setCheckoutCourseId(null);
    if (targetCourse) {
      setSelectedCourseId(targetCourse.id);
      setCurrentView('course-detail');
      pushUrl('course-detail', targetCourse.id);
    } else {
      setCurrentView('courses');
      pushUrl('courses');
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const openClassroom = (enrollmentId: string) => {
    setClassroomEnrollmentId(enrollmentId);
    setCurrentView('classroom');
    pushUrl('classroom', null, authModeIntent, enrollmentId);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const closeClassroom = () => {
    setClassroomEnrollmentId(null);
    setCurrentView('student-dashboard');
    pushUrl('student-dashboard');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const openAuth = (mode: 'login' | 'register', resumeCourseId?: string) => {
    if (resumeCourseId) {
      setPendingCheckoutCourseId(resumeCourseId);
    } else if (currentView === 'checkout' && checkoutCourseId) {
      setPendingCheckoutCourseId(checkoutCourseId);
    }
    setAuthModeIntent(mode);
    setCurrentView('login');
    pushUrl('login', null, mode);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const openLoginModal = () => {
    openAuth('login');
  };
  const closeLoginModal = () => setShowLoginModal(false);

  const activeStudent = useMemo(
    () =>
      state.students.find(
        (s) => s.id === state.activeStudentId || (firebaseUser?.uid && s.uid === firebaseUser.uid)
      ) ?? null,
    [state.students, state.activeStudentId, firebaseUser?.uid]
  );

  // Student auth (Firebase Authentication + Realtime Database profile)
  const loginStudent = async (email: string, password: string) => {
    const cleanEmail = email.trim().toLowerCase();
    if (!cleanEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
      return { ok: false, error: 'Invalid email address.' };
    }
    if (!password) {
      return { ok: false, error: 'Invalid password.' };
    }
    try {
      const cred = await signInWithEmailAndPassword(auth, cleanEmail, password);
      notify(`Welcome back, ${cred.user.displayName ?? cleanEmail}.`);
      return { ok: true };
    } catch (error) {
      return { ok: false, error: formatFirebaseAuthError(error) };
    }
  };

  const registerStudent: StoreContextValue['registerStudent'] = async (payload) => {
    const cleanEmail = payload.email.trim().toLowerCase();
    const cleanName = payload.name.trim();
    const cleanPhone = payload.phone.trim();
    const cleanLocation = payload.location.trim();
    const cleanCity = (payload.city ?? '').trim();
    const cleanCountry = payload.country.trim();
    const cleanInstitution = payload.institution.trim();
    const dob = payload.dateOfBirth.trim();

    if (
      !cleanName ||
      !dob ||
      !cleanPhone ||
      !cleanCity ||
      !cleanLocation ||
      !cleanCountry ||
      !cleanInstitution ||
      !cleanEmail
    ) {
      return {
        ok: false,
        error:
          'Invalid input: please fill in all required details (Name, Date of Birth, Mobile, Country, City, Full Address, Institution, Email).',
      };
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
      return { ok: false, error: 'Invalid email address format.' };
    }

    const strength = validateStrongPassword(payload.password);
    if (!strength.valid) {
      return { ok: false, error: strength.error ?? 'Invalid password.' };
    }

    if (payload.password !== payload.confirmPassword) {
      return { ok: false, error: 'Invalid confirmation: both password fields must match.' };
    }

    try {
      const cred = await createUserWithEmailAndPassword(auth, cleanEmail, payload.password);
      await updateProfile(cred.user, { displayName: cleanName }).catch(() => undefined);

      const newStudent: StudentUser = {
        id: cred.user.uid,
        uid: cred.user.uid,
        membershipId: generateSequentialTdId(state.students.map((s) => s.membershipId)),
        name: cleanName,
        email: cleanEmail,
        phone: cleanPhone,
        dateOfBirth: dob,
        city: cleanCity,
        location: cleanLocation,
        country: cleanCountry,
        institution: cleanInstitution,
        bio: '',
        preferredWallet: payload.preferredWallet ?? 'bkash',
        createdAt: new Date().toISOString(),
      };

      setState((prev) => ({
        ...prev,
        students: [newStudent, ...prev.students.filter((s) => s.id !== newStudent.id)],
        activeStudentId: newStudent.id,
        isAdminAuthenticated: isAuthorizedAdminEmail(cleanEmail),
      }));

      await syncSetDocument(FIRESTORE_COLLECTIONS.students, newStudent.id, newStudent);
      notify(`Account created! Membership ID: ${newStudent.membershipId}`);
      return { ok: true };
    } catch (error) {
      return { ok: false, error: formatFirebaseAuthError(error) };
    }
  };

  const resetStudentPassword = async (email: string) => {
    const cleanEmail = email.trim().toLowerCase();
    if (!cleanEmail) {
      return { ok: false, error: 'Enter your email address first.' };
    }
    try {
      await sendPasswordResetEmail(auth, cleanEmail);
      notify(`Password reset instructions sent to ${cleanEmail}.`, 'info');
      return { ok: true };
    } catch (error) {
      return { ok: false, error: formatFirebaseAuthError(error) };
    }
  };

  const loginWithGoogle = async () => {
    try {
      const cred = await signInWithPopup(auth, googleProvider);
      const user = cred.user;
      const cleanEmail = (user.email ?? '').trim().toLowerCase();
      const existing = state.students.find(
        (s) => s.id === user.uid || s.uid === user.uid || s.email.toLowerCase() === cleanEmail
      );

      if (!existing) {
        const created: StudentUser = {
          id: user.uid,
          uid: user.uid,
          membershipId: generateSequentialTdId(state.students.map((s) => s.membershipId)),
          name: user.displayName?.trim() || cleanEmail.split('@')[0],
          email: cleanEmail,
          phone: user.phoneNumber ?? '',
          location: '',
          country: 'Bangladesh',
          institution: '',
          bio: '',
          preferredWallet: 'bkash',
          createdAt: new Date().toISOString(),
        };
        setState((prev) => ({
          ...prev,
          students: [created, ...prev.students],
          activeStudentId: created.id,
        }));
        await syncSetDocument(FIRESTORE_COLLECTIONS.students, created.id, created);
      }

      notify(`Signed in as ${user.displayName ?? cleanEmail}.`);
      return { ok: true };
    } catch (error) {
      return { ok: false, error: formatFirebaseAuthError(error) };
    }
  };

  const logoutStudent = async () => {
    await signOut(auth).catch(() => undefined);
    setState((prev) => ({
      ...prev,
      activeStudentId: null,
      isAdminAuthenticated: false,
    }));
    notify('Signed out of student account.', 'info');
  };

  const updateStudentProfile: StoreContextValue['updateStudentProfile'] = (payload) => {
    if (!state.activeStudentId) return;
    const studentId = state.activeStudentId;
    const current = state.students.find((s) => s.id === studentId);
    const updatedFields = {
      name: payload.name.trim(),
      phone: payload.phone.trim(),
      dateOfBirth: payload.dateOfBirth?.trim() ?? current?.dateOfBirth ?? '',
      city: payload.city?.trim() ?? current?.city ?? '',
      location: payload.location?.trim() ?? current?.location ?? '',
      country: payload.country?.trim() ?? current?.country ?? 'Bangladesh',
      institution: payload.institution?.trim() ?? current?.institution ?? '',
      bio: payload.bio?.trim() ?? current?.bio ?? '',
      preferredWallet: payload.preferredWallet ?? current?.preferredWallet ?? 'bkash',
    };
    setState((prev) => ({
      ...prev,
      students: prev.students.map((s) =>
        s.id === studentId ? { ...s, ...updatedFields } : s
      ),
    }));
    void syncUpdateDocument(FIRESTORE_COLLECTIONS.students, studentId, updatedFields);
    notify('Profile & membership details updated.');
  };

  // Strict Admin Auth (Google Sign-In / Authorized Admin Check without exposing admin email in UI)
  const loginAdminWithEmail = async (
    email: string,
    password: string,
    isFirstTimeSetup = false
  ) => {
    const cleanEmail = email.trim().toLowerCase();
    if (!isAuthorizedAdminEmail(cleanEmail)) {
      const msg = 'Access denied. Invalid or unauthorized Google account.';
      notify(msg, 'error');
      return { ok: false, error: msg };
    }

    try {
      if (isFirstTimeSetup) {
        const cred = await createUserWithEmailAndPassword(auth, cleanEmail, password);
        await updateProfile(cred.user, { displayName: 'MD. Tamim Iqbal' }).catch(() => undefined);
      } else {
        await signInWithEmailAndPassword(auth, cleanEmail, password);
      }
      setState((prev) => ({ ...prev, isAdminAuthenticated: true }));
      notify('Admin access granted.');
      return { ok: true };
    } catch (error) {
      const msg = formatFirebaseAuthError(error);
      notify(msg, 'error');
      return { ok: false, error: msg };
    }
  };

  const loginAdminWithGoogle = async () => {
    try {
      const cred = await signInWithPopup(auth, googleProvider);
      const signedEmail = (cred.user.email ?? '').trim().toLowerCase();
      if (!isAuthorizedAdminEmail(signedEmail)) {
        await signOut(auth).catch(() => undefined);
        setState((prev) => ({ ...prev, isAdminAuthenticated: false, activeStudentId: null }));
        const msg = 'Access denied. Invalid or unauthorized admin Google account.';
        notify(msg, 'error');
        return { ok: false, error: msg };
      }
      setState((prev) => ({ ...prev, isAdminAuthenticated: true }));
      notify('Admin workspace unlocked.');
      return { ok: true };
    } catch (error) {
      const msg = formatFirebaseAuthError(error);
      notify(msg, 'error');
      return { ok: false, error: msg };
    }
  };

  const sendAdminPasswordReset = async () => {
    try {
      await sendPasswordResetEmail(auth, ADMIN_EMAIL);
      notify('Password reset email sent.', 'info');
      return { ok: true };
    } catch (error) {
      const msg = formatFirebaseAuthError(error);
      notify(msg, 'error');
      return { ok: false, error: msg };
    }
  };

  const logoutAdmin = async () => {
    await signOut(auth).catch(() => undefined);
    setState((prev) => ({
      ...prev,
      isAdminAuthenticated: false,
      activeStudentId: null,
    }));
    notify('Signed out of admin panel.', 'info');
  };

  // Courses CRUD
  const saveCourse = (courseInput: Omit<Course, 'id' | 'createdAt' | 'slug'> & { id?: string }) => {
    const slug = courseInput.title
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)/g, '');
    if (courseInput.id) {
      const existing = state.courses.find((c) => c.id === courseInput.id);
      const updatedCourse: Course = {
        ...(existing ?? {
          id: courseInput.id,
          createdAt: new Date().toISOString(),
        }),
        ...courseInput,
        id: courseInput.id,
        slug,
      };
      setState((prev) => ({
        ...prev,
        courses: prev.courses.map((c) => (c.id === courseInput.id ? updatedCourse : c)),
      }));
      void syncSetDocument(FIRESTORE_COLLECTIONS.courses, updatedCourse.id, updatedCourse);
      notify('Course updated successfully.');
      return;
    }

    const newCourse: Course = {
      ...courseInput,
      itemType: courseInput.itemType ?? 'course',
      id: `course-${Date.now()}`,
      slug,
      createdAt: new Date().toISOString(),
    };
    setState((prev) => ({
      ...prev,
      courses: [newCourse, ...prev.courses],
    }));
    void syncSetDocument(FIRESTORE_COLLECTIONS.courses, newCourse.id, newCourse);
    notify('New course published to catalog.');
  };

  const deleteCourse = (courseId: string) => {
    setState((prev) => ({
      ...prev,
      courses: prev.courses.filter((c) => c.id !== courseId),
    }));
    void syncDeleteDocument(FIRESTORE_COLLECTIONS.courses, courseId);
    notify('Course removed from catalog.', 'info');
  };

  const toggleCoursePublished = (courseId: string) => {
    const target = state.courses.find((c) => c.id === courseId);
    if (!target) return;
    const nextPublished = !target.isPublished;
    setState((prev) => ({
      ...prev,
      courses: prev.courses.map((c) =>
        c.id === courseId ? { ...c, isPublished: nextPublished } : c
      ),
    }));
    void syncUpdateDocument(FIRESTORE_COLLECTIONS.courses, courseId, {
      isPublished: nextPublished,
    });
    notify('Course visibility updated.');
  };

  // Coupons (Teacher-issued only; cannot be stacked on active discounts)
  const validateCoupon: StoreContextValue['validateCoupon'] = (code, coursePrice, course) => {
    if (course && getCourseDiscountInfo(course).hasDiscount) {
      return {
        valid: false,
        discountAmount: 0,
        error: 'Coupons cannot be used on items that already have an active discount.',
      };
    }

    const normalized = code.trim().toUpperCase();
    if (!normalized) {
      return { valid: false, discountAmount: 0, error: 'Enter a coupon code.' };
    }
    const coupon = state.coupons.find((c) => c.code.toUpperCase() === normalized);
    if (!coupon) {
      return { valid: false, discountAmount: 0, error: 'Coupon code not found.' };
    }
    if (!coupon.isActive) {
      return { valid: false, discountAmount: 0, error: 'This coupon is currently inactive.' };
    }
    if (coupon.usedCount >= coupon.maxUses) {
      return { valid: false, discountAmount: 0, error: 'Coupon usage limit reached.' };
    }
    const today = new Date().toISOString().slice(0, 10);
    if (coupon.expiryDate && coupon.expiryDate < today) {
      return { valid: false, discountAmount: 0, error: 'This coupon has expired.' };
    }

    if (course) {
      const scope = coupon.scope ?? 'all';
      if (scope === 'courses' && (course.itemType ?? 'course') !== 'course') {
        return { valid: false, discountAmount: 0, error: 'This coupon is valid for video courses only.' };
      }
      if (scope === 'products' && course.itemType !== 'product') {
        return { valid: false, discountAmount: 0, error: 'This coupon is valid for digital products only.' };
      }
      if (scope === 'specific' && coupon.targetCourseId && coupon.targetCourseId !== course.id) {
        return { valid: false, discountAmount: 0, error: 'This coupon is valid for a different course or product.' };
      }
    }

    const rawDiscount =
      coupon.discountType === 'percent'
        ? Math.round((coursePrice * coupon.discountValue) / 100)
        : coupon.discountValue;
    const discountAmount = Math.min(coursePrice, Math.max(0, rawDiscount));
    return { valid: true, coupon, discountAmount };
  };

  const saveCoupon = (couponInput: Omit<Coupon, 'id' | 'usedCount'> & { id?: string; usedCount?: number }) => {
    const codeUpper = couponInput.code.trim().toUpperCase();
    if (couponInput.id) {
      const existing = state.coupons.find((c) => c.id === couponInput.id);
      const updatedCoupon: Coupon = {
        ...(existing ?? { id: couponInput.id, usedCount: 0 }),
        ...couponInput,
        id: couponInput.id,
        code: codeUpper,
        usedCount: couponInput.usedCount ?? existing?.usedCount ?? 0,
      };
      setState((prev) => ({
        ...prev,
        coupons: prev.coupons.map((c) => (c.id === couponInput.id ? updatedCoupon : c)),
      }));
      void syncSetDocument(FIRESTORE_COLLECTIONS.coupons, updatedCoupon.id, updatedCoupon);
      notify('Coupon updated.');
      return;
    }
    const newCoupon: Coupon = {
      ...couponInput,
      id: `cpn-${Date.now()}`,
      code: codeUpper,
      usedCount: couponInput.usedCount ?? 0,
    };
    setState((prev) => ({
      ...prev,
      coupons: [newCoupon, ...prev.coupons],
    }));
    void syncSetDocument(FIRESTORE_COLLECTIONS.coupons, newCoupon.id, newCoupon);
    notify(`Coupon ${codeUpper} created.`);
  };

  const deleteCoupon = (couponId: string) => {
    setState((prev) => ({
      ...prev,
      coupons: prev.coupons.filter((c) => c.id !== couponId),
    }));
    void syncDeleteDocument(FIRESTORE_COLLECTIONS.coupons, couponId);
    notify('Coupon deleted.', 'info');
  };

  const toggleCouponActive = (couponId: string) => {
    const target = state.coupons.find((c) => c.id === couponId);
    if (!target) return;
    const nextActive = !target.isActive;
    setState((prev) => ({
      ...prev,
      coupons: prev.coupons.map((c) =>
        c.id === couponId ? { ...c, isActive: nextActive } : c
      ),
    }));
    void syncUpdateDocument(FIRESTORE_COLLECTIONS.coupons, couponId, { isActive: nextActive });
    notify('Coupon status updated.');
  };

  // Enrollments
  const submitEnrollment: StoreContextValue['submitEnrollment'] = (payload) => {
    const course = state.courses.find((c) => c.id === payload.courseId);
    if (!course) return null;

    const discountInfo = getCourseDiscountInfo(course);
    const effectiveItemPrice = discountInfo.effectivePrice;

    let discountAmount = 0;
    let appliedCode: string | null = null;
    let appliedCouponObj: Coupon | undefined;
    if (payload.couponCode && !discountInfo.hasDiscount) {
      const check = validateCoupon(payload.couponCode, effectiveItemPrice, course);
      if (check.valid && check.coupon) {
        discountAmount = check.discountAmount;
        appliedCode = check.coupon.code;
        appliedCouponObj = check.coupon;
      }
    }

    const finalAmount = Math.max(0, effectiveItemPrice - discountAmount);

    let studentId = firebaseUser?.uid ?? state.activeStudentId;
    if (!studentId) {
      notify('Please Sign In or Sign Up first before placing an order or enrolling.', 'error');
      return null;
    }

    let nextStudents = state.students;
    let studentPatchToSync: {
      id: string;
      phone: string;
      country: string;
      city: string;
      location: string;
    } | null = null;

    if (
      payload.studentLocation ||
      payload.studentPhone ||
      payload.studentCity ||
      payload.studentCountry
    ) {
      const existingStudent = state.students.find((s) => s.id === studentId);
      if (existingStudent) {
        const nextPhone = existingStudent.phone || payload.studentPhone.trim();
        const nextCountry =
          existingStudent.country || payload.studentCountry?.trim() || 'Bangladesh';
        const nextCity = existingStudent.city || payload.studentCity?.trim() || '';
        const nextLocation =
          existingStudent.location || payload.studentLocation?.trim() || '';
        studentPatchToSync = {
          id: existingStudent.id,
          phone: nextPhone,
          country: nextCountry,
          city: nextCity,
          location: nextLocation,
        };
        nextStudents = state.students.map((s) =>
          s.id === existingStudent.id
            ? {
                ...s,
                phone: nextPhone,
                country: nextCountry,
                city: nextCity,
                location: nextLocation,
              }
            : s
        );
      }
    }

    const formattedFullLocation = [
      payload.studentLocation?.trim(),
      payload.studentCity?.trim(),
      payload.studentCountry?.trim(),
    ]
      .filter(Boolean)
      .join(', ');

    const enrollment: Enrollment = {
      id: generateSequentialTdId(state.enrollments.map((e) => e.id)),
      studentId,
      studentName: payload.studentName.trim(),
      studentEmail: payload.studentEmail.trim().toLowerCase(),
      studentPhone: payload.studentPhone.trim(),
      studentCountry: payload.studentCountry?.trim() || undefined,
      studentCity: payload.studentCity?.trim() || undefined,
      studentLocation: formattedFullLocation || payload.studentLocation?.trim() || undefined,
      courseId: course.id,
      courseTitle: course.title,
      courseThumbnail: resolveImageUrl(course.thumbnail, ASSET_IMAGES.courseAi),
      itemType: course.itemType ?? 'course',
      originalAmount: effectiveItemPrice,
      discountAmount,
      finalAmount,
      couponCode: appliedCode,
      paymentMethod: payload.paymentMethod,
      senderNumber: payload.senderNumber.trim(),
      trxId: payload.trxId.trim().toUpperCase(),
      status: 'pending',
      completedLessonIds: [],
      createdAt: new Date().toISOString(),
    };

    setState((prev) => ({
      ...prev,
      students: nextStudents,
      activeStudentId: studentId,
      enrollments: [enrollment, ...prev.enrollments],
      coupons: appliedCode
        ? prev.coupons.map((c) =>
            c.code === appliedCode ? { ...c, usedCount: c.usedCount + 1 } : c
          )
        : prev.coupons,
    }));

    if (studentPatchToSync) {
      void syncUpdateDocument(FIRESTORE_COLLECTIONS.students, studentPatchToSync.id, {
        phone: studentPatchToSync.phone,
        country: studentPatchToSync.country,
        city: studentPatchToSync.city,
        location: studentPatchToSync.location,
      });
    }
    void syncSetDocument(FIRESTORE_COLLECTIONS.enrollments, enrollment.id, enrollment);
    if (appliedCouponObj) {
      void syncUpdateDocument(FIRESTORE_COLLECTIONS.coupons, appliedCouponObj.id, {
        usedCount: appliedCouponObj.usedCount + 1,
      });
    }

    notify('Enrollment submitted! Awaiting Admin TrxID verification.');
    return enrollment;
  };

  const approveEnrollment = (enrollmentId: string) => {
    const approvedTarget = state.enrollments.find((e) => e.id === enrollmentId);
    setState((prev) => ({
      ...prev,
      enrollments: prev.enrollments.map((e) =>
        e.id === enrollmentId ? { ...e, status: 'approved', rejectionNote: undefined } : e
      ),
    }));
    void syncUpdateDocument(FIRESTORE_COLLECTIONS.enrollments, enrollmentId, {
      status: 'approved',
      rejectionNote: undefined,
    });
    if (approvedTarget) {
      void mirrorLightRecordToFirestore(
        state.paymentSettings.enableFirestoreArchive,
        'invoices',
        enrollmentId,
        {
          invoiceId: enrollmentId.startsWith('TD-')
            ? enrollmentId
            : `INV-${enrollmentId.replace('enr-', '').toUpperCase()}`,
          enrollmentId,
          studentName: approvedTarget.studentName,
          studentEmail: approvedTarget.studentEmail,
          courseTitle: approvedTarget.courseTitle,
          finalAmount: approvedTarget.finalAmount,
          paymentMethod: approvedTarget.paymentMethod,
          trxId: approvedTarget.trxId,
          approvedAt: new Date().toISOString(),
        }
      );
    }
    notify('Enrollment approved! Course videos are now unlocked for the student.');
  };

  const rejectEnrollment = (enrollmentId: string, reason: string) => {
    const cleanReason = reason.trim() || 'Transaction ID could not be verified.';
    setState((prev) => ({
      ...prev,
      enrollments: prev.enrollments.map((e) =>
        e.id === enrollmentId
          ? {
              ...e,
              status: 'rejected',
              rejectionNote: cleanReason,
            }
          : e
      ),
    }));
    void syncUpdateDocument(FIRESTORE_COLLECTIONS.enrollments, enrollmentId, {
      status: 'rejected',
      rejectionNote: cleanReason,
    });
    notify('Enrollment marked as rejected.', 'info');
  };

  const resubmitEnrollmentTrx = (
    enrollmentId: string,
    paymentMethod: PaymentMethod,
    senderNumber: string,
    trxId: string
  ) => {
    const cleanSender = senderNumber.trim();
    const cleanTrx = trxId.trim().toUpperCase();
    setState((prev) => ({
      ...prev,
      enrollments: prev.enrollments.map((e) =>
        e.id === enrollmentId
          ? {
              ...e,
              paymentMethod,
              senderNumber: cleanSender,
              trxId: cleanTrx,
              status: 'pending',
              rejectionNote: undefined,
            }
          : e
      ),
    }));
    void syncUpdateDocument(FIRESTORE_COLLECTIONS.enrollments, enrollmentId, {
      paymentMethod,
      senderNumber: cleanSender,
      trxId: cleanTrx,
      status: 'pending',
      rejectionNote: undefined,
    });
    notify('Updated TrxID submitted for Admin review.');
  };

  const toggleLessonComplete = (enrollmentId: string, lessonId: string) => {
    const target = state.enrollments.find((e) => e.id === enrollmentId);
    if (!target) return;
    const exists = target.completedLessonIds.includes(lessonId);
    const nextCompleted = exists
      ? target.completedLessonIds.filter((id) => id !== lessonId)
      : [...target.completedLessonIds, lessonId];
    setState((prev) => ({
      ...prev,
      enrollments: prev.enrollments.map((e) =>
        e.id === enrollmentId ? { ...e, completedLessonIds: nextCompleted } : e
      ),
    }));
    void syncUpdateDocument(FIRESTORE_COLLECTIONS.enrollments, enrollmentId, {
      completedLessonIds: nextCompleted,
    });
  };

  // Clients & Reviews
  const saveClient = (clientInput: Omit<ClientItem, 'id'> & { id?: string }) => {
    if (clientInput.id) {
      const existing = state.clients.find((c) => c.id === clientInput.id);
      const updatedClient: ClientItem = {
        ...(existing ?? { id: clientInput.id }),
        ...clientInput,
        id: clientInput.id,
      };
      setState((prev) => ({
        ...prev,
        clients: prev.clients.map((c) => (c.id === clientInput.id ? updatedClient : c)),
      }));
      void syncSetDocument(FIRESTORE_COLLECTIONS.clients, updatedClient.id, updatedClient);
      notify('Client record updated.');
      return;
    }

    const newClient: ClientItem = {
      ...clientInput,
      id: `cli-${Date.now()}`,
    };
    setState((prev) => ({
      ...prev,
      clients: [newClient, ...prev.clients],
    }));
    void syncSetDocument(FIRESTORE_COLLECTIONS.clients, newClient.id, newClient);
    notify('Client added to showcase.');
  };

  const deleteClient = (clientId: string) => {
    setState((prev) => ({
      ...prev,
      clients: prev.clients.filter((c) => c.id !== clientId),
    }));
    void syncDeleteDocument(FIRESTORE_COLLECTIONS.clients, clientId);
    notify('Client removed.', 'info');
  };

  const saveShowreelFrame: StoreContextValue['saveShowreelFrame'] = (frameInput) => {
    if (frameInput.id) {
      const updatedFrame: ShowreelFrame = {
        ...frameInput,
        id: frameInput.id,
      };
      setState((prev) => ({
        ...prev,
        showreelFrames: prev.showreelFrames.map((f) =>
          f.id === frameInput.id ? updatedFrame : f
        ),
      }));
      void syncSetDocument(FIRESTORE_COLLECTIONS.showreelFrames, updatedFrame.id, updatedFrame);
      notify('Showreel frame updated.');
      return;
    }

    const nextIndex = String(state.showreelFrames.length + 1).padStart(2, '0');
    const newFrame: ShowreelFrame = {
      ...frameInput,
      id: `frame-${Date.now()}`,
      indexLabel: frameInput.indexLabel?.trim() || nextIndex,
    };
    setState((prev) => ({
      ...prev,
      showreelFrames: [...prev.showreelFrames, newFrame],
    }));
    void syncSetDocument(FIRESTORE_COLLECTIONS.showreelFrames, newFrame.id, newFrame);
    notify('New frame added to Showreel gallery.');
  };

  const deleteShowreelFrame = (frameId: string) => {
    setState((prev) => ({
      ...prev,
      showreelFrames: prev.showreelFrames.filter((f) => f.id !== frameId),
    }));
    void syncDeleteDocument(FIRESTORE_COLLECTIONS.showreelFrames, frameId);
    notify('Showreel frame removed.', 'info');
  };

  const submitReview: StoreContextValue['submitReview'] = (reviewInput) => {
    const newReview: ReviewItem = {
      id: `rev-${Date.now()}`,
      authorName: reviewInput.authorName.trim(),
      authorRole: reviewInput.authorRole.trim(),
      organization: reviewInput.organization.trim(),
      courseId: reviewInput.courseId,
      courseTitle: reviewInput.courseTitle,
      rating: reviewInput.rating,
      comment: reviewInput.comment.trim(),
      isApproved: reviewInput.autoApprove ?? true,
      createdAt: new Date().toISOString(),
    };
    setState((prev) => ({
      ...prev,
      reviews: [newReview, ...prev.reviews],
    }));
    void syncSetDocument(FIRESTORE_COLLECTIONS.reviews, newReview.id, newReview);
    notify('Thank you! Your review has been published.');
  };

  const toggleReviewApproved = (reviewId: string) => {
    const target = state.reviews.find((r) => r.id === reviewId);
    if (!target) return;
    const nextApproved = !target.isApproved;
    setState((prev) => ({
      ...prev,
      reviews: prev.reviews.map((r) =>
        r.id === reviewId ? { ...r, isApproved: nextApproved } : r
      ),
    }));
    void syncUpdateDocument(FIRESTORE_COLLECTIONS.reviews, reviewId, {
      isApproved: nextApproved,
    });
    notify('Review visibility updated.');
  };

  const deleteReview = (reviewId: string) => {
    setState((prev) => ({
      ...prev,
      reviews: prev.reviews.filter((r) => r.id !== reviewId),
    }));
    void syncDeleteDocument(FIRESTORE_COLLECTIONS.reviews, reviewId);
    notify('Review deleted.', 'info');
  };

  // Messages & Settings
  const submitMessage: StoreContextValue['submitMessage'] = (msgInput) => {
    const newMsg: ContactMessage = {
      ...msgInput,
      id: `msg-${Date.now()}`,
      isRead: false,
      createdAt: new Date().toISOString(),
    };
    setState((prev) => ({
      ...prev,
      messages: [newMsg, ...prev.messages],
    }));
    void syncSetDocument(FIRESTORE_COLLECTIONS.messages, newMsg.id, newMsg);
    notify(
      msgInput.type === 'coffee'
        ? 'Thank you for supporting MD. Tamim Iqbal!'
        : 'Message sent! Tamim will review it in the Admin Inbox.'
    );
  };

  const markMessageRead = (messageId: string) => {
    setState((prev) => ({
      ...prev,
      messages: prev.messages.map((m) =>
        m.id === messageId ? { ...m, isRead: true } : m
      ),
    }));
    void syncUpdateDocument(FIRESTORE_COLLECTIONS.messages, messageId, { isRead: true });
  };

  const deleteMessage = (messageId: string) => {
    setState((prev) => ({
      ...prev,
      messages: prev.messages.filter((m) => m.id !== messageId),
    }));
    void syncDeleteDocument(FIRESTORE_COLLECTIONS.messages, messageId);
    notify('Message deleted.', 'info');
  };

  const updatePaymentSettings = (settings: PaymentSettings) => {
    setState((prev) => ({
      ...prev,
      paymentSettings: settings,
    }));
    void syncSetDocument(FIRESTORE_COLLECTIONS.settings, 'payment', settings);
    void mirrorLightRecordToFirestore(
      settings.enableFirestoreArchive,
      'settings',
      'payment',
      settings
    );
    notify('Payment & security settings saved.');
  };

  const resetAllDemoData = () => {
    localStorage.removeItem(STORAGE_KEY);
    const defaultPayload: StoreSeedPayload = {
      courses: [],
      coupons: [],
      students: [],
      enrollments: [],
      clients: [],
      reviews: [],
      messages: [],
      showreelFrames: [],
      paymentSettings: {
        ...state.paymentSettings,
      },
    };
    setState({
      ...defaultPayload,
      activeStudentId: null,
      isAdminAuthenticated: state.isAdminAuthenticated,
    });
    void resetFirestoreToDefaults(defaultPayload);
    notify('All website courses, products, orders, students, reviews, and messages cleared to 0.', 'info');
  };

  return (
    <StoreContext.Provider
      value={{
        ...state,
        currentView,
        selectedCourseId,
        checkoutCourseId,
        classroomEnrollmentId,
        pendingCheckoutCourseId,
        clearPendingCheckout,
        showLoginModal,
        courseCategoryFilter,
        courseSearchQuery,
        setCourseCategoryFilter,
        setCourseSearchQuery,
        activeStudent,
        liveVisitors,
        toasts,
        notify,
        dismissToast,
        navigate,
        openCheckout,
        closeCheckout,
        openClassroom,
        closeClassroom,
        openLoginModal,
        closeLoginModal,
        theme,
        toggleTheme,
        authModeIntent,
        openAuth,
        firebaseUserEmail: firebaseUser?.email ?? null,
        loginStudent,
        registerStudent,
        resetStudentPassword,
        loginWithGoogle,
        logoutStudent,
        updateStudentProfile,
        loginAdminWithEmail,
        loginAdminWithGoogle,
        sendAdminPasswordReset,
        logoutAdmin,
        saveCourse,
        deleteCourse,
        toggleCoursePublished,
        validateCoupon,
        saveCoupon,
        deleteCoupon,
        toggleCouponActive,
        submitEnrollment,
        approveEnrollment,
        rejectEnrollment,
        resubmitEnrollmentTrx,
        toggleLessonComplete,
        saveClient,
        deleteClient,
        saveShowreelFrame,
        deleteShowreelFrame,
        submitReview,
        toggleReviewApproved,
        deleteReview,
        submitMessage,
        markMessageRead,
        deleteMessage,
        updatePaymentSettings,
        resetAllDemoData,
      }}
    >
      {children}
    </StoreContext.Provider>
  );
}

export function useStore(): StoreContextValue {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error('useStore must be used inside StoreProvider');
  return ctx;
}
