import React, { useState, useEffect } from "react";
import {
  FaHome,
  FaUserCircle,
  FaWallet,
  FaChartLine,
  FaHistory,
  FaSignOutAlt,
  FaBookOpen,
  FaGraduationCap,
  FaCalendarAlt,
  FaSun,
  FaMoon,
} from "react-icons/fa";
import MyWallet from "@/features/students/components/MyWallet";
import MyLessons from "@/features/students/components/MyLessons";
import TeacherProfiles from "@/features/students/components/TeachersProfiles";
import VideoApp from "@/features/students/components/VideoApp";
import StudentsHome from "@/features/students/components/studentsHome";
import Performance from "@/features/students/components/Performance";
import StudentViewProfile from "@/features/students/components/StudentViewProfile";
import axios from "axios";
import { FHOST } from "@/lib/authHelpers";
import DashboardHeader from "@/components/layout/DashboardHeader";
import DashboardUpgradeBanner from "@/components/dashboard/DashboardUpgradeBanner";
import { authStorage } from "@/lib/authStorage";
import { authService } from "@/services/authService";
import { getUserDashboardData } from "@/services/onboardingService";
import StudentOverview from "@/features/students/components/StudentOverview";
import StudentLiveClass from "@/features/students/components/StudentLiveClass";
import StudentProfileUpdate from "@/features/students/components/StudentProfileUpdate";

