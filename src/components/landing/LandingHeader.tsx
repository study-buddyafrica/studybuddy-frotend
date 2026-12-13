"use client";

import React, { useEffect, useRef, useState, useSyncExternalStore } from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { ChevronDown, Menu, X } from "lucide-react";
import { authStorage } from "@/lib/authStorage";
import { LANDING_PROGRAMS_DROPDOWN } from "./landingData";

function subscribeAuth(callback: () => void) {
  if (typeof globalThis !== "undefined" && "addEventListener" in globalThis) {
    globalThis.addEventListener("storage", callback);
    return () => globalThis.removeEventListener("storage", callback);
  }
  return () => {};
}

function getAuthSnapshot(): boolean {
  return authStorage.isAuthenticated();
}

function getAuthServerSnapshot(): boolean {
  return false;
}

export interface LandingHeaderProps {
  activeHref?: string;
}

export default function LandingHeader({ activeHref }: LandingHeaderProps = {}) {
  const pathname = usePathname();
  const router = useRouter();
  const currentPath = activeHref ?? pathname ?? "/";
  const isHomeActive = currentPath === "/";
  const isAboutActive = currentPath === "/about-us";
  const [programsOpen, setProgramsOpen] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const isAuthenticated = useSyncExternalStore(
    subscribeAuth,
    getAuthSnapshot,
    getAuthServerSnapshot,
  );

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(event.target as Node)
      ) {
        setProgramsOpen(false);
      }
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setProgramsOpen(false);
        setMobileOpen(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, []);

  const handleLogout = () => {
    authStorage.clearTokens();
    setMobileOpen(false);
    router.push("/login");
  };

  const navLinkClass =
    "text-sm font-semibold text-[#40484d] hover:text-[#003d55] transition-colors py-1 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#015575] rounded";
  const activeNavLinkClass =
    "text-sm font-semibold text-[#003d55] border-b-2 border-[#003d55] py-1 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#015575]";

  return (
    <header className="sticky top-0 z-50 h-[72px] w-full bg-[#f5faff]/95 backdrop-blur-sm border-b border-[#c0c7ce]/40">
      <div className="mx-auto flex h-full max-w-[1280px] items-center justify-between px-6">
        <Link
          href="/"
          className="flex items-center flex-shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#015575] rounded"
        >
          <Image
            src="/images/logo.png"
            alt="StudyBuddy Africa"
            width={160}
            height={40}
            className="h-10 w-auto object-contain"
            priority
          />
        </Link>

        <nav
          aria-label="Primary"
          className="hidden lg:flex items-center gap-7"
        >
          <Link
            href="/"
            aria-current={isHomeActive ? "page" : undefined}
            className={isHomeActive ? activeNavLinkClass : navLinkClass}
          >
            Home
          </Link>

          <div ref={dropdownRef} className="relative">
            <button
              type="button"
              aria-haspopup="menu"
              aria-expanded={programsOpen}
              onClick={() => setProgramsOpen((prev) => !prev)}
              className={`${navLinkClass} inline-flex items-center gap-1`}
            >
              <span>Programs</span>
              <ChevronDown
                aria-hidden="true"
                className={`h-4 w-4 transition-transform duration-150 ${
                  programsOpen ? "rotate-180" : ""
                }`}
              />
            </button>
            {programsOpen && (
              <div
                role="menu"
                className="absolute left-0 top-full mt-2 w-64 rounded-xl border border-[#c0c7ce]/60 bg-white py-2 shadow-lg z-50"
              >
                {LANDING_PROGRAMS_DROPDOWN.map((item) => (
                  <Link
                    key={item.label}
                    role="menuitem"
                    href={item.href}
                    onClick={() => setProgramsOpen(false)}
                    className="block px-4 py-2.5 text-sm font-medium text-[#003d55] hover:bg-[#eaf5ff] transition-colors focus-visible:outline-2 focus-visible:outline-inset focus-visible:outline-[#015575]"
                  >
                    {item.label}
                  </Link>
                ))}
              </div>
            )}
          </div>

          <Link href="/tutors" className={navLinkClass}>
            Tutors
          </Link>
          <Link href="/pricing" className={navLinkClass}>
            Pricing
          </Link>
          <Link
            href="/about-us"
            aria-current={isAboutActive ? "page" : undefined}
            className={isAboutActive ? activeNavLinkClass : navLinkClass}
          >
            About Us
          </Link>
          <Link href="/faq" className={navLinkClass}>
            FAQ
          </Link>
        </nav>

        <div className="hidden lg:flex items-center gap-4">
          {isAuthenticated ? (
            <button
              type="button"
              onClick={handleLogout}
              className="text-sm font-semibold text-[#003d55] hover:text-[#015575] transition-colors px-2 py-1.5 rounded focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#015575]"
            >
              Log out
            </button>
          ) : (
            <Link
              href="/login"
              className="text-sm font-semibold text-[#003d55] hover:text-[#015575] transition-colors px-2 py-1.5 rounded focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#015575]"
            >
              Log in
            </Link>
          )}
          <Link
            href="/signup"
            className="rounded-lg bg-[#2abcfe] hover:bg-[#19aee8] text-[#001e2d] text-sm font-bold px-4 py-2.5 transition-colors shadow-xs focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#003d55]"
          >
            Start learning free
          </Link>
        </div>

        <button
          type="button"
          className="lg:hidden inline-flex items-center justify-center rounded-lg p-2.5 text-[#003d55] hover:bg-[#eaf5ff] transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#015575]"
          aria-label="Toggle navigation menu"
          aria-expanded={mobileOpen}
          onClick={() => setMobileOpen((prev) => !prev)}
        >
          {mobileOpen ? (
            <X aria-hidden="true" className="h-6 w-6" />
          ) : (
            <Menu aria-hidden="true" className="h-6 w-6" />
          )}
        </button>
      </div>

      {mobileOpen && (
        <div className="lg:hidden border-b border-[#c0c7ce]/50 bg-white px-6 py-4 shadow-md">
          <nav aria-label="Mobile Primary" className="flex flex-col space-y-1">
            <Link
              href="/"
              onClick={() => setMobileOpen(false)}
              aria-current={isHomeActive ? "page" : undefined}
              className={`rounded-lg px-3 py-2.5 text-sm font-semibold ${
                isHomeActive
                  ? "text-[#003d55] bg-[#eaf5ff]"
                  : "text-[#40484d] hover:bg-[#eaf5ff] hover:text-[#003d55]"
              }`}
            >
              Home
            </Link>
            <div className="pt-1 pb-1">
              <p className="px-3 py-1 text-xs font-bold uppercase tracking-wider text-[#00658c]">
                Programs
              </p>
              {LANDING_PROGRAMS_DROPDOWN.map((item) => (
                <Link
                  key={item.label}
                  href={item.href}
                  onClick={() => setMobileOpen(false)}
                  className="block rounded-lg px-3 py-2.5 text-sm font-medium text-[#40484d] hover:bg-[#eaf5ff] hover:text-[#003d55]"
                >
                  {item.label}
                </Link>
              ))}
            </div>
            <Link
              href="/tutors"
              onClick={() => setMobileOpen(false)}
              className="rounded-lg px-3 py-2.5 text-sm font-semibold text-[#40484d] hover:bg-[#eaf5ff] hover:text-[#003d55]"
            >
              Tutors
            </Link>
            <Link
              href="/pricing"
              onClick={() => setMobileOpen(false)}
              className="rounded-lg px-3 py-2.5 text-sm font-semibold text-[#40484d] hover:bg-[#eaf5ff] hover:text-[#003d55]"
            >
              Pricing
            </Link>
            <Link
              href="/about-us"
              onClick={() => setMobileOpen(false)}
              aria-current={isAboutActive ? "page" : undefined}
              className={`rounded-lg px-3 py-2.5 text-sm font-semibold ${
                isAboutActive
                  ? "text-[#003d55] bg-[#eaf5ff]"
                  : "text-[#40484d] hover:bg-[#eaf5ff] hover:text-[#003d55]"
              }`}
            >
              About Us
            </Link>
            <Link
              href="/faq"
              onClick={() => setMobileOpen(false)}
              className="rounded-lg px-3 py-2.5 text-sm font-semibold text-[#40484d] hover:bg-[#eaf5ff] hover:text-[#003d55]"
            >
              FAQ
            </Link>
            <div className="border-t border-[#c0c7ce]/40 pt-3 mt-2 flex flex-col gap-2">
              {isAuthenticated ? (
                <button
                  type="button"
                  onClick={handleLogout}
                  className="rounded-lg px-3 py-2.5 text-left text-sm font-semibold text-[#003d55] hover:bg-[#eaf5ff]"
                >
                  Log out
                </button>
              ) : (
                <Link
                  href="/login"
                  onClick={() => setMobileOpen(false)}
                  className="rounded-lg px-3 py-2.5 text-sm font-semibold text-[#003d55] hover:bg-[#eaf5ff]"
                >
                  Log in
                </Link>
              )}
              <Link
                href="/signup"
                onClick={() => setMobileOpen(false)}
                className="rounded-lg bg-[#2abcfe] py-3 text-center text-sm font-bold text-[#001e2d]"
              >
                Start learning free
              </Link>
            </div>
          </nav>
        </div>
      )}
    </header>
  );
}
