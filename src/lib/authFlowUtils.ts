import { getOnboardingPath, getPostAuthRedirect, normalizeRole, type OnboardingRole, type StoredUser } from "@/utils/onboardingRoutes";
import type { DecodedToken } from "@/types/auth";

export interface PendingRegistration {
  email: string;
  password: string;
  username?: string;
  first_name: string;
  last_name: string;
  role: OnboardingRole;
}

export interface PendingGoogleAuth {
  idToken: string;
  email?: string | null;
  first_name?: string;
  last_name?: string;
}

export interface AuthNavState {
  email?: string;
  role?: string;
  type?: string;
  isPasswordReset?: boolean;
}

const STORAGE_KEYS = {
  pendingRegistration: "pendingRegistration",
  pendingGoogleAuth: "pendingGoogleAuth",
  navState: "sb_nav_state",
} as const;

function getSessionStorage(): Storage | null {
  if (typeof window === "undefined") return null;
  try {
    return window.sessionStorage;
  } catch {
    return null;
  }
}

function readSessionJson<T>(key: string): T | null {
  const storage = getSessionStorage();
  if (!storage) return null;
  try {
    const raw = storage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : null;
  } catch {
    return null;
  }
}

function writeSessionJson(key: string, value: unknown): void {
  const storage = getSessionStorage();
  if (!storage) return;
  try {
    storage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore storage quota / privacy mode errors
  }
}

function removeSessionKey(key: string): void {
  const storage = getSessionStorage();
  if (!storage) return;
  try {
    storage.removeItem(key);
  } catch {
    // Ignore storage errors
  }
}

export const authSessionState = {
  getPendingRegistration: (): PendingRegistration | null =>
    readSessionJson<PendingRegistration>(STORAGE_KEYS.pendingRegistration),
  setPendingRegistration: (payload: PendingRegistration): void =>
    writeSessionJson(STORAGE_KEYS.pendingRegistration, payload),
  clearPendingRegistration: (): void =>
    removeSessionKey(STORAGE_KEYS.pendingRegistration),

  getPendingGoogleAuth: (): PendingGoogleAuth | null =>
    readSessionJson<PendingGoogleAuth>(STORAGE_KEYS.pendingGoogleAuth),
  setPendingGoogleAuth: (payload: PendingGoogleAuth): void =>
    writeSessionJson(STORAGE_KEYS.pendingGoogleAuth, payload),
  clearPendingGoogleAuth: (): void =>
    removeSessionKey(STORAGE_KEYS.pendingGoogleAuth),

  getNavState: (): AuthNavState | null =>
    readSessionJson<AuthNavState>(STORAGE_KEYS.navState),
  setNavState: (payload: AuthNavState): void =>
    writeSessionJson(STORAGE_KEYS.navState, payload),
  clearNavState: (): void => removeSessionKey(STORAGE_KEYS.navState),
};

/**
 * Strip sensitive token fields before persisting user metadata in localStorage.
 */
export function sanitizeUserInfo<T extends Record<string, any>>(
  userInfo: T,
): Omit<T, "access" | "refresh" | "access_token" | "refresh_token"> {
  const safe = { ...userInfo };
  delete safe.access;
  delete safe.refresh;
  delete safe.access_token;
  delete safe.refresh_token;
  return safe;
}

/**
 * Build a StoredUser object from a decoded JWT payload.
 */
export function buildUserFromDecodedToken(
  decoded: (Omit<DecodedToken, "is_superuser"> & {
    is_superuser?: boolean | string | number;
    first_name?: string;
    last_name?: string;
    onboarding_step?: string;
  }) | null,
): StoredUser | null {
  if (!decoded) return null;
  const rawIsSuperUser: unknown = decoded.is_superuser;
  const isSuperUser =
    rawIsSuperUser === true ||
    rawIsSuperUser === "true" ||
    rawIsSuperUser === 1 ||
    String(rawIsSuperUser).toLowerCase() === "true";
  return {
    ...decoded,
    id:
      typeof decoded.user_id === "string" || typeof decoded.user_id === "number"
        ? decoded.user_id
        : undefined,
    first_name: typeof decoded.first_name === "string" ? decoded.first_name : undefined,
    last_name: typeof decoded.last_name === "string" ? decoded.last_name : undefined,
    email: typeof decoded.email === "string" ? decoded.email : undefined,
    role: typeof decoded.role === "string" && decoded.role ? decoded.role : undefined,
    is_superuser: isSuperUser,
    onboarding_step:
      typeof decoded.onboarding_step === "string" ? decoded.onboarding_step : undefined,
  };
}

/**
 * Extract a user-facing error message from DRF/API JSON payloads.
 */
