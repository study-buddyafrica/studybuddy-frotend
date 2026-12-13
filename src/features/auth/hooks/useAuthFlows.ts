"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import {
  authSessionState,
  buildUserFromDecodedToken,
  completePostOtpRegistration,
  resolvePostLoginRedirect,
  validateLoginCredentials,
  validateSignupInput,
  type SignupValidationInput,
} from "@/lib/authFlowUtils";
import { decodeJwtToken } from "@/lib/authHelpers";
import { authStorage } from "@/lib/authStorage";
import {
  authService,
  persistAuthenticatedUser,
} from "@/services/authService";
import {
  getOnboardingPath,
  getPostAuthRedirect,
  normalizeRole,
  type StoredUser,
} from "@/utils/onboardingRoutes";

export function useLoginFlow() {
  const router = useRouter();
  const [errorMessage, setErrorMessage] = useState("");
  const [isEmailLoading, setIsEmailLoading] = useState(false);
  const [isGoogleLoading, setIsGoogleLoading] = useState(false);

  const submitPasswordLogin = async (email: string, password: string) => {
    const validation = validateLoginCredentials(email, password);
    if (!validation.valid) {
      setErrorMessage(validation.error || "Email and password are required!");
      return;
    }

    setIsEmailLoading(true);
    setErrorMessage("");

    try {
      const result = await authService.loginWithPassword(email, password);
      if (!result.ok || !result.data) {
        setErrorMessage(result.error || "Login failed. Please try again.");
        return;
      }

      const redirect = resolvePostLoginRedirect(result.data.userInfo);
      if (!redirect.path) {
        setErrorMessage(redirect.error || "Unexpected role.");
        return;
      }
      router.push(redirect.path);
    } catch (error) {
      console.error("Login error:", error);
      setErrorMessage("Login failed. Please check your connection and try again.");
    } finally {
      setIsEmailLoading(false);
    }
  };

  const submitGoogleLogin = async () => {
    setIsGoogleLoading(true);
    setErrorMessage("");

    try {
      const popupRes = await authService.signInWithGooglePopup();
      if (!popupRes.ok || !popupRes.data) {
        setErrorMessage(popupRes.error || "Google login failed. Please try again.");
        if (typeof window !== "undefined") {
          localStorage.removeItem("userInfo");
        }
        return;
      }

      const { idToken, email, fbResult } = popupRes.data;

      if (fbResult.needs_role) {
        authSessionState.setPendingGoogleAuth({
          idToken,
          email: fbResult.email || email,
          first_name: fbResult.first_name || "",
          last_name: fbResult.last_name || "",
        });
        router.push("/role-selection");
        return;
      }

      const accessToken = typeof fbResult.access === "string" ? fbResult.access : null;
      const refreshToken = typeof fbResult.refresh === "string" ? fbResult.refresh : null;
      if (!accessToken) {
        setErrorMessage("Google login failed: no access token received.");
        return;
      }

      authStorage.setTokens(accessToken, refreshToken);
      const userInfoFromToken = buildUserFromDecodedToken(decodeJwtToken(accessToken));
      const mergedUserInfo: StoredUser = {
        ...(userInfoFromToken || {}),
        ...(fbResult.user || {}),
        email: fbResult.user?.email || email || undefined,
      };
      const safeUser = persistAuthenticatedUser(mergedUserInfo);
      const redirect = resolvePostLoginRedirect(safeUser);
      if (!redirect.path) {
        setErrorMessage(redirect.error || "Unexpected role.");
        return;
      }
      router.push(redirect.path);
    } catch (error: any) {
      console.error("Google login error:", error);
      setErrorMessage(error?.message || "Google login failed. Please try again.");
    } finally {
      setIsGoogleLoading(false);
    }
  };

  return {
    errorMessage,
    setErrorMessage,
    isEmailLoading,
    isGoogleLoading,
    isLoading: isEmailLoading || isGoogleLoading,
    submitPasswordLogin,
    submitGoogleLogin,
  };
}

