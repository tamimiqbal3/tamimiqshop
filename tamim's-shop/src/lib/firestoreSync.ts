import {
  equalTo,
  get,
  onDisconnect,
  onValue,
  orderByChild,
  query,
  ref,
  remove,
  set,
  update,
  type Unsubscribe,
} from 'firebase/database';
import { doc, setDoc } from 'firebase/firestore';
import type {
  ClientItem,
  ContactMessage,
  Coupon,
  Course,
  Enrollment,
  LiveVisitor,
  PaymentSettings,
  ReviewItem,
  ShowreelFrame,
  StudentUser,
} from '../types/shop';
import {
  db,
  isRtdbAvailable,
  logDatabaseWarning,
  OperationType,
  rtdb,
  setRtdbAvailable,
} from './firebase';

export const FIRESTORE_COLLECTIONS = {
  courses: 'courses',
  coupons: 'coupons',
  students: 'students',
  enrollments: 'enrollments',
  clients: 'clients',
  reviews: 'reviews',
  messages: 'messages',
  showreelFrames: 'showreelFrames',
  settings: 'settings',
  meta: 'meta',
  presence: 'presence',
} as const;

const RTDB_ROOT = 'tamims_shop';

export interface StoreSeedPayload {
  courses: Course[];
  coupons: Coupon[];
  students: StudentUser[];
  enrollments: Enrollment[];
  clients: ClientItem[];
  reviews: ReviewItem[];
  messages: ContactMessage[];
  showreelFrames: ShowreelFrame[];
  paymentSettings: PaymentSettings;
}

export function stripUndefined<T>(value: T): T {
  if (Array.isArray(value)) {
    return value.map((item) => stripUndefined(item)) as unknown as T;
  }
  if (value !== null && typeof value === 'object') {
    const clean: Record<string, unknown> = {};
    for (const [k, v] of Object.entries(value)) {
      if (v !== undefined) {
        clean[k] = stripUndefined(v);
      }
    }
    return clean as T;
  }
  return value;
}

function toRecordMap<T extends { id: string }>(items: T[]): Record<string, T> {
  const out: Record<string, T> = {};
  for (const item of items) {
    out[item.id] = stripUndefined(item);
  }
  return out;
}

function fromRecordMap<T extends { id: string }>(raw: unknown): T[] {
  if (!raw || typeof raw !== 'object') return [];
  return Object.entries(raw as Record<string, Record<string, unknown>>)
    .filter(([, val]) => val !== null && typeof val === 'object')
    .map(([id, val]) => ({
      ...(val as unknown as T),
      id: (val.id as string) || id,
    }));
}

function rtdbPath(collectionName: string, docId?: string): string {
  return docId ? `${RTDB_ROOT}/${collectionName}/${docId}` : `${RTDB_ROOT}/${collectionName}`;
}

export async function syncSetDocument<T extends object>(
  collectionName: string,
  docId: string,
  data: T
): Promise<boolean> {
  if (!isRtdbAvailable()) return false;
  const path = rtdbPath(collectionName, docId);
  try {
    await set(ref(rtdb, path), stripUndefined(data));
    return true;
  } catch (error) {
    logDatabaseWarning('rtdb', error, OperationType.WRITE, path);
    return false;
  }
}

export async function syncUpdateDocument(
  collectionName: string,
  docId: string,
  data: Record<string, unknown>
): Promise<boolean> {
  if (!isRtdbAvailable()) return false;
  const path = rtdbPath(collectionName, docId);
  try {
    const cleaned: Record<string, unknown> = {};
    for (const [key, val] of Object.entries(data)) {
      cleaned[key] = val === undefined ? null : stripUndefined(val);
    }
    await update(ref(rtdb, path), cleaned);
    return true;
  } catch (error) {
    logDatabaseWarning('rtdb', error, OperationType.UPDATE, path);
    return false;
  }
}

export async function syncDeleteDocument(
  collectionName: string,
  docId: string
): Promise<boolean> {
  if (!isRtdbAvailable()) return false;
  const path = rtdbPath(collectionName, docId);
  try {
    await remove(ref(rtdb, path));
    return true;
  } catch (error) {
    logDatabaseWarning('rtdb', error, OperationType.DELETE, path);
    return false;
  }
}

/**
 * Lightweight optional Firestore mirror: ONLY runs when Admin explicitly enables Firestore Archive,
 * keeping heavy traffic exclusively on Realtime Database.
 */
export async function mirrorLightRecordToFirestore(
  enabled: boolean | undefined,
  collectionName: 'invoices' | 'settings',
  docId: string,
  payload: object
): Promise<void> {
  if (!enabled) return;
  try {
    await setDoc(doc(db, collectionName, docId), stripUndefined(payload), { merge: true });
  } catch (error) {
    logDatabaseWarning('firestore', error, OperationType.WRITE, `${collectionName}/${docId}`);
  }
}

