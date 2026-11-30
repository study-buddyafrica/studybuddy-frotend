import React, { useState, useEffect, useCallback } from "react";
import { Link } from "react-router-dom";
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

/* ---------- Branded Modal ---------- */
const BrandedModal = ({ open, title, message, onClose, type = "success" }) => {
  if (!open) return null;

  const bg =
    type === "success"
      ? "bg-green-50 border-green-200"
      : "bg-red-50 border-red-200";
  const text = type === "success" ? "text-green-800" : "text-red-800";
  const button =
    type === "success"
      ? "bg-green-600 hover:bg-green-700"
      : "bg-red-600 hover:bg-red-700";

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40">
      <div className={`w-full max-w-md rounded-2xl border p-6 shadow-xl ${bg}`}>
        <h3 className="mb-2 text-xl font-semibold text-[#015575]">{title}</h3>
        <p className={`font-josefin text-sm mb-6 ${text}`}>{message}</p>
        <button
          onClick={onClose}
          className={`w-full py-2.5 rounded-xl text-white font-josefin font-medium transition ${button}`}
        >
          Got it
        </button>
      </div>
    </div>
  );
};

/* ---------- Component ---------- */
const MyLessons = () => {
  const [lessons, setLessons] = useState([]);
  const [availableCourses, setAvailableCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [enrollingId, setEnrollingId] = useState(null);
  const [error, setError] = useState("");
  const [modal, setModal] = useState({
    open: false,
    title: "",
    message: "",
    type: "success",
  });

  /* ---------- Load data ---------- */
  const loadData = useCallback(async () => {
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
      const [lessonsRes, coursesRes] = await Promise.all([
        axios
          .get(`${FHOST}/api/student/my-lessons/`, {
            headers: { Authorization: `Bearer ${token}` },
          })
          .catch(() =>
            axios.get(`${FHOST}/api/student/session-bookings/`, {
              headers: { Authorization: `Bearer ${token}` },
            }),
          ),
        axios
          .get(`${FHOST}/api/courses/`, {
            headers: { Authorization: `Bearer ${token}` },
          })
          .catch(() => ({ data: [] })),
      ]);

      const lessonList = lessonsRes.data?.results || lessonsRes.data || [];
      setLessons(Array.isArray(lessonList) ? lessonList : []);

      const courseList = coursesRes.data?.results || coursesRes.data || [];
      setAvailableCourses(Array.isArray(courseList) ? courseList : []);
    } catch (err) {
      console.error("MyLessons load error:", err);
      setError(getErrorMessage(err, "Could not load your lessons."));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  /* ---------- Optimistic Enroll (B5) ---------- */
  const handleEnroll = async (course) => {
    if (!course?.id) return;

    setEnrollingId(course.id);
    setError("");

    // Optimistic update
    const optimisticLesson = {
      id: `temp-${Date.now()}`,
      title: course.title || course.name,
      course_title: course.title || course.name,
      status: "pending",
      cost: course.price || course.cost || 0,
      teacher_name: course.teacher_name || course.teacher?.full_name,
      scheduled_start: null,
      _optimistic: true,
    };

    setLessons((prev) => [optimisticLesson, ...prev]);

    let token = authStorage.getAccessToken();
    if (!token && authStorage.getRefreshToken()) {
      try {
        token = await authService.refreshToken();
      } catch (e) {
        console.error(e);
      }
    }

    if (!token) {
      setLessons((prev) => prev.filter((l) => l.id !== optimisticLesson.id));
      setModal({
        open: true,
        title: "Session expired",
        message: "Please sign in again to enroll.",
        type: "error",
      });
      setEnrollingId(null);
      return;
    }

    try {
      const res = await axios.post(
        `${FHOST}/api/student/enroll/`,
        { course_id: course.id },
        { headers: { Authorization: `Bearer ${token}` } },
      );

      // Replace optimistic item with real data
      const realLesson = res.data?.lesson ||
        res.data || {
          ...optimisticLesson,
          id: res.data?.id || optimisticLesson.id,
          status: "enrolled",
          _optimistic: false,
        };

      setLessons((prev) =>
        prev.map((l) => (l.id === optimisticLesson.id ? realLesson : l)),
      );

      setModal({
        open: true,
        title: "Enrollment successful!",
        message:
          res.data?.message ||
          `You have successfully enrolled in “${course.title || course.name}”.`,
        type: "success",
      });
    } catch (err) {
      // Rollback optimistic update
      setLessons((prev) => prev.filter((l) => l.id !== optimisticLesson.id));

      setModal({
        open: true,
        title: "Enrollment failed",
        message: getErrorMessage(
          err,
          "Could not enroll in this course. Please try again.",
        ),
        type: "error",
      });
    } finally {
      setEnrollingId(null);
    }
  };

  /* ---------- Status badge ---------- */
  const getStatusBadge = (lesson) => {
    const status = (lesson.status || "").toLowerCase();

    if (lesson._optimistic || status === "pending") {
      return (
        <span className="px-2.5 py-1 rounded-full text-xs font-medium bg-yellow-100 text-yellow-800">
          Pending
        </span>
      );
    }
    if (
      status === "enrolled" ||
      status === "active" ||
      status === "confirmed"
    ) {
      return (
        <span className="px-2.5 py-1 rounded-full text-xs font-medium bg-green-100 text-green-800">
          Enrolled
        </span>
      );
    }
    if (status === "completed") {
      return (
        <span className="px-2.5 py-1 rounded-full text-xs font-medium bg-gray-100 text-gray-600">
          Completed
        </span>
      );
    }
    if (status === "cancelled") {
      return (
        <span className="px-2.5 py-1 rounded-full text-xs font-medium bg-red-100 text-red-700">
          Cancelled
        </span>
      );
    }
    return (
      <span className="px-2.5 py-1 rounded-full text-xs font-medium bg-blue-100 text-blue-700">
        {status || "Active"}
      </span>
    );
  };

  /* ---------- Render ---------- */
  return (
    <DashboardPageShell
      title="My Lessons"
      subtitle="View your enrolled courses and discover new ones"
    >
      {/* Branded Modal (replaces alert) */}
      <BrandedModal
        open={modal.open}
        title={modal.title}
        message={modal.message}
        type={modal.type}
        onClose={() => setModal((m) => ({ ...m, open: false }))}
      />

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
          {/* ===== My Enrolled Lessons ===== */}
          <div className="mb-10">
            <h3 className="mb-4 text-xl font-semibold text-[#015575]">
              My Enrolled Lessons
            </h3>

            {lessons.length === 0 ? (
              <DashboardCard>
                <p className="text-center py-12 font-josefin text-gray-500">
                  You haven’t enrolled in any lessons yet.
                </p>
              </DashboardCard>
            ) : (
              <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
                {lessons.map((lesson) => (
                  <DashboardCard key={lesson.id} className="flex flex-col">
                    <div className="flex items-start justify-between mb-3">
                      <h4 className="leading-tight text-lg font-semibold text-[#015575]">
                        {lesson.title ||
                          lesson.course_title ||
                          "Untitled Lesson"}
                      </h4>
                      {getStatusBadge(lesson)}
                    </div>

                    <div className="space-y-1.5 text-sm font-josefin text-gray-600 mb-4 flex-1">
                      {lesson.teacher_name && (
                        <p>
                          <span className="font-medium text-gray-800">
                            Teacher:
                          </span>{" "}
                          {lesson.teacher_name}
                        </p>
                      )}
                      {(lesson.scheduled_start || lesson.started_at) && (
                        <p>
                          <span className="font-medium text-gray-800">
                            When:
                          </span>{" "}
                          {formatEAT(
                            lesson.scheduled_start || lesson.started_at,
                          )}
                        </p>
                      )}
                      {lesson.cost != null && (
                        <p>
                          <span className="font-medium text-gray-800">
                            Cost:
                          </span>{" "}
                          {formatKES(lesson.cost)}
                        </p>
                      )}
                    </div>

                    <Link
                      to="/student/live-classes"
                      className="w-full text-center py-2.5 rounded-xl bg-[#015575] hover:bg-[#01445c] text-white font-josefin font-medium transition"
                    >
                      Go to Live Classes
                    </Link>
                  </DashboardCard>
                ))}
              </div>
            )}
          </div>

          {/* ===== Available Courses to Enroll ===== */}
          <div>
            <h3 className="mb-4 text-xl font-semibold text-[#015575]">
              Available Courses
            </h3>

            {availableCourses.length === 0 ? (
              <DashboardCard>
                <p className="text-center py-12 font-josefin text-gray-500">
                  No courses available for enrollment right now.
                </p>
              </DashboardCard>
            ) : (
              <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
                {availableCourses.map((course) => (
                  <DashboardCard key={course.id} className="flex flex-col">
                    <h4 className="mb-2 leading-tight text-lg font-semibold text-[#015575]">
                      {course.title || course.name || "Untitled Course"}
                    </h4>

                    <div className="space-y-1.5 text-sm font-josefin text-gray-600 mb-4 flex-1">
                      {course.teacher_name || course.teacher?.full_name ? (
                        <p>
                          <span className="font-medium text-gray-800">
                            Teacher:
                          </span>{" "}
                          {course.teacher_name || course.teacher?.full_name}
                        </p>
                      ) : null}
                      {course.subjects && (
                        <p>
                          <span className="font-medium text-gray-800">
                            Subjects:
                          </span>{" "}
                          {Array.isArray(course.subjects)
                            ? course.subjects.join(", ")
                            : course.subjects}
                        </p>
                      )}
                      {(course.price != null || course.cost != null) && (
                        <p>
                          <span className="font-medium text-gray-800">
                            Price:
                          </span>{" "}
                          {formatKES(course.price || course.cost)}
                        </p>
                      )}
                    </div>

                    <button
                      onClick={() => handleEnroll(course)}
                      disabled={enrollingId === course.id}
                      className="w-full py-2.5 rounded-xl bg-[#01B0F1] hover:bg-[#0199d4] text-white font-josefin font-medium transition disabled:opacity-60 disabled:cursor-not-allowed"
                    >
                      {enrollingId === course.id ? "Enrolling…" : "Enroll Now"}
                    </button>
                  </DashboardCard>
                ))}
              </div>
            )}
          </div>

          <div className="mt-8 text-center">
            <button
              onClick={loadData}
              className="text-sm font-josefin text-[#015575] hover:underline"
            >
              Refresh lessons
            </button>
          </div>
        </>
      )}
    </DashboardPageShell>
  );
};

export default MyLessons;
