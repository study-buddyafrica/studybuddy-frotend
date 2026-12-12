'use client';
import React, { useState } from "react";
import Link from "next/link";
import { FaEnvelope, FaLock } from "react-icons/fa";
import { FcGoogle } from "react-icons/fc";
import { useLoginFlow } from "@/features/auth/hooks/useAuthFlows";
import {
  AuthLayout,
  AuthInput,
  AuthPasswordInput,
  AuthAlert,
  authLinkClass,
} from "@/components/auth";

export default function LoginPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const {
    errorMessage,
    setErrorMessage,
    isEmailLoading,
    isGoogleLoading,
    isLoading,
    submitPasswordLogin,
    submitGoogleLogin,
  } = useLoginFlow();

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    await submitPasswordLogin(email, password);
  };

  return (
    <AuthLayout mode="login">
      <div className="bg-white border border-[#c0c7ce]/50 rounded-xl shadow-[0px_20px_25px_-5px_rgba(0,61,85,0.05),0px_8px_10px_-6px_rgba(0,61,85,0.05)] p-6 sm:p-10 space-y-6">
        <div className="space-y-2">
          <h1 className="font-lilita text-3xl text-[#001E2D] tracking-tight">
            Welcome Back!
          </h1>
          <p className="font-josefin text-sm sm:text-base text-[#40484D] leading-relaxed">
            Log in to access your classes, resources, and live sessions.
          </p>
        </div>

        {errorMessage && (
          <AuthAlert
            message={errorMessage}
            variant="error"
            onDismiss={() => setErrorMessage("")}
          />
        )}

        {/* Google OAuth Button */}
        <button
          type="button"
          onClick={submitGoogleLogin}
          disabled={isLoading}
          className="w-full flex items-center justify-center gap-3 py-3 px-4 border border-gray-300 rounded-xl font-josefin text-sm font-semibold text-gray-700 bg-white hover:bg-gray-50 hover:border-gray-400 transition-all shadow-sm disabled:opacity-50 disabled:cursor-not-allowed"
        >
          <FcGoogle className="text-xl shrink-0" />
          <span>
            {isGoogleLoading ? "Signing in with Google..." : "Continue with Google"}
          </span>
        </button>

        {/* Divider */}
        <div className="relative flex items-center justify-center">
          <div className="border-t border-gray-200 w-full" />
          <span className="bg-white px-3 font-josefin text-xs text-gray-400 uppercase tracking-wider relative">
            or with email
          </span>
        </div>

        {/* Email/Password Form */}
        <form onSubmit={handleLogin} className="space-y-4">
          <div>
            <label className="block font-josefin text-xs font-semibold text-gray-700 mb-1.5">
              Email Address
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

          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label className="block font-josefin text-xs font-semibold text-gray-700">
                Password
              </label>
              <Link
                href="/forgot-password"
                className={`${authLinkClass} text-xs font-medium`}
              >
                Forgot password?
              </Link>
            </div>
            <AuthPasswordInput
              placeholder="Enter your password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              icon={<FaLock className="text-gray-400" />}
              required
              disabled={isLoading}
              autoComplete="current-password"
            />
          </div>

          <button
            type="submit"
            disabled={isLoading}
            className="w-full py-3.5 px-4 rounded-xl font-lilita text-base tracking-wide text-white bg-gradient-to-r from-[#01B0F1] to-[#015575] hover:from-[#019ed9] hover:to-[#01425c] transition-all shadow-md shadow-[#015575]/20 disabled:opacity-60 disabled:cursor-not-allowed"
          >
            {isEmailLoading ? "Logging in..." : "Log In"}
          </button>
        </form>

        {/* Sign up link */}
        <div className="text-center font-josefin text-sm text-gray-600 pt-2">
          Don&apos;t have an account?{" "}
          <Link href="/signup" className={authLinkClass}>
            Create one now
          </Link>
        </div>
      </div>
    </AuthLayout>
  );
}