export async function seedFirestoreIfEmpty(
  defaults: StoreSeedPayload,
  isAdmin = false
): Promise<boolean> {
  const coursesPath = rtdbPath(FIRESTORE_COLLECTIONS.courses);
  try {
    const coursesSnap = await get(ref(rtdb, coursesPath));
    setRtdbAvailable(true);

    if (coursesSnap.exists() || !isAdmin) {
      return true;
    }

    const seedTree = {
      courses: toRecordMap(defaults.courses),
      coupons: toRecordMap(defaults.coupons),
      students: toRecordMap(defaults.students),
      enrollments: toRecordMap(defaults.enrollments),
      clients: toRecordMap(defaults.clients),
      reviews: toRecordMap(defaults.reviews),
      messages: toRecordMap(defaults.messages),
      showreelFrames: toRecordMap(defaults.showreelFrames),
      settings: {
        payment: stripUndefined(defaults.paymentSettings),
      },
      meta: {
        seed_v1: {
          seededAt: new Date().toISOString(),
          version: 1,
        },
      },
    };

    await set(ref(rtdb, RTDB_ROOT), seedTree);
    return true;
  } catch (error) {
    setRtdbAvailable(false);
    logDatabaseWarning('rtdb', error, OperationType.GET, coursesPath);
    return false;
  }
}

export async function resetFirestoreToDefaults(defaults: StoreSeedPayload): Promise<boolean> {
  if (!isRtdbAvailable()) return false;
  try {
    const seedTree = {
      courses: toRecordMap(defaults.courses),
      coupons: toRecordMap(defaults.coupons),
      students: toRecordMap(defaults.students),
      enrollments: toRecordMap(defaults.enrollments),
      clients: toRecordMap(defaults.clients),
      reviews: toRecordMap(defaults.reviews),
      messages: toRecordMap(defaults.messages),
      showreelFrames: toRecordMap(defaults.showreelFrames),
      settings: {
        payment: stripUndefined(defaults.paymentSettings),
      },
      meta: {
        seed_v1: {
          seededAt: new Date().toISOString(),
          version: 1,
        },
      },
    };
    await set(ref(rtdb, RTDB_ROOT), seedTree);
    return true;
  } catch (error) {
    logDatabaseWarning('rtdb', error, OperationType.WRITE, RTDB_ROOT);
    return false;
  }
}

export interface StoreSyncCallbacks {
  onCourses: (items: Course[]) => void;
  onCoupons: (items: Coupon[]) => void;
  onStudents: (items: StudentUser[]) => void;
  onEnrollments: (items: Enrollment[]) => void;
  onClients: (items: ClientItem[]) => void;
  onReviews: (items: ReviewItem[]) => void;
  onMessages: (items: ContactMessage[]) => void;
  onShowreelFrames: (items: ShowreelFrame[]) => void;
  onPaymentSettings: (settings: PaymentSettings) => void;
}

function sortByCreatedAtDesc<T extends { createdAt?: string }>(items: T[]): T[] {
  return [...items].sort((a, b) => {
    const ta = a.createdAt ? Date.parse(a.createdAt) : 0;
    const tb = b.createdAt ? Date.parse(b.createdAt) : 0;
    return tb - ta;
  });
}

export interface StoreSyncAuthScope {
  uid: string | null;
  isAdmin: boolean;
}

