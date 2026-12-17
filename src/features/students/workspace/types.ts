/**
 * SBA-DEL-2026-007 Phase 2 — Student Dashboard backend contracts (PR #91 on develop).
 * Every type here mirrors a verified DRF serializer/view response; nothing is invented.
 */

export interface StudentUser {
  id?: string | number;
  email?: string;
  first_name?: string;
  last_name?: string;
  username?: string;
  role?: string;
  account_confirmed?: boolean;
}

export interface StudentProfileSummary {
  id: string;
  birth_date?: string | null;
  gender?: string | null;
  parent_phone_number?: string | null;
  curriculum_type?: string | null;
  target_subjects?: unknown[] | null;
  primary_learning_goal?: string | null;
  profile_picture?: string | null;
  grade?: { id: string; level: string } | null;
  education_level?: { id: string; name: string } | null;
  school?: { id: string; name: string; city?: string; country?: string } | null;
}

export interface StudentMeResponse {
  user: StudentUser;
  profile: StudentProfileSummary;
  wallet: { id: string; balance: string; currency: string; account_type: string } | null;
  subjects: string[];
  courses: Array<{
    id: string;
    title: string;
    subject: string | null;
    grade: string | null;
    teacher: string | null;
    is_active: boolean;
  }>;
}

export type BookingStatus =
  | "pending"
  | "accepted"
  | "confirmed"
  | "declined"
  | "cancelled"
  | "completed"
  | string;

export interface SessionBooking {
  id: string;
  teacher_name?: string;
  student_name?: string;
  course?: string | null;
  course_title?: string;
  subject?: string | null;
  subject_name?: string;
  education_level_name?: string;
  notes?: string | null;
  scheduled_start: string;
  scheduled_end?: string | null;
  proposed_start?: string | null;
  proposed_end?: string | null;
  decline_reason?: string | null;
  status: BookingStatus;
  is_allowed?: boolean;
  attended?: boolean;
  cost?: string | number;
  hourly_rate?: string | null;
  total_amount?: string | number;
  escrow_status?: string;
  live_session_id?: string | null;
  settlement_status?: string | null;
}

export interface TransactionRecord {
  id: number | string;
  transaction_type: string;
  amount: string;
  currency: string;
  status: string;
  reference: string;
  description?: string;
  created_at: string;
}

export interface WalletData {
  id?: string;
  balance: string;
  available_balance?: string;
  held_escrow_balance?: string;
  currency?: string;
  account_type?: string;
  recent_transactions?: TransactionRecord[];
}

export interface TeacherSubject {
  id: string | number;
  name: string;
}

export interface TeacherListItem {
  id: string;
  full_name?: string | null;
  bio?: string | null;
  hourly_rate?: string | number | null;
  subjects?: Array<TeacherSubject | string>;
  is_verified?: boolean;
  profile_picture?: string | null;
  grade?: string[];
  experience?: number;
  curriculums_taught?: unknown[] | string[];
  average_rating?: number | null;
  rating_count?: number;
  school?: {
    id?: string | number;
    name?: string;
    city?: string;
    country?: string;
  } | null;
}

export interface SubjectOption {
  id: string | number;
  name: string;
}

export interface StudentPerformance {
  student_id?: string;
  lessons_completed: number;
  total_study_time_hours: number;
  avg_teacher_rating: number;
  subject_performance: Array<{ subject: string; completed_lessons: number }>;
}

export interface CompletedLesson {
  id: string;
  course?: string | null;
  subject?: string | null;
  teacher?: string | null;
  scheduled_start?: string | null;
  scheduled_end?: string | null;
  duration_hours?: number;
  status?: string;
}

export interface CompletedLessonsResponse {
  completed_lessons: CompletedLesson[];
  total: number;
}

export interface StudentProfileRecord {
  profile_picture?: string | null;
  birth_date?: string | null;
  contact_name?: string | null;
  guardian_contact?: string | null;
  grade?: string | null;
  grade_id?: string | null;
  education_level?: string | null;
  education_level_id?: string | null;
  education_level_name?: string | null;
  school?: string | null;
  school_id?: string | null;
  curriculum_type?: string | null;
  target_subjects?: unknown[] | null;
  primary_learning_goal?: string | null;
  parent_phone_number?: string | null;
  gender?: string | null;
  id_number?: string | null;
}

export interface CreateSessionRequestPayload {
  teacher_id: string;
  scheduled_start: string;
  duration_hours: number;
  subject?: string;
  notes?: string;
}

export interface DepositInitiation {
  checkout_url?: string;
  tracking_id?: string;
  transaction_id?: string;
  amount?: number;
  fee?: number;
  total_charged?: number;
}
