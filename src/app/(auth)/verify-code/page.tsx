'use client';
import React, { useState, useEffect, Suspense } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { FaRedoAlt } from "react-icons/fa";
import { FHOST } from "@/lib/authHelpers";
import { authStorage } from "@/lib/authStorage";
import { normalizeRole, getOnboardingPath } from "@/utils/onboardingRoutes";
import {
  AuthLayout,
  AuthAlert,
  OtpCodeInput,
  authLinkClass,
} from "@/components/auth";

function VerifyCodeContent() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const [email, setEmail] = useState("");
  const [role, setRole] = useState("student");
  const [isResetType, setIsResetType] = useState(false);
  const [otpCode, setOtpCode] = useState("");
  const [errorMessage, setErrorMessage] = useState("");
  const [successMessage, setSuccessMessage] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [resendCooldown, setResendCooldown] = useState(0);

  useEffect(() => {
    let initialEmail = searchParams.get("email") || "";
    let initialRole = searchParams.get("role") || "";
    const initialType = searchParams.get("type") || "";

    if (typeof window !== "undefined") {
      try {
        const navStateRaw = sessionStorage.getItem("sb_nav_state");
        if (navStateRaw) {
          const navState = JSON.parse(navStateRaw);
          if (!initialEmail && navState.email) initialEmail = navState.email;
          if (!initialRole && navState.role) initialRole = navState.role;
          if (navState.isPasswordReset) setIsResetType(true);
        }
      } catch {
        // Ignore
      }
    }

    if (initialType === "reset") {
      setIsResetType(true);
    }

    setEmail(initialEmail);
    setRole(normalizeRole(initialRole));
  }, [searchParams]);

  useEffect(() => {
    if (resendCooldown > 0) {
      const timer = setTimeout(() => setResendCooldown((prev) => prev - 1), 1000);
      return () => clearTimeout(timer);
    }
  }, [resendCooldown]);

  const handleVerify = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (isLoading) return;

    if (otpCode.length !== 6) {
      setErrorMessage("Please enter the complete 6-digit verification code.");
      return;
    }

    setIsLoading(true);
    setErrorMessage("");
    setSuccessMessage("");

    try {
      const endpoint = isResetType
        ? `${FHOST}/api/password/reset/verify/`
        : `${FHOST}/api/verify-email/confirm/`;

      const response = await fetch(endpoint, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
        },
        body: JSON.stringify({
          email,
          code: otpCode,
        }),
      });

      let data: any = null;
      try {
        data = await response.json();
      } catch {
        // Ignore
      }

      if (!response.ok) {
        const errorMsg =
          data?.detail ||
          data?.message ||
          data?.error ||
          "Verification failed. Please check the code and try again.";
        setErrorMessage(errorMsg);
        return;
      }

      if (isResetType) {
        setSuccessMessage("Code verified! Redirecting to set your new password...");
        setTimeout(() => {
          router.push(`/reset-password?email=${encodeURIComponent(email)}&code=${otpCode}`);
        }, 1000);
        return;
      }

      const pendingRaw =
        typeof window !== "undefined"
          ? sessionStorage.getItem("pendingRegistration")
          : null;
      const pendingReg = pendingRaw ? JSON.parse(pendingRaw) : null;

      if (pendingReg?.password) {
        const regResp = await fetch(`${FHOST}/api/users/register/`, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Accept: "application/json",
          },
          body: JSON.stringify({
            email: pendingReg.email || email,
            password: pendingReg.password,
            confirm_password: pendingReg.password,
            first_name: pendingReg.first_name,
            last_name: pendingReg.last_name,
            username: pendingReg.username,
            role: normalizeRole(pendingReg.role || role),
          }),
        });
        const regData = await regResp.json().catch(() => null);
        if (!regResp.ok) {
          const regErr =
            regData?.detail ||
            regData?.message ||
            regData?.email?.[0] ||
            "Account registration failed after verification.";
          setErrorMessage(String(regErr));
          return;
        }

        const loginResp = await fetch(`${FHOST}/api/login/`, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Accept: "application/json",
          },
          body: JSON.stringify({
            email: pendingReg.email || email,
            password: pendingReg.password,
          }),
        });
        const loginData = await loginResp.json().catch(() => null);
        if (loginResp.ok && loginData?.access) {
          authStorage.setTokens(loginData.access, loginData.refresh || null);
          if (loginData.user) {
            authStorage.setUserInfo(loginData.user);
          }
        }
        if (typeof window !== "undefined") {
          sessionStorage.removeItem("pendingRegistration");
          sessionStorage.removeItem("sb_nav_state");
        }
      } else if (data?.access) {
        authStorage.setTokens(data.access, data.refresh);
      }

      setSuccessMessage("Email verified! Continuing to onboarding...");
      const targetPath = getOnboardingPath(normalizeRole(pendingReg?.role || role), 2);
      setTimeout(() => {
        router.push(targetPath);
      }, 1000);
    } catch (err: any) {
      console.error("OTP verify error:", err);
      setErrorMessage(err?.message || "An unexpected error occurred.");
    } finally {
      setIsLoading(false);
    }
  };

  const handleResend = async () => {
    if (resendCooldown > 0 || isLoading) return;

    if (!email) {
      setErrorMessage("Email address is missing.");
      return;
    }

    setErrorMessage("");
    setIsLoading(true);

    try {
      const resendEndpoint = isResetType
        ? `${FHOST}/api/forgot-password/`
        : `${FHOST}/api/verify-email/request/`;
      const response = await fetch(resendEndpoint, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
        },
        body: JSON.stringify({ email }),
      });

      let data: any = null;
      try {
        data = await response.json();
      } catch {
        // Ignore
      }

      if (!response.ok) {
        const msg = data?.detail || data?.message || "Failed to resend code.";
        setErrorMessage(msg);
        return;
      }

      setSuccessMessage("A new verification code has been sent to your email.");
      setResendCooldown(60);
    } catch (err: any) {
      setErrorMessage(err?.message || "Failed to resend code.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <AuthLayout
      mode="login"
      title="Verify Your Code"
      subtitle={email ? `We sent a 6-digit verification code to ${email}` : "Please enter the 6-digit code sent to your email"}
    >
      <div className="space-y-6">
        {errorMessage && (
          <AuthAlert
            message={errorMessage}
            variant="error"
            onDismiss={() => setErrorMessage("")}
          />
        )}

        {successMessage && (
          <AuthAlert
            message={successMessage}
            variant="info"
            onDismiss={() => setSuccessMessage("")}
          />
        )}

        <form onSubmit={handleVerify} className="space-y-6">
          <div className="py-2">
            <OtpCodeInput
              value={otpCode}
              onChange={(val) => setOtpCode(val)}
              disabled={isLoading}
            />
          </div>

          <button
            type="submit"
            disabled={isLoading || otpCode.length !== 6}
            className="w-full py-3.5 px-4 rounded-xl font-lilita text-base tracking-wide text-white bg-gradient-to-r from-[#01B0F1] to-[#015575] hover:from-[#019ed9] hover:to-[#01425c] transition-all shadow-md shadow-[#015575]/20 disabled:opacity-60 disabled:cursor-not-allowed"
          >
            {isLoading ? "Verifying..." : "Confirm Code"}
          </button>
        </form>

        {/* Resend Action */}
        <div className="text-center font-josefin text-xs text-gray-500 pt-2 space-y-2">
          <p>Didn&apos;t receive the code?</p>
          <button
            type="button"
            onClick={handleResend}
            disabled={resendCooldown > 0 || isLoading}
            className="inline-flex items-center gap-1.5 font-semibold text-[#015575] hover:text-[#01B0F1] transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <FaRedoAlt className={isLoading ? "animate-spin" : ""} />
            <span>
              {resendCooldown > 0
                ? `Resend in ${resendCooldown}s`
                : "Resend Code"}
            </span>
          </button>
        </div>

        <div className="text-center font-josefin text-sm text-gray-600 border-t border-gray-100 pt-4">
          <Link href="/login" className={authLinkClass}>
            Return to Log in
          </Link>
        </div>
      </div>
    </AuthLayout>
  );
}

export default function VerifyCodePage() {
  return (
    <Suspense fallback={<div className="min-h-screen flex items-center justify-center">Loading...</div>}>
      <VerifyCodeContent />
    </Suspense>
  );
}
