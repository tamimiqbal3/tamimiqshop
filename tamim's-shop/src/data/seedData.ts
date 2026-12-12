import type {
  ClientItem,
  ContactMessage,
  Coupon,
  Course,
  Enrollment,
  PaymentSettings,
  ReviewItem,
  ShowreelFrame,
  StudentUser,
} from '../types/shop';

import tamimProfileImg from '../assets/images/tamim_profile.webp';
import tamimPortraitFallbackImg from '../assets/images/tamim_portrait_01_1796999241892.webp';
import momentAiImg from '../assets/images/moment_ai_research_1797000533282.webp';
import momentDesignImg from '../assets/images/moment_design_workspace_1797000535233.webp';
import momentTeachingImg from '../assets/images/moment_teaching_studio_1797000535151.webp';
import courseAiImg from '../assets/images/course_ai_engineering_1796999243463.webp';
import courseWebImg from '../assets/images/course_web_fullstack_1796999244080.webp';
import courseDesignImg from '../assets/images/course_design_office_1796999245550.webp';

export const USER_PROFILE_PHOTO = tamimProfileImg;

export const ASSET_IMAGES = {
  portrait01: tamimProfileImg,
  portraitFallback: tamimPortraitFallbackImg,
  moment04: momentAiImg,
  moment05: momentDesignImg,
  moment06: momentTeachingImg,
  courseAi: courseAiImg,
  courseWeb: courseWebImg,
  courseDesign: courseDesignImg,
};

const LEGACY_IMAGE_MAP: Record<string, string> = {
  'https://raw.githubusercontent.com/tamimiqbal3/tamimiqshop/refs/heads/main/profile.jpg':
    tamimProfileImg,
  '/src/assets/images/tamim_portrait_01_1796999241892.jpg': tamimPortraitFallbackImg,
  '/src/assets/images/tamim_portrait_01_1796999241892.webp': tamimPortraitFallbackImg,
  '/src/assets/images/moment_ai_research_1797000533282.jpg': momentAiImg,
  '/src/assets/images/moment_ai_research_1797000533282.webp': momentAiImg,
  '/src/assets/images/moment_design_workspace_1797000535233.jpg': momentDesignImg,
  '/src/assets/images/moment_design_workspace_1797000535233.webp': momentDesignImg,
  '/src/assets/images/moment_teaching_studio_1797000535151.jpg': momentTeachingImg,
  '/src/assets/images/moment_teaching_studio_1797000535151.webp': momentTeachingImg,
  '/src/assets/images/course_ai_engineering_1796999243463.jpg': courseAiImg,
  '/src/assets/images/course_ai_engineering_1796999243463.webp': courseAiImg,
  '/src/assets/images/course_web_fullstack_1796999244080.jpg': courseWebImg,
  '/src/assets/images/course_web_fullstack_1796999244080.webp': courseWebImg,
  '/src/assets/images/course_design_office_1796999245550.jpg': courseDesignImg,
  '/src/assets/images/course_design_office_1796999245550.webp': courseDesignImg,
};

export function resolveImageUrl(url?: string | null, fallback = ''): string {
  const trimmed = url?.trim();
  if (!trimmed) return fallback;
  return LEGACY_IMAGE_MAP[trimmed] ?? trimmed;
}

export const INITIAL_SHOWREEL_FRAMES: ShowreelFrame[] = [];

export const INITIAL_COURSES: Course[] = [];

export const INITIAL_COUPONS: Coupon[] = [];

export const INITIAL_STUDENTS: StudentUser[] = [];

export const INITIAL_ENROLLMENTS: Enrollment[] = [];

export const INITIAL_CLIENTS: ClientItem[] = [];

export const INITIAL_REVIEWS: ReviewItem[] = [];

export const INITIAL_MESSAGES: ContactMessage[] = [];

export const INITIAL_PAYMENT_SETTINGS: PaymentSettings = {
  bkashNumber: '01577390771',
  nagadNumber: '01577390771',
  rocketNumber: '01577390771',
  accountType: 'Personal',
  adminPassword: 'tamim2026',
  heroPortraitUrl: ASSET_IMAGES.portrait01,
  signatureName: 'MD. Tamim Iqbal',
  enableFirestoreArchive: false,
};
