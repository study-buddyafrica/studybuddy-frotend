import type {
  SessionBooking as SharedBooking,
  TransactionRecord as SharedTransaction,
  WalletData as SharedWallet,
} from "@/features/students/workspace/types";

/** PR #91 booking and wallet shapes are identical for teacher and student views. */
export type SessionBooking = SharedBooking;
export type TransactionRecord = SharedTransaction;
export interface WalletData extends SharedWallet {
  pending_escrow_balance?: string;
  teacher_pending_net_70?: string;
}

export interface TeacherUser {
  id?: string | number;
  email?: string;
  first_name?: string;
  last_name?: string;
  username?: string;
  role?: string;
  account_confirmed?: boolean;
}

export interface TeacherSubjectRef {
  id: string;
  name: string;
}

export interface TeacherGradeRef {
  id: string;
  level: string;
}

export interface TeacherMeProfile {
  id: string;
  is_verified?: boolean;
  verification_status?: string;
  bio?: string | null;
  phone?: string | null;
  experience?: number;
  hourly_rate?: string | number | null;
  teacher_license_number?: string | null;
  tsc_number?: string | null;
  highest_qualification?: string | null;
  institution_attended?: string | null;
  curriculums_taught?: unknown[] | null;
  paystack_recipient_code?: string | null;
  profile_picture?: string | null;
  has_teacher_license_certificate?: boolean;
  has_academic_certificate?: boolean;
  has_national_identity_card?: boolean;
  education_level?: { id: string; name: string } | null;
  school?: { id: string; name?: string; city?: string; country?: string } | null;
  subjects?: TeacherSubjectRef[];
  grades?: TeacherGradeRef[];
}

export interface TeacherCourse {
  id: string;
  title: string;
  subject?: string | null;
  grade?: string | null;
  education_level?: string | null;
  price?: string;
  currency?: string;
  is_active?: boolean;
  enrollments_count?: number;
}

export interface TeacherMeResponse {
  user: TeacherUser;
  profile: TeacherMeProfile;
  wallet: { id: string; balance: string; currency: string; account_type: string } | null;
  courses: TeacherCourse[];
}

export interface TeacherProfileRecord {
  bio?: string | null;
  phone?: string | null;
  hourly_rate?: string | number | null;
  subjects?: Array<string | TeacherSubjectRef> | null;
  grade?: Array<string | TeacherGradeRef> | null;
  education_level?: string | null;
  experience?: number;
  profile_picture?: string | null;
  teacher_license_number?: string | null;
  tsc_number?: string | null;
  highest_qualification?: string | null;
  institution_attended?: string | null;
  curriculums_taught?: unknown[] | null;
  birth_date?: string | null;
  gender?: string | null;
  school?: string | null;
  national_identity_number?: string | null;
  paystack_recipient_code?: string | null;
  verification_status?: string | null;
}

export interface AvailabilitySlot {
  id: string;
  teacher?: string;
  teacher_name?: string;
  date: string;
  end_date?: string | null;
  is_blocked?: boolean;
}

export interface CalendarEventRecord {
  id: string;
  title: string;
  start_datetime: string;
  end_datetime: string;
  event_type?: string;
  status?: string;
  reference_id?: string | null;
}

export interface TeacherVideo {
  id: string;
  type: "topic" | "subtopic" | string;
  title: string;
  content_file?: string | null;
  course_id: string;
  course_title: string;
  created_at: string;
}

export interface CourseOption {
  id: string;
  title: string;
  subject?: string | null;
  grade?: string | null;
  is_active?: boolean;
}

export interface SubjectOption {
  id: string | number;
  name: string;
}

export interface TeacherRatingSummary {
  teacher_id?: string;
  average_rating?: number | null;
  rating_count?: number;
}

export interface ReviewActionPayload {
  action: "accept" | "decline" | "suggest_time";
  reason?: string;
  proposed_start?: string;
  proposed_end?: string;
}

export interface WithdrawPayload {
  amount: string;
  mpesa_phone?: string;
}

export interface WithdrawResponse {
  success?: boolean;
  message?: string;
  transaction_id?: string;
  withdrawal_id?: string;
  status?: string;
  requested_amount?: number;
  system_cut?: number;
  payout_amount?: number;
  mpesa_phone?: string | null;
  payout_channel?: string;
}
