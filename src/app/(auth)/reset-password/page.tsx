'use client';
import React, { useState, useEffect, Suspense } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { FaArrowLeft, FaLock } from "react-icons/fa";
import { authSessionState, validatePasswordResetInput } from "@/lib/authFlowUtils";
import { authService } from "@/services/authService";
import {
  AuthLayout,
  AuthPasswordInput,
  AuthAlert,
  authLinkClass,
} from "@/components/auth";

function ResetPasswordContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [email, setEmail] = useState("");
  const [code, setCode] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [successMessage, setSuccessMessage] = useState("");

  useEffect(() => {
    setEmail(searchParams.get("email") || "");
    setCode(searchParams.get("code") || "");
  }, [searchParams]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isLoading) return;

    const validation = validatePasswordResetInput(email, code, newPassword, confirmPassword);
    if (!validation.valid) {
      setErrorMessage(validation.error || "Invalid reset details.");
      return;
    }

    setIsLoading(true);
    setErrorMessage("");
    setSuccessMessage("");

    try {
      const res = await authService.confirmPasswordReset(
        email,
        code,
        newPassword,
        confirmPassword,
      );
      if (!res.ok) {
        setErrorMessage(res.error || "Failed to reset password. Please try again.");
        return;
      }

      authSessionState.clearNavState();
      setSuccessMessage("Password reset successful! Redirecting to login...");
      setTimeout(() => {
        router.push("/login");
      }, 1500);
    } catch (err: any) {
      setErrorMessage(err?.message || "An unexpected network error occurred.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <AuthLayout
      mode="login"
      topRightAction={
        <p className="font-josefin text-sm text-[#40484D]">
          Back to{" "}
          <Link href="/login" className={authLinkClass}>
            Log in
          </Link>
        </p>
      }
    >
      <div className="bg-white border border-[#c0c7ce]/50 rounded-xl shadow-[0px_20px_25px_-5px_rgba(0,61,85,0.05),0px_8px_10px_-6px_rgba(0,61,85,0.05)] p-6 sm:p-10 space-y-6">
        <div className="space-y-2">
          <h1 className="font-lilita text-3xl text-[#001E2D] tracking-tight">
            Set New Password
          </h1>
          <p className="font-josefin text-sm sm:text-base text-[#40484D] leading-relaxed">
            Create a strong password for your StudyBuddy account.
          </p>
        </div>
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
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block font-josefin text-xs font-semibold text-gray-700 mb-1.5">
              New Password
            </label>
            <AuthPasswordInput
              placeholder="Minimum 8 characters"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              icon={<FaLock className="text-gray-400" />}
              required
              disabled={isLoading}
              autoComplete="new-password"
            />
          </div>
          <div>
            <label className="block font-josefin text-xs font-semibold text-gray-700 mb-1.5">
              Confirm New Password
            </label>
            <AuthPasswordInput
              placeholder="Re-enter your new password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              icon={<FaLock className="text-gray-400" />}
              required
              disabled={isLoading}
              autoComplete="new-password"
            />
          </div>
          <button
            type="submit"
            disabled={isLoading}
            className="w-full py-3.5 px-4 rounded-xl font-lilita text-base tracking-wide text-white bg-gradient-to-r from-[#01B0F1] to-[#015575] hover:from-[#019ed9] hover:to-[#01425c] transition-all shadow-md shadow-[#015575]/20 disabled:opacity-60 disabled:cursor-not-allowed"
          >
            {isLoading ? "Resetting Password..." : "Reset Password"}
          </button>
        </form>
        <div className="text-center font-josefin text-sm text-gray-600 border-t border-gray-100 pt-4 flex items-center justify-center gap-2">
          <FaArrowLeft className="text-xs text-gray-400" />
          <Link href="/login" className={authLinkClass}>
            Back to Log in
          </Link>
        </div>
      </div>
    </AuthLayout>
  );
}

export default function ResetPasswordPage() {
  return (
    <Suspense fallback={<div className="min-h-screen flex items-center justify-center">Loading...</div>}>
      <ResetPasswordContent />
    </Suspense>
  );
}
