"use client";

import React, { createContext, useContext, useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  Bell,
  CalendarDays,
  FileVideo,
  LayoutGrid,
  LogOut,
  Menu,
  ShieldCheck,
  Users,
  Video,
  Wallet,
  X,
} from "lucide-react";
import { authStorage } from "@/lib/authStorage";
import DashboardUpgradeBanner from "@/components/dashboard/DashboardUpgradeBanner";
import { Avatar, StatusPill } from "@/features/students/workspace/ui";
import { teacherApi } from "./api";
import { useTeacherResource } from "./useTeacherResource";
import {
  CX,
  isVerifiedTeacher,
  teacherProfileSubjects,
  verificationLabel,
} from "./format";
import type { TeacherMeResponse, TeacherMeProfile } from "./types";

export type TeacherSection =
  | "overview"
  | "classes"
  | "live-class"
  | "videos"
  | "wallet"
  | "profile";

interface NavItem {
  key: TeacherSection;
  label: string;
  href: string;
  icon: React.ComponentType<{ className?: string }>;
}

const NAV_ITEMS: NavItem[] = [
  { key: "overview", label: "Overview", href: "/teacher-dashboard", icon: LayoutGrid },
  { key: "classes", label: "Classes & Schedule", href: "/teacher-dashboard/classes", icon: CalendarDays },
  { key: "live-class", label: "Live Class Host", href: "/teacher-dashboard/live-class", icon: Video },
  { key: "videos", label: "Video & Materials", href: "/teacher-dashboard/videos", icon: FileVideo },
  { key: "wallet", label: "Wallet & Escrow", href: "/teacher-dashboard/wallet", icon: Wallet },
  { key: "profile", label: "Profile & Verification", href: "/teacher-dashboard/profile", icon: Users },
];

export const TEACHER_SECTION_TITLES: Record<TeacherSection, string> = {
  overview: "Educator Overview",
  classes: "Classes & Schedule",
  "live-class": "Live Class Host",
  videos: "Video & Materials",
  wallet: "Wallet & Escrow",
  profile: "Profile & Verification",
};

interface TeacherContextValue {
  me: TeacherMeResponse | null;
  meLoading: boolean;
  meError: unknown;
  reloadMe: () => void;
  displayName: string;
  profile: TeacherMeProfile | null;
  isVerified: boolean;
  ratingSummary: { average_rating?: number | null; rating_count?: number } | null;
}

const TeacherContext = createContext<TeacherContextValue>({
  me: null,
  meLoading: true,
  meError: null,
  reloadMe: () => {},
  displayName: "Educator",
  profile: null,
  isVerified: false,
  ratingSummary: null,
});

export const useTeacherWorkspace = () => useContext(TeacherContext);

export function teacherChipLabel(profile: TeacherMeProfile | null): string {
  if (!profile) return "Educator";
  if (isVerifiedTeacher(profile)) {
    return profile.tsc_number ? "Verified Educator · TSC Certified" : "Verified Educator";
  }
  return verificationLabel(profile);
}

