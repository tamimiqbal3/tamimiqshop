import { getApp, getApps, initializeApp } from 'firebase/app';
import { GoogleAuthProvider, getAuth } from 'firebase/auth';
import { getDatabase } from 'firebase/database';
import { getFirestore } from 'firebase/firestore';

export const ADMIN_EMAILS = ['tamimex7@gmail.com', 'chatwithtamim@gmail.com'] as const;
export const ADMIN_EMAIL = ADMIN_EMAILS[0];

export function isAuthorizedAdminEmail(email?: string | null): boolean {
  if (!email) return false;
  const clean = email.trim().toLowerCase();
  return (ADMIN_EMAILS as readonly string[]).includes(clean);
}

export const firebaseConfig = {
  apiKey: 'AIzaSyCcFhEhMfSBE66j8aTzxiJuoxXQVfQkc_c',
  authDomain: 'tamim-iq.firebaseapp.com',
  databaseURL: 'https://tamim-iq-default-rtdb.firebaseio.com',
  projectId: 'tamim-iq',
  storageBucket: 'tamim-iq.firebasestorage.app',
  messagingSenderId: '984343825585',
  appId: '1:984343825585:web:9465725ec1dca9074e6690',
  measurementId: 'G-GGJM313F9B',
};

const app = getApps().length > 0 ? getApp() : initializeApp(firebaseConfig);

// Primary real-time operational database (heavy storefront & order traffic)
export const rtdb = getDatabase(app);

// Secondary lightweight Firestore instance (used only for optional light invoice/settings archive)
export const db = getFirestore(app);
export const auth = getAuth(app);
export const googleProvider = new GoogleAuthProvider();
googleProvider.setCustomParameters({ prompt: 'select_account' });

export enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

export interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId?: string | null;
    email?: string | null;
    emailVerified?: boolean | null;
    isAnonymous?: boolean | null;
    tenantId?: string | null;
    providerInfo?: {
      providerId?: string | null;
      email?: string | null;
    }[];
  };
}

let rtdbAvailable = true;

export function isRtdbAvailable(): boolean {
  return rtdbAvailable;
}

export function setRtdbAvailable(available: boolean): void {
  rtdbAvailable = available;
}

export function logDatabaseWarning(
  scope: 'rtdb' | 'firestore',
  error: unknown,
  operationType: OperationType,
  path: string | null
): void {
  const message = error instanceof Error ? error.message : String(error);
  console.warn(`[${scope.toUpperCase()}] (${operationType} ${path ?? ''}): ${message}`);
}
