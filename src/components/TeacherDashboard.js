import React, { useState, useEffect, useCallback } from "react";
import { Link, useNavigate } from "react-router-dom";
import axios from "axios";
import { authStorage } from "../services/authStorage";
import { authService } from "../services/authService";
import { getApiErrorMessage as getErrorMessage } from "../utils/errorMessages";
import DashboardPageShell, {
  DashboardCard,
} from "./layout/DashboardPageShell";

const FHOST =
  process.env.REACT_APP_API_URL ||
  "https://studybuddy-backend-6vya.onrender.com";

/* ---------- Helpers ---------- */
const formatKES = (amount) => {
  if (amount == null || isNaN(amount)) return "KES 0";
  return `KES ${Number(amount).toLocaleString("en-KE", {
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
  })}`;
};

const formatEAT = (value) => {
  if (!value) return "—";
  try {
    return new Date(value).toLocaleString("en-KE", {
      timeZone: "Africa/Nairobi",
      weekday: "short",
      month: "short",
      day: "numeric",
      hour: "numeric",
      minute: "2-digit",
    });
  } catch {
    return "—";
  }
};

/* ---------- Component ---------- */
const TeacherDashboard = () => {
  const navigate = useNavigate();
  const user = authStorage.getUserInfo?.() || {};

  const [wallet, setWallet] = useState(null);
  const [upcomingSessions, setUpcomingSessions] = useState([]);
  const [recentBookings, setRecentBookings] = useState([]);
  const [stats, setStats] = useState({
    totalSessions: 0,
    completedSessions: 0,
    totalEarnings: 0,
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadDashboard = useCallback(async () => {
    setLoading(true);
    setError("");

    let token = authStorage.getAccessToken();
    if (!token && authStorage.getRefreshToken()) {
      try {
        token = await authService.refreshToken();
      } catch (e) {
        console.error("Token refresh failed", e);
      }
    }

    if (!token) {
      setError("Your session has expired. Please sign in again.");
      setLoading(false);
      return;
    }

    try {
      const [walletRes, liveRes, bookedRes] = await Promise.all([
        axios
          .get(`${FHOST}/api/wallet/`, {
            headers: { Authorization: `Bearer ${token}` },
          })
          .catch(() => ({ data: { balance: 0 } })),
        axios
          .get(`${FHOST}/api/live-sessions/`, {
            headers: { Authorization: `Bearer ${token}` },
          })
          .catch(() => ({ data: [] })),
        axios
          .get(`${FHOST}/api/booked-sessions/`, {
            headers: { Authorization: `Bearer ${token}` },
          })
          .catch(() => ({ data: [] })),
      ]);

      // Wallet
      const walletData = walletRes.data?.results
        ? walletRes.data.results[0]
        : walletRes.data;
      setWallet(walletData || { balance: 0, pending_balance: 0 });

      // Live / upcoming sessions
      const liveList = liveRes.data?.results || liveRes.data || [];
      const upcoming = (Array.isArray(liveList) ? liveList : [])
        .filter((s) => {
          const status = (s.status || "").toLowerCase();
          return status !== "completed" && status !== "cancelled";
        })
        .sort((a, b) => {
          const da = new Date(a.started_at || a.scheduled_start || 0);
          const db = new Date(b.started_at || b.scheduled_start || 0);
          return da - db;
        })
        .slice(0, 4);
      setUpcomingSessions(upcoming);

      // Recent bookings
      const bookedList = bookedRes.data?.results || bookedRes.data || [];
      setRecentBookings(
        (Array.isArray(bookedList) ? bookedList : []).slice(0, 5),
      );

      // Simple stats
      const allSessions = Array.isArray(liveList) ? liveList : [];
      const completed = allSessions.filter(
        (s) => (s.status || "").toLowerCase() === "completed",
      ).length;

      setStats({
        totalSessions: allSessions.length,
        completedSessions: completed,
        totalEarnings: walletData?.balance || 0,
      });
    } catch (err) {
      console.error("Teacher dashboard error:", err);
      setError(getErrorMessage(err, "Could not load dashboard data."));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadDashboard();
  }, [loadDashboard]);

  return (
    <DashboardPageShell
      title={`Hello, ${user.first_name || user.full_name || "Teacher"}`}
      subtitle="Your teaching dashboard"
    >
      {error && (
        <div className="mb-4 p-4 rounded-xl bg-red-50 border border-red-200 text-red-700 font-josefin text-sm">
          {error}
        </div>
      )}

      {loading ? (
        <div className="flex justify-center py-20">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#015575]" />
        </div>
      ) : (
        <>
          {/* ===== Stats + Wallet Strip ===== */}
          <div className="grid gap-4 md:grid-cols-3 mb-6">
            <DashboardCard>
              <p className="font-josefin text-sm text-gray-500 mb-1">
                Available Balance
              </p>
              <h2 className="font-lilita text-3xl text-[#015575]">
                {formatKES(wallet?.balance ?? 0)}
              </h2>
            </DashboardCard>

            <DashboardCard>
              <p className="font-josefin text-sm text-gray-500 mb-1">
                Total Sessions
              </p>
              <h2 className="font-lilita text-3xl text-[#015575]">
                {stats.totalSessions}
              </h2>
            </DashboardCard>

            <DashboardCard>
              <p className="font-josefin text-sm text-gray-500 mb-1">
                Completed
              </p>
              <h2 className="font-lilita text-3xl text-[#01B0F1]">
                {stats.completedSessions}
              </h2>
            </DashboardCard>
          </div>

          {/* ===== Quick Actions ===== */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
            <Link to="/teacher/live-classes">
              <DashboardCard className="text-center hover:shadow-md transition cursor-pointer h-full">
                <div className="text-3xl mb-2">🎥</div>
                <p className="font-josefin font-medium text-[#015575]">
                  Live Classes
                </p>
              </DashboardCard>
            </Link>
            <Link to="/teacher/wallet">
              <DashboardCard className="text-center hover:shadow-md transition cursor-pointer h-full">
                <div className="text-3xl mb-2">💰</div>
                <p className="font-josefin font-medium text-[#015575]">
                  Wallet
                </p>
              </DashboardCard>
            </Link>
            <Link to="/teacher/schedule">
              <DashboardCard className="text-center hover:shadow-md transition cursor-pointer h-full">
                <div className="text-3xl mb-2">📅</div>
                <p className="font-josefin font-medium text-[#015575]">
                  Schedule
                </p>
              </DashboardCard>
            </Link>
            <Link to="/teacher/students">
              <DashboardCard className="text-center hover:shadow-md transition cursor-pointer h-full">
                <div className="text-3xl mb-2">👥</div>
                <p className="font-josefin font-medium text-[#015575]">
                  Students
                </p>
              </DashboardCard>
            </Link>
          </div>

          {/* ===== Upcoming Sessions ===== */}
          <div className="mb-8">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-lilita text-xl text-[#015575]">
                Upcoming Sessions
              </h3>
              <Link
                to="/teacher/live-classes"
                className="text-sm font-josefin text-[#015575] hover:underline"
              >
                View all
              </Link>
            </div>

            {upcomingSessions.length === 0 ? (
              <DashboardCard>
                <p className="text-center py-10 font-josefin text-gray-500">
                  No upcoming sessions. Start a class from your Live Classes
                  page.
                </p>
              </DashboardCard>
            ) : (
              <div className="grid gap-4 md:grid-cols-2">
                {upcomingSessions.map((session) => (
                  <DashboardCard key={session.id} className="!p-4">
                    <div className="flex justify-between items-start mb-2">
                      <h4 className="font-lilita text-lg text-[#015575] leading-tight">
                        {session.title || "Live Class"}
                      </h4>
                      <span className="px-2.5 py-1 rounded-full text-xs font-medium bg-blue-100 text-blue-700">
                        Upcoming
                      </span>
                    </div>
                    <div className="space-y-1 text-sm font-josefin text-gray-600">
                      <p>
                        <span className="font-medium text-gray-800">When:</span>{" "}
                        {formatEAT(
                          session.started_at || session.scheduled_start,
                        )}
                      </p>
                      {session.student_name && (
                        <p>
                          <span className="font-medium text-gray-800">
                            Student:
                          </span>{" "}
                          {session.student_name}
                        </p>
                      )}
                    </div>
                    <button
                      onClick={() => navigate("/teacher/live-classes")}
                      className="mt-4 w-full py-2 rounded-xl bg-[#015575] hover:bg-[#01445c] text-white font-josefin text-sm font-medium transition"
                    >
                      Go to Live Classes
                    </button>
                  </DashboardCard>
                ))}
              </div>
            )}
          </div>

          {/* ===== Recent Bookings ===== */}
          <div>
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-lilita text-xl text-[#015575]">
                Recent Bookings
              </h3>
            </div>

            {recentBookings.length === 0 ? (
              <DashboardCard>
                <p className="text-center py-10 font-josefin text-gray-500">
                  No recent bookings.
                </p>
              </DashboardCard>
            ) : (
              <div className="space-y-3">
                {recentBookings.map((booking) => (
                  <DashboardCard key={booking.id} className="!p-4">
                    <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                      <div>
                        <h4 className="font-lilita text-lg text-[#015575]">
                          {booking.title ||
                            booking.course_title ||
                            `Booking #${booking.id}`}
                        </h4>
                        <p className="text-sm font-josefin text-gray-600 mt-1">
                          {formatEAT(
                            booking.scheduled_start || booking.started_at,
                          )}
                        </p>
                      </div>
                      <div className="text-right">
                        {booking.cost != null && (
                          <p className="font-lilita text-lg text-[#015575]">
                            {formatKES(booking.cost)}
                          </p>
                        )}
                        <p className="text-xs font-josefin text-gray-500">
                          {booking.student_name || "Student"}
                        </p>
                      </div>
                    </div>
                  </DashboardCard>
                ))}
              </div>
            )}
          </div>

          <div className="mt-8 text-center">
            <button
              onClick={loadDashboard}
              className="text-sm font-josefin text-[#015575] hover:underline"
            >
              Refresh dashboard
            </button>
          </div>
        </>
      )}
    </DashboardPageShell>
  );
};

export default TeacherDashboard;
