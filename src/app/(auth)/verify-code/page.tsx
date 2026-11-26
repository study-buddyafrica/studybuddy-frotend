'use client';
import React, { useState, useEffect, Suspense } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { FaRedoAlt } from "react-icons/fa";
import { FHOST } from "@/components/constants/Functions";
import { authStorage } from "@/services/authStorage";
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
        ? `${FHOST}/api/verify-reset-code/`
        : `${FHOST}/api/verify-code/`;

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

      setSuccessMessage(
        "Verification successful! Proceeding to the next step...",
      );

      if (isResetType) {
        setTimeout(() => {
          router.push(`/reset-password?email=${encodeURIComponent(email)}&code=${otpCode}`);
        }, 1200);
      } else {
        if (data?.access) {
          authStorage.setTokens(data.access, data.refresh);
        }
        const targetPath = getOnboardingPath(role, 2);
        setTimeout(() => {
          router.push(targetPath);
        }, 1200);
      }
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
      const response = await fetch(`${FHOST}/api/resend-code/`, {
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
