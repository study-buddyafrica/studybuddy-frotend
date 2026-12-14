import type { UserInfo } from "./auth";

export const ONBOARDING_STEPS = {
  PENDING_OTP: "pending_otp",
  STEP_2: "step_2_profile",
  STEP_3: "step_3_academic_kyc",
  STEP_4: "step_4_launch",
  COMPLETED: "completed",
} as const;

export type OnboardingStep = (typeof ONBOARDING_STEPS)[keyof typeof ONBOARDING_STEPS];

export type OnboardingRole = "student" | "teacher" | "parent";

export type CurriculumType = "CBC" | "8_4_4" | "IGCSE" | "OTHER";
export type RelationshipType = "Father" | "Mother" | "Sponsor" | "Guardian";

export interface StoredUser extends UserInfo {
  onboarding_step?: string;
  is_superuser?: boolean;
}

export interface StudentStep2Payload {
  curriculum_type: CurriculumType;
  education_level_id: string | number | null;
  grade_id: string | number | null;
  school_name: string;
  gender: string;
}

export interface StudentStep3Payload {
  target_subjects: string[] | unknown[];
  primary_learning_goal: string;
  parent_phone_number: string;
}

export interface ParentStep2Payload {
  relationship_type: RelationshipType;
  child_identifier: string;
}

export interface ParentStep3Payload {
  mpesa_billing_phone: string;
  weekly_spend_limit_kes: string;
  notification_preferences: Record<string, boolean>;
}

export interface UserDashboardData {
  ok: boolean;
  user: UserInfo | null;
  profile: {
    curriculum_type: string;
    grade_name: string;
    school_name: string;
    gender: string;
    target_subjects: string[] | unknown[];
    primary_learning_goal: string;
    target_exam_year: string | number | null;
    study_pace: string;
    linked_children: unknown[];
    is_verified?: boolean;
    kyc_status?: string;
    hourly_rate_kes?: number | string;
    subjects?: string[] | unknown[];
    curriculums_taught?: string[] | unknown[];
    [key: string]: unknown;
  } | null;
  wallet: {
    balance: string;
    currency: string;
  };
  role: string | null;
  onboarding_step: string | null;
  is_complete: boolean;
  raw: unknown;
  error?: unknown;
}