export default function TeacherShell({
  section,
  children,
}: {
  section: TeacherSection;
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const [mobileOpen, setMobileOpen] = useState(false);

  const meState = useTeacherResource<TeacherMeResponse>(() => teacherApi.getTeacherMe(), []);
  const me = meState.data;
  const profile = me?.profile || null;

  const teacherProfileId = profile?.id || "";
  const ratingState = useTeacherResource(
    () => teacherApi.getTeacherRatings(teacherProfileId),
    [teacherProfileId],
    Boolean(teacherProfileId),
  );

  useEffect(() => {
    setMobileOpen(false);
  }, [pathname]);

  const storedUser = authStorage.getUserInfo();
  const storedFirst = typeof storedUser?.first_name === "string" ? storedUser.first_name : "";
  const storedLast = typeof storedUser?.last_name === "string" ? storedUser.last_name : "";
  const storedUsername = typeof storedUser?.username === "string" ? storedUser.username : "";
  const displayName =
    [me?.user?.first_name, me?.user?.last_name].filter((v): v is string => Boolean(v)).join(" ").trim() ||
    me?.user?.username ||
    `${storedFirst} ${storedLast}`.trim() ||
    storedUsername ||
    "Educator";

  const subjects = teacherProfileSubjects(profile);
  const subLabel = subjects.length > 0 ? subjects.slice(0, 4).join(" · ") : "Educator";

  const handleLogout = () => {
    authStorage.clearTokens();
    router.replace("/");
  };

  const isVerified = isVerifiedTeacher(profile);
  const verificationStatus = String(profile?.verification_status || "").toLowerCase();

  const sidebar = (
    <div className="flex h-full flex-col bg-white">
      <div className="flex items-center gap-3 border-b border-slate-100 px-5 py-5">
        <span className="flex h-11 w-11 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-[#013349]">
          <img src="/images/logo.png" alt="StudyBuddy Africa" className="h-9 w-9 object-contain" />
        </span>
        <div className="min-w-0">
          <p className="truncate font-lilita text-lg leading-tight text-[#013349]">StudyBuddy Africa</p>
          <p className="font-josefin text-[11px] uppercase tracking-wider text-slate-400">
            Teacher &amp; Educator Portal
          </p>
        </div>
      </div>

      <nav aria-label="Teacher dashboard navigation" className="flex-1 space-y-1 overflow-y-auto px-3 py-4">
        {NAV_ITEMS.map((item) => {
          const active = section === item.key;
          const Icon = item.icon;
          return (
            <Link
              key={item.key}
              href={item.href}
              aria-current={active ? "page" : undefined}
              className={CX(
                "flex items-center gap-3 rounded-xl px-4 py-2.5 font-josefin text-sm font-medium transition",
                active
                  ? "bg-[#015575] text-white shadow-sm"
                  : "text-slate-600 hover:bg-[#F5FAFF] hover:text-[#015575]",
              )}
            >
              <Icon className="h-4 w-4 shrink-0" />
              <span className="truncate">{item.label}</span>
            </Link>
          );
        })}
      </nav>

      <div className="border-t border-slate-100 px-3 py-4">
        <button
          type="button"
          onClick={handleLogout}
          className="flex w-full items-center gap-3 rounded-xl px-4 py-2.5 font-josefin text-sm font-medium text-slate-600 transition hover:bg-red-50 hover:text-red-600 focus:outline-none focus:ring-2 focus:ring-[#01B0F1]/40"
        >
          <LogOut className="h-4 w-4 shrink-0" />
          Log out
        </button>
      </div>
    </div>
  );

  return (
    <TeacherContext.Provider
      value={{
        me,
        meLoading: meState.loading,
        meError: meState.error,
        reloadMe: meState.reload,
        displayName,
        profile,
        isVerified,
        ratingSummary: ratingState.data,
      }}
    >
      <div className="app-dashboard min-h-screen bg-[#F5FAFF] font-josefin text-slate-700">
        <aside className="fixed inset-y-0 left-0 z-40 hidden w-[250px] border-r border-slate-200 lg:block">
          {sidebar}
        </aside>

        {mobileOpen && (
          <div className="fixed inset-0 z-50 lg:hidden">
            <div
              className="absolute inset-0 bg-[#013349]/50"
              onClick={() => setMobileOpen(false)}
              aria-hidden="true"
            />
            <aside className="absolute inset-y-0 left-0 w-[270px] max-w-[85vw] shadow-2xl">
              <button
                type="button"
                onClick={() => setMobileOpen(false)}
                aria-label="Close navigation"
                className="absolute right-3 top-4 z-10 rounded-lg p-1.5 text-slate-400 hover:bg-slate-100"
              >
                <X className="h-4 w-4" />
              </button>
              {sidebar}
            </aside>
          </div>
        )}

        <div className="flex min-h-screen min-w-0 flex-col lg:pl-[250px]">
          <header className="sticky top-0 z-30 flex items-center justify-between gap-3 border-b border-slate-200 bg-white px-4 py-3 sm:px-6">
            <div className="flex min-w-0 items-center gap-3">
              <button
                type="button"
                onClick={() => setMobileOpen(true)}
                aria-label="Open navigation"
                className="rounded-lg border border-slate-200 p-2 text-[#015575] lg:hidden"
              >
                <Menu className="h-4 w-4" />
              </button>
              <h1 className="truncate font-lilita text-lg text-[#013349] sm:text-xl">
                {TEACHER_SECTION_TITLES[section]}
              </h1>
            </div>

            <div className="flex items-center gap-2 sm:gap-4">
              <StatusPill
                tone={
                  isVerified
                    ? "bg-[#01B0F1]/10 text-[#015575] border-[#01B0F1]/30"
                    : verificationStatus === "rejected"
                      ? "bg-red-50 text-red-700 border-red-200"
                      : "bg-amber-50 text-amber-700 border-amber-200"
                }
              >
                <ShieldCheck className="mr-1 h-3 w-3" aria-hidden="true" />
                <span className="hidden sm:inline">{teacherChipLabel(profile)}</span>
                <span className="sm:hidden">{isVerified ? "Verified" : "KYC"}</span>
              </StatusPill>
              <button
                type="button"
                disabled
                title="Notifications are not part of this delivery slice"
                aria-label="Notifications (not available yet)"
                className="hidden rounded-full p-2 text-slate-400 sm:inline-flex"
              >
                <Bell className="h-5 w-5" />
              </button>
              <div className="flex items-center gap-2">
                <Avatar src={profile?.profile_picture} name={displayName} size="sm" />
                <div className="hidden md:block">
                  <p className="max-w-[160px] truncate font-josefin text-sm font-semibold leading-tight text-[#013349]">
                    {displayName}
                  </p>
                  <p className="max-w-[160px] truncate font-josefin text-[11px] text-slate-400">
                    {subLabel}
                  </p>
                </div>
              </div>
            </div>
          </header>

          <main className="mx-auto w-full max-w-[1360px] flex-1 space-y-5 px-4 py-5 sm:px-6 lg:px-8">
            <DashboardUpgradeBanner />

            {/* KYC banners preserved from the legacy dashboard flow */}
            {!meState.loading && profile && !isVerified && verificationStatus === "rejected" && (
              <div
                role="alert"
                className="flex flex-col gap-3 rounded-2xl border border-red-200 bg-red-50 p-4 sm:flex-row sm:items-center sm:justify-between"
              >
                <div>
                  <p className="font-lilita text-lg text-[#015575]">KYC / credential review rejected</p>
                  <p className="mt-1 font-josefin text-sm text-red-700">
                    Your KYC or teaching credential submission was rejected. Upload clear, valid
                    documents to re-enter review.
                  </p>
                </div>
                <Link
                  href="/onboarding/teacher?step=2"
                  className="inline-flex shrink-0 items-center justify-center rounded-xl bg-[#015575] px-4 py-2.5 font-josefin text-sm font-semibold text-white hover:bg-[#01B0F1]"
                >
                  Resubmit KYC Documents
                </Link>
              </div>
            )}
            {!meState.loading && profile && !isVerified && verificationStatus !== "rejected" && (
              <div
                role="status"
                className="rounded-2xl border border-amber-200 bg-amber-50 p-4"
              >
                <p className="font-lilita text-lg text-[#015575]">KYC verification in progress</p>
                <p className="mt-1 font-josefin text-sm text-amber-800">
                  Your KYC documents are under review. You can set up your profile while the team
                  completes verification; students only see verified educators in the public
                  directory.
                </p>
              </div>
            )}

            {children}
          </main>
        </div>
      </div>
    </TeacherContext.Provider>
  );
}