export function extractAuthErrorMessage(
  data: unknown,
  fallback: string = "An unexpected error occurred.",
): string {
  if (!data || typeof data !== "object") return fallback;
  const obj = data as Record<string, unknown>;

  if (typeof obj.detail === "string" && obj.detail.trim()) return obj.detail;
  if (typeof obj.message === "string" && obj.message.trim()) return obj.message;
  if (typeof obj.error === "string" && obj.error.trim()) return obj.error;

  if (Array.isArray(obj.errors) && obj.errors.length > 0) {
    const first = obj.errors[0] as Record<string, unknown> | undefined;
    if (first && typeof first.detail === "string" && first.detail.trim()) {
      return first.detail;
    }
  }

  const fieldErrors = Object.entries(obj)
    .filter(([, val]) => val !== undefined && val !== null)
    .map(([field, errs]) => {
      const errText = Array.isArray(errs) ? errs.join(", ") : String(errs);
      return `${field}: ${errText}`;
    })
    .join(" | ");

  return fieldErrors || fallback;
}

export function validateLoginCredentials(
  email: string,
  password: string,
): { valid: boolean; error?: string } {
  if (!email.trim() || !password) {
    return { valid: false, error: "Email and password are required!" };
  }
  return { valid: true };
}

export interface SignupValidationInput {
  email: string;
  password: string;
  confirmPassword: string;
  firstName: string;
  lastName: string;
  username?: string;
  role?: string;
  passwordStrength: string;
}

export function validateSignupInput(input: SignupValidationInput): {
  valid: boolean;
  error?: string;
  payload?: PendingRegistration;
} {
  const emailTrimmed = input.email.trim();
  const firstNameTrimmed = input.firstName.trim();
  const lastNameTrimmed = input.lastName.trim();

  if (!emailTrimmed || !input.password || !firstNameTrimmed || !lastNameTrimmed) {
    return { valid: false, error: "Please fill in all required fields." };
  }

  if (input.password !== input.confirmPassword) {
    return { valid: false, error: "Passwords do not match." };
  }

  if (input.passwordStrength !== "strong") {
    return {
      valid: false,
      error:
        "Please choose a stronger password that meets all 5 security criteria.",
    };
  }

  const safeRole: OnboardingRole = normalizeRole(input.role);

  return {
    valid: true,
    payload: {
      email: emailTrimmed,
      password: input.password,
      username: input.username?.trim() || undefined,
      first_name: firstNameTrimmed,
      last_name: lastNameTrimmed,
      role: safeRole,
    },
  };
}

export function isValidOtpCode(code: string): boolean {
  return /^\d{6}$/.test(code.trim());
}

export function validatePasswordResetInput(
  email: string,
  code: string,
  newPassword: string,
  confirmPassword: string,
): { valid: boolean; error?: string } {
  if (!email.trim() || !code.trim()) {
    return {
      valid: false,
      error:
        "Missing email or verification code. Please restart password reset.",
    };
  }
  if (!newPassword || newPassword.length < 8) {
    return {
      valid: false,
      error: "Password must be at least 8 characters long.",
    };
  }
  if (newPassword !== confirmPassword) {
    return { valid: false, error: "Passwords do not match." };
  }
  return { valid: true };
}

export function resolvePostLoginRedirect(userInfo: StoredUser): {
  path: string | null;
  error?: string;
} {
  const path = getPostAuthRedirect(userInfo);
  if (path === "/login") {
    return {
      path: null,
      error: `Unexpected role: ${userInfo.role || "unknown"}`,
    };
  }
  return { path };
}

export interface PostOtpRegistrationDeps {
  registerUser: (payload: PendingRegistration) => Promise<{ ok: boolean; error?: string }>;
  loginWithPassword: (email: string, password: string) => Promise<{ ok: boolean; error?: string }>;
}

export async function completePostOtpRegistration(
  pendingReg: PendingRegistration,
  fallbackEmail: string,
  fallbackRole: string,
  deps: PostOtpRegistrationDeps,
): Promise<{ ok: true; redirectPath: string } | { ok: false; error: string }> {
  const safeRole = normalizeRole(pendingReg.role || fallbackRole);
  const email = pendingReg.email || fallbackEmail;
  const regRes = await deps.registerUser({
    ...pendingReg,
    email,
    role: safeRole,
  });
  if (!regRes.ok) {
    return {
      ok: false,
      error: regRes.error || "Account registration failed after verification.",
    };
  }

  const loginRes = await deps.loginWithPassword(email, pendingReg.password);
  if (!loginRes.ok) {
    return {
      ok: false,
      error:
        loginRes.error ||
        "Your email was verified and account was created, but automatic sign-in failed. Please sign in to continue.",
    };
  }

  authSessionState.clearPendingRegistration();
  authSessionState.clearNavState();

  return {
    ok: true,
    redirectPath: getOnboardingPath(safeRole, 2),
  };
}
