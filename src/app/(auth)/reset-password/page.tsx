'use client';
import React, { useState, useEffect, Suspense } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { FaArrowLeft, FaLock } from "react-icons/fa";
import { FHOST } from "@/lib/authHelpers";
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

    if (!email || !code) {
      setErrorMessage("Missing reset verification details. Please restart password reset.");
      return;
    }
    if (newPassword.length < 8) {
      setErrorMessage("Password must be at least 8 characters long.");
      return;
    }
    if (newPassword !== confirmPassword) {
      setErrorMessage("Passwords do not match.");
      return;
    }

    setIsLoading(true);
    setErrorMessage("");
    setSuccessMessage("");

    try {
      const response = await fetch(`${FHOST}/api/password/reset/confirm/`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
        },
        body: JSON.stringify({
          email,
          code,
          new_password: newPassword,
          confirm_password: confirmPassword,
        }),
      });

      const data = await response.json().catch(() => null);
      if (!response.ok) {
        const msg =
          data?.detail ||
          data?.message ||
          data?.error ||
          "Failed to reset password. Please try again.";
        setErrorMessage(String(msg));
        return;
      }

      if (typeof window !== "undefined") {
        sessionStorage.removeItem("sb_nav_state");
      }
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
      title="Set New Password"
      subtitle="Create a strong password for your StudyBuddy account."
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
