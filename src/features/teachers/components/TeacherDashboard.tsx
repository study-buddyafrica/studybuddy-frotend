import React, { useState, useEffect, useCallback } from "react";
import {
  FaHome,
  FaUserCircle,
  FaWallet,
  FaSignOutAlt,
  FaVideo,
  FaCalendarAlt,
  FaBookOpen,
  FaUsers,
} from "react-icons/fa";
import axios from "axios";
import { FHOST } from "@/lib/authHelpers";
import DashboardHeader from "@/components/layout/DashboardHeader";
import DashboardUpgradeBanner from "@/components/dashboard/DashboardUpgradeBanner";
import { authStorage } from "@/lib/authStorage";
import { authService } from "@/services/authService";
import { getUserDashboardData } from "@/services/onboardingService";
import LiveClass from "@/features/teachers/components/Liveclass";
import Scheduler from "@/features/teachers/components/Scheduler";
import MyLessons from "@/features/teachers/components/MyLessons";
import MyWallet from "@/features/teachers/components/mywallet";
import TeacherOverview from "@/features/teachers/components/TeacherOverview";
import StudentLeads from "@/features/teachers/components/StudentLeads";
import MyAccount from "@/features/teachers/components/MyAccount";

const TeacherDashboard = () => {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [activeComponent, setActiveComponent] = useState("dashboard");
  const [userInfo, setUserInfo] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [dashProfile, setDashProfile] = useState<any>(null);
  const [dashWallet, setDashWallet] = useState<{ balance?: string; currency?: string } | null>(null);
  const [successMessage, _setSuccessMessage] = useState("");
  const [errorMessage, _setErrorMessage] = useState("");

  const isVerified = Boolean(
    dashProfile?.is_verified === true ||
    dashProfile?.verification_status === "approved" ||
    dashProfile?.verification_status === "verified" ||
    userInfo?.is_verified === true ||
    userInfo?.verification_status === "approved",
  );

  const hydrate = useCallback(async () => {
    try {
      let token = authStorage.getAccessToken();
      if (!token && authStorage.getRefreshToken()) {
        try {
          token = await authService.refreshToken();
        } catch {
          /* ignore */
        }
      }

      const dash = await getUserDashboardData();
      if (dash.ok) {
        if (dash.user) {
          setUserInfo((prev: any) => ({
            ...(prev || {}),
            ...dash.user,
            profile: dash.profile,
          }));
        }
        setDashProfile(dash.profile);
        setDashWallet(dash.wallet || null);
      }

      // Optional teacher me endpoint for KYC flags
      try {
        const t = authStorage.getAccessToken();
        if (t) {
          const res = await axios.get(`${FHOST}/api/me/teacher/`, {
            headers: { Authorization: `Bearer ${t}` },
          });
          const raw = res.data || {};
          const p = raw.profile || raw;
          setDashProfile((prev: any) => ({ ...(prev || {}), ...p }));
          if (p.is_verified != null || p.verification_status) {
            setUserInfo((prev: any) =>
              prev
                ? {
                    ...prev,
                    is_verified: p.is_verified ?? prev.is_verified,
                    verification_status:
                      p.verification_status ?? prev.verification_status,
                  }
                : prev,
            );
          }
        }
      } catch {
        /* status payload is enough */
      }
    } catch (err: any) {
      console.warn("Teacher dashboard hydration failed:", err);
    }
  }, []);

  useEffect(() => {
    const stored =
      (typeof authStorage.getUserInfo === "function" &&
        authStorage.getUserInfo()) ||
      (() => {
        try {
          return JSON.parse(localStorage.getItem("userInfo") || "null");
        } catch {
          return null;
        }
      })();

    if (
      !stored &&
      !authStorage.isAuthenticated?.() &&
      !authStorage.getRefreshToken?.()
    ) {
      window.location.href = "/login";
      return;
    }

    if (stored) setUserInfo(stored);
    setIsLoading(false);
    hydrate();
  }, [hydrate]);

  const handleLogout = () => {
    authStorage.clearTokens();
    window.location.href = "/";
  };

  const navigation = [
    {
      name: "Overview",
      key: "dashboard",
      icon: <FaHome className="text-lg" />,
    },
    {
      name: "Classes & Schedule",
      key: "schedule",
      icon: <FaCalendarAlt className="text-lg" />,
    },
    {
      name: "Live Class Host",
      key: "live",
      icon: <FaVideo className="text-lg" />,
    },
    {
      name: "Video & Materials",
      key: "lessons",
      icon: <FaBookOpen className="text-lg" />,
    },
    {
      name: "Wallet & Escrow",
      key: "wallet",
      icon: <FaWallet className="text-lg" />,
    },
    {
      name: "Student Leads",
      key: "leads",
      icon: <FaUsers className="text-lg" />,
    },
    {
      name: "Profile & Verification",
      key: "account",
      icon: <FaUserCircle className="text-lg" />,
    },
  ];

  const renderDashboardHome = () => (
    <TeacherOverview
      userInfo={userInfo}
      dashProfile={dashProfile}
      dashWallet={dashWallet}
      onNavigate={setActiveComponent}
    />
  );

  const renderActive = () => {
    if (isLoading) {
      return (
        <div className="flex h-64 items-center justify-center">
          <div className="h-12 w-12 animate-spin rounded-full border-b-2 border-t-2 border-[#01B0F1]" />
        </div>
      );
    }

    switch (activeComponent) {
      case "dashboard":
        return renderDashboardHome();
      case "lessons":
        return <MyLessons userInfo={userInfo} />;
      case "live":
        return <LiveClass userInfo={userInfo} />;
      case "schedule":
        return <Scheduler userInfo={userInfo} />;
      case "wallet":
        return <MyWallet userInfo={userInfo} />;
      case "account":
        return <MyAccount />;
      case "leads":
        return <StudentLeads userInfo={userInfo} />;
      default:
        return renderDashboardHome();
    }
  };

  if (!userInfo) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#F8FAFC]">
        <div className="h-12 w-12 animate-spin rounded-full border-b-2 border-t-2 border-[#01B0F1]" />
      </div>
    );
  }

  return (
    <div className="app-dashboard flex min-h-screen bg-[#F8FAFC] font-josefin">
      <aside
        className={`fixed inset-y-0 z-50 w-[256px] transform border-r border-slate-200 bg-white shadow-sm transition-transform duration-300 ease-in-out ${
          sidebarOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0"
        }`}
      >
        <div
          className="pointer-events-none absolute -left-16 -top-16 h-56 w-56 rounded-full bg-[#01B0F1]/15 blur-3xl"
          aria-hidden
        />
        <div className="relative z-10 flex h-full flex-col px-5 py-8 lg:py-10">
          <div className="mb-8 flex items-center gap-3">
            <div className="inline-flex rounded-lg border border-slate-200 bg-sky-50 px-3 py-2">
              <img
                src="/images/logo.png"
                alt="StudyBuddy"
                className="h-8 w-auto object-contain"
              />
            </div>
            <div><h2 className="font-lilita text-lg leading-tight text-[#0B2635]">StudyBuddy Africa</h2><p className="mt-1 text-xs text-slate-500">Teacher &amp; Educator Portal</p></div>
          </div>

          <nav className="flex-1 space-y-1 overflow-y-auto">
            {navigation.map((item) => {
              const active = activeComponent === item.key;
              return (
                <button
                  key={item.key}
                  type="button"
                  onClick={() => {
                    setActiveComponent(item.key);
                    setSidebarOpen(false);
                  }}
                  className={`flex w-full items-center rounded-xl px-4 py-3 text-left font-josefin text-sm transition-all ${
                    active
                      ? "border-l-4 border-[#00506B] bg-sky-100 text-[#00506B]"
                      : "border-l-4 border-transparent text-slate-700 hover:bg-slate-100 hover:text-[#00506B]"
                  }`}
                >
                  <span className="mr-3 flex h-6 w-6 shrink-0 items-center justify-center">
                    {item.icon}
                  </span>
                  <span className="truncate">{item.name}</span>
                </button>
              );
            })}
          </nav>

          <button
            type="button"
            onClick={handleLogout}
            className="mt-4 flex w-full items-center gap-2 border-t border-slate-200 px-4 py-4 font-josefin text-sm text-slate-600 transition hover:bg-slate-50 hover:text-[#00506B]"
          >
            <FaSignOutAlt />
            Log out
          </button>
        </div>
      </aside>

      {sidebarOpen && (
        <div
          onClick={() => setSidebarOpen(false)}
          className="fixed inset-0 z-40 bg-black/50 lg:hidden"
        />
      )}

      <div className="flex flex-1 flex-col lg:pl-[256px]">
        <DashboardHeader
          role="teacher"
          title={activeComponent === "dashboard" ? "Educator Overview" : navigation.find((n: any) => n.key === activeComponent)?.name || "Teacher Dashboard"}
          rightContent={
            <span className={`hidden rounded-full px-3 py-1.5 text-xs font-semibold sm:inline-flex ${isVerified ? "bg-sky-100 text-[#015575]" : "bg-amber-100 text-amber-800"}`}>
              {isVerified ? "Verified Educator" : "Verification pending"}{dashProfile?.tsc_number ? ` • TSC ${dashProfile.tsc_number}` : ""}
            </span>
          }
          userInfo={userInfo}
          onLogout={handleLogout}
          onToggleSidebar={() => setSidebarOpen(true)}
          onViewProfile={() => setActiveComponent("account")}
          onEditProfile={() => setActiveComponent("account")}
        />
        <main className="flex-1 space-y-6 overflow-y-auto bg-[#F8FAFC] p-4 md:p-6 lg:p-8">
          <DashboardUpgradeBanner />
          {successMessage && (
            <div className="rounded-lg bg-emerald-50 px-4 py-2 font-josefin text-sm text-emerald-700">
              {successMessage}
            </div>
          )}
          {errorMessage && (
            <div className="rounded-lg bg-red-50 px-4 py-2 font-josefin text-sm text-red-700">
              {errorMessage}
            </div>
          )}
          {renderActive()}
        </main>
      </div>
    </div>
  );
};

export default TeacherDashboard;
