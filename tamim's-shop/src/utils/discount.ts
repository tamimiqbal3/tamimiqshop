import type { Course } from '../types/shop';

export interface CourseDiscountInfo {
  hasDiscount: boolean;
  percent: number;
  effectivePrice: number;
  originalPrice: number;
  expiresAt?: string;
}

export function getTodayIsoDate(): string {
  return new Date().toISOString().slice(0, 10);
}

export function getCourseDiscountInfo(course: Course): CourseDiscountInfo {
  const today = getTodayIsoDate();
  const baseOriginal = Math.max(course.originalPrice || 0, course.price || 0);
  const expiresAt = course.discountExpiresAt?.trim() || undefined;
  const isExpired = Boolean(expiresAt && expiresAt < today);

  if (isExpired) {
    return {
      hasDiscount: false,
      percent: 0,
      effectivePrice: baseOriginal,
      originalPrice: baseOriginal,
      expiresAt,
    };
  }

  if (typeof course.discountPercent === 'number' && course.discountPercent > 0) {
    const clampedPercent = Math.min(95, Math.max(1, Math.round(course.discountPercent)));
    const effective = Math.max(0, Math.round(baseOriginal * (1 - clampedPercent / 100)));
    return {
      hasDiscount: true,
      percent: clampedPercent,
      effectivePrice: effective,
      originalPrice: baseOriginal,
      expiresAt,
    };
  }

  if (course.originalPrice > course.price && course.originalPrice > 0) {
    const computedPercent = Math.max(
      1,
      Math.round(((course.originalPrice - course.price) / course.originalPrice) * 100)
    );
    return {
      hasDiscount: true,
      percent: computedPercent,
      effectivePrice: course.price,
      originalPrice: course.originalPrice,
      expiresAt,
    };
  }

  return {
    hasDiscount: false,
    percent: 0,
    effectivePrice: course.price,
    originalPrice: course.originalPrice || course.price,
    expiresAt: undefined,
  };
}

export interface PasswordStrengthResult {
  valid: boolean;
  checks: {
    minLength: boolean;
    hasUpper: boolean;
    hasLower: boolean;
    hasSpecial: boolean;
  };
  error: string | null;
}

export function validateStrongPassword(password: string): PasswordStrengthResult {
  const checks = {
    minLength: password.length >= 8,
    hasUpper: /[A-Z]/.test(password),
    hasLower: /[a-z]/.test(password),
    hasSpecial: /[^A-Za-z0-9]/.test(password),
  };

  const valid =
    checks.minLength && checks.hasUpper && checks.hasLower && checks.hasSpecial;

  let error: string | null = null;
  if (!checks.minLength) {
    error = 'Password must be at least 8 characters long.';
  } else if (!checks.hasUpper) {
    error = 'Password must include at least one uppercase letter (A-Z).';
  } else if (!checks.hasLower) {
    error = 'Password must include at least one lowercase letter (a-z).';
  } else if (!checks.hasSpecial) {
    error = 'Password must include at least one special character (!@#$%^&*).';
  }

  return { valid, checks, error };
}