const DashboardHome = () => {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [activeComponent, setActiveComponent] = useState("dashboard");
  const [successMessage, _setSuccessMessage] = useState("");
  const [errorMessage, _setErrorMessage] = useState("");
  const [userInfo, setUserInfo] = useState<any>(null);
  const [darkMode, setDarkMode] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [focusMode, setFocusMode] = useState(false);
  const [dashProfile, setDashProfile] = useState<any>(null);
  const [dashWallet, setDashWallet] = useState({
    balance: "0.00",
    currency: "KES",
  });

  const _getProfileId = (user: any) => {
    if (user?.profile_id) return user.profile_id;
    if (user?.id) return user.id;
    try {
      const token = authStorage.getAccessToken();
      if (token) {
        const payload = JSON.parse(atob(token.split(".")[1]));
        return payload.profile_id || payload.user_id || user?.id;
      }
    } catch (error: any) {
      console.error("Error extracting profile_id from token:", error);
    }
    return user?.id;
  };

  useEffect(() => {
    const storedUserInfo = JSON.parse(localStorage.getItem("userInfo") || "null" || "null");
    const searchParams = new URLSearchParams(window.location.search);
    const studentIdFromQuery = searchParams.get("student_id");
    const studentIdFromStorage = localStorage.getItem("view_as_student_id");

    const initializeDarkMode = () => {
      const prefersDark = window.matchMedia(
        "(prefers-color-scheme: dark)",
      ).matches;
      setDarkMode(prefersDark);
    };

    const initializeFromImpersonation = async (studentId: any) => {
      try {
        const response = await axios
          .get(`${FHOST}/users/student/${studentId}`)
          .catch(() => null);
        const studentData = response?.data?.student || response?.data || null;
        const nameFromStorage = localStorage.getItem("view_as_student_name");
        const emailFromStorage = localStorage.getItem("view_as_student_email");
        const impersonatedUser = studentData
          ? {
              ...studentData,
              id: studentData.id || Number(studentId),
              username:
                studentData.username ||
                studentData.full_name ||
                nameFromStorage ||
                `Student ${studentId}`,
              full_name:
                studentData.full_name ||
                studentData.username ||
                nameFromStorage ||
                `Student ${studentId}`,
              email: studentData.email || emailFromStorage || "",
              role: studentData.role || "student",
              impersonated: true,
            }
          : {
              id: Number(studentId),
              username: nameFromStorage || `Student ${studentId}`,
              full_name: nameFromStorage || `Student ${studentId}`,
              email: emailFromStorage || "",
              role: "student",
              impersonated: true,
            };
        setUserInfo(impersonatedUser);
      } catch {
        const nameFromStorage = localStorage.getItem("view_as_student_name");
        const emailFromStorage = localStorage.getItem("view_as_student_email");
        setUserInfo({
          id: Number(studentId),
          username: nameFromStorage || `Student ${studentId}`,
          full_name: nameFromStorage || `Student ${studentId}`,
          email: emailFromStorage || "",
          role: "student",
          impersonated: true,
        });
      } finally {
        setIsLoading(false);
      }
    };

    const hydrateDashboard = async () => {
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
          setDashWallet(dash.wallet || { balance: "0.00", currency: "KES" });
        }
      } catch (err: any) {
        console.warn("Dashboard hydration failed:", err);
      } finally {
      }
    };

    const impersonationId = studentIdFromQuery || studentIdFromStorage;
    if (impersonationId) {
      initializeFromImpersonation(impersonationId).finally(initializeDarkMode);
      return;
    }

    if (storedUserInfo) {
      setUserInfo(storedUserInfo);
      setIsLoading(false);
      initializeDarkMode();
      hydrateDashboard();
      return;
    }

    window.location.href = "/login";
    initializeDarkMode();
  }, []);

  useEffect(() => {
    const onProfileUpdate = () => {
      const updatedUserInfo = JSON.parse(localStorage.getItem("userInfo") || "null" || "null");
      if (updatedUserInfo) {
        setUserInfo(updatedUserInfo);
      }
    };
    window.addEventListener("profile-updated", onProfileUpdate);
    return () => window.removeEventListener("profile-updated", onProfileUpdate);
  }, []);

  useEffect(() => {
    if (darkMode) {
      document.documentElement.classList.add("dark");
    } else {
      document.documentElement.classList.remove("dark");
    }
  }, [darkMode]);

  const handleLogout = () => {
    authStorage.clearTokens();
    localStorage.removeItem("view_as_student_id");
    localStorage.removeItem("view_as_student_name");
    localStorage.removeItem("view_as_student_email");
    window.location.href = "/";
  };

  const navigation = [
    {
      name: "Overview",
      key: "dashboard",
      icon: <FaHome className="text-lg" />,
    },
    {
      name: "My Lessons",
      key: "lessons",
      icon: <FaBookOpen className="text-lg" />,
    },
    {
      name: "Find Tutors",
      key: "teachers",
      icon: <FaGraduationCap className="text-lg" />,
    },
    {
      name: "Live Class",
      key: "liveclass",
      icon: <FaCalendarAlt className="text-lg" />,
    },
    {
      name: "Performance",
      key: "performance",
      icon: <FaChartLine className="text-lg" />,
    },
    {
      name: "Wallet",
      key: "mywallet",
      icon: <FaWallet className="text-lg" />,
    },
    {
      name: "Video Library",
      key: "videofeed",
      icon: <FaHistory className="text-lg" />,
    },
    {
      name: "Profile & Settings",
      key: "myaccount",
      icon: <FaUserCircle className="text-lg" />,
    },
  ];

  const renderActiveComponent = () => {
    if (isLoading) {
      return (
        <>
          <StudentOverview
            userInfo={userInfo}
            dashProfile={dashProfile}
            dashWallet={dashWallet}
            onNavigate={setActiveComponent}
          />
          <div className="flex h-64 items-center justify-center">
            <div className="h-12 w-12 animate-spin rounded-full border-b-2 border-t-2 border-[#01B0F1]" />
          </div>
        </>
      );
    }

    switch (activeComponent) {
      case "dashboard":
        return (
          <StudentOverview
            userInfo={userInfo}
            dashProfile={dashProfile}
            dashWallet={dashWallet}
            onNavigate={setActiveComponent}
          />
        );

      case "mywallet":
        return <MyWallet userInfo={userInfo} darkMode={darkMode} />;

      case "lessons":
        return (
          <MyLessons
            userInfo={userInfo}
            darkMode={darkMode}
            onFindTutors={() => setActiveComponent("teachers")}
            onEnterRoom={() => setFocusMode(true)}
            onLeaveRoom={() => setFocusMode(false)}
          />
        );

      case "teachers":
        return <TeacherProfiles userInfo={userInfo} darkMode={darkMode} />;

      case "videofeed":
        return <VideoApp userInfo={userInfo} darkMode={darkMode} />;

      case "liveclass":
        return (
          <StudentLiveClass
            onEnterRoom={() => setFocusMode(true)}
            onLeaveRoom={() => setFocusMode(false)}
          />
        );

      case "profileupdate":
        return <StudentProfileUpdate userInfo={userInfo} />;

      case "myaccount":
        return (
          <StudentViewProfile
            userInfo={userInfo}
            dashProfile={dashProfile}
            onEditProfile={() => setActiveComponent("profileupdate")}
          />
        );

      case "performance":
        return <Performance userInfo={userInfo} darkMode={darkMode} />;

      case "history":
        return (
          <div className="mx-auto max-w-4xl">
            <div className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm">
              <h2 className="mb-6 font-lilita text-2xl text-[#015575]">
                Activity history
              </h2>
              <div className="py-10 text-center font-josefin text-gray-500">
                No activity yet.
              </div>
            </div>
          </div>
        );

      case "settings":
        return (
          <div className="mx-auto max-w-3xl space-y-6">
            <div className="flex items-center justify-between rounded-2xl border border-gray-100 bg-white p-6 shadow-sm">
              <span className="flex items-center font-josefin text-gray-800">
                <FaUserCircle className="mr-3 text-xl text-[#01B0F1]" />
                My account
              </span>
              <button
                type="button"
                onClick={() => setActiveComponent("myaccount")}
                className="rounded-lg bg-gradient-to-r from-[#01B0F1] to-[#015575] px-4 py-2 text-white"
              >
                View
              </button>
            </div>
            <div className="flex items-center justify-between rounded-2xl border border-gray-100 bg-white p-6 shadow-sm">
              <span className="flex items-center font-josefin text-gray-800">
                <FaSun className="mr-2 text-amber-500" />
                <FaMoon className="mr-3 text-[#015575]" />
                Dark mode
              </span>
              <button
                type="button"
                onClick={() => setDarkMode(!darkMode)}
                className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                  darkMode ? "bg-[#015575]" : "bg-gray-300"
                }`}
              >
                <span
                  className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                    darkMode ? "translate-x-6" : "translate-x-1"
                  }`}
                />
              </button>
            </div>
          </div>
        );

      default:
        return (
          <StudentsHome
            setActiveComponent={setActiveComponent}
            userInfo={userInfo}
          />
        );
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
    <div
      className={`${
        darkMode ? "dark app-dashboard" : "app-dashboard"
      } flex min-h-screen bg-[#F8FAFC] font-josefin transition-colors duration-300`}
    >
      <aside
        className={`fixed inset-y-0 z-50 w-[256px] transform border-r border-slate-200 bg-white shadow-sm transition-transform duration-300 ease-in-out ${
          focusMode
            ? "-translate-x-full pointer-events-none"
            : sidebarOpen
              ? "translate-x-0"
              : "-translate-x-full lg:translate-x-0"
        }`}
      >
        <div
          className="pointer-events-none absolute -left-16 -top-16 h-56 w-56 rounded-full bg-[#01B0F1]/5 blur-3xl"
          aria-hidden
        />
        <div
          className="pointer-events-none absolute -right-10 bottom-24 h-48 w-48 rounded-full bg-[#01B0F1]/5 blur-3xl"
          aria-hidden
        />

        <div className="relative z-10 flex h-full flex-col px-5 py-8 lg:py-10">
          <div className="mb-8 text-center">
            <div className="mx-auto mb-3 inline-flex rounded-2xl border border-white/20 bg-white/10 px-3 py-2 backdrop-blur-md">
              <img
                src="/images/logo.png"
                alt="StudyBuddy"
                className="h-8 w-auto object-contain"
              />
            </div>
            <h2 className="font-lilita text-xl text-[#092A3A]">
              StudyBuddy Africa
            </h2>
            <p className="mt-1 font-josefin text-[11px] tracking-wide text-slate-500">
              Student Portal
            </p>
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
                      ? "bg-[#006082] text-white"
                      : "text-slate-700 hover:bg-slate-100 hover:text-[#015575]"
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
            className="mt-4 flex w-full items-center gap-2 border-t border-slate-200 px-4 py-4 font-josefin text-sm text-slate-600 transition hover:bg-slate-50 hover:text-[#015575]"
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

      <div
        className={`flex flex-1 flex-col ${
          focusMode ? "lg:pl-0" : "lg:pl-[256px]"
        }`}
      >
        {!focusMode && (
          <DashboardHeader
            title={
              navigation.find((n: any) => n.key === activeComponent)?.name ||
              (activeComponent === "myaccount" ||
              activeComponent === "profileupdate"
                ? "My Account"
                : "Dashboard")
            }
            userInfo={userInfo}
            onLogout={handleLogout}
            onToggleSidebar={() => setSidebarOpen(true)}
            onViewProfile={() => setActiveComponent("myaccount")}
            onEditProfile={() => setActiveComponent("myaccount")}
          />
        )}
        <main
          className={
            focusMode
              ? "flex-1 overflow-hidden bg-[#F8FAFC] p-0"
              : "flex-1 space-y-6 overflow-y-auto bg-[#F8FAFC] p-4 transition-all duration-300 md:p-6 lg:p-8"
          }
        >
          {!focusMode && <DashboardUpgradeBanner />}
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
          {renderActiveComponent()}
        </main>
      </div>
    </div>
  );
};

export default DashboardHome;
