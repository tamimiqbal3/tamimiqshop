export type PaymentMethod = 'bkash' | 'nagad' | 'rocket';

export type EnrollmentStatus = 'pending' | 'approved' | 'rejected';

export type CourseLevel = 'Beginner' | 'Intermediate' | 'Advanced';

export type CourseCategory =
  | 'AI & Research'
  | 'Web Development'
  | 'Design & Creative'
  | 'Office Productivity'
  | 'Academic STEM';

export type ShopItemType = 'course' | 'product';

export interface CourseLesson {
  id: string;
  title: string;
  youtubeUrl: string;
  duration: string;
  notes: string;
}

export interface Course {
  id: string;
  itemType?: ShopItemType;
  title: string;
  slug: string;
  category: CourseCategory | string;
  shortDescription: string;
  fullDescription: string;
  price: number;
  originalPrice: number;
  discountPercent?: number;
  discountExpiresAt?: string;
  thumbnail: string;
  level: CourseLevel;
  instructor: string;
  highlights: string[];
  lessons: CourseLesson[];
  isPublished: boolean;
  createdAt: string;
}

export type CouponScope = 'all' | 'courses' | 'products' | 'specific';

export interface Coupon {
  id: string;
  code: string;
  discountType: 'percent' | 'fixed';
  discountValue: number;
  scope?: CouponScope;
  targetCourseId?: string;
  maxUses: number;
  usedCount: number;
  expiryDate: string;
  isActive: boolean;
  description: string;
}

export interface StudentUser {
  id: string;
  uid?: string;
  membershipId: string;
  name: string;
  email: string;
  phone: string;
  dateOfBirth?: string;
  city?: string;
  location?: string;
  country?: string;
  institution?: string;
  bio?: string;
  preferredWallet?: PaymentMethod;
  password?: string;
  createdAt: string;
}

export interface Enrollment {
  id: string;
  studentId: string;
  studentName: string;
  studentEmail: string;
  studentPhone: string;
  studentCountry?: string;
  studentCity?: string;
  studentLocation?: string;
  courseId: string;
  courseTitle: string;
  courseThumbnail?: string;
  itemType?: ShopItemType;
  originalAmount: number;
  discountAmount: number;
  finalAmount: number;
  couponCode: string | null;
  paymentMethod: PaymentMethod;
  senderNumber: string;
  trxId: string;
  status: EnrollmentStatus;
  rejectionNote?: string;
  completedLessonIds: string[];
  createdAt: string;
}

export interface ClientItem {
  id: string;
  name: string;
  organization: string;
  sector: string;
  projectTitle: string;
  year: string;
  outcome: string;
  logoUrl?: string;
}

export interface ReviewItem {
  id: string;
  authorName: string;
  authorRole: string;
  organization: string;
  courseId?: string;
  courseTitle: string;
  rating: number;
  comment: string;
  isApproved: boolean;
  createdAt: string;
}

export interface ContactMessage {
  id: string;
  type: 'inquiry' | 'coffee';
  name: string;
  email: string;
  subject: string;
  message: string;
  amount?: number;
  paymentMethod?: PaymentMethod;
  trxId?: string;
  isRead: boolean;
  createdAt: string;
}

export interface PaymentSettings {
  bkashNumber: string;
  nagadNumber: string;
  rocketNumber: string;
  accountType: 'Personal' | 'Merchant';
  adminPassword: string;
  heroPortraitUrl?: string;
  signatureName?: string;
  signatureImageUrl?: string;
  enableFirestoreArchive?: boolean;
}

export interface ShowreelFrame {
  id: string;
  indexLabel: string;
  title: string;
  caption: string;
  category: string;
  imageUrl?: string;
  visualPreset?: 'ai-lab' | 'design-grid' | 'stem-stage' | 'rajshahi-studio';
}

export type AppView =
  | 'home'
  | 'courses'
  | 'products'
  | 'course-detail'
  | 'checkout'
  | 'reviews'
  | 'contact'
  | 'login'
  | 'student-dashboard'
  | 'classroom'
  | 'admin-dashboard'
  | 'privacy-policy';

export interface LiveVisitor {
  id: string;
  pageView: AppView;
  pageLabel: string;
  pagePath: string;
  visitorName: string;
  visitorEmail?: string;
  isAdmin?: boolean;
  deviceType: 'Mobile' | 'Desktop';
  lastSeen: number;
}
