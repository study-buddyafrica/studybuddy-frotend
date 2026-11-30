import React, { useState, useEffect, useCallback } from "react";
import { Link, useNavigate } from "react-router-dom";
import axios from "axios";
import { authStorage } from "../../services/authStorage";
import { authService } from "../../services/authService";
import { getApiErrorMessage as getErrorMessage } from "../../utils/errorMessages";
import DashboardPageShell, {
  DashboardCard,
} from "../layout/DashboardPageShell";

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
const StudentsHome = () => {
  const navigate = useNavigate();

  const [wallet, setWallet] = useState(null);
  const [teachers, setTeachers] = useState([]);
  const [upcoming, setUpcoming] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const user = authStorage.getUserInfo?.() || {};

  /* ---------- Data loading ---------- */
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
      const [walletRes, teachersRes, sessionsRes] = await Promise.all([
        axios
          .get(`${FHOST}/api/wallet/`, {
            headers: { Authorization: `Bearer ${token}` },
          })
          .catch(() => ({ data: { balance: 0 } })),
        axios
          .get(`${FHOST}/api/teachers/`, {
            headers: { Authorization: `Bearer ${token}` },
          })
          .catch(() => ({ data: [] })),
        axios
          .get(`${FHOST}/api/student/session-bookings/`, {
            headers: { Authorization: `Bearer ${token}` },
          })
          .catch(() => ({ data: [] })),
      ]);

      // Wallet
      const walletData = walletRes.data?.results
        ? walletRes.data.results[0]
        : walletRes.data;
      setWallet(walletData || { balance: 0 });

      // Teachers
      const teacherList = teachersRes.data?.results || teachersRes.data || [];
      setTeachers(Array.isArray(teacherList) ? teacherList.slice(0, 6) : []);

      // Upcoming sessions
      const sessionList = sessionsRes.data?.results || sessionsRes.data || [];
      const upcomingList = (Array.isArray(sessionList) ? sessionList : [])
        .filter((s) => {
          const status = (s.status || "").toLowerCase();
          return status !== "completed" && status !== "cancelled";
        })
        .sort((a, b) => {
          const da = new Date(a.scheduled_start || a.started_at || 0);
          const db = new Date(b.scheduled_start || b.started_at || 0);
          return da - db;
        })
        .slice(0, 4);

      setUpcoming(upcomingList);
    } catch (err) {
      console.error("Dashboard load error:", err);
      setError(getErrorMessage(err, "Could not load dashboard data."));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadDashboard();
  }, [loadDashboard]);

  /* ---------- Render ---------- */
  return (
    <DashboardPageShell
      title={`Hello, ${user.first_name || user.full_name || "Student"}`}
      subtitle="Your learning dashboard"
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
          {/* ===== Wallet Strip ===== */}
          <DashboardCard className="mb-6">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
              <div>
                <p className="font-josefin text-sm text-gray-500 mb-1">
                  Wallet Balance
                </p>
                <h2 className="text-3xl font-semibold text-[#015575]">
                  {formatKES(wallet?.balance ?? 0)}
                </h2>
              </div>
              <div className="flex flex-wrap gap-3">
                <Link
                  to="/student/wallet"
                  className="px-5 py-2.5 rounded-xl bg-[#015575] hover:bg-[#01445c] text-white font-josefin font-medium transition"
                >
                  Go to Wallet
                </Link>
                <Link
                  to="/student/live-classes"
                  className="px-5 py-2.5 rounded-xl border-2 border-[#015575] text-[#015575] hover:bg-[#015575] hover:text-white font-josefin font-medium transition"
                >
                  My Live Classes
                </Link>
              </div>
            </div>
          </DashboardCard>

          {/* ===== Quick Actions ===== */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
            <Link to="/student/find-teachers">
              <DashboardCard className="text-center hover:shadow-md transition cursor-pointer h-full">
                <div className="text-3xl mb-2">🔍</div>
                <p className="font-josefin font-medium text-[#015575]">
                  Find Teachers
                </p>
              </DashboardCard>
            </Link>
            <Link to="/student/my-lessons">
              <DashboardCard className="text-center hover:shadow-md transition cursor-pointer h-full">
                <div className="text-3xl mb-2">📚</div>
                <p className="font-josefin font-medium text-[#015575]">
                  My Lessons
                </p>
              </DashboardCard>
            </Link>
            <Link to="/student/live-classes">
              <DashboardCard className="text-center hover:shadow-md transition cursor-pointer h-full">
                <div className="text-3xl mb-2">🎥</div>
                <p className="font-josefin font-medium text-[#015575]">
                  Live Classes
                </p>
              </DashboardCard>
            </Link>
            <Link to="/student/wallet">
              <DashboardCard className="text-center hover:shadow-md transition cursor-pointer h-full">
                <div className="text-3xl mb-2">💰</div>
                <p className="font-josefin font-medium text-[#015575]">
                  Wallet
                </p>
              </DashboardCard>
            </Link>
          </div>

          {/* ===== Upcoming Sessions ===== */}
          <div className="mb-8">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-xl font-semibold text-[#015575]">
                Upcoming Sessions
              </h3>
              <Link
                to="/student/live-classes"
                className="text-sm font-josefin text-[#015575] hover:underline"
              >
                View all
              </Link>
            </div>

            {upcoming.length === 0 ? (
              <DashboardCard>
                <p className="text-center py-10 font-josefin text-gray-500">
                  No upcoming sessions. Book a teacher to get started.
                </p>
              </DashboardCard>
            ) : (
              <div className="grid gap-4 md:grid-cols-2">
                {upcoming.map((session) => (
                  <DashboardCard key={session.id} className="!p-4">
                    <div className="flex justify-between items-start mb-2">
                      <h4 className="leading-tight text-lg font-semibold text-[#015575]">
                        {session.title ||
                          session.course_title ||
                          "Scheduled Class"}
                      </h4>
                      <span className="px-2.5 py-1 rounded-full text-xs font-medium bg-blue-100 text-blue-700">
                        Upcoming
                      </span>
                    </div>
                    <div className="space-y-1 text-sm font-josefin text-gray-600">
                      <p>
                        <span className="font-medium text-gray-800">When:</span>{" "}
                        {formatEAT(
                          session.scheduled_start || session.started_at,
                        )}
                      </p>
                      <p>
                        <span className="font-medium text-gray-800">
                          Teacher:
                        </span>{" "}
                        {session.teacher_name ||
                          session.teacher?.full_name ||
                          "—"}
                      </p>
                      {session.cost != null && (
                        <p>
                          <span className="font-medium text-gray-800">
                            Cost:
                          </span>{" "}
                          {formatKES(session.cost)}
                        </p>
                      )}
                    </div>
                  </DashboardCard>
                ))}
              </div>
            )}
          </div>

          {/* ===== Featured Teachers ===== */}
          <div>
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-xl font-semibold text-[#015575]">
                Popular Teachers
              </h3>
              <Link
                to="/student/find-teachers"
                className="text-sm font-josefin text-[#015575] hover:underline"
              >
                Browse all
              </Link>
            </div>

            {teachers.length === 0 ? (
              <DashboardCard>
                <p className="text-center py-10 font-josefin text-gray-500">
                  No teachers available at the moment.
                </p>
              </DashboardCard>
            ) : (
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {teachers.map((teacher) => (
                  <DashboardCard
                    key={teacher.id}
                    className="flex flex-col hover:shadow-md transition"
                  >
                    <div className="flex items-center gap-3 mb-3">
                      <div className="w-12 h-12 rounded-full bg-[#015575] text-white flex items-center justify-center font-lilita text-lg">
                        {(teacher.full_name || teacher.first_name || "T")
                          .charAt(0)
                          .toUpperCase()}
                      </div>
                      <div>
                        <h4 className="leading-tight text-lg font-semibold text-[#015575]">
                          {teacher.full_name ||
                            `${teacher.first_name || ""} ${
                              teacher.last_name || ""
                            }`.trim() ||
                            "Teacher"}
                        </h4>
                        {teacher.rating != null && (
                          <p className="text-xs font-josefin text-gray-500">
                            ★ {Number(teacher.rating).toFixed(1)}
                          </p>
                        )}
                      </div>
                    </div>

                    <div className="text-sm font-josefin text-gray-600 mb-4 flex-1">
                      {teacher.subjects && (
                        <p className="mb-1">
                          <span className="font-medium text-gray-800">
                            Subjects:
                          </span>{" "}
                          {Array.isArray(teacher.subjects)
                            ? teacher.subjects.join(", ")
                            : teacher.subjects}
                        </p>
                      )}
                      {teacher.hourly_rate != null && (
                        <p>
                          <span className="font-medium text-gray-800">
                            Rate:
                          </span>{" "}
                          {formatKES(teacher.hourly_rate)}/hr
                        </p>
                      )}
                    </div>

                    <button
                      onClick={() =>
                        navigate(`/student/teachers/${teacher.id}`)
                      }
                      className="w-full py-2.5 rounded-xl bg-[#015575] hover:bg-[#01445c] text-white font-josefin font-medium transition"
                    >
                      View Profile
                    </button>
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

export default StudentsHome;
