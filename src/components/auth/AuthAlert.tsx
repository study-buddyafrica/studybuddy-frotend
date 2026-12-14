'use client';
import React, { useMemo } from "react";
import Link from "next/link";
import {
  FaExclamationCircle,
  FaInfoCircle,
  FaCheckCircle,
  FaTimes,
} from "react-icons/fa";

const VARIANT_STYLES = {
  error: {
    box: "bg-red-50 border-red-200 text-red-800",
    icon: "text-red-500",
    Icon: FaExclamationCircle,
  },
  info: {
    box: "bg-sky-50 border-[#01B0F1]/40 text-[#015575]",
    icon: "text-[#01B0F1]",
    Icon: FaInfoCircle,
  },
  success: {
    box: "bg-green-50 border-green-200 text-green-800",
    icon: "text-green-600",
    Icon: FaCheckCircle,
  },
};

export interface AuthAlertAction {
  label: string;
  to: string;
}

/**
 * Infer a recovery CTA from common auth error copy.
 */
export function inferAuthRecoveryAction(message = ""): AuthAlertAction | null {
  const lower = String(message).toLowerCase();
  if (
    (lower.includes("already exists") || lower.includes("already registered")) &&
    lower.includes("email")
  ) {
    return { label: "Log in instead", to: "/login" };
  }
  if (
    lower.includes("no account") ||
    lower.includes("not found") ||
    lower.includes("does not exist")
  ) {
    return { label: "Create an account", to: "/signup" };
  }
  if (
    lower.includes("not verified") ||
    lower.includes("verify your email") ||
    lower.includes("email verification")
  ) {
    return { label: "Resend verification", to: "/signup" };
  }
  return null;
}

export interface AuthAlertProps {
  message: string;
  variant?: "error" | "info" | "success";
  onDismiss?: () => void;
  onRetry?: () => void;
  action?: AuthAlertAction | null;
  className?: string;
}

/**
 * Structured alert banner: icon, message, optional CTA, dismiss, retry.
 */
const AuthAlert = ({
  message,
  variant = "error",
  onDismiss,
  onRetry,
  action,
  className = "",
}: AuthAlertProps) => {
  const styles = VARIANT_STYLES[variant] || VARIANT_STYLES.error;
  const { Icon } = styles;

  const resolvedAction = useMemo(() => {
    if (action === null) return null;
    if (action) return action;
    if (variant === "error") return inferAuthRecoveryAction(message);
    return null;
  }, [action, message, variant]);

  if (!message) return null;

  return (
    <div
      role="alert"
      className={`flex items-start gap-3 p-3.5 rounded-xl border text-sm font-josefin ${
        styles.box
      } ${className}`.trim()}
    >
      <Icon
        className={`w-5 h-5 shrink-0 mt-0.5 ${styles.icon}`}
        aria-hidden="true"
      />
      <div className="flex-1 min-w-0 space-y-1">
        <p className="leading-relaxed break-words">{message}</p>
        {resolvedAction && (
          <div>
            <Link
              href={resolvedAction.to}
              className="inline-block text-xs font-semibold underline underline-offset-2 hover:opacity-80 transition-opacity"
            >
              {resolvedAction.label} &rarr;
            </Link>
          </div>
        )}
        {onRetry && (
          <button
            type="button"
            onClick={onRetry}
            className="text-xs font-semibold underline underline-offset-2 hover:opacity-80 transition-opacity"
          >
            Try again
          </button>
        )}
      </div>
      {onDismiss && (
        <button
          type="button"
          onClick={onDismiss}
          aria-label="Dismiss alert"
          className="p-1 -mr-1 -mt-1 rounded-lg hover:bg-black/5 text-current/70 hover:text-current transition-colors"
        >
          <FaTimes className="w-3.5 h-3.5" aria-hidden="true" />
        </button>
      )}
    </div>
  );
};

export default AuthAlert;
