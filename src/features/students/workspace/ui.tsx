"use client";

import React, { useEffect } from "react";
import { AlertCircle, Loader2, RefreshCw, X } from "lucide-react";
import { CX, errorMessageFrom, pickInitials } from "./format";

export function LoadingBlock({ label = "Loading…" }: { label?: string }) {
  return (
    <div
      role="status"
      aria-live="polite"
      className="flex min-h-[180px] items-center justify-center rounded-2xl border border-slate-100 bg-white p-8 text-slate-500 shadow-sm"
    >
      <Loader2 className="mr-2 h-5 w-5 animate-spin text-[#01B0F1]" aria-hidden="true" />
      <span className="font-josefin text-sm">{label}</span>
    </div>
  );
}

export function ErrorBlock({
  error,
  onRetry,
  title = "We couldn’t load this section",
}: {
  error: unknown;
  onRetry?: () => void;
  title?: string;
}) {
  const anyError = error as { status?: number };
  const statusNote =
    anyError?.status === 401
      ? "Your session may have expired — sign in again to continue."
      : anyError?.status === 403
        ? "This account doesn’t have access to this student data."
        : undefined;

  return (
    <div
      role="alert"
      className="rounded-2xl border border-red-200 bg-red-50/60 p-5 shadow-sm"
    >
      <div className="flex items-start gap-3">
        <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-red-600" aria-hidden="true" />
        <div className="min-w-0 flex-1">
          <p className="font-lilita text-lg text-[#015575]">{title}</p>
          <p className="mt-1 font-josefin text-sm text-red-700">{errorMessageFrom(error)}</p>
          {statusNote && (
            <p className="mt-1 font-josefin text-xs text-red-600/80">{statusNote}</p>
          )}
          {onRetry && (
            <button
              type="button"
              onClick={onRetry}
              className="mt-3 inline-flex items-center gap-2 rounded-lg bg-[#015575] px-3 py-1.5 font-josefin text-xs font-semibold text-white transition hover:bg-[#01B0F1] focus:outline-none focus:ring-2 focus:ring-[#01B0F1]/50"
            >
              <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
              Try again
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

export function EmptyState({
  title,
  description,
  action,
}: {
  title: string;
  description?: string;
  action?: React.ReactNode;
}) {
  return (
    <div className="rounded-2xl border border-dashed border-slate-200 bg-white p-8 text-center">
      <p className="font-lilita text-lg text-[#015575]">{title}</p>
      {description && (
        <p className="mx-auto mt-2 max-w-md font-josefin text-sm text-slate-500">
          {description}
        </p>
      )}
      {action && <div className="mt-4 flex justify-center">{action}</div>}
    </div>
  );
}

export function StatusPill({
  children,
  tone = "bg-slate-100 text-slate-600 border-slate-200",
}: {
  children: React.ReactNode;
  tone?: string;
}) {
  return (
    <span
      className={CX(
        "inline-flex items-center rounded-full border px-2.5 py-0.5 font-josefin text-[11px] font-semibold",
        tone,
      )}
    >
      {children}
    </span>
  );
}

export function Avatar({
  src,
  name,
  size = "md",
}: {
  src?: string | null;
  name?: string | null;
  size?: "sm" | "md" | "lg";
}) {
  const [failed, setFailed] = React.useState(false);
  const dimension =
    size === "sm" ? "h-8 w-8 text-[11px]" : size === "lg" ? "h-14 w-14 text-lg" : "h-10 w-10 text-sm";
  if (src && !failed) {
    return (
      <img
        src={src}
        alt={name ? `${name} profile` : "Profile"}
        onError={() => setFailed(true)}
        className={CX(dimension, "shrink-0 rounded-full object-cover")}
      />
    );
  }
  return (
    <span
      aria-hidden="true"
      className={CX(
        dimension,
        "inline-flex shrink-0 items-center justify-center rounded-full bg-[#015575]/10 font-lilita font-semibold text-[#015575]",
      )}
    >
      {pickInitials(name)}
    </span>
  );
}

export function Modal({
  open,
  title,
  subtitle,
  onClose,
  children,
  maxWidth = "max-w-xl",
  testId,
}: {
  open: boolean;
  title: string;
  subtitle?: string;
  onClose: () => void;
  children: React.ReactNode;
  maxWidth?: string;
  testId?: string;
}) {
  useEffect(() => {
    if (!open) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-[60] flex items-end justify-center bg-[#013349]/50 p-0 sm:items-center sm:p-4">
      <div
        role="dialog"
        aria-modal="true"
        aria-label={title}
        data-testid={testId}
        className={CX(
          "max-h-[92vh] w-full overflow-y-auto rounded-t-2xl bg-white shadow-2xl sm:rounded-2xl",
          maxWidth,
        )}
      >
        <div className="sticky top-0 z-10 flex items-start justify-between gap-4 border-b border-slate-100 bg-white/95 px-5 py-4 backdrop-blur sm:px-6">
          <div className="min-w-0">
            <h2 className="font-lilita text-xl text-[#015575]">{title}</h2>
            {subtitle && (
              <p className="mt-0.5 font-josefin text-xs text-slate-500">{subtitle}</p>
            )}
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close dialog"
            className="rounded-lg p-1.5 text-slate-400 transition hover:bg-slate-100 hover:text-[#015575] focus:outline-none focus:ring-2 focus:ring-[#01B0F1]/50"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
        <div className="px-5 py-5 sm:px-6">{children}</div>
      </div>
    </div>
  );
}

export function FieldLabel({
  htmlFor,
  children,
}: {
  htmlFor: string;
  children: React.ReactNode;
}) {
  return (
    <label
      htmlFor={htmlFor}
      className="mb-1 block font-josefin text-xs font-semibold uppercase tracking-wide text-slate-500"
    >
      {children}
    </label>
  );
}

export const inputClass =
  "w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 font-josefin text-sm text-slate-800 outline-none transition focus:border-[#01B0F1] focus:ring-2 focus:ring-[#01B0F1]/25 disabled:bg-slate-50 disabled:text-slate-400";

export const primaryButtonClass =
  "inline-flex items-center justify-center gap-2 rounded-xl bg-[#015575] px-4 py-2.5 font-josefin text-sm font-semibold text-white transition hover:bg-[#01B0F1] focus:outline-none focus:ring-2 focus:ring-[#01B0F1]/50 disabled:cursor-not-allowed disabled:opacity-50";

export const secondaryButtonClass =
  "inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 font-josefin text-sm font-semibold text-[#015575] transition hover:border-[#01B0F1] hover:text-[#01B0F1] focus:outline-none focus:ring-2 focus:ring-[#01B0F1]/40 disabled:cursor-not-allowed disabled:opacity-50";
