import React, { useState, useEffect, useCallback } from "react";
import {
  format,
  startOfMonth,
  endOfMonth,
  eachDayOfInterval,
  startOfWeek,
  addMonths,
  subMonths,
  isSameDay,
} from "date-fns";
import axios from "axios";
import {
  FaCalendarAlt,
  FaClock,
  FaPlus,
  FaTrash,
  FaUsers,
  FaTimes,
  FaBookOpen,
} from "react-icons/fa";
import { authStorage } from "../../services/authStorage";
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
  return `KES ${Number(amount).toLocaleString("en-KE")}`;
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
const Scheduler = ({ userInfo }) => {
  const [currentDate, setCurrentDate] = useState(new Date());
  const [selectedDay, setSelectedDay] = useState(null);
  const [activeTab, setActiveTab] = useState("availability");
  const [availableTimes, setAvailableTimes] = useState({});
  const [filteredTimes, setFilteredTimes] = useState([]);
  const [timeRange, setTimeRange] = useState({ start: "", end: "" });
  const [plannedLessons, setPlannedLessons] = useState([]);
  const [showAddTimeModal, setShowAddTimeModal] = useState(false);
  const [showLessonModal, setShowLessonModal] = useState(false);
  const [loading, setLoading] = useState(false);
  const [successMessage, setSuccessMessage] = useState("");
  const [errorMessage, setErrorMessage] = useState("");
  const [availableSubjects, setAvailableSubjects] = useState([]);
  const [availableGrades, setAvailableGrades] = useState([]);
  const [loadingSubjects, setLoadingSubjects] = useState(true);
  const [loadingGrades, setLoadingGrades] = useState(true);
  const [peerToPeerSessions, setPeerToPeerSessions] = useState([]);
  const [courses, setCourses] = useState([]);
  const [showCreatePeerModal, setShowCreatePeerModal] = useState(false);
  const [editingSession, setEditingSession] = useState(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState(null);

  // B3 – pricing fields
  const [hourlyRate, setHourlyRate] = useState("");
  const [durationHours, setDurationHours] = useState(1);

  const [newPeerSession, setNewPeerSession] = useState({
    course: "",
    title: "",
    description: "",
    started_at: "",
    duration_hours: 1,
  });

  const [newLesson, setNewLesson] = useState({
    title: "",
    description: "",
    subject: "",
    grade: "",
    price: "",
    code: "",
    cover_image: "",
    topics: "",
    is_active: true,
    country: "Kenya",
    is_universal: false,
  });

  const daysOfWeek = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

  const teacherId =
    userInfo?.teacher_profile_id ||
    userInfo?.teacher_profile?.id ||
    userInfo?.id;

  /* ---------- Calculated total (B3) ---------- */
  const calculatedTotal =
    hourlyRate && durationHours
      ? Number(hourlyRate) * Number(durationHours)
      : 0;

  /* ---------- Data fetching ---------- */
  const fetchData = useCallback(async () => {
    if (!teacherId) return;
    setLoading(true);
    try {
      // Available times
      try {
        const timesRes = await axios.get(
          `${FHOST}/lessons/api/get-available-times/${teacherId}`,
        );
        if (Array.isArray(timesRes.data)) {
          const timesByDate = {};
          timesRes.data.forEach((slot) => {
            const { date, start_time, end_time } = slot;
            if (!timesByDate[date]) timesByDate[date] = [];
            timesByDate[date].push({ start_time, end_time });
          });
          setAvailableTimes(timesByDate);
        } else {
          setAvailableTimes({});
        }
      } catch (err) {
        if (err?.response?.status !== 404) {
          console.error("Error fetching available times:", err);
        }
        setAvailableTimes({});
      }

      // Planned lessons
      try {
        const lessonsRes = await axios.get(
          `${FHOST}/lessons/api/teacher-planned-lessons/${teacherId}`,
        );
        if (Array.isArray(lessonsRes.data)) {
          setPlannedLessons(lessonsRes.data);
        } else if (
          lessonsRes.data?.success &&
          Array.isArray(lessonsRes.data.lessons)
        ) {
          setPlannedLessons(lessonsRes.data.lessons);
        } else {
          setPlannedLessons([]);
        }
      } catch (err) {
        if (err?.response?.status !== 404) {
          console.error("Error fetching planned lessons:", err);
        }
        setPlannedLessons([]);
      }
    } finally {
      setLoading(false);
    }
  }, [teacherId]);

  const fetchCourses = useCallback(async () => {
    try {
      const token = authStorage.getAccessToken();
      if (!token) return;
      const res = await axios.get(`${FHOST}/api/courses/`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const list = res.data?.results || res.data || [];
      setCourses(Array.isArray(list) ? list : []);
    } catch (err) {
      console.error("Error fetching courses:", err);
      setCourses([]);
    }
  }, []);

  const fetchPeerToPeerSessions = useCallback(async () => {
    try {
      const token = authStorage.getAccessToken();
      if (!token) return;
      const res = await axios.get(`${FHOST}/api/peer-to-peer-sessions/`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const list = res.data?.results || res.data || [];
      setPeerToPeerSessions(Array.isArray(list) ? list : []);
    } catch (err) {
      console.error("Error fetching peer sessions:", err);
      setPeerToPeerSessions([]);
    }
  }, []);

  const fetchSubjects = useCallback(async () => {
    setLoadingSubjects(true);
    try {
      let all = [];
      let nextUrl = `${FHOST}/api/subjects/`;
      while (nextUrl) {
        const res = await axios.get(nextUrl, {
          headers: { Authorization: `Bearer ${authStorage.getAccessToken()}` },
        });
        if (res.data?.results) all = all.concat(res.data.results);
        nextUrl = res.data?.next;
      }
      setAvailableSubjects(all);
    } catch (err) {
      console.error("Error fetching subjects:", err);
    } finally {
      setLoadingSubjects(false);
    }
  }, []);

  const fetchGrades = useCallback(async () => {
    setLoadingGrades(true);
    try {
      let all = [];
      let nextUrl = `${FHOST}/api/grades/`;
      while (nextUrl) {
        const res = await axios.get(nextUrl, {
          headers: { Authorization: `Bearer ${authStorage.getAccessToken()}` },
        });
        if (res.data?.results) all = all.concat(res.data.results);
        nextUrl = res.data?.next;
      }
      setAvailableGrades(all);
    } catch (err) {
      console.error("Error fetching grades:", err);
    } finally {
      setLoadingGrades(false);
    }
  }, []);

  useEffect(() => {
    fetchSubjects();
    fetchGrades();
  }, [fetchSubjects, fetchGrades]);

  useEffect(() => {
    fetchData();
    fetchPeerToPeerSessions();
    fetchCourses();
  }, [fetchData, fetchPeerToPeerSessions, fetchCourses]);

  /* ---------- Calendar helpers ---------- */
  const generateDays = () => {
    const start = startOfMonth(currentDate);
    const end = endOfMonth(currentDate);
    const days = eachDayOfInterval({ start, end });
    const startPadding = startOfWeek(start);
    const paddingDays = [];
    let d = new Date(startPadding);
    while (d < start) {
      paddingDays.push(new Date(d));
      d.setDate(d.getDate() + 1);
    }
    return [...paddingDays, ...days];
  };

  const handleDayClick = (day) => {
    setSelectedDay(day);
    const dateKey = format(day, "yyyy-MM-dd");
    setFilteredTimes(availableTimes[dateKey] || []);
  };

  const changeMonth = (direction) => {
    setCurrentDate(
      direction === "prev"
        ? subMonths(currentDate, 1)
        : addMonths(currentDate, 1),
    );
    setSelectedDay(null);
  };

  /* ---------- Availability ---------- */
  const addTimeRange = async () => {
    const { start, end } = timeRange;
    if (!start || !end) {
      setErrorMessage("Please select both start and end times.");
      return;
    }
    if (start >= end) {
      setErrorMessage("Start time must be earlier than end time.");
      return;
    }

    const dateKey = format(selectedDay, "yyyy-MM-dd");
    const payload = {
      date: dateKey,
      start: `${dateKey} ${start}:00`,
      end: `${dateKey} ${end}:00`,
    };

    try {
      const res = await axios.post(
        `${FHOST}/lessons/api/submit-time-range/${teacherId}`,
        payload,
      );
      if (res.status === 200) {
        setSuccessMessage("Time range added successfully!");
        const updated = { ...availableTimes };
        if (!updated[dateKey]) updated[dateKey] = [];
        updated[dateKey].push({ start_time: start, end_time: end });
        setAvailableTimes(updated);
        setFilteredTimes(updated[dateKey]);
        setTimeRange({ start: "", end: "" });
        setShowAddTimeModal(false);
        setTimeout(() => setSuccessMessage(""), 3000);
      }
    } catch (err) {
      setErrorMessage(getErrorMessage(err, "Failed to add time range."));
    }
  };

  /* ---------- Create Course ---------- */
  const handleCreateLesson = async (e) => {
    e.preventDefault();
    try {
      const payload = {
        title: newLesson.title.trim(),
        description: newLesson.description.trim(),
        subject: newLesson.subject,
        grade: newLesson.grade,
        price: newLesson.price || "0",
        is_active: newLesson.is_active,
        code: newLesson.code || undefined,
        cover_image: newLesson.cover_image || undefined,
        topics: newLesson.topics,
        teacher: teacherId,
        country: newLesson.country,
        is_universal: newLesson.is_universal,
      };

      const res = await axios.post(`${FHOST}/api/courses/`, payload, {
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${authStorage.getAccessToken()}`,
        },
      });

      if (res.status === 200 || res.status === 201) {
        setSuccessMessage("Course created successfully!");
        setShowLessonModal(false);
        setNewLesson({
          title: "",
          description: "",
          subject: "",
          grade: "",
          price: "",
          code: "",
          cover_image: "",
          topics: "",
          is_active: true,
          country: "Kenya",
          is_universal: false,
        });
        fetchData();
        fetchCourses();
        setTimeout(() => setSuccessMessage(""), 4000);
      }
    } catch (err) {
      setErrorMessage(getErrorMessage(err, "Failed to create course."));
    }
  };

  /* ---------- Peer Sessions ---------- */
  const handleCreatePeerSession = async (e) => {
    e.preventDefault();
    setLoading(true);
    setErrorMessage("");
    try {
      const token = authStorage.getAccessToken();
      if (!token) throw new Error("You are not authenticated.");

      const payload = {
        course: newPeerSession.course,
        teacher: teacherId,
        title: newPeerSession.title,
        description: newPeerSession.description,
        started_at: newPeerSession.started_at,
        duration_hours: Number(durationHours) || 1,
        hourly_rate: hourlyRate ? Number(hourlyRate) : undefined,
        total_amount: calculatedTotal || undefined,
      };

      const res = await axios.post(
        `${FHOST}/api/peer-to-peer-sessions/`,
        payload,
        {
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
        },
      );

      if (res.status === 201 || res.status === 200) {
        setSuccessMessage("Peer-to-peer session created successfully!");
        setShowCreatePeerModal(false);
        setNewPeerSession({
          course: "",
          title: "",
          description: "",
          started_at: "",
          duration_hours: 1,
        });
        setHourlyRate("");
        setDurationHours(1);
        fetchPeerToPeerSessions();
        setTimeout(() => setSuccessMessage(""), 4000);
      }
    } catch (err) {
      setErrorMessage(getErrorMessage(err, "Error creating peer session."));
    } finally {
      setLoading(false);
    }
  };

  const handleUpdatePeerSession = async (sessionId, updateData) => {
    setLoading(true);
    try {
      const token = authStorage.getAccessToken();
      const res = await axios.patch(
        `${FHOST}/api/peer-to-peer-sessions/${sessionId}/`,
        updateData,
        {
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
        },
      );
      if (res.status === 200) {
        setPeerToPeerSessions((prev) =>
          prev.map((s) => (s.id === sessionId ? res.data : s)),
        );
        setSuccessMessage("Session updated successfully!");
        setEditingSession(null);
        setTimeout(() => setSuccessMessage(""), 3000);
      }
    } catch (err) {
      setErrorMessage(getErrorMessage(err, "Error updating session."));
    } finally {
      setLoading(false);
    }
  };

  const handleDeletePeerSession = async (sessionId) => {
    setLoading(true);
    try {
      const token = authStorage.getAccessToken();
      const res = await axios.delete(
        `${FHOST}/api/peer-to-peer-sessions/${sessionId}/`,
        { headers: { Authorization: `Bearer ${token}` } },
      );
      if (res.status === 204 || res.status === 200) {
        setPeerToPeerSessions((prev) => prev.filter((s) => s.id !== sessionId));
        setSuccessMessage("Session deleted successfully!");
        setConfirmDeleteId(null);
        setTimeout(() => setSuccessMessage(""), 3000);
      }
    } catch (err) {
      setErrorMessage(getErrorMessage(err, "Error deleting session."));
    } finally {
      setLoading(false);
    }
  };

  const getDayClasses = (day) => {
    const dateKey = format(day, "yyyy-MM-dd");
    const hasAvailability =
      availableTimes[dateKey] && availableTimes[dateKey].length > 0;
    const hasLessons = plannedLessons.some(
      (l) => format(new Date(l.date), "yyyy-MM-dd") === dateKey,
    );
    const isSelected = selectedDay && isSameDay(day, selectedDay);

    let classes =
      "p-3 sm:p-4 rounded-xl text-sm font-medium transition-colors font-josefin";
    if (isSelected) classes += " bg-[#01B0F1] text-white";
    else if (hasLessons)
      classes += " bg-green-100 text-green-800 hover:bg-green-200";
    else if (hasAvailability)
      classes += " bg-blue-100 text-blue-800 hover:bg-blue-200";
    else classes += " bg-gray-100 hover:bg-gray-200 text-gray-700";
    return classes;
  };

  const tabs = [
    { id: "availability", name: "Manage Availability", icon: <FaClock /> },
    { id: "peerToPeer", name: "Peer-to-Peer", icon: <FaUsers /> },
  ];

  /* ---------- Render ---------- */
  return (
    <DashboardPageShell
      title="Schedule Management"
      subtitle="Manage your availability and peer-to-peer sessions"
      actions={
        activeTab === "peerToPeer" ? (
          <button
            onClick={() => setShowCreatePeerModal(true)}
            className="bg-[#015575] hover:bg-[#01445c] text-white px-4 py-2 rounded-xl flex items-center gap-2 font-josefin transition"
          >
            <FaPlus /> Create Session
          </button>
        ) : null
      }
    >
      {/* Alerts */}
      {successMessage && (
        <div className="mb-4 p-4 rounded-xl bg-green-50 border border-green-200 text-green-700 font-josefin text-sm">
          {successMessage}
        </div>
      )}
      {errorMessage && (
        <div className="mb-4 p-4 rounded-xl bg-red-50 border border-red-200 text-red-700 font-josefin text-sm">
          {errorMessage}
          <button
            onClick={() => setErrorMessage("")}
            className="ml-3 underline"
          >
            Dismiss
          </button>
        </div>
      )}

      {/* Tabs */}
      <div className="border-b border-gray-200 mb-6">
        <nav className="-mb-px flex space-x-6">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`py-2 px-1 border-b-2 font-josefin text-sm flex items-center gap-2 ${
                activeTab === tab.id
                  ? "border-[#015575] text-[#015575]"
                  : "border-transparent text-gray-500 hover:text-gray-700"
              }`}
            >
              {tab.icon}
              {tab.name}
            </button>
          ))}
        </nav>
      </div>

      {/* ===== AVAILABILITY TAB ===== */}
      {activeTab === "availability" && (
        <div className="space-y-6">
          <div className="flex justify-between items-center">
            <button
              onClick={() => changeMonth("prev")}
              className="bg-[#015575] text-white px-4 py-2 rounded-xl hover:bg-[#01445c] font-josefin"
            >
              Previous
            </button>
            <h2 className="text-xl font-semibold text-[#015575]">
              {format(currentDate, "MMMM yyyy")}
            </h2>
            <button
              onClick={() => changeMonth("next")}
              className="bg-[#015575] text-white px-4 py-2 rounded-xl hover:bg-[#01445c] font-josefin"
            >
              Next
            </button>
          </div>

          <div className="grid grid-cols-7 gap-2 text-center text-gray-600 mb-2 font-josefin text-sm">
            {daysOfWeek.map((d) => (
              <div key={d} className="font-medium p-1">
                {d}
              </div>
            ))}
          </div>

          <div className="grid grid-cols-7 gap-2">
            {generateDays().map((day, idx) => (
              <button
                key={idx}
                onClick={() => handleDayClick(day)}
                className={getDayClasses(day)}
              >
                <div className="text-center">
                  <div>{format(day, "d")}</div>
                  <div className="text-xs mt-0.5">
                    {availableTimes[format(day, "yyyy-MM-dd")]?.length > 0 && (
                      <span className="text-blue-600">●</span>
                    )}
                    {plannedLessons.some(
                      (l) =>
                        format(new Date(l.date), "yyyy-MM-dd") ===
                        format(day, "yyyy-MM-dd"),
                    ) && <span className="text-green-600">●</span>}
                  </div>
                </div>
              </button>
            ))}
          </div>

          {selectedDay && (
            <DashboardCard>
              <div className="flex justify-between items-center mb-4">
                <h3 className="text-lg font-semibold text-[#015575]">
                  {format(selectedDay, "EEEE, MMMM d, yyyy")}
                </h3>
                <button
                  onClick={() => setShowAddTimeModal(true)}
                  className="bg-[#015575] text-white px-4 py-2 rounded-xl hover:bg-[#01445c] flex items-center gap-2 font-josefin text-sm"
                >
                  <FaPlus /> Add Availability
                </button>
              </div>

              <div className="mb-6">
                <h4 className="font-josefin mb-2 font-semibold text-[#015575]">
                  Available Time Ranges
                </h4>
                {filteredTimes.length === 0 ? (
                  <p className="text-gray-500 font-josefin text-sm">
                    No availability set for this day
                  </p>
                ) : (
                  <div className="grid gap-2">
                    {filteredTimes.map((t, i) => (
                      <div
                        key={i}
                        className="flex items-center justify-between p-3 bg-gray-50 rounded-xl font-josefin"
                      >
                        <span>
                          {t.start_time} – {t.end_time}
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div>
                <h4 className="font-josefin mb-2 font-semibold text-[#015575]">
                  Planned Lessons
                </h4>
                {plannedLessons.filter(
                  (l) =>
                    format(new Date(l.date), "yyyy-MM-dd") ===
                    format(selectedDay, "yyyy-MM-dd"),
                ).length === 0 ? (
                  <p className="text-gray-500 font-josefin text-sm">
                    No lessons planned for this day
                  </p>
                ) : (
                  <div className="grid gap-2">
                    {plannedLessons
                      .filter(
                        (l) =>
                          format(new Date(l.date), "yyyy-MM-dd") ===
                          format(selectedDay, "yyyy-MM-dd"),
                      )
                      .map((lesson) => (
                        <div
                          key={lesson.id}
                          className="p-3 bg-green-50 rounded-xl font-josefin"
                        >
                          <div className="font-medium text-green-800">
                            {lesson.title}
                          </div>
                          <div className="text-sm text-green-600">
                            {lesson.start_time} – {lesson.end_time} •{" "}
                            {lesson.subject} • Grade {lesson.grade}
                          </div>
                        </div>
                      ))}
                  </div>
                )}
              </div>
            </DashboardCard>
          )}
        </div>
      )}

      {/* ===== PEER-TO-PEER TAB ===== */}
      {activeTab === "peerToPeer" && (
        <div className="space-y-4">
          {peerToPeerSessions.length === 0 ? (
            <DashboardCard>
              <div className="text-center py-12">
                <FaUsers className="text-4xl text-gray-300 mx-auto mb-4" />
                <h3 className="text-lg font-semibold text-[#015575]">
                  No peer-to-peer sessions
                </h3>
                <p className="font-josefin text-gray-500 mt-2">
                  Create your first peer-to-peer session
                </p>
                <button
                  onClick={() => setShowCreatePeerModal(true)}
                  className="mt-4 bg-[#015575] text-white px-4 py-2 rounded-xl hover:bg-[#01445c] font-josefin"
                >
                  Create Session
                </button>
              </div>
            </DashboardCard>
          ) : (
            <div className="grid gap-4">
              {peerToPeerSessions.map((session) => (
                <DashboardCard key={session.id}>
                  <div className="flex justify-between items-start">
                    <div>
                      <h3 className="text-lg font-semibold text-[#015575]">
                        {session.title}
                      </h3>
                      <p className="font-josefin text-gray-600 mt-1">
                        {session.description}
                      </p>
                      <div className="text-sm font-josefin text-gray-500 mt-2 space-y-1">
                        <p>Started: {formatEAT(session.started_at)}</p>
                        <p>Duration: {session.duration_hours || 1} hour(s)</p>
                        {session.total_amount != null && (
                          <p>Total: {formatKES(session.total_amount)}</p>
                        )}
                      </div>
                    </div>
                    <div className="flex gap-2">
                      <button
                        onClick={() => setEditingSession(session)}
                        className="px-3 py-1.5 bg-blue-500 text-white rounded-lg text-sm font-josefin hover:bg-blue-600"
                      >
                        Edit
                      </button>
                      <button
                        onClick={() => setConfirmDeleteId(session.id)}
                        className="px-3 py-1.5 bg-red-500 text-white rounded-lg text-sm font-josefin hover:bg-red-600"
                      >
                        Delete
                      </button>
                    </div>
                  </div>
                </DashboardCard>
              ))}
            </div>
          )}
        </div>
      )}

      {/* ===== ADD TIME MODAL ===== */}
      {showAddTimeModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-md">
            <div className="flex justify-between items-center p-5 border-b">
              <h2 className="text-xl font-semibold text-[#015575]">
                Add Availability
              </h2>
              <button onClick={() => setShowAddTimeModal(false)}>
                <FaTimes className="text-gray-400 hover:text-gray-600" />
              </button>
            </div>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                addTimeRange();
              }}
              className="p-5 space-y-4"
            >
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-josefin font-medium mb-1">
                    Start Time *
                  </label>
                  <input
                    type="time"
                    required
                    value={timeRange.start}
                    onChange={(e) =>
                      setTimeRange({ ...timeRange, start: e.target.value })
                    }
                    className="w-full px-3 py-2 border rounded-xl font-josefin focus:ring-2 focus:ring-[#01B0F1]"
                  />
                </div>
                <div>
                  <label className="block text-sm font-josefin font-medium mb-1">
                    End Time *
                  </label>
                  <input
                    type="time"
                    required
                    value={timeRange.end}
                    onChange={(e) =>
                      setTimeRange({ ...timeRange, end: e.target.value })
                    }
                    className="w-full px-3 py-2 border rounded-xl font-josefin focus:ring-2 focus:ring-[#01B0F1]"
                  />
                </div>
              </div>
              <div className="flex justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setShowAddTimeModal(false)}
                  className="px-4 py-2 border rounded-xl font-josefin"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-[#015575] text-white rounded-xl font-josefin hover:bg-[#01445c]"
                >
                  Add Time Range
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ===== CREATE PEER SESSION MODAL (with B3 pricing) ===== */}
      {showCreatePeerModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-md max-h-[90vh] overflow-auto">
            <div className="flex justify-between items-center p-5 border-b">
              <h2 className="text-xl font-semibold text-[#015575]">
                Create Peer Session
              </h2>
              <button onClick={() => setShowCreatePeerModal(false)}>
                <FaTimes className="text-gray-400 hover:text-gray-600" />
              </button>
            </div>
            <form onSubmit={handleCreatePeerSession} className="p-5 space-y-4">
              <div>
                <label className="block text-sm font-josefin font-medium mb-1">
                  Course
                </label>
                <select
                  value={newPeerSession.course}
                  onChange={(e) =>
                    setNewPeerSession({
                      ...newPeerSession,
                      course: e.target.value,
                    })
                  }
                  className="w-full px-3 py-2 border rounded-xl font-josefin focus:ring-2 focus:ring-[#01B0F1]"
                >
                  <option value="">Select a course</option>
                  {courses.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.title} – {c.subject?.name || c.subject}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-josefin font-medium mb-1">
                  Title *
                </label>
                <input
                  type="text"
                  required
                  value={newPeerSession.title}
                  onChange={(e) =>
                    setNewPeerSession({
                      ...newPeerSession,
                      title: e.target.value,
                    })
                  }
                  className="w-full px-3 py-2 border rounded-xl font-josefin focus:ring-2 focus:ring-[#01B0F1]"
                  placeholder="Session title"
                />
              </div>

              <div>
                <label className="block text-sm font-josefin font-medium mb-1">
                  Description
                </label>
                <textarea
                  rows={3}
                  value={newPeerSession.description}
                  onChange={(e) =>
                    setNewPeerSession({
                      ...newPeerSession,
                      description: e.target.value,
                    })
                  }
                  className="w-full px-3 py-2 border rounded-xl font-josefin focus:ring-2 focus:ring-[#01B0F1]"
                />
              </div>

              <div>
                <label className="block text-sm font-josefin font-medium mb-1">
                  Start Time *
                </label>
                <input
                  type="datetime-local"
                  required
                  value={newPeerSession.started_at}
                  onChange={(e) =>
                    setNewPeerSession({
                      ...newPeerSession,
                      started_at: e.target.value,
                    })
                  }
                  className="w-full px-3 py-2 border rounded-xl font-josefin focus:ring-2 focus:ring-[#01B0F1]"
                />
              </div>

              {/* ===== B3: Pricing Preview ===== */}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-josefin font-medium mb-1">
                    Hourly Rate (KES) *
                  </label>
                  <input
                    type="number"
                    min="0"
                    required
                    value={hourlyRate}
                    onChange={(e) => setHourlyRate(e.target.value)}
                    className="w-full px-3 py-2 border rounded-xl font-josefin focus:ring-2 focus:ring-[#01B0F1]"
                    placeholder="e.g. 800"
                  />
                </div>
                <div>
                  <label className="block text-sm font-josefin font-medium mb-1">
                    Duration (hours) *
                  </label>
                  <input
                    type="number"
                    min="1"
                    required
                    value={durationHours}
                    onChange={(e) => setDurationHours(e.target.value)}
                    className="w-full px-3 py-2 border rounded-xl font-josefin focus:ring-2 focus:ring-[#01B0F1]"
                  />
                </div>
              </div>

              {hourlyRate && durationHours && (
                <div className="p-4 bg-[#f0f9ff] rounded-xl border border-[#01B0F1]/30">
                  <p className="font-josefin text-sm text-gray-600">
                    Calculated total for student
                  </p>
                  <p className="text-2xl font-semibold text-[#015575] mt-1">
                    {formatKES(calculatedTotal)}
                  </p>
                  <p className="text-xs text-gray-500 font-josefin mt-1">
                    {formatKES(hourlyRate)} × {durationHours} hour(s)
                  </p>
                </div>
              )}

              <div className="flex justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setShowCreatePeerModal(false)}
                  className="px-4 py-2 border rounded-xl font-josefin"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={loading}
                  className="px-4 py-2 bg-[#015575] text-white rounded-xl font-josefin hover:bg-[#01445c] disabled:opacity-60"
                >
                  {loading ? "Creating…" : "Create Session"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ===== DELETE CONFIRMATION (no window.confirm) ===== */}
      {confirmDeleteId && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-sm p-6">
            <h3 className="mb-2 text-xl font-semibold text-[#015575]">
              Delete Session?
            </h3>
            <p className="font-josefin text-gray-600 mb-6">
              Are you sure you want to delete this peer-to-peer session? This
              action cannot be undone.
            </p>
            <div className="flex justify-end gap-3">
              <button
                onClick={() => setConfirmDeleteId(null)}
                className="px-4 py-2 border rounded-xl font-josefin"
              >
                Cancel
              </button>
              <button
                onClick={() => handleDeletePeerSession(confirmDeleteId)}
                disabled={loading}
                className="px-4 py-2 bg-red-600 text-white rounded-xl font-josefin hover:bg-red-700 disabled:opacity-60"
              >
                {loading ? "Deleting…" : "Delete"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Edit session modal can stay simple – omitted for length but follows same pattern */}
      {editingSession && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl p-6 w-full max-w-md">
            <h2 className="mb-4 text-xl font-semibold text-[#015575]">
              Edit Session
            </h2>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                const fd = new FormData(e.target);
                handleUpdatePeerSession(editingSession.id, {
                  title: fd.get("title"),
                  description: fd.get("description"),
                  started_at: fd.get("started_at"),
                  duration_hours: parseInt(fd.get("duration_hours"), 10),
                });
              }}
              className="space-y-4"
            >
              <div>
                <label className="block text-sm font-josefin mb-1">Title</label>
                <input
                  name="title"
                  defaultValue={editingSession.title}
                  className="w-full px-3 py-2 border rounded-xl font-josefin"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-josefin mb-1">
                  Description
                </label>
                <textarea
                  name="description"
                  defaultValue={editingSession.description}
                  className="w-full px-3 py-2 border rounded-xl font-josefin h-24"
                />
              </div>
              <div>
                <label className="block text-sm font-josefin mb-1">
                  Start Time
                </label>
                <input
                  name="started_at"
                  type="datetime-local"
                  defaultValue={
                    editingSession.started_at
                      ? new Date(editingSession.started_at)
                          .toISOString()
                          .slice(0, 16)
                      : ""
                  }
                  className="w-full px-3 py-2 border rounded-xl font-josefin"
                />
              </div>
              <div>
                <label className="block text-sm font-josefin mb-1">
                  Duration (hours)
                </label>
                <input
                  name="duration_hours"
                  type="number"
                  defaultValue={editingSession.duration_hours || 1}
                  min="1"
                  className="w-full px-3 py-2 border rounded-xl font-josefin"
                />
              </div>
              <div className="flex justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setEditingSession(null)}
                  className="px-4 py-2 border rounded-xl font-josefin"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={loading}
                  className="px-4 py-2 bg-[#015575] text-white rounded-xl font-josefin disabled:opacity-60"
                >
                  {loading ? "Updating…" : "Update"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </DashboardPageShell>
  );
};

export default Scheduler;