export function subscribeToFirestoreStore(
  callbacks: StoreSyncCallbacks,
  authScope: StoreSyncAuthScope = { uid: null, isAdmin: false }
): () => void {
  const unsubscribers: Unsubscribe[] = [];

  const watchNode = <T extends { id: string }>(
    collectionName: string,
    handler: (items: T[]) => void,
    sortDesc = false,
    onlyIfNonEmpty = false
  ) => {
    const path = rtdbPath(collectionName);
    const unsub = onValue(
      ref(rtdb, path),
      (snapshot) => {
        if (!snapshot.exists()) {
          if (!onlyIfNonEmpty) {
            handler([]);
          }
          return;
        }
        const items = fromRecordMap<T>(snapshot.val());
        handler(
          sortDesc
            ? (sortByCreatedAtDesc(items as Array<T & { createdAt?: string }>) as T[])
            : items
        );
      },
      (error) => {
        logDatabaseWarning('rtdb', error, OperationType.LIST, path);
      }
    );
    unsubscribers.push(unsub);
  };

  // Public storefront catalog & settings
  watchNode<Course>(FIRESTORE_COLLECTIONS.courses, callbacks.onCourses, true, false);
  watchNode<Coupon>(FIRESTORE_COLLECTIONS.coupons, callbacks.onCoupons, false, false);
  watchNode<ClientItem>(FIRESTORE_COLLECTIONS.clients, callbacks.onClients, false, false);
  watchNode<ReviewItem>(FIRESTORE_COLLECTIONS.reviews, callbacks.onReviews, true, false);
  watchNode<ShowreelFrame>(
    FIRESTORE_COLLECTIONS.showreelFrames,
    (frames) => {
      const sorted = [...frames].sort((a, b) => a.indexLabel.localeCompare(b.indexLabel));
      callbacks.onShowreelFrames(sorted);
    },
    false,
    false
  );

  const settingsPath = rtdbPath(FIRESTORE_COLLECTIONS.settings, 'payment');
  const unsubSettings = onValue(
    ref(rtdb, settingsPath),
    (snapshot) => {
      if (snapshot.exists()) {
        callbacks.onPaymentSettings(snapshot.val() as PaymentSettings);
      }
    },
    (error) => {
      logDatabaseWarning('rtdb', error, OperationType.GET, settingsPath);
    }
  );
  unsubscribers.push(unsubSettings);

  if (authScope.isAdmin) {
    // Authorized admin accounts receive full live operational streams
    watchNode<StudentUser>(FIRESTORE_COLLECTIONS.students, callbacks.onStudents, true);
    watchNode<Enrollment>(FIRESTORE_COLLECTIONS.enrollments, callbacks.onEnrollments, true);
    watchNode<ContactMessage>(FIRESTORE_COLLECTIONS.messages, callbacks.onMessages, true);
  } else if (authScope.uid) {
    // Signed-in student receives ONLY their own profile node & own enrollments query
    const ownStudentPath = rtdbPath(FIRESTORE_COLLECTIONS.students, authScope.uid);
    const unsubOwnStudent = onValue(
      ref(rtdb, ownStudentPath),
      (snapshot) => {
        if (snapshot.exists()) {
          const val = snapshot.val() as StudentUser;
          callbacks.onStudents([{ ...val, id: val.id || authScope.uid! }]);
        }
      },
      (error) => {
        logDatabaseWarning('rtdb', error, OperationType.GET, ownStudentPath);
      }
    );
    unsubscribers.push(unsubOwnStudent);

    const ownEnrollmentsQuery = query(
      ref(rtdb, rtdbPath(FIRESTORE_COLLECTIONS.enrollments)),
      orderByChild('studentId'),
      equalTo(authScope.uid)
    );
    const unsubOwnEnrollments = onValue(
      ownEnrollmentsQuery,
      (snapshot) => {
        if (!snapshot.exists()) {
          callbacks.onEnrollments([]);
          return;
        }
        const items = fromRecordMap<Enrollment>(snapshot.val());
        callbacks.onEnrollments(sortByCreatedAtDesc(items));
      },
      (error) => {
        logDatabaseWarning(
          'rtdb',
          error,
          OperationType.LIST,
          `${rtdbPath(FIRESTORE_COLLECTIONS.enrollments)}?studentId=${authScope.uid}`
        );
      }
    );
    unsubscribers.push(unsubOwnEnrollments);
  }

  return () => {
    unsubscribers.forEach((u) => u());
  };
}

export async function upsertVisitorPresence(
  sessionId: string,
  payload: Omit<LiveVisitor, 'id' | 'lastSeen'>,
  registerDisconnect = false
): Promise<void> {
  if (!isRtdbAvailable() || !sessionId) return;
  const path = rtdbPath(FIRESTORE_COLLECTIONS.presence, sessionId);
  const nodeRef = ref(rtdb, path);
  try {
    if (registerDisconnect) {
      await onDisconnect(nodeRef).remove().catch(() => undefined);
    }
    await set(
      nodeRef,
      stripUndefined({
        ...payload,
        id: sessionId,
        lastSeen: Date.now(),
      })
    );
  } catch {
    // Non-blocking presence telemetry
  }
}

export function subscribeToLivePresence(
  onVisitors: (visitors: LiveVisitor[]) => void
): () => void {
  const path = rtdbPath(FIRESTORE_COLLECTIONS.presence);
  const unsub = onValue(
    ref(rtdb, path),
    (snapshot) => {
      if (!snapshot.exists()) {
        onVisitors([]);
        return;
      }
      const now = Date.now();
      const raw = snapshot.val() as Record<string, LiveVisitor>;
      const active = Object.entries(raw)
        .filter(([, val]) => val && typeof val === 'object' && now - (val.lastSeen ?? 0) < 120000)
        .map(([id, val]) => ({ ...val, id: val.id || id }))
        .sort((a, b) => (b.lastSeen ?? 0) - (a.lastSeen ?? 0));
      onVisitors(active);
    },
    (error) => {
      logDatabaseWarning('rtdb', error, OperationType.LIST, path);
    }
  );
  return () => unsub();
}
