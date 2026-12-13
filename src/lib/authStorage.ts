// src/lib/authStorage.ts
import type { UserInfo } from "@/types/auth";

export type { UserInfo };

let accessToken: string | null = null;
const isBrowser = typeof window !== "undefined";

export const TEACHER_ONBOARDING_STORAGE_KEY = "teacherOnboardingComplete";

export const ONBOARDING_SESSION_STORAGE_KEYS = [
  "teacherKycData",
  "teacherQualificationsData",
  "teacherAccountData",
  "teacherVerifiedEmail",
  "teacherVerifiedPhone",
  "studentOnboardingStep1",
  "studentOnboardingStep2",
  "studentOnboardingStep3",
  "studentAccountData",
  "parentAccountData",
  "parentRegistrationData",
  "parentWardData",
  "parentLearnerData",
  "parentCurriculumData",
  "pendingRegistration",
  "pendingGoogleAuth",
  "sb_nav_state",
  "userRegistered",
  "userRole",
] as const;

export interface SanitizedTeacherOnboardingMarker {
  completedAt: string;
  status: "pending_verification";
}

export function buildSanitizedTeacherOnboardingMarker(
  completedAt: string = new Date().toISOString(),
): SanitizedTeacherOnboardingMarker {
  return {
    completedAt,
    status: "pending_verification",
  };
}

export function clearTeacherOnboardingSessionData(): void {
  if (!isBrowser) return;
  sessionStorage.removeItem("pendingRegistration");
  sessionStorage.removeItem("teacherKycData");
  sessionStorage.removeItem("teacherQualificationsData");
  sessionStorage.removeItem("teacherAccountData");
  sessionStorage.removeItem("teacherVerifiedEmail");
  sessionStorage.removeItem("teacherVerifiedPhone");
}

export const authStorage = {
  setTokens(access: string | null, refresh: string | null): void {
    accessToken = access || null;

    if (!isBrowser) return;

    if (refresh) {
      sessionStorage.setItem("refresh_token", refresh);
    } else {
      sessionStorage.removeItem("refresh_token");
    }

    // Clean up any leftover localStorage tokens so old code cannot resurrect them
    localStorage.removeItem("access_token");
    localStorage.removeItem("refresh_token");
  },

  getAccessToken(): string | null {
    return accessToken;
  },

  getRefreshToken(): string | null {
    if (!isBrowser) return null;
    return sessionStorage.getItem("refresh_token");
  },

  // --- User Info Helpers ---
  getUserInfo(): UserInfo | null {
    if (!isBrowser) return null;
    try {
      const info = localStorage.getItem("userInfo");
      return info ? JSON.parse(info) : null;
    } catch {
      return null;
    }
  },

  getUser(): UserInfo | null {
    return this.getUserInfo();
  },

  setUserInfo(info: UserInfo | null): void {
    if (!isBrowser) return;
    if (info) {
      localStorage.setItem("userInfo", JSON.stringify(info));
    } else {
      localStorage.removeItem("userInfo");
    }
  },

  setUser(info: UserInfo | null): void {
    this.setUserInfo(info);
  },

  // Complete cleanup on logout or auth failure
  clearTokens(): void {
    accessToken = null;
    if (!isBrowser) return;
    sessionStorage.removeItem("refresh_token");
    for (const key of ONBOARDING_SESSION_STORAGE_KEYS) {
      sessionStorage.removeItem(key);
    }
    localStorage.removeItem("access_token");
    localStorage.removeItem("refresh_token");
    localStorage.removeItem("userInfo");
    localStorage.removeItem(TEACHER_ONBOARDING_STORAGE_KEY);
  },

  isAuthenticated(): boolean {
    return Boolean(accessToken);
  },

  hasStoredSession(): boolean {
    if (!isBrowser) return false;
    return Boolean(sessionStorage.getItem("refresh_token"));
  },
};

export default authStorage;
