'use client';
import React, { useSyncExternalStore } from "react";
import Link from "next/link";

function subscribe(callback: () => void) {
  if (typeof globalThis !== "undefined" && 'addEventListener' in globalThis) {
    globalThis.addEventListener("storage", callback);
    return () => globalThis.removeEventListener("storage", callback);
  }
  return () => {};
}

function getSnapshot(): boolean {
  if (typeof window === "undefined") return false;
  return !localStorage.getItem("cookieConsent");
}

function getServerSnapshot(): boolean {
  return false;
}

export default function CookieConsent() {
  const showConsent = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
  const [dismissed, setDismissed] = React.useState(false);

  const handleAccept = () => {
    if (typeof window !== "undefined") {
      localStorage.setItem("cookieConsent", "accepted");
    }
    setDismissed(true);
  };

  const handleDecline = () => {
    if (typeof window !== "undefined") {
      localStorage.setItem("cookieConsent", "declined");
    }
    setDismissed(true);
  };

  if (!showConsent || dismissed) {
    return null;
  }

  return (
    <div className="fixed bottom-0 left-0 right-0 z-50 bg-[#015575] text-white p-4 shadow-lg border-t border-[#01B0F1]/30 flex flex-col sm:flex-row items-center justify-between gap-4">
      <p className="text-sm font-josefin leading-relaxed max-w-3xl">
        We use cookies to enhance your browsing experience, serve personalized content, and analyze our traffic. By clicking &quot;Accept All&quot;, you consent to our use of cookies. Read our{" "}
        <Link href="/cookies-policy" className="underline text-[#01B0F1] hover:text-white transition">
          Cookie Policy
        </Link>.
      </p>
      <div className="flex items-center gap-3 flex-shrink-0">
        <button
          type="button"
          onClick={handleDecline}
          className="px-4 py-2 rounded-lg border border-white/30 text-xs font-semibold text-white hover:bg-white/10 transition"
        >
          Decline
        </button>
        <button
          type="button"
          onClick={handleAccept}
          className="px-5 py-2 rounded-lg bg-[#01B0F1] hover:bg-white hover:text-[#015575] text-xs font-semibold text-white transition"
        >
          Accept All
        </button>
      </div>
    </div>
  );
}
