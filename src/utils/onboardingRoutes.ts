/**
 * Map backend onboarding_step → frontend path (SAD SBA-SAD-2026-006).
 */
import {
  ONBOARDING_STEPS,
  type OnboardingRole,
  type StoredUser,
} from "@/types/onboarding";

export { ONBOARDING_STEPS };
export type { OnboardingRole, StoredUser };

export function normalizeRole(role?: string | null): OnboardingRole {
  const r = String(role || "student").toLowerCase();
  if (r === "teacher" || r === "parent" || r === "student") return r;
  return "student";
}

export function clampOnboardingStep(
  role?: string | null,
  stepNumber?: string | number | null,
): number {
  const r = normalizeRole(role);
  const minStep = r === "parent" ? 1 : 2;
  const parsed = typeof stepNumber === "number" ? stepNumber : parseInt(String(stepNumber ?? ""), 10);
  if (!Number.isFinite(parsed) || Number.isNaN(parsed)) {
    return 2;
  }
  return Math.min(4, Math.max(minStep, parsed));
}

/** @returns {string} path like /onboarding/student?step=2 */
export function getOnboardingPath(
  role?: string | null,
  stepNumber: number = 2,
): string {
  const r = normalizeRole(role);
  const step = clampOnboardingStep(r, stepNumber);
  return `/onboarding/${r}?step=${step}`;
}

/** Map API enum → step number 1–4 */
export function stepNumberFromOnboardingStep(
  onboardingStep?: string | null,
): number {
  switch (String(onboardingStep || "").toLowerCase()) {
    case ONBOARDING_STEPS.PENDING_OTP:
      return 1;
    case ONBOARDING_STEPS.STEP_2:
      return 2;
    case ONBOARDING_STEPS.STEP_3:
      return 3;
    case ONBOARDING_STEPS.STEP_4:
    case ONBOARDING_STEPS.COMPLETED:
      return 4;
    default:
      return 2;
  }
}

/**
 * Where to send user after login / OTP / guard.
 */
export function getPostAuthRedirect(user?: StoredUser | null): string {
  if (!user) return "/login";

  if (user.is_superuser === true || user.role === "admin") {
    return "/admin";
  }

  const role = normalizeRole(user.role);
  const step = String(user.onboarding_step || "").toLowerCase();

  // Legacy users with no claim → allow dashboard
  if (!step) {
    return getDashboardPath(role);
  }

  if (step === ONBOARDING_STEPS.COMPLETED) {
    return getDashboardPath(role);
  }

  if (step === ONBOARDING_STEPS.PENDING_OTP) {
    return "/verify-code";
  }

  return getOnboardingPath(role, stepNumberFromOnboardingStep(step));
}

export function getDashboardPath(role?: string | null): string {
  switch (normalizeRole(role)) {
    case "teacher":
      return "/teacher-dashboard";
    case "parent":
      return "/parent-dashboard/home";
    default:
      return "/student-dashboard/";
  }
}

export function isOnboardingComplete(user?: StoredUser | null): boolean {
  if (!user) return false;
  const step = String(user.onboarding_step || "").toLowerCase();
  // Missing claim = legacy session, treat as complete for guard
  if (!step) return true;
  return step === ONBOARDING_STEPS.COMPLETED;
}

export const TEACHER_MIN_HOURLY_RATE_KES = 500;
export const TEACHER_MAX_HOURLY_RATE_KES = 2000;

export function calculateTeacherPayout(hourlyRate: number) {
  const gross = Math.max(0, Number(hourlyRate) || 0);
  const platformFeeKes = Math.round(gross * 0.3 * 100) / 100;
  const teacherNetKes = Math.round((gross - platformFeeKes) * 100) / 100;
  return { gross, platformFeeKes, teacherNetKes };
}

export function readStoredUser(): StoredUser | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = localStorage.getItem("userInfo");
    if (!raw) return null;
    return JSON.parse(raw);
  } catch {
    return null;
  }
}
