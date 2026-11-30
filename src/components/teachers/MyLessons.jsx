import React, { useEffect, useMemo, useState, useCallback } from "react";
import axios from "axios";
import {
  FaBook,
  FaMoneyBillWave,
  FaPlus,
  FaSearch,
  FaSync,
  FaUsers,
  FaEye,
} from "react-icons/fa";
import { authStorage } from "../../services/authStorage";
import { getApiErrorMessage as getErrorMessage } from "../../utils/errorMessages";
import DashboardPageShell, {
  DashboardCard,
} from "../layout/DashboardPageShell";
import CourseDetails from "./CourseDetails";

const FHOST =
  process.env.REACT_APP_API_URL ||
  "https://studybuddy-backend-6vya.onrender.com";

/* ---------- Helpers ---------- */
const formatKES = (value) => {
  if (value == null || value === "") return "KES 0";
  const numeric = Number(value);
  if (Number.isNaN(numeric)) return value;
  return `KES ${numeric.toLocaleString("en-KE")}`;
};

const formatEAT = (value) => {
  if (!value) return "—";
  try {
    return new Date(value).toLocaleString("en-KE", {
      timeZone: "Africa/Nairobi",
      year: "numeric",
      month: "short",
      day: "numeric",
      hour: "numeric",
      minute: "2-digit",
    });
  } catch {
    return "—";
  }
};

const initialCourseState = {
  title: "",
  description: "",
  subject: "",
  grade: "",
  price: "",
  code: "",
  cover_image: null,
  topics: "",
  is_active: true,
  country: "Kenya",
  is_universal: false,
};

