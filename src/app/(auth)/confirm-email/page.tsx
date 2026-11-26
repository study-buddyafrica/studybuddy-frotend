'use client';
import React, { useState, useEffect, Suspense } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { FaCheckCircle, FaExclamationCircle, FaSpinner } from "react-icons/fa";
import { FHOST } from "@/components/constants/Functions";
import {
  AuthLayout,
  AuthAlert,
  authLinkClass,
} from "@/components/auth";

function ConfirmEmailContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const token = searchParams.get("token");

  const [status, setStatus] = useState<"loading" | "success" | "error">(
    token ? "loading" : "error",
  );
  const [message, setMessage] = useState(
    token
      ? "Confirming your email address..."
      : "Verification token missing from URL.",
  );

  useEffect(() => {
    if (!token) return;

    let isMounted = true;

    const verifyToken = async () => {
      try {
        const response = await fetch(`${FHOST}/api/confirm-email/${token}/`, {
          method: "GET",
          headers: {
            Accept: "application/json",
          },
        });

        let data: any = null;
        try {
          data = await response.json();
        } catch {
          // Ignore non-json
        }

        if (!isMounted) return;

        if (response.ok) {
          setStatus("success");
          setMessage(
            data?.message ||
              "Your email has been confirmed successfully! Redirecting to login...",
          );
          setTimeout(() => {
            router.push("/login");
          }, 2500);
        } else {
          setStatus("error");
          setMessage(
            data?.detail ||
              data?.message ||
              "Email confirmation link is invalid or has expired.",
          );
        }
      } catch (err: any) {
        if (!isMounted) return;
        setStatus("error");
        setMessage(err?.message || "Network error occurred while confirming email.");
      }
    };

    verifyToken();

    return () => {
      isMounted = false;
    };
  }, [token, router]);

  return (
    <AuthLayout
      mode="login"
      title="Email Confirmation"
      subtitle="Validating your email verification token..."
    >
      <div className="space-y-6 text-center py-4">
        {status === "loading" && (
          <div className="flex flex-col items-center justify-center space-y-4">
            <FaSpinner className="text-4xl text-[#015575] animate-spin" />
            <p className="font-josefin text-sm text-gray-600">{message}</p>
          </div>
        )}

        {status === "success" && (
          <div className="flex flex-col items-center justify-center space-y-4">
            <FaCheckCircle className="text-4xl text-green-500" />
            <p className="font-josefin text-sm text-green-700 font-semibold">
              {message}
            </p>
            <Link
              href="/login"
              className="inline-block py-2.5 px-6 rounded-xl font-lilita text-sm text-white bg-[#015575] hover:bg-[#01425c] transition-all shadow"
            >
              Go to Login
            </Link>
          </div>
        )}

        {status === "error" && (
          <div className="space-y-4">
            <AuthAlert message={message} variant="error" />
            <div className="pt-2">
              <Link href="/login" className={authLinkClass}>
                Back to Log in
              </Link>
            </div>
          </div>
        )}
      </div>
    </AuthLayout>
  );
}

export default function ConfirmEmailPage() {
  return (
    <Suspense fallback={<div className="min-h-screen flex items-center justify-center">Loading...</div>}>
      <ConfirmEmailContent />
    </Suspense>
  );
}
