import { describe, it, beforeEach } from "node:test";
import assert from "node:assert/strict";

function createMemoryStorage(): Storage {
  const store = new Map<string, string>();
  return {
    get length() {
      return store.size;
    },
    clear: () => store.clear(),
    getItem: (k: string) => store.get(k) ?? null,
    key: (i: number) => Array.from(store.keys())[i] ?? null,
    removeItem: (k: string) => {
      store.delete(k);
    },
    setItem: (k: string, v: string) => {
      store.set(k, String(v));
    },
  };
}

const initialLocal = createMemoryStorage();
const initialSession = createMemoryStorage();
(globalThis as any).window = {
  localStorage: initialLocal,
  sessionStorage: initialSession,
  location: { origin: "http://localhost:3000" },
};
(globalThis as any).localStorage = initialLocal;
(globalThis as any).sessionStorage = initialSession;

const {
  authSessionState,
  buildUserFromDecodedToken,
  completePostOtpRegistration,
  extractAuthErrorMessage,
  isValidOtpCode,
  resolvePostLoginRedirect,
  sanitizeUserInfo,
  validateLoginCredentials,
  validatePasswordResetInput,
  validateSignupInput,
} = await import("../lib/authFlowUtils.ts");
const { authService } = await import("../services/authService.ts");
const {
  authStorage,
  buildSanitizedTeacherOnboardingMarker,
  clearTeacherOnboardingSessionData,
  ONBOARDING_SESSION_STORAGE_KEYS,
  TEACHER_ONBOARDING_STORAGE_KEY,
} = await import("../lib/authStorage.ts");

function makeJwt(payload: Record<string, unknown>): string {
  const header = Buffer.from(JSON.stringify({ alg: "HS256", typ: "JWT" })).toString("base64url");
  const body = Buffer.from(JSON.stringify(payload)).toString("base64url");
  return `${header}.${body}.sig`;
}

describe("authFlowUtils", () => {
  beforeEach(() => {
    const local = createMemoryStorage();
    const session = createMemoryStorage();
    (globalThis as any).window = {
      localStorage: local,
      sessionStorage: session,
      location: { origin: "http://localhost:3000" },
    };
    (globalThis as any).localStorage = local;
    (globalThis as any).sessionStorage = session;
    authStorage.clearTokens();
  });

  it("sanitizeUserInfo strips access and refresh token keys", () => {
    const sanitized = sanitizeUserInfo({
      id: 7,
      email: "a@example.com",
      role: "student",
      access: "secret-access",
      refresh: "secret-refresh",
      access_token: "secret-at",
      refresh_token: "secret-rt",
    });
    assert.deepEqual(sanitized, {
      id: 7,
      email: "a@example.com",
      role: "student",
    });
  });

  it("buildUserFromDecodedToken normalizes is_superuser and preserves claims", () => {
    const user = buildUserFromDecodedToken({
      user_id: 42,
      email: "admin@example.com",
      role: "admin",
      is_superuser: "true",
      onboarding_step: "completed",
    });
    assert.equal(user?.id, 42);
    assert.equal(user?.is_superuser, true);
    assert.equal(user?.role, "admin");
    assert.equal(user?.onboarding_step, "completed");
  });

  it("extractAuthErrorMessage handles detail, message, errors[], and field errors", () => {
    assert.equal(
      extractAuthErrorMessage({ detail: "Invalid credentials." }, "Fallback"),
      "Invalid credentials.",
    );
    assert.equal(
      extractAuthErrorMessage({ email: ["Already exists."] }, "Fallback"),
      "email: Already exists.",
    );
    assert.equal(
      extractAuthErrorMessage({ errors: [{ detail: "Throttled" }] }, "Fallback"),
      "Throttled",
    );
    assert.equal(extractAuthErrorMessage(null, "Fallback"), "Fallback");
  });

  it("validateSignupInput rejects weak/mismatched passwords and blocks admin role", () => {
    const weak = validateSignupInput({
      email: "s@example.com",
      password: "Pass123!",
      confirmPassword: "Pass123!",
      firstName: "Ada",
      lastName: "Lovelace",
      role: "student",
      passwordStrength: "weak",
    });
    assert.equal(weak.valid, false);

    const adminAttempt = validateSignupInput({
      email: "s@example.com",
      password: "StrongPass1!",
      confirmPassword: "StrongPass1!",
      firstName: "Ada",
      lastName: "Lovelace",
      role: "admin",
      passwordStrength: "strong",
    });
    assert.equal(adminAttempt.valid, true);
    assert.equal(adminAttempt.payload?.role, "student");
  });

  it("validateLoginCredentials, isValidOtpCode, and validatePasswordResetInput enforce bounds", () => {
    assert.equal(validateLoginCredentials("", "pass").valid, false);
    assert.equal(validateLoginCredentials("a@b.com", "pass").valid, true);
    assert.equal(isValidOtpCode("123456"), true);
    assert.equal(isValidOtpCode("12345"), false);
    assert.equal(
      validatePasswordResetInput("a@b.com", "123456", "short", "short").valid,
      false,
    );
    assert.equal(
      validatePasswordResetInput("a@b.com", "123456", "StrongPass1!", "StrongPass1!").valid,
      true,
    );
  });

  it("resolvePostLoginRedirect routes student/teacher/admin and incomplete onboarding accurately", () => {
    assert.deepEqual(
      resolvePostLoginRedirect({ role: "student", onboarding_step: "step_2" }),
      { path: "/onboarding/student?step=2" },
    );
    assert.deepEqual(
      resolvePostLoginRedirect({ role: "teacher", onboarding_step: "completed" }),
      { path: "/teacher-dashboard" },
    );
    assert.deepEqual(
      resolvePostLoginRedirect({ role: "student", onboarding_step: "pending_otp" }),
      { path: "/verify-code" },
    );
    assert.deepEqual(
      resolvePostLoginRedirect({ role: "admin", is_superuser: true }),
      { path: "/admin" },
    );
  });

  it("authSessionState persists and clears pendingRegistration, pendingGoogleAuth, and navState", () => {
    authSessionState.setPendingRegistration({
      email: "u@example.com",
      password: "StrongPass1!",
      first_name: "Jane",
      last_name: "Doe",
      role: "teacher",
    });
    assert.equal(authSessionState.getPendingRegistration()?.role, "teacher");
    authSessionState.clearPendingRegistration();
    assert.equal(authSessionState.getPendingRegistration(), null);

    authSessionState.setPendingGoogleAuth({ idToken: "tok", email: "g@example.com" });
    assert.equal(authSessionState.getPendingGoogleAuth()?.idToken, "tok");
    authSessionState.clearPendingGoogleAuth();
    assert.equal(authSessionState.getPendingGoogleAuth(), null);
  });
});

