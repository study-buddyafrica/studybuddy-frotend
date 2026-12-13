import axios, { type AxiosResponse } from "axios";
import { GoogleAuthProvider, signInWithPopup } from "firebase/auth";
import { firebaseAuth } from "@/firebaseConfig";
import {
  decodeJwtToken,
  FHOST,
  verifyFirebaseLogin,
  type FirebaseAuthResponse,
} from "@/lib/authHelpers";
import { authStorage } from "@/lib/authStorage";
import {
  buildUserFromDecodedToken,
  extractAuthErrorMessage,
  sanitizeUserInfo,
  type PendingRegistration,
} from "@/lib/authFlowUtils";
import { normalizeRole, type StoredUser } from "@/utils/onboardingRoutes";

export interface AuthTokenData {
  access?: string;
  refresh?: string;
  user?: StoredUser;
  [key: string]: unknown;
}

export interface AuthActionResult<T = unknown> {
  ok: boolean;
  data?: T;
  error?: string;
}

export type FetchLike = typeof fetch;

async function postJson<T = Record<string, any>>(
  url: string,
  body: unknown,
  fallbackError: string,
  fetchImpl: FetchLike = fetch,
): Promise<AuthActionResult<T>> {
  try {
    const response = await fetchImpl(url, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
      },
      body: JSON.stringify(body),
    });

    let data: any = null;
    try {
      data = await response.json();
    } catch {
      // Ignore non-JSON body
    }

    if (!response.ok) {
      return {
        ok: false,
        data,
        error: extractAuthErrorMessage(data, fallbackError),
      };
    }

    return { ok: true, data };
  } catch (err: any) {
    return {
      ok: false,
      error: err?.message || "Network error occurred. Please check your connection.",
    };
  }
}

export function persistAuthenticatedUser(userInfo: StoredUser): StoredUser {
  const safe = sanitizeUserInfo(userInfo as Record<string, any>) as StoredUser;
  authStorage.setUserInfo(safe);
  return safe;
}

