"use client";

import React, { createContext, useContext, useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  Bell,
  BookOpen,
  GraduationCap,
  LayoutGrid,
  LogOut,
  Menu,
  Settings,
  TrendingUp,
  Users,
  Video,
  Wallet,
  X,
} from "lucide-react";
import { authStorage } from "@/lib/authStorage";
import DashboardUpgradeBanner from "@/components/dashboard/DashboardUpgradeBanner";
import { studentApi } from "./api";
import { useStudentResource } from "./useStudentResource";
import { Avatar } from "./ui";
import { CX } from "./format";
import type { StudentMeResponse } from "./types";

export type StudentSection =
  | "overview"
  | "lessons"
  | "tutors"
  | "live-class"
  | "performance"
  | "wallet"
  | "videos"
  | "profile";

interface NavItem {
  key: StudentSection;
  label: string;
  href: string;
  icon: React.ComponentType<{ className?: string }>;
}

const NAV_ITEMS: NavItem[] = [
  { key: "overview", label: "Overview", href: "/student-dashboard", icon: LayoutGrid },
  { key: "lessons", label: "My Lessons", href: "/student-dashboard/lessons", icon: BookOpen },
  { key: "tutors", label: "Find Tutors", href: "/student-dashboard/tutors", icon: Users },
  { key: "live-class", label: "Live Class", href: "/student-dashboard/live-class", icon: Video },
  { key: "performance", label: "Performance", href: "/student-dashboard/performance", icon: TrendingUp },
  { key: "wallet", label: "Wallet", href: "/student-dashboard/wallet", icon: Wallet },
  { key: "videos", label: "Video Library", href: "/student-dashboard/videos", icon: GraduationCap },
  { key: "profile", label: "Profile & Settings", href: "/student-dashboard/profile", icon: Settings },
];

export const SECTION_TITLES: Record<StudentSection, string> = {
  overview: "Student Overview",
  lessons: "My Lessons",
  tutors: "Find Tutors",
  "live-class": "Live Class",
  performance: "Performance & Attendance",
  wallet: "Wallet",
  videos: "Video Library",
  profile: "Profile & Settings",
};

interface WorkspaceContextValue {
  me: StudentMeResponse | null;
  meLoading: boolean;
  meError: unknown;
  reloadMe: () => void;
  displayName: string;
  profileChip: string;
}

const WorkspaceContext = createContext<WorkspaceContextValue>({
  me: null,
  meLoading: true,
  meError: null,
  reloadMe: () => {},
  displayName: "Student",
  profileChip: "Student",
});

export const useStudentWorkspace = () => useContext(WorkspaceContext);

function buildProfileChip(me: StudentMeResponse | null): string {
  if (!me) return "Student";
  const pieces: string[] = [];
  const tier = me.profile?.education_level?.name;
  const curriculum = me.profile?.curriculum_type;
  const grade = me.profile?.grade?.level;
  if (tier) pieces.push(tier);
  if (!tier && curriculum) pieces.push(String(curriculum));
  if (grade) pieces.push(grade);
  return pieces.length > 0 ? pieces.join(" · ") : "Student";
}

export default function StudentShell({
  section,
  children,
}: {
  section: StudentSection;
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const [mobileOpen, setMobileOpen] = useState(false);

  const meState = useStudentResource<StudentMeResponse>(() => studentApi.getStudentMe(), []);

  useEffect(() => {
    setMobileOpen(false);
  }, [pathname]);

  const me = meState.data;
  const displayName =
    [me?.user?.first_name, me?.user?.last_name].filter(Boolean).join(" ").trim() ||
    me?.user?.username ||
    authStorage.getUserInfo()?.first_name ||
    "Student";
  const profileChip = buildProfileChip(me);

  const handleLogout = () => {
    authStorage.clearTokens();
    router.replace("/");
  };

  const sidebar = (
    <div className="flex h-full flex-col bg-white">
      <div className="flex items-center gap-3 border-b border-slate-100 px-5 py-5">
        <span className="flex h-11 w-11 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-[#013349]">
          <img src="/images/logo.png" alt="StudyBuddy Africa" className="h-9 w-9 object-contain" />
        </span>
        <div className="min-w-0">
          <p className="truncate font-lilita text-lg leading-tight text-[#013349]">
            StudyBuddy Africa
          </p>
          <p className="font-josefin text-[11px] uppercase tracking-wider text-slate-400">
            Student Portal
          </p>
        </div>
      </div>

      <nav aria-label="Student dashboard navigation" className="flex-1 space-y-1 overflow-y-auto px-3 py-4">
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
    <WorkspaceContext.Provider
      value={{
        me,
        meLoading: meState.loading,
        meError: meState.error,
        reloadMe: meState.reload,
        displayName,
        profileChip,
      }}
    >
      <div className="app-dashboard min-h-screen bg-[#F5FAFF] font-josefin text-slate-700">
        {/* Desktop sidebar */}
        <aside className="fixed inset-y-0 left-0 z-40 hidden w-[250px] border-r border-slate-200 lg:block">
          {sidebar}
        </aside>

        {/* Mobile drawer */}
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
                {SECTION_TITLES[section]}
              </h1>
            </div>

            <div className="flex items-center gap-2 sm:gap-4">
              <span className="hidden rounded-full bg-[#01B0F1]/10 px-3 py-1 font-josefin text-xs font-semibold text-[#015575] sm:inline-flex">
                {profileChip}
              </span>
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
                <Avatar
                  src={me?.profile?.profile_picture}
                  name={displayName}
                  size="sm"
                />
                <span className="hidden max-w-[140px] truncate font-josefin text-sm font-semibold text-[#013349] md:inline">
                  {displayName}
                </span>
              </div>
            </div>
          </header>

          <main className="mx-auto w-full max-w-[1360px] flex-1 space-y-5 px-4 py-5 sm:px-6 lg:px-8">
            <DashboardUpgradeBanner />
            {children}
          </main>
        </div>
      </div>
    </WorkspaceContext.Provider>
  );
}
