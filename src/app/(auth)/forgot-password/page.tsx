'use client';
import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { FaEnvelope, FaArrowLeft } from "react-icons/fa";
import { authSessionState } from "@/lib/authFlowUtils";
import { authService } from "@/services/authService";
import {
  AuthLayout,
  AuthInput,
  AuthAlert,
  authLinkClass,
} from "@/components/auth";

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [successMessage, setSuccessMessage] = useState("");
  const router = useRouter();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isLoading) return;

    const emailTrimmed = email.trim();
    if (!emailTrimmed) {
      setErrorMessage("Please enter your registered email address.");
      return;
    }

    setIsLoading(true);
    setErrorMessage("");
    setSuccessMessage("");

    try {
      const res = await authService.requestPasswordReset(emailTrimmed);
      if (!res.ok) {
        setErrorMessage(
          res.error || "Failed to process password reset request. Please try again.",
        );
        return;
      }

      authSessionState.setNavState({
        email: emailTrimmed,
        type: "reset",
        isPasswordReset: true,
      });

      setSuccessMessage(
        "A 6-digit verification code has been sent to your email.",
      );

      setTimeout(() => {
        router.push(
          `/verify-code?email=${encodeURIComponent(emailTrimmed)}&type=reset`,
        );
      }, 1500);
    } catch (err: any) {
      console.error("Forgot password error:", err);
      setErrorMessage(
        err?.message || "An unexpected network error occurred. Please try again.",
      );
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <AuthLayout
      mode="login"
      topRightAction={
        <p className="font-josefin text-sm text-[#40484D]">
          Remembered it?{" "}
          <Link href="/login" className={authLinkClass}>
            Log in
          </Link>
        </p>
      }
    >
      <div className="bg-white border border-[#c0c7ce]/50 rounded-xl shadow-[0px_20px_25px_-5px_rgba(0,61,85,0.05),0px_8px_10px_-6px_rgba(0,61,85,0.05)] p-6 sm:p-10 space-y-6">
        <div className="space-y-2">
          <h1 className="font-lilita text-3xl text-[#001E2D] tracking-tight">
            Reset Password
          </h1>
          <p className="font-josefin text-sm sm:text-base text-[#40484D] leading-relaxed">
            Enter your registered email address and we&apos;ll send you a 6-digit verification code.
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
              Registered Email
            </label>
            <AuthInput
              type="email"
              placeholder="name@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              icon={<FaEnvelope className="text-gray-400" />}
              required
              disabled={isLoading}
              autoComplete="email"
            />
          </div>

          <button
            type="submit"
            disabled={isLoading}
            className="w-full py-3.5 px-4 rounded-xl font-lilita text-base tracking-wide text-white bg-gradient-to-r from-[#01B0F1] to-[#015575] hover:from-[#019ed9] hover:to-[#01425c] transition-all shadow-md shadow-[#015575]/20 disabled:opacity-60 disabled:cursor-not-allowed"
          >
            {isLoading ? "Sending Code..." : "Send Verification Code"}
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
