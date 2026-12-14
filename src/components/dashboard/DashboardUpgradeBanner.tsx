"use client";

import React, { useState } from "react";
import { Sparkles, X } from "lucide-react";

export interface DashboardUpgradeBannerProps {
  className?: string;
  defaultDismissed?: boolean;
  onDismiss?: () => void;
}

export default function DashboardUpgradeBanner({
  className = "",
  defaultDismissed = false,
  onDismiss,
}: DashboardUpgradeBannerProps) {
  const [dismissed, setDismissed] = useState(defaultDismissed);

  if (dismissed) {
    return null;
  }

  return (
    <div
      role="status"
      aria-label="Dashboard update notice"
      data-testid="dashboard-upgrade-banner"
      className={`flex items-start justify-between gap-3 rounded-2xl border border-[#01B0F1]/30 bg-gradient-to-r from-[#01B0F1]/10 via-white to-[#015575]/5 px-4 py-3.5 shadow-sm sm:items-center sm:px-5 ${className}`.trim()}
    >
      <div className="flex min-w-0 flex-1 items-start gap-3 sm:items-center">
        <div
          className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#01B0F1]/15 text-[#015575] sm:mt-0"
          aria-hidden="true"
        >
          <Sparkles className="h-4 w-4 text-[#01B0F1]" />
        </div>
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <p className="font-lilita text-sm tracking-wide text-[#015575] sm:text-base">
              A refreshed dashboard experience is coming soon
            </p>
            <span className="rounded-full bg-[#015575]/10 px-2.5 py-0.5 font-josefin text-[11px] font-semibold uppercase tracking-wider text-[#015575]">
              Preview
            </span>
          </div>
          <p className="mt-0.5 font-josefin text-xs leading-relaxed text-slate-600 sm:text-sm">
            We&apos;re updating your workspace layout. All current dashboard features, lessons, and account tools remain active.
          </p>
        </div>
      </div>
      <button
        type="button"
        onClick={() => {
          setDismissed(true);
          onDismiss?.();
        }}
        aria-label="Dismiss dashboard update notice"
        className="shrink-0 rounded-lg p-1.5 text-slate-400 transition-colors hover:bg-[#015575]/10 hover:text-[#015575] focus:outline-none focus:ring-2 focus:ring-[#01B0F1]/50"
      >
        <X className="h-4 w-4" />
      </button>
    </div>
  );
}