/* ---------- Component ---------- */
const MyLessons = ({ userInfo }) => {
  const [activeTab, setActiveTab] = useState("courses");
  const [courses, setCourses] = useState([]);
  const [courseSearch, setCourseSearch] = useState("");
  const [selectedCourse, setSelectedCourse] = useState(null);
  const [enrollments, setEnrollments] = useState([]);
  const [loadingCourses, setLoadingCourses] = useState(true);
  const [loadingEnrollments, setLoadingEnrollments] = useState(true);
  const [errorMessage, setErrorMessage] = useState("");
  const [successMessage, setSuccessMessage] = useState("");
  const [showCreateCourseModal, setShowCreateCourseModal] = useState(false);
  const [savingCourse, setSavingCourse] = useState(false);
  const [newCourse, setNewCourse] = useState(initialCourseState);
  const [availableSubjects, setAvailableSubjects] = useState([]);
  const [availableGrades, setAvailableGrades] = useState([]);
  const [loadingSubjects, setLoadingSubjects] = useState(true);
  const [loadingGrades, setLoadingGrades] = useState(true);
  const [showCourseDetails, setShowCourseDetails] = useState(false);
  const [liveLessons, setLiveLessons] = useState([]);
  const [loadingLiveLessons, setLoadingLiveLessons] = useState(true);
  const [showCreateLiveLessonModal, setShowCreateLiveLessonModal] =
    useState(false);
  const [newLiveLesson, setNewLiveLesson] = useState({
    course_id: "",
    title: "",
    description: "",
    started_at: "",
    ended_at: "",
  });

  const teacherId =
    userInfo?.teacher_profile_id ||
    userInfo?.teacher_profile?.id ||
    userInfo?.id;

  /* ---------- Fetchers ---------- */
  const fetchCourses = useCallback(async () => {
    setLoadingCourses(true);
    try {
      const token = authStorage.getAccessToken();
      const res = await axios.get(`${FHOST}/api/courses/`, {
        headers: token ? { Authorization: `Bearer ${token}` } : undefined,
      });
      const list = res.data?.results || res.data || [];
      setCourses(Array.isArray(list) ? list : []);
      if (!selectedCourse && list.length) setSelectedCourse(list[0]);
    } catch (err) {
      setErrorMessage(getErrorMessage(err, "Failed to load courses."));
    } finally {
      setLoadingCourses(false);
    }
  }, [selectedCourse]);

  const fetchEnrollments = useCallback(async () => {
    setLoadingEnrollments(true);
    try {
      const token = authStorage.getAccessToken();
      const res = await axios.get(`${FHOST}/api/courses/enrollments/`, {
        headers: token ? { Authorization: `Bearer ${token}` } : undefined,
      });
      const payload = res.data?.results || res.data || [];
      const list = Array.isArray(payload)
        ? payload.map((e) => ({
            id: e.id,
            course: e.course,
            course_title:
              e.course_title || e.course?.title || "Untitled course",
            student: e.student,
            purchased_at: e.purchased_at,
            is_active: e.is_active,
            transaction: e.transaction,
            amount_paid: e.amount_paid,
          }))
        : [];
      setEnrollments(list);
    } catch (err) {
      setErrorMessage(getErrorMessage(err, "Failed to load enrollments."));
    } finally {
      setLoadingEnrollments(false);
    }
  }, []);

  const fetchSubjects = useCallback(async () => {
    setLoadingSubjects(true);
    try {
      let all = [];
      let nextUrl = `${FHOST}/api/subjects/`;
      while (nextUrl) {
        const res = await axios.get(nextUrl, {
          headers: {
            Authorization: `Bearer ${authStorage.getAccessToken()}`,
          },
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
          headers: {
            Authorization: `Bearer ${authStorage.getAccessToken()}`,
          },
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

  const fetchLiveLessons = useCallback(async () => {
    setLoadingLiveLessons(true);
    try {
      // Placeholder – replace with real endpoint when available
      setLiveLessons([]);
    } catch (err) {
      setErrorMessage(getErrorMessage(err, "Failed to load live lessons."));
    } finally {
      setLoadingLiveLessons(false);
    }
  }, []);

  useEffect(() => {
    fetchCourses();
    fetchEnrollments();
    fetchSubjects();
    fetchGrades();
    fetchLiveLessons();
  }, [
    fetchCourses,
    fetchEnrollments,
    fetchSubjects,
    fetchGrades,
    fetchLiveLessons,
  ]);

  const handleRefresh = () => {
    fetchCourses();
    fetchEnrollments();
    fetchLiveLessons();
  };

  const filteredCourses = useMemo(() => {
    const q = courseSearch.trim().toLowerCase();
    if (!q) return courses;
    return courses.filter((c) => {
      const subjectText =
        c.subject_name ||
        (typeof c.subject === "object" ? c.subject?.name : c.subject) ||
        "";
      const gradeText =
        typeof c.grade === "object" ? c.grade?.level : c.grade || "";
      return (
        c.title?.toLowerCase().includes(q) ||
        c.description?.toLowerCase().includes(q) ||
        subjectText.toLowerCase().includes(q) ||
        gradeText.toLowerCase().includes(q) ||
        c.code?.toLowerCase().includes(q)
      );
    });
  }, [courseSearch, courses]);

  /* ---------- Create Course (Optimistic – B5) ---------- */
  const handleCreateCourse = async (e) => {
    e.preventDefault();
    setSavingCourse(true);
    setErrorMessage("");

    const token = authStorage.getAccessToken();
    if (!token) {
      setErrorMessage("Authentication required. Please log in again.");
      setSavingCourse(false);
      return;
    }

    // Optimistic item
    const tempId = `temp-${Date.now()}`;
    const optimisticCourse = {
      id: tempId,
      title: newCourse.title.trim(),
      description: newCourse.description.trim(),
      subject: newCourse.subject,
      grade: newCourse.grade,
      price: newCourse.price || "0",
      is_active: newCourse.is_active,
      code: newCourse.code,
      _optimistic: true,
    };

    setCourses((prev) => [optimisticCourse, ...prev]);
    setShowCreateCourseModal(false);

    try {
      const formData = new FormData();
      formData.append("title", newCourse.title.trim());
      formData.append("description", newCourse.description.trim());
      formData.append("subject", newCourse.subject);
      formData.append("grade", newCourse.grade);
      formData.append("price", newCourse.price || "0");
      formData.append("is_active", newCourse.is_active);
      if (newCourse.code) formData.append("code", newCourse.code);
      if (newCourse.cover_image)
        formData.append("cover_image", newCourse.cover_image);
      formData.append("topics", newCourse.topics);
      formData.append("teacher", teacherId);
      formData.append("country", newCourse.country);
      formData.append("is_universal", newCourse.is_universal);

      const res = await axios.post(`${FHOST}/api/courses/`, formData, {
        headers: {
          "Content-Type": "multipart/form-data",
          Authorization: `Bearer ${token}`,
        },
      });

      if (res.status === 200 || res.status === 201) {
        const real = res.data;
        setCourses((prev) =>
          prev.map((c) =>
            c.id === tempId ? { ...real, _optimistic: false } : c,
          ),
        );
        setSuccessMessage("Course created successfully!");
        setNewCourse({ ...initialCourseState, cover_image: null });
        setTimeout(() => setSuccessMessage(""), 4000);
      }
    } catch (err) {
      // Rollback
      setCourses((prev) => prev.filter((c) => c.id !== tempId));
      setErrorMessage(getErrorMessage(err, "Failed to create course."));
    } finally {
      setSavingCourse(false);
    }
  };

  /* ---------- Create Live Lesson ---------- */
  const handleCreateLiveLesson = async (e) => {
    e.preventDefault();
    setSavingCourse(true);
    setErrorMessage("");

    const token = authStorage.getAccessToken();
    if (!token) {
      setErrorMessage("Authentication required. Please log in again.");
      setSavingCourse(false);
      return;
    }

    try {
      const payload = {
        course_id: newLiveLesson.course_id,
        title: newLiveLesson.title.trim(),
        description: newLiveLesson.description.trim(),
        started_at: newLiveLesson.started_at,
        ended_at: newLiveLesson.ended_at,
      };

      const res = await axios.post(
        `${FHOST}/api/teacher/course/live-lession/`,
        payload,
        {
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
        },
      );

      if (res.status === 200 || res.status === 201) {
        setSuccessMessage("Live lesson created successfully!");
        setShowCreateLiveLessonModal(false);
        setNewLiveLesson({
          course_id: "",
          title: "",
          description: "",
          started_at: "",
          ended_at: "",
        });
        fetchLiveLessons();
        setTimeout(() => setSuccessMessage(""), 4000);
      }
    } catch (err) {
      setErrorMessage(getErrorMessage(err, "Failed to create live lesson."));
    } finally {
      setSavingCourse(false);
    }
  };

  const handleCourseFieldChange = (field, value) => {
    setNewCourse((prev) => ({ ...prev, [field]: value }));
  };

  const tabs = [
    { id: "courses", name: "Courses" },
    { id: "enrollments", name: "Enrollments" },
    { id: "liveLessons", name: "Live Lessons" },
  ];

  /* ---------- Render ---------- */
  return (
    <DashboardPageShell
      title="My Lessons"
      subtitle="Create and manage your courses and enrollments"
      actions={
        <div className="flex gap-2">
          <button
            onClick={handleRefresh}
            className="flex items-center gap-2 px-4 py-2 rounded-xl border border-gray-200 text-gray-700 hover:bg-gray-50 font-josefin transition"
          >
            <FaSync /> Refresh
          </button>
          <button
            onClick={() => setShowCreateCourseModal(true)}
            className="flex items-center gap-2 bg-[#015575] hover:bg-[#01445c] text-white px-4 py-2 rounded-xl font-josefin transition"
          >
            <FaPlus /> Create Course
          </button>
        </div>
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
              className={`py-2 px-1 border-b-2 font-josefin text-sm ${
                activeTab === tab.id
                  ? "border-[#015575] text-[#015575]"
                  : "border-transparent text-gray-500 hover:text-gray-700"
              }`}
            >
              {tab.name}
            </button>
          ))}
        </nav>
      </div>

      {/* ===== COURSES TAB ===== */}
      {activeTab === "courses" && !showCourseDetails && (
        <div className="space-y-4">
          <div className="flex flex-col md:flex-row gap-4">
            <div className="relative flex-1">
              <FaSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
              <input
                type="text"
                placeholder="Search by title, subject, grade or code..."
                value={courseSearch}
                onChange={(e) => setCourseSearch(e.target.value)}
                className="w-full pl-10 pr-4 py-2.5 border border-gray-300 rounded-xl font-josefin focus:ring-2 focus:ring-[#01B0F1] focus:border-transparent"
              />
            </div>
          </div>

          {loadingCourses ? (
            <div className="flex justify-center py-16">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#015575]" />
            </div>
          ) : filteredCourses.length === 0 ? (
            <DashboardCard>
              <div className="text-center py-12">
                <FaBook className="text-4xl text-gray-300 mx-auto mb-4" />
                <p className="font-josefin text-gray-600">
                  You haven’t created any courses yet.
                </p>
                <button
                  onClick={() => setShowCreateCourseModal(true)}
                  className="mt-4 inline-flex items-center gap-2 px-4 py-2 bg-[#015575] text-white rounded-xl font-josefin hover:bg-[#01445c]"
                >
                  <FaPlus /> Create your first course
                </button>
              </div>
            </DashboardCard>
          ) : (
            <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
              {filteredCourses.map((course) => (
                <DashboardCard
                  key={course.id}
                  className={`transition hover:shadow-md ${
                    course._optimistic ? "opacity-70" : ""
                  }`}
                >
                  <div className="flex justify-between items-start mb-2">
                    <h3 className="leading-tight text-lg font-semibold text-[#015575]">
                      {course.title || "Untitled course"}
                    </h3>
                    <span
                      className={`px-2.5 py-1 text-xs font-medium rounded-full ${
                        course.is_active !== false
                          ? "bg-green-100 text-green-700"
                          : "bg-gray-100 text-gray-600"
                      }`}
                    >
                      {course._optimistic
                        ? "Saving…"
                        : course.is_active !== false
                          ? "Active"
                          : "Inactive"}
                    </span>
                  </div>
                  <p className="text-sm font-josefin text-gray-500 line-clamp-2 mb-3">
                    {course.description || "No description provided."}
                  </p>
                  <div className="flex flex-wrap gap-3 text-sm font-josefin text-gray-600 mb-4">
                    <span className="flex items-center gap-1">
                      <FaBook className="text-[#01B0F1]" />
                      {course.subject_name ||
                        (typeof course.subject === "object"
                          ? course.subject?.name
                          : course.subject) ||
                        "Subject N/A"}
                    </span>
                    <span className="flex items-center gap-1">
                      <FaUsers className="text-[#01B0F1]" />
                      {typeof course.grade === "object"
                        ? course.grade?.level
                        : course.grade || "Grade N/A"}
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <div className="font-lilita text-lg text-[#015575]">
                      {formatKES(course.price)}
                    </div>
                    <button
                      onClick={() => {
                        setSelectedCourse(course);
                        setShowCourseDetails(true);
                      }}
                      className="text-xs bg-[#015575] text-white px-3 py-1.5 rounded-full hover:bg-[#01445c] flex items-center gap-1 font-josefin"
                    >
                      <FaEye /> Details
                    </button>
                  </div>
                </DashboardCard>
              ))}
            </div>
          )}
        </div>
      )}

      {/* ===== ENROLLMENTS TAB ===== */}
      {activeTab === "enrollments" && (
        <div className="space-y-4">
          {loadingEnrollments ? (
            <div className="flex justify-center py-16">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#015575]" />
            </div>
          ) : enrollments.length === 0 ? (
            <DashboardCard>
              <div className="text-center py-12">
                <FaUsers className="text-4xl text-gray-300 mx-auto mb-4" />
                <p className="font-josefin text-gray-600">
                  No enrollments yet. Purchases will appear here.
                </p>
              </div>
            </DashboardCard>
          ) : (
            <div className="overflow-x-auto bg-white rounded-2xl shadow-sm border border-gray-100">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-josefin font-medium text-gray-500 uppercase">
                      Course
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-josefin font-medium text-gray-500 uppercase">
                      Student
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-josefin font-medium text-gray-500 uppercase">
                      Amount Paid
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-josefin font-medium text-gray-500 uppercase">
                      Purchased
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-josefin font-medium text-gray-500 uppercase">
                      Status
                    </th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {enrollments.map((e) => (
                    <tr key={e.id}>
                      <td className="px-6 py-4 text-sm font-josefin text-gray-900">
                        {e.course_title}
                      </td>
                      <td className="px-6 py-4 text-sm font-josefin text-gray-600">
                        {e.student || "—"}
                      </td>
                      <td className="px-6 py-4 text-sm font-josefin font-semibold">
                        <span className="inline-flex items-center gap-1">
                          <FaMoneyBillWave className="text-green-500" />
                          {formatKES(e.amount_paid)}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-sm font-josefin text-gray-600">
                        {formatEAT(e.purchased_at)}
                      </td>
                      <td className="px-6 py-4 text-sm">
                        <span
                          className={`px-2.5 py-1 rounded-full text-xs font-medium ${
                            e.is_active
                              ? "bg-green-100 text-green-700"
                              : "bg-gray-100 text-gray-600"
                          }`}
                        >
                          {e.is_active ? "Active" : "Inactive"}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* ===== LIVE LESSONS TAB ===== */}
      {activeTab === "liveLessons" && (
        <div className="space-y-4">
          <div className="flex justify-between items-center">
            <div>
              <h2 className="text-xl font-semibold text-[#015575]">
                Live Lessons
              </h2>
              <p className="font-josefin text-gray-600 text-sm">
                Create and manage live lessons for your courses
              </p>
            </div>
            <button
              onClick={() => setShowCreateLiveLessonModal(true)}
              className="flex items-center gap-2 bg-[#015575] hover:bg-[#01445c] text-white px-4 py-2 rounded-xl font-josefin"
            >
              <FaPlus /> Create a Lesson
            </button>
          </div>

          {loadingLiveLessons ? (
            <div className="flex justify-center py-16">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#015575]" />
            </div>
          ) : liveLessons.length === 0 ? (
            <DashboardCard>
              <div className="text-center py-12">
                <FaBook className="text-4xl text-gray-300 mx-auto mb-4" />
                <p className="font-josefin text-gray-600">
                  No live lessons yet. Create them from Live Classes or here.
                </p>
              </div>
            </DashboardCard>
          ) : (
            <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
              {liveLessons.map((lesson) => (
                <DashboardCard key={lesson.id}>
                  <h3 className="text-lg font-semibold text-[#015575]">
                    {lesson.title}
                  </h3>
                  <p className="text-sm font-josefin text-gray-500 mt-1">
                    {lesson.description}
                  </p>
                  <div className="mt-3 text-sm font-josefin text-gray-600">
                    <p>Started: {formatEAT(lesson.started_at)}</p>
                    <p>Ended: {formatEAT(lesson.ended_at)}</p>
                  </div>
                </DashboardCard>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Course Details */}
      {activeTab === "courses" && showCourseDetails && selectedCourse && (
        <CourseDetails
          course={selectedCourse}
          onBack={() => setShowCourseDetails(false)}
          userInfo={userInfo}
        />
      )}

      {/* ===== CREATE COURSE MODAL ===== */}
      {showCreateCourseModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl shadow-xl max-w-3xl w-full max-h-[90vh] overflow-auto">
            <div className="flex justify-between items-center p-5 border-b">
              <h2 className="text-xl font-semibold text-[#015575]">
                Create New Course
              </h2>
              <button
                onClick={() => setShowCreateCourseModal(false)}
                className="text-gray-400 hover:text-gray-600 text-2xl"
              >
                ×
              </button>
            </div>

            <form onSubmit={handleCreateCourse} className="p-5 space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-josefin font-medium mb-1">
                    Title *
                  </label>
                  <input
                    type="text"
                    required
                    value={newCourse.title}
                    onChange={(e) =>
                      handleCourseFieldChange("title", e.target.value)
                    }
                    className="w-full px-3 py-2 border rounded-xl font-josefin focus:ring-2 focus:ring-[#01B0F1]"
                    placeholder="Course title"
                  />
                </div>
                <div>
                  <label className="block text-sm font-josefin font-medium mb-1">
                    Subject *
                  </label>
                  <select
                    required
                    value={newCourse.subject}
                    onChange={(e) =>
                      handleCourseFieldChange("subject", e.target.value)
                    }
                    className="w-full px-3 py-2 border rounded-xl font-josefin focus:ring-2 focus:ring-[#01B0F1]"
                    disabled={loadingSubjects}
                  >
                    <option value="">Select a subject</option>
                    {availableSubjects.map((s) => (
                      <option key={s.id} value={s.id}>
                        {s.name || s.subject || s.id}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-josefin font-medium mb-1">
                    Grade *
                  </label>
                  <select
                    required
                    value={newCourse.grade}
                    onChange={(e) =>
                      handleCourseFieldChange("grade", e.target.value)
                    }
                    className="w-full px-3 py-2 border rounded-xl font-josefin focus:ring-2 focus:ring-[#01B0F1]"
                    disabled={loadingGrades}
                  >
                    <option value="">Select a grade</option>
                    {availableGrades.map((g) => (
                      <option key={g.id} value={g.id}>
                        {g.level || g.name || g.id}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-josefin font-medium mb-1">
                    Price (KES)
                  </label>
                  <input
                    type="number"
                    value={newCourse.price}
                    onChange={(e) =>
                      handleCourseFieldChange("price", e.target.value)
                    }
                    className="w-full px-3 py-2 border rounded-xl font-josefin focus:ring-2 focus:ring-[#01B0F1]"
                    placeholder="e.g. 1500"
                  />
                </div>
                <div>
                  <label className="block text-sm font-josefin font-medium mb-1">
                    Course Code
                  </label>
                  <input
                    type="text"
                    value={newCourse.code}
                    onChange={(e) =>
                      handleCourseFieldChange("code", e.target.value)
                    }
                    className="w-full px-3 py-2 border rounded-xl font-josefin focus:ring-2 focus:ring-[#01B0F1]"
                    placeholder="Optional code"
                  />
                </div>
                <div>
                  <label className="block text-sm font-josefin font-medium mb-1">
                    Cover Image
                  </label>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={(e) =>
                      handleCourseFieldChange("cover_image", e.target.files[0])
                    }
                    className="w-full px-3 py-2 border rounded-xl font-josefin"
                  />
                </div>
                <div className="md:col-span-2">
                  <label className="block text-sm font-josefin font-medium mb-1">
                    Description
                  </label>
                  <textarea
                    rows={3}
                    value={newCourse.description}
                    onChange={(e) =>
                      handleCourseFieldChange("description", e.target.value)
                    }
                    className="w-full px-3 py-2 border rounded-xl font-josefin focus:ring-2 focus:ring-[#01B0F1]"
                    placeholder="Describe the course content..."
                  />
                </div>
                <div className="flex items-center gap-2 md:col-span-2">
                  <input
                    type="checkbox"
                    id="course-active"
                    checked={newCourse.is_active}
                    onChange={(e) =>
                      handleCourseFieldChange("is_active", e.target.checked)
                    }
                    className="h-4 w-4 text-[#015575]"
                  />
                  <label
                    htmlFor="course-active"
                    className="text-sm font-josefin"
                  >
                    Course is active and visible to students
                  </label>
                </div>
              </div>

              <div className="flex justify-end gap-3 pt-4">
                <button
                  type="button"
                  onClick={() => setShowCreateCourseModal(false)}
                  className="px-4 py-2 border rounded-xl font-josefin"
                  disabled={savingCourse}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={savingCourse}
                  className="px-4 py-2 bg-[#015575] text-white rounded-xl font-josefin hover:bg-[#01445c] disabled:opacity-60"
                >
                  {savingCourse ? "Saving…" : "Create Course"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ===== CREATE LIVE LESSON MODAL ===== */}
      {showCreateLiveLessonModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl shadow-xl max-w-2xl w-full max-h-[90vh] overflow-auto">
            <div className="flex justify-between items-center p-5 border-b">
              <h2 className="text-xl font-semibold text-[#015575]">
                Create Live Lesson
              </h2>
              <button
                onClick={() => setShowCreateLiveLessonModal(false)}
                className="text-gray-400 hover:text-gray-600 text-2xl"
              >
                ×
              </button>
            </div>

            <form onSubmit={handleCreateLiveLesson} className="p-5 space-y-4">
              <div>
                <label className="block text-sm font-josefin font-medium mb-1">
                  Course *
                </label>
                <select
                  required
                  value={newLiveLesson.course_id}
                  onChange={(e) =>
                    setNewLiveLesson({
                      ...newLiveLesson,
                      course_id: e.target.value,
                    })
                  }
                  className="w-full px-3 py-2 border rounded-xl font-josefin focus:ring-2 focus:ring-[#01B0F1]"
                >
                  <option value="">Select a course</option>
                  {courses.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.title} –{" "}
                      {c.subject_name ||
                        (typeof c.subject === "object"
                          ? c.subject?.name
                          : c.subject)}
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
                  value={newLiveLesson.title}
                  onChange={(e) =>
                    setNewLiveLesson({
                      ...newLiveLesson,
                      title: e.target.value,
                    })
                  }
                  className="w-full px-3 py-2 border rounded-xl font-josefin focus:ring-2 focus:ring-[#01B0F1]"
                  placeholder="Lesson title"
                />
              </div>
              <div>
                <label className="block text-sm font-josefin font-medium mb-1">
                  Description
                </label>
                <textarea
                  rows={3}
                  value={newLiveLesson.description}
                  onChange={(e) =>
                    setNewLiveLesson({
                      ...newLiveLesson,
                      description: e.target.value,
                    })
                  }
                  className="w-full px-3 py-2 border rounded-xl font-josefin focus:ring-2 focus:ring-[#01B0F1]"
                />
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-josefin font-medium mb-1">
                    Start Time *
                  </label>
                  <input
                    type="datetime-local"
                    required
                    value={newLiveLesson.started_at}
                    onChange={(e) =>
                      setNewLiveLesson({
                        ...newLiveLesson,
                        started_at: e.target.value,
                      })
                    }
                    className="w-full px-3 py-2 border rounded-xl font-josefin focus:ring-2 focus:ring-[#01B0F1]"
                  />
                </div>
                <div>
                  <label className="block text-sm font-josefin font-medium mb-1">
                    End Time *
                  </label>
                  <input
                    type="datetime-local"
                    required
                    value={newLiveLesson.ended_at}
                    onChange={(e) =>
                      setNewLiveLesson({
                        ...newLiveLesson,
                        ended_at: e.target.value,
                      })
                    }
                    className="w-full px-3 py-2 border rounded-xl font-josefin focus:ring-2 focus:ring-[#01B0F1]"
                  />
                </div>
              </div>

              <div className="flex justify-end gap-3 pt-4">
                <button
                  type="button"
                  onClick={() => setShowCreateLiveLessonModal(false)}
                  className="px-4 py-2 border rounded-xl font-josefin"
                  disabled={savingCourse}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={savingCourse}
                  className="px-4 py-2 bg-[#015575] text-white rounded-xl font-josefin hover:bg-[#01445c] disabled:opacity-60"
                >
                  {savingCourse ? "Creating…" : "Create Live Lesson"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </DashboardPageShell>
  );
};

export default MyLessons;
