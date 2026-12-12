'use client';
import React, { useState, useEffect, Suspense } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { FaRedoAlt } from "react-icons/fa";
import { authSessionState, isValidOtpCode } from "@/lib/authFlowUtils";
import { useVerifyCodeFlow } from "@/features/auth/hooks/useAuthFlows";
import { normalizeRole } from "@/utils/onboardingRoutes";
import {
  AuthLayout,
  AuthAlert,
  OtpCodeInput,
  authLinkClass,
} from "@/components/auth";

function VerifyCodeContent() {
  const searchParams = useSearchParams();

  const [email, setEmail] = useState("");
  const [role, setRole] = useState("student");
  const [isResetType, setIsResetType] = useState(false);
  const [otpCode, setOtpCode] = useState("");
  const [resendCooldown, setResendCooldown] = useState(0);
  const {
    isLoading,
    errorMessage,
    setErrorMessage,
    successMessage,
    setSuccessMessage,
    submitOtp,
    resendOtp,
  } = useVerifyCodeFlow();

  useEffect(() => {
    let initialEmail = searchParams.get("email") || "";
    let initialRole = searchParams.get("role") || "";
    const initialType = searchParams.get("type") || "";

    const navState = authSessionState.getNavState() as
      | { email?: string; role?: string; isPasswordReset?: boolean }
      | null;
    if (navState) {
      if (!initialEmail && navState.email) initialEmail = navState.email;
      if (!initialRole && navState.role) initialRole = navState.role;
      if (navState.isPasswordReset) setIsResetType(true);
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

    if (!isValidOtpCode(otpCode)) {
      setErrorMessage("Please enter the complete 6-digit verification code.");
      return;
    }

    await submitOtp({ otpCode, email, role, isResetType });
  };

  const handleResend = async () => {
    if (resendCooldown > 0 || isLoading) return;

    if (!email) {
      setErrorMessage("Email address is missing.");
      return;
    }

    const ok = await resendOtp(email, isResetType);
    if (ok) {
      setResendCooldown(60);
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