export const authService = {
  login: async (
    email: string,
    password: string,
  ): Promise<AxiosResponse<AuthTokenData>> => {
    try {
      const response = await axios.post<AuthTokenData>(
        `${FHOST}/api/token/request/`,
        {
          email,
          password,
        },
      );

      const data = response.data;
      const access = data.access;
      const refresh = data.refresh;

      if (!access) {
        throw new Error("No access token received");
      }

      authStorage.setTokens(access, refresh || null);
      return response;
    } catch (error: any) {
      console.error("Login failed:", error.response?.data || error.message);
      throw error;
    }
  },

  loginWithPassword: async (
    email: string,
    password: string,
    fetchImpl: FetchLike = fetch,
  ): Promise<
    AuthActionResult<{ access: string; refresh: string | null; userInfo: StoredUser }>
  > => {
    const res = await postJson<AuthTokenData>(
      `${FHOST}/api/login/`,
      { email, password },
      "Login failed. Please try again.",
      fetchImpl,
    );

    if (!res.ok) {
      return { ok: false, error: res.error };
    }

    const access = res.data?.access;
    const refresh = res.data?.refresh || null;
    if (!access) {
      return { ok: false, error: "Login failed: no token received." };
    }

    authStorage.setTokens(access, refresh);
    const userInfo = buildUserFromDecodedToken(decodeJwtToken(access));
    if (!userInfo) {
      return { ok: false, error: "Login failed: could not read token." };
    }

    const safeUser = persistAuthenticatedUser(userInfo);
    return { ok: true, data: { access, refresh, userInfo: safeUser } };
  },

  verifyFirebaseIdToken: async (
    idToken: string,
    role?: string,
  ): Promise<FirebaseAuthResponse> => {
    return verifyFirebaseLogin(idToken, role ? normalizeRole(role) : undefined);
  },

  signInWithGooglePopup: async (): Promise<
    AuthActionResult<{
      idToken: string;
      email: string | null;
      fbResult: FirebaseAuthResponse;
    }>
  > => {
    if (!firebaseAuth) {
      return { ok: false, error: "Authentication service is not configured." };
    }
    try {
      const provider = new GoogleAuthProvider();
      const { user } = await signInWithPopup(firebaseAuth, provider);
      const idToken = await user.getIdToken();
      const fbResult = await verifyFirebaseLogin(idToken);
      if (fbResult.error) {
        return { ok: false, error: fbResult.error };
      }
      return { ok: true, data: { idToken, email: user.email, fbResult } };
    } catch (error: any) {
      return {
        ok: false,
        error: error?.message || "Google authentication failed.",
      };
    }
  },

  completeGoogleRoleSelection: async (
    idToken: string,
    role: string,
    verifyFn: typeof verifyFirebaseLogin = verifyFirebaseLogin,
  ): Promise<
    AuthActionResult<{ access: string; refresh: string | null; userInfo: StoredUser }>
  > => {
    const safeRole = normalizeRole(role);
    const fbResult = await verifyFn(idToken, safeRole);
    if (fbResult.error) {
      return { ok: false, error: fbResult.error };
    }
    if (!fbResult.access) {
      return {
        ok: false,
        error: "Failed to complete Google registration. Please try again.",
      };
    }
    authStorage.setTokens(fbResult.access, fbResult.refresh || null);
    const safeUser = persistAuthenticatedUser({
      ...(fbResult.user || {}),
      role: fbResult.role || safeRole,
      onboarding_step: fbResult.onboarding_step || "step_2",
    });
    return {
      ok: true,
      data: {
        access: fbResult.access,
        refresh: fbResult.refresh || null,
        userInfo: safeUser,
      },
    };
  },

  requestEmailVerificationOtp: async (
    email: string,
    fetchImpl: FetchLike = fetch,
  ): Promise<AuthActionResult> => {
    return postJson(
      `${FHOST}/api/verify-email/request/`,
      { email },
      "Failed to send verification code. Please check your details and try again.",
      fetchImpl,
    );
  },

  confirmEmailOtp: async (
    email: string,
    code: string,
    fetchImpl: FetchLike = fetch,
  ): Promise<AuthActionResult<AuthTokenData>> => {
    return postJson<AuthTokenData>(
      `${FHOST}/api/verify-email/confirm/`,
      { email, code },
      "Verification failed. Please check the code and try again.",
      fetchImpl,
    );
  },

  registerUser: async (
    payload: PendingRegistration,
    fetchImpl: FetchLike = fetch,
  ): Promise<AuthActionResult> => {
    return postJson(
      `${FHOST}/api/users/register/`,
      {
        email: payload.email,
        password: payload.password,
        confirm_password: payload.password,
        first_name: payload.first_name,
        last_name: payload.last_name,
        username: payload.username,
        role: normalizeRole(payload.role),
      },
      "Account registration failed after verification.",
      fetchImpl,
    );
  },

  requestPasswordReset: async (
    email: string,
    fetchImpl: FetchLike = fetch,
  ): Promise<AuthActionResult> => {
    return postJson(
      `${FHOST}/api/forgot-password/`,
      { email },
      "Failed to send reset code. Please check your email and try again.",
      fetchImpl,
    );
  },

  verifyPasswordResetOtp: async (
    email: string,
    code: string,
    fetchImpl: FetchLike = fetch,
  ): Promise<AuthActionResult> => {
    return postJson(
      `${FHOST}/api/password/reset/verify/`,
      { email, code },
      "Verification failed. Please check the code and try again.",
      fetchImpl,
    );
  },

  confirmPasswordReset: async (
    email: string,
    code: string,
    newPassword: string,
    confirmPassword: string,
    fetchImpl: FetchLike = fetch,
  ): Promise<AuthActionResult> => {
    return postJson(
      `${FHOST}/api/password/reset/confirm/`,
      {
        email,
        code,
        new_password: newPassword,
        confirm_password: confirmPassword,
      },
      "Failed to reset password. Please check your code and try again.",
      fetchImpl,
    );
  },

  confirmEmailToken: async (
    token: string,
    fetchImpl: FetchLike = fetch,
  ): Promise<AuthActionResult<{ message?: string }>> => {
    try {
      const response = await fetchImpl(`${FHOST}/api/confirm-email/${token}/`, {
        method: "GET",
        headers: { Accept: "application/json" },
      });
      let data: any = null;
      try {
        data = await response.json();
      } catch {
        // Ignore non-json
      }
      if (!response.ok) {
        return {
          ok: false,
          error: extractAuthErrorMessage(
            data,
            "Email confirmation link is invalid or has expired.",
          ),
        };
      }
      return { ok: true, data };
    } catch (err: any) {
      return {
        ok: false,
        error: err?.message || "Network error occurred while confirming email.",
      };
    }
  },

  refreshToken: async (): Promise<string> => {
    const refreshToken = authStorage.getRefreshToken();

    if (!refreshToken) {
      throw new Error("No refresh token available");
    }

    try {
      const response = await axios.post<AuthTokenData>(
        `${FHOST}/api/token/refresh/`,
        {
          refresh: refreshToken,
        },
      );

      const newAccessToken = response.data.access;

      if (!newAccessToken) {
        throw new Error("No access token in refresh response");
      }

      authStorage.setTokens(newAccessToken, refreshToken);
      return newAccessToken;
    } catch (error: any) {
      console.error("Token refresh failed:", error.response?.data || error.message);
      const status = error.response?.status;
      if (status === 400 || status === 401 || status === 403) {
        authStorage.clearTokens();
      }
      throw error;
    }
  },

  logout: (): void => {
    authStorage.clearTokens();
    if (typeof window !== "undefined") {
      localStorage.removeItem("userInfo");
    }
  },

  getAccessToken: (): string | null => authStorage.getAccessToken(),
  getRefreshToken: (): string | null => authStorage.getRefreshToken(),
  isAuthenticated: (): boolean => authStorage.isAuthenticated(),
};

export default authService;