export function useSignupFlow() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [isGoogleLoading, setIsGoogleLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [informationalMessage, setInformationalMessage] = useState("");

  const submitEmailSignup = async (input: SignupValidationInput) => {
    setErrorMessage("");
    setInformationalMessage("");

    const validation = validateSignupInput(input);
    if (!validation.valid || !validation.payload) {
      setErrorMessage(validation.error || "Please fill in all required fields.");
      return;
    }

    const payload = validation.payload;
    setLoading(true);

    try {
      const res = await authService.requestEmailVerificationOtp(payload.email);
      if (!res.ok) {
        setErrorMessage(res.error || "Failed to send verification code. Please check your details and try again.");
        return;
      }

      authSessionState.setPendingRegistration(payload);
      authSessionState.setNavState({
        email: payload.email,
        role: payload.role,
      });

      setInformationalMessage("Verification code sent! Redirecting to email verification...");
      setTimeout(() => {
        router.push(
          `/verify-code?email=${encodeURIComponent(payload.email)}&role=${payload.role}`,
        );
      }, 1000);
    } catch (err: any) {
      console.error("Signup error:", err);
      setErrorMessage(err?.message || "An unexpected network error occurred.");
    } finally {
      setLoading(false);
    }
  };

  const submitGoogleSignup = async () => {
    setIsGoogleLoading(true);
    setErrorMessage("");
    setInformationalMessage("");

    try {
      const popupRes = await authService.signInWithGooglePopup();
      if (!popupRes.ok || !popupRes.data) {
        setErrorMessage(popupRes.error || "Google authentication failed.");
        return;
      }

      const { idToken, email, fbResult } = popupRes.data;

      if (fbResult.access) {
        authStorage.setTokens(fbResult.access, fbResult.refresh || null);
        if (fbResult.user) {
          persistAuthenticatedUser(fbResult.user);
        }
        setInformationalMessage("Account found! Signing you in...");
        router.push(getPostAuthRedirect(fbResult.user || { role: fbResult.role }));
        return;
      }

      if (fbResult.needs_role) {
        authSessionState.setPendingGoogleAuth({
          idToken,
          email: fbResult.email || email,
          first_name: fbResult.first_name || "",
          last_name: fbResult.last_name || "",
        });
        router.push("/role-selection");
      }
    } catch (error: any) {
      console.error("Google signup error:", error);
      setErrorMessage(error?.message || "Google authentication failed.");
    } finally {
      setIsGoogleLoading(false);
    }
  };

  return {
    loading,
    isGoogleLoading,
    errorMessage,
    setErrorMessage,
    informationalMessage,
    setInformationalMessage,
    submitEmailSignup,
    submitGoogleSignup,
  };
}

export function useVerifyCodeFlow() {
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [successMessage, setSuccessMessage] = useState("");

  const submitOtp = async (params: {
    otpCode: string;
    email: string;
    role: string;
    isResetType: boolean;
  }) => {
    const { otpCode, email, role, isResetType } = params;
    setIsLoading(true);
    setErrorMessage("");
    setSuccessMessage("");

    try {
      if (isResetType) {
        const verifyRes = await authService.verifyPasswordResetOtp(email, otpCode);
        if (!verifyRes.ok) {
          setErrorMessage(verifyRes.error || "Verification failed. Please check the code and try again.");
          return false;
        }
        setSuccessMessage("Code verified! Redirecting to set your new password...");
        setTimeout(() => {
          router.push(`/reset-password?email=${encodeURIComponent(email)}&code=${otpCode}`);
        }, 1000);
        return true;
      }

      const confirmRes = await authService.confirmEmailOtp(email, otpCode);
      if (!confirmRes.ok) {
        setErrorMessage(confirmRes.error || "Verification failed. Please check the code and try again.");
        return false;
      }

      const pendingReg = authSessionState.getPendingRegistration();

      if (pendingReg?.password) {
        const result = await completePostOtpRegistration(pendingReg, email, role, {
          registerUser: authService.registerUser,
          loginWithPassword: authService.loginWithPassword,
        });
        if (!result.ok) {
          setErrorMessage(result.error);
          return false;
        }

        setSuccessMessage("Email verified! Continuing to onboarding...");
        setTimeout(() => {
          router.push(result.redirectPath);
        }, 1000);
        return true;
      } else if (confirmRes.data?.access) {
        authStorage.setTokens(confirmRes.data.access, confirmRes.data.refresh || null);
        setSuccessMessage("Email verified! Continuing to onboarding...");
        const targetPath = getOnboardingPath(normalizeRole(role), 2);
        setTimeout(() => {
          router.push(targetPath);
        }, 1000);
        return true;
      }

      setErrorMessage("Email verified! Please sign in to continue.");
      return false;
    } catch (err: any) {
      console.error("OTP verify error:", err);
      setErrorMessage(err?.message || "An unexpected error occurred.");
      return false;
    } finally {
      setIsLoading(false);
    }
  };

  const resendOtp = async (email: string, isResetType: boolean): Promise<boolean> => {
    setErrorMessage("");
    setIsLoading(true);
    try {
      const res = isResetType
        ? await authService.requestPasswordReset(email)
        : await authService.requestEmailVerificationOtp(email);
      if (!res.ok) {
        setErrorMessage(res.error || "Failed to resend code.");
        return false;
      }
      setSuccessMessage("A new 6-digit code has been sent to your email.");
      return true;
    } catch (err: any) {
      console.error("Resend error:", err);
      setErrorMessage(err?.message || "Failed to resend verification code.");
      return false;
    } finally {
      setIsLoading(false);
    }
  };

  return {
    isLoading,
    errorMessage,
    setErrorMessage,
    successMessage,
    setSuccessMessage,
    submitOtp,
    resendOtp,
  };
}