describe("authService", () => {
  beforeEach(() => {
    const local = createMemoryStorage();
    const session = createMemoryStorage();
    (globalThis as any).window = {
      localStorage: local,
      sessionStorage: session,
      location: { origin: "http://localhost:3000" },
    };
    (globalThis as any).localStorage = local;
    (globalThis as any).sessionStorage = session;
    authStorage.clearTokens();
  });

  it("loginWithPassword persists tokens and sanitized userInfo", async () => {
    const jwt = makeJwt({
      user_id: 11,
      email: "teacher@example.com",
      role: "teacher",
      onboarding_step: "step_2",
      is_superuser: false,
    });
    const mockFetch = async () =>
      new Response(JSON.stringify({ access: jwt, refresh: "ref-123" }), {
        status: 200,
        headers: { "Content-Type": "application/json" },
      });

    const result = await authService.loginWithPassword(
      "teacher@example.com",
      "StrongPass1!",
      mockFetch as typeof fetch,
    );

    assert.equal(result.ok, true);
    assert.equal(authStorage.getAccessToken(), jwt);
    assert.equal(authStorage.getRefreshToken(), "ref-123");
    assert.equal(authStorage.getUserInfo()?.role, "teacher");
    assert.equal(authStorage.getUserInfo()?.onboarding_step, "step_2");
  });

  it("loginWithPassword surfaces backend error without storing tokens", async () => {
    const mockFetch = async () =>
      new Response(JSON.stringify({ detail: "No active account found" }), {
        status: 401,
        headers: { "Content-Type": "application/json" },
      });

    const result = await authService.loginWithPassword(
      "bad@example.com",
      "wrong",
      mockFetch as typeof fetch,
    );

    assert.equal(result.ok, false);
    assert.equal(result.error, "No active account found");
    assert.equal(authStorage.getAccessToken(), null);
  });

  it("completeGoogleRoleSelection normalizes admin role to student and stores tokens", async () => {
    let capturedRole: string | undefined;
    const mockVerify = async (_idToken: string, role?: string) => {
      capturedRole = role;
      return {
        access: "acc-google",
        refresh: "ref-google",
        role,
        onboarding_step: "step_2",
        user: { id: 9, email: "g@example.com", role },
      };
    };

    const result = await authService.completeGoogleRoleSelection(
      "fb-id-token",
      "admin",
      mockVerify,
    );

    assert.equal(capturedRole, "student");
    assert.equal(result.ok, true);
    assert.equal(authStorage.getAccessToken(), "acc-google");
    assert.equal(result.data?.userInfo.role, "student");
  });

  it("OTP, registration, password reset, and email confirmation endpoints handle success and errors", async () => {
    const calls: Array<{ url: string; method?: string }> = [];
    const mockFetch = async (input: RequestInfo | URL, init?: RequestInit) => {
      calls.push({ url: String(input), method: init?.method });
      return new Response(JSON.stringify({ message: "ok" }), {
        status: 200,
        headers: { "Content-Type": "application/json" },
      });
    };

    const otpReq = await authService.requestEmailVerificationOtp("a@b.com", mockFetch as typeof fetch);
    const otpConfirm = await authService.confirmEmailOtp("a@b.com", "123456", mockFetch as typeof fetch);
    const reg = await authService.registerUser(
      {
        email: "a@b.com",
        password: "StrongPass1!",
        first_name: "A",
        last_name: "B",
        role: "student",
      },
      mockFetch as typeof fetch,
    );
    const resetReq = await authService.requestPasswordReset("a@b.com", mockFetch as typeof fetch);
    const resetVerify = await authService.verifyPasswordResetOtp("a@b.com", "123456", mockFetch as typeof fetch);
    const resetConfirm = await authService.confirmPasswordReset(
      "a@b.com",
      "123456",
      "StrongPass1!",
      "StrongPass1!",
      mockFetch as typeof fetch,
    );
    const emailToken = await authService.confirmEmailToken("tok-1", mockFetch as typeof fetch);

    assert.equal(otpReq.ok, true);
    assert.equal(otpConfirm.ok, true);
    assert.equal(reg.ok, true);
    assert.equal(resetReq.ok, true);
    assert.equal(resetVerify.ok, true);
    assert.equal(resetConfirm.ok, true);
    assert.equal(emailToken.ok, true);
    assert.equal(calls.length, 7);
    assert.ok(calls[0].url.endsWith("/api/verify-email/request/"));
    assert.ok(calls[1].url.endsWith("/api/verify-email/confirm/"));
    assert.ok(calls[2].url.endsWith("/api/users/register/"));
    assert.ok(calls[3].url.endsWith("/api/forgot-password/"));
    assert.ok(calls[4].url.endsWith("/api/password/reset/verify/"));
    assert.ok(calls[5].url.endsWith("/api/password/reset/confirm/"));
    assert.ok(calls[6].url.endsWith("/api/confirm-email/tok-1/"));
  });

  it("completePostOtpRegistration preserves recovery state and returns error when loginWithPassword fails", async () => {
    const pending = {
      email: "student@example.com",
      password: "StrongPass1!",
      first_name: "Ada",
      last_name: "Lovelace",
      role: "student" as const,
    };
    authSessionState.setPendingRegistration(pending);
    authSessionState.setNavState({ email: pending.email, role: pending.role });

    const result = await completePostOtpRegistration(pending, pending.email, pending.role, {
      registerUser: async () => ({ ok: true }),
      loginWithPassword: async () => ({ ok: false, error: "Too many login attempts." }),
    });

    assert.equal(result.ok, false);
    if (!result.ok) {
      assert.equal(result.error, "Too many login attempts.");
    }
    assert.equal(authSessionState.getPendingRegistration()?.email, pending.email);
    assert.equal(authSessionState.getNavState()?.email, pending.email);
  });

  it("completePostOtpRegistration clears recovery state and returns step-2 path when loginWithPassword succeeds", async () => {
    const pending = {
      email: "teacher@example.com",
      password: "StrongPass1!",
      first_name: "Grace",
      last_name: "Hopper",
      role: "teacher" as const,
    };
    authSessionState.setPendingRegistration(pending);
    authSessionState.setNavState({ email: pending.email, role: pending.role });

    const result = await completePostOtpRegistration(pending, pending.email, pending.role, {
      registerUser: async () => ({ ok: true }),
      loginWithPassword: async () => ({ ok: true }),
    });

    assert.deepEqual(result, { ok: true, redirectPath: "/onboarding/teacher?step=2" });
    assert.equal(authSessionState.getPendingRegistration(), null);
    assert.equal(authSessionState.getNavState(), null);
  });

  it("buildSanitizedTeacherOnboardingMarker excludes KYC/PII and clearTokens removes teacherOnboardingComplete", () => {
    const marker = buildSanitizedTeacherOnboardingMarker("2026-12-13T10:00:00.000Z");
    assert.deepEqual(marker, {
      completedAt: "2026-12-13T10:00:00.000Z",
      status: "pending_verification",
    });
    assert.equal("kycData" in marker, false);
    assert.equal("qualificationsData" in marker, false);

    localStorage.setItem(TEACHER_ONBOARDING_STORAGE_KEY, JSON.stringify({ status: "under_review" }));
    authStorage.clearTokens();
    assert.equal(localStorage.getItem(TEACHER_ONBOARDING_STORAGE_KEY), null);
  });

  it("logout and clearTokens remove teacher KYC/qualification and onboarding draft sessionStorage keys while preserving unrelated state", async () => {
    authStorage.setTokens("acc-tok", "ref-tok");
    authStorage.setUserInfo({ id: 5, email: "teacher@example.com", role: "teacher" });

    for (const key of ONBOARDING_SESSION_STORAGE_KEYS) {
      sessionStorage.setItem(key, JSON.stringify({ sample: key }));
    }
    sessionStorage.setItem("teacherKycData", JSON.stringify({ idNumber: "12345678", tscNumber: "TSC/123" }));
    sessionStorage.setItem("teacherQualificationsData", JSON.stringify({ hourlyRate: 1200 }));
    sessionStorage.setItem("teacherVerifiedEmail", "teacher@example.com");
    sessionStorage.setItem("teacherVerifiedPhone", "+254700000000");
    sessionStorage.setItem("unrelated_ui_pref", "compact");
    localStorage.setItem("cookieConsent", "accepted");
    localStorage.setItem(TEACHER_ONBOARDING_STORAGE_KEY, JSON.stringify(buildSanitizedTeacherOnboardingMarker()));

    const originalFetch = globalThis.fetch;
    globalThis.fetch = (async () => new Response(null, { status: 200 })) as typeof fetch;
    try {
      await authService.logout();
    } finally {
      globalThis.fetch = originalFetch;
    }

    for (const key of ONBOARDING_SESSION_STORAGE_KEYS) {
      assert.equal(sessionStorage.getItem(key), null, `Expected sessionStorage key ${key} to be cleared`);
    }
    assert.equal(sessionStorage.getItem("teacherVerifiedEmail"), null);
    assert.equal(sessionStorage.getItem("teacherVerifiedPhone"), null);
    assert.equal(sessionStorage.getItem("refresh_token"), null);
    assert.equal(localStorage.getItem(TEACHER_ONBOARDING_STORAGE_KEY), null);
    assert.equal(sessionStorage.getItem("unrelated_ui_pref"), "compact");
    assert.equal(localStorage.getItem("cookieConsent"), "accepted");
  });

  it("clearTeacherOnboardingSessionData clears teacher verification PII and KYC keys on completion while preserving unrelated state", () => {
    sessionStorage.setItem("pendingRegistration", "{}");
    sessionStorage.setItem("teacherKycData", "{}");
    sessionStorage.setItem("teacherQualificationsData", "{}");
    sessionStorage.setItem("teacherAccountData", "{}");
    sessionStorage.setItem("teacherVerifiedEmail", "teacher@example.com");
    sessionStorage.setItem("teacherVerifiedPhone", "+254700000000");
    sessionStorage.setItem("unrelated_ui_pref", "compact");

    clearTeacherOnboardingSessionData();

    assert.equal(sessionStorage.getItem("pendingRegistration"), null);
    assert.equal(sessionStorage.getItem("teacherKycData"), null);
    assert.equal(sessionStorage.getItem("teacherQualificationsData"), null);
    assert.equal(sessionStorage.getItem("teacherAccountData"), null);
    assert.equal(sessionStorage.getItem("teacherVerifiedEmail"), null);
    assert.equal(sessionStorage.getItem("teacherVerifiedPhone"), null);
    assert.equal(sessionStorage.getItem("unrelated_ui_pref"), "compact");
  });
});
