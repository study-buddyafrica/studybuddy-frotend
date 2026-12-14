import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
  FaSearch,
  FaTimes,
  FaGraduationCap,
  FaBookOpen,
} from "react-icons/fa";
import { FHOST } from "@/lib/authHelpers";
import axios from "axios";
import { authStorage } from "@/lib/authStorage";
import { getApiErrorMessage } from "@/utils/errorMessages";
import { formatEATDate } from "@/utils/dateUtils";
import { formatSubjects, normalizeSubjectList } from "@/lib/subjectUtils";
import TeacherAvatar from "@/components/common/TeacherAvatar";

const TeacherProfiles = ({userInfo, darkMode}: any) => {
  const [teachers, setTeachers] = useState<any[]>([]);
  const [selectedTeacher, setSelectedTeacher] = useState<any>(null);
  const [isScheduling, setIsScheduling] = useState(false);
  const [_availableTimes, _setAvailableTimes] = useState<any[]>([]);
  const [successMessage, setSuccessMessage] = useState("");
  const [loading, setLoading] = useState(true);
  const [_error, setError] = useState<any>(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedSubject, setSelectedSubject] = useState("");
  const [walletBalance, setWalletBalance] = useState<number | null>(null);
  const [formData, setFormData] = useState({
    date: "",
    time: "",
    duration_hours: 1,
    student_id: userInfo?.id,
  });
  const [_videos, setVideos] = useState<any[]>([]);
  const [courses, setCourses] = useState<any[]>([]);
  const [selectedGrade, setSelectedGrade] = useState("");

  // Simple grade-to-subjects map. Adjust as needed.
  const gradeSubjects = {
    "1": ["English", "Mathematics", "Science"],
    "2": ["English", "Mathematics", "Science"],
    "3": ["English", "Mathematics", "Science"],
    "4": ["English", "Mathematics", "Science", "Social Studies"],
    "5": ["English", "Mathematics", "Science", "Social Studies"],
    "6": ["English", "Mathematics", "Science", "Social Studies"],
    "7": ["English", "Mathematics", "Science", "Social Studies"],
    "8": ["English", "Mathematics", "Science", "Social Studies"],
    "9": ["Mathematics", "English", "Biology", "Chemistry", "Physics", "History", "Geography", "Computer Studies"],
    "10": ["Mathematics", "English", "Biology", "Chemistry", "Physics", "History", "Geography", "Computer Studies"],
    "11": ["Mathematics", "English", "Biology", "Chemistry", "Physics", "History", "Geography", "Computer Studies"],
    "12": ["Mathematics", "English", "Biology", "Chemistry", "Physics", "History", "Geography", "Computer Studies"]
  };

  // Get student's grade/class from userInfo (currently not used for backend filtering)
  const studentGrade = userInfo?.grade || userInfo?.class || "All Grades";

useEffect(() => {
  let isMounted = true;
  const sleep = (ms: any) => new Promise((r) => setTimeout(r, ms));
  const fetchWithRetry = async (attempts = 3, params = {}) => {
    const token = authStorage.getAccessToken(); // ← changed
    const headers: Record<string, string> = {
      "Content-Type": "application/json",
    };
    if (token) {
      headers.Authorization = `Bearer ${token}`;
    }

    for (let i = 0; i < attempts; i++) {
      try {
        // New teachers list endpoint (paginated)
        return await axios.get(`${FHOST}/api/teachers/list`, {
          headers,
          params,
        });
      } catch (err: any) {
        const status = err?.response?.status;
        const retryAfter = Number(err?.response?.headers?.["retry-after"]);
        if (status === 429 && i < attempts - 1) {
          const delay = Number.isFinite(retryAfter)
            ? retryAfter * 1000
            : 1000 * Math.pow(2, i);
          await sleep(delay);
          continue;
        }
        throw err;
      }
    }
  };

  // Fetch teachers data from the backend
  const fetchTeachers = async () => {
    try {
      const params = {
        subject: selectedSubject || undefined,
        search: searchTerm ? searchTerm.trim() : undefined,
        limit: 100, // Fetch all teachers
      };
      const response = await fetchWithRetry(3, params);
      // New API returns: { count, next, previous, results: [...] }
      const results = response?.data?.results || [];

      if (isMounted && Array.isArray(results) && results.length > 0) {
        const formattedTeachers = results.map((teacher: any) => {
          // New list schema: id, full_name, bio, hourly_rate, subjects, is_verified
          const name = teacher.full_name || teacher.name || "Teacher";
          const subjects = normalizeSubjectList(teacher.subjects);
          const hourlyRate = teacher.hourly_rate
            ? Number(teacher.hourly_rate)
            : 0;

          return {
            id: teacher.id,
            name,
            bio: teacher.bio || "",
            subjects,
            is_verified: teacher.is_verified,
            // Map to fields used in UI
            profile_picture:
              teacher.profile_picture && !teacher.profile_picture.includes("via.placeholder.com")
                ? teacher.profile_picture
                : null,
            registered_on: teacher.registered_on
              ? formatEATDate(teacher.registered_on)
              : "Not Registered",
            rating: teacher.rating || 4.5,
            totalStudents: teacher.totalStudents || 0,
            experience: teacher.experience || "5+ years",
            cost: hourlyRate,
            grade: teacher.grade || null,
            current_school: teacher.current_school || null,
            availability: teacher.availability || [
              {
                date: "2024-11-27",
                time: "9:00 AM - 11:00 AM",
                isAvailable: true,
              },
              {
                date: "2024-11-27",
                time: "3:00 PM - 5:00 PM",
                isAvailable: true,
              },
            ],
          };
        });

        setTeachers(formattedTeachers);
        setError(null);
      } else {
        setTeachers([]);
        setError("No teachers found.");
      }
    } catch (err: any) {
      console.error("Error fetching teachers:", err);
      setTeachers([]);
      setError(
        getApiErrorMessage(err, "Failed to fetch teachers. Please try again later."),
      );
    } finally {
      setLoading(false);
    }
  };

  fetchTeachers();
  return () => {
    isMounted = false;
  };
}, [studentGrade, selectedSubject, searchTerm]);

  const handleTeacherClick = (teacher: any) => {
    setSelectedTeacher(teacher);
  };

  const handleBack = () => {
    setSelectedTeacher(null);
  };

  const handleDateChange = (e: any) => {
    setFormData({ ...formData, date: e.target.value });
  };

  const handleTimeChange = (e: any) => {
    setFormData({ ...formData, time: e.target.value });
  };

  useEffect(() => {
    const fetchVideos = async () => {
      if (!selectedTeacher) return;
      try {
        const res = await axios.get(`${FHOST}/lessons/api/videos/teacher/${selectedTeacher.id}`);
        if (res.status === 200 && Array.isArray(res.data?.videos)) {
          setVideos(res.data.videos);
        } else {
          setVideos([]);
        }
      } catch (_e: any) {
        setVideos([]);
      }
    };
const fetchCourses = async () => {
  if (!selectedTeacher) return;
  try {
    const params = new URLSearchParams({ teacher: selectedTeacher.id });
    if (userInfo?.country) {
      params.append("country", userInfo.country);
    }
    const res = await axios.get(`${FHOST}/api/courses/?${params.toString()}`, {
      headers: {
        Authorization: `Bearer ${authStorage.getAccessToken()}`, // ← changed
      },
    });
    console.log("Courses response:", res.data);
    if (res.status === 200 && Array.isArray(res.data?.results)) {
      setCourses(res.data.results);
    } else {
      setCourses([]);
    }
  } catch (e: any) {
    console.error("Error fetching courses:", e.response?.data || e.message);
    setCourses([]);
  }
};
    fetchVideos();
    fetchCourses();
  }, [selectedTeacher]);

  useEffect(() => {
    if (!isScheduling) return undefined;
    let active = true;
    const fetchWalletBalance = async () => {
      const token = authStorage.getAccessToken();
      if (!token) return;
      try {
        const res = await axios.get(`${FHOST}/api/wallet/`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        const rawBalance =
          res.data?.available_balance ?? res.data?.balance ?? null;
        if (active && rawBalance !== null && rawBalance !== undefined) {
          const numeric = Number(rawBalance);
          if (!Number.isNaN(numeric)) setWalletBalance(numeric);
        }
      } catch (error) {
        console.error("Could not verify available wallet balance:", error);
      }
    };
    fetchWalletBalance();
    return () => {
      active = false;
    };
  }, [isScheduling]);

  const handleScheduleSubmit = async (e: any) => {
    e.preventDefault();

    if (!formData.date || !formData.time) {
      alert("Please select both date and time.");
      return;
    }

try {
  const token = authStorage.getAccessToken(); // ← changed
  if (!token) {
    alert("Authentication required. Please login again.");
    return;
  }

  // Convert date and time to ISO format for scheduled_start
  const scheduledStart = new Date(
    `${formData.date}T${formData.time}:00`,
  ).toISOString();

  const durationHours = Number(formData.duration_hours) || 1;

  // Get course ID: require at least one course
  if (courses.length === 0) {
    alert("No courses available for this teacher. Cannot schedule lesson.");
    return;
  }
  const courseId = courses[0].id;
  console.log("Selected teacher:", selectedTeacher);
  console.log("Available courses:", courses);
  console.log("Using courseId:", courseId);

  const bookingData = {
    teacher_id: selectedTeacher.id,
    scheduled_start: scheduledStart,
    duration_hours: durationHours,
    course: courseId,
  };
  console.log("Booking data:", bookingData);

  const response = await axios.post(
    `${FHOST}/api/student/session-bookings/`,
    bookingData,
    {
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
    },
  );

  if (response.status === 201 || response.status === 200) {
    const booking = response.data;
    const cost = booking.cost || booking.amount || 0;
    const status = booking.status || "pending";
    setSuccessMessage(
      `Session booked successfully! Cost: ${Math.abs(parseFloat(cost))}. Status: ${status}. Waiting for teacher confirmation.`,
    );
    setIsScheduling(false);
    setFormData({
      date: "",
      time: "",
      duration_hours: 1,
      student_id: userInfo?.id,
    });
    setSelectedTeacher(null); // Go back to teacher list
    setTimeout(() => {
      setSuccessMessage("");
    }, 5000);
  } else {
    alert("Failed to book session. Try again.");
  }
} catch (error: any) {
  console.error("Error booking session:", error);
  const errorMsg = getApiErrorMessage(
    error,
    "Error booking session. Please try again.",
  );
  alert(errorMsg);
}
  };

  // Filter teachers based on search, subject and grade (client-only)
  const _effectiveGrade = selectedGrade || (studentGrade !== "All Grades" ? String(studentGrade) : "");
  const filteredTeachers = teachers.filter(teacher => {
    const teacherSubjects = normalizeSubjectList(teacher.subjects);
    const matchesSearch =
      teacher.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      teacherSubjects.some(subject =>
        subject.toLowerCase().includes(searchTerm.toLowerCase())
      );

    const matchesSubject =
      !selectedSubject ||
      teacherSubjects.some(subject =>
        subject.toLowerCase() === selectedSubject.toLowerCase() || subject === selectedSubject
      );

    // New list endpoint does not provide grade information for teachers,
    // so we don't filter by grade here to avoid hiding all teachers.
    const matchesGrade = true;

    return matchesSearch && matchesSubject && matchesGrade;
  });

  // Get unique subjects for filter
  const allSubjects = [
    ...new Set(
      teachers.flatMap(teacher =>
        normalizeSubjectList(teacher.subjects)
      )
    ),
  ];

  if (loading) {
    return (
      <div className={`min-h-screen flex items-center justify-center ${darkMode ? 'bg-gray-900' : 'bg-gray-100'}`}>
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F8FAFC] font-josefin text-slate-700">
      {successMessage && (
        <div className="p-4 mb-6 bg-green-500 text-white rounded-lg shadow-lg">
          {successMessage}
        </div>
      )}

      {!selectedTeacher && (
        <div className="max-w-7xl mx-auto p-6">
          {/* Header */}
          <div className="mb-6">
            <h1 className="mb-2 font-lilita text-2xl text-[#015575] sm:text-3xl">
              Teachers for {studentGrade}
            </h1>
            <p className="text-sm text-slate-600 sm:text-base">
              Find and connect with qualified teachers for your subjects
            </p>
          </div>

          {/* Grade and Subject Filters */}
          <div className="mb-6 space-y-4 rounded-2xl border border-slate-100 bg-white p-5 shadow-sm">
            {/* Grade Selector */}
            <div>
              <div className="flex flex-wrap gap-2">
                <button
                  className={`px-3 py-1 rounded-full text-sm border ${selectedGrade === "" ? 'bg-blue-500 text-white border-blue-500' : 'bg-white text-gray-700 border-gray-300'}`}
                  onClick={() => { setSelectedGrade(""); setSelectedSubject(""); }}
                >
                  All Grades
                </button>
                {Array.from({ length: 12 }, (_, i) => String(i + 1)).map(g => (
                  <button
                    key={g}
                    className={`px-3 py-1 rounded-full text-sm border ${selectedGrade === g ? 'bg-blue-500 text-white border-blue-500' : 'bg-white text-gray-700 border-gray-300'}`}
                    onClick={() => { setSelectedGrade(g); setSelectedSubject(""); }}
                  >
                    Grade {g}
                  </button>
                ))}
              </div>
            </div>

            {/* Subjects by Selected Grade (falls back to student's grade or all subjects) */}
            <div>
              <div className="flex flex-wrap gap-2">
                {(
                  (selectedGrade && (gradeSubjects as Record<string, string[]>)[selectedGrade]) ? (gradeSubjects as Record<string, string[]>)[selectedGrade] :
                  ((studentGrade !== 'All Grades' && (gradeSubjects as Record<string, string[]>)[String(studentGrade)]) ? (gradeSubjects as Record<string, string[]>)[String(studentGrade)] : allSubjects)
                ).map((subject: any) => (
                  <button
                    key={subject}
                    className={`px-3 py-1 rounded-full text-sm border ${selectedSubject === subject ? 'bg-[#01B0F1] text-white border-[#01B0F1]' : 'bg-white text-gray-700 border-gray-300'}`}
                    onClick={() => setSelectedSubject(prev => prev === subject ? "" : subject)}
                  >
                    {subject}
                  </button>
                ))}
              </div>
            </div>

            {/* Search and Subject Dropdown (existing) */}
            <div className="flex flex-col md:flex-row gap-4">
            <div className="flex-1 relative">
              <FaSearch className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
              <input
                type="text"
                placeholder="Search teachers or subjects..."
                value={searchTerm}
                onChange={(e: any) => setSearchTerm(e.target.value)}
                className="w-full pl-10 pr-4 py-3 rounded-lg border bg-white border-gray-300 text-gray-800 placeholder-gray-500 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>
            <select
              value={selectedSubject}
              onChange={(e: any) => setSelectedSubject(e.target.value)}
              className="px-4 py-3 rounded-lg border bg-white border-gray-300 text-gray-800 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            >
              <option value="">All Subjects</option>
              {allSubjects.map((subject: any) => (
                <option key={subject} value={subject}>{subject}</option>
              ))}
            </select>
            </div>
          </div>

          {/* Teachers Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredTeachers.map((teacher: any) => (
              <div
                key={teacher.id}
                className="rounded-xl shadow-lg cursor-pointer transition-all duration-300 hover:shadow-xl hover:scale-105 bg-white hover:bg-gray-50"
                onClick={() => handleTeacherClick(teacher)}
              >
                <div className="relative">
                  <TeacherAvatar
                    src={teacher.profile_picture}
                    alt={teacher.name}
                    className="w-full h-48 object-cover rounded-t-xl"
                  />
                </div>
                <div className="p-6">
                  <h3 className="text-xl font-bold mb-1">{teacher.name}</h3>
                  <p className="text-sm text-gray-600">
                    {teacher.current_school || 'School not set'}
                  </p>
                  <p className="text-xs text-gray-500 mb-2">Grade: {teacher.grade || 'Not set'}</p>
                  <div className="mb-3">
                    <p className="text-sm text-gray-600">
                      <FaBookOpen className="inline mr-1" />
                      {formatSubjects(teacher.subjects)}
                    </p>
                  </div>
                  <div className="flex justify-between items-center mb-3">
                    <span className="text-sm text-gray-600">
                      <FaGraduationCap className="inline mr-1" />
                      {teacher.experience}
                    </span>
                    <span className="text-sm text-gray-600">
                      Grade: {teacher.grade || 'Not set'}
                    </span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-lg font-bold text-blue-600">
                      {teacher.cost?.toLocaleString() || 0}
                    </span>
                    <button className="px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors">
                      View Profile
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {filteredTeachers.length === 0 && (
            <div className="text-center py-12 text-gray-500">
              <p className="text-xl">No teachers found matching your criteria.</p>
              <p>Try adjusting your search or subject filter.</p>
            </div>
          )}
        </div>
      )}

      {/* Teacher Detail View */}
      {selectedTeacher && (
        <div className="max-w-4xl mx-auto p-6">
          <div className="rounded-xl shadow-lg bg-white">
            <div className="p-6">
              <button 
                onClick={handleBack} 
                className="mb-4 px-4 py-2 rounded-lg transition-colors bg-gray-200 text-gray-800 hover:bg-gray-300"
              >
                ← Back to Teachers
              </button>
              
              <div className="flex flex-col md:flex-row gap-6">
                <div className="md:w-1/3">
                  <TeacherAvatar
                    src={selectedTeacher.profile_picture}
                    alt={selectedTeacher.name}
                    className="w-full h-64 object-cover rounded-lg shadow-md"
                    fallbackClassName="h-64"
                  />
                  <div className="mt-4 text-center">
                    <div className="text-2xl font-bold text-blue-600 mb-2">
                      KES {selectedTeacher.cost?.toLocaleString() || 0}
                    </div>
                    <button 
                      onClick={() => setIsScheduling(true)} 
                      className="w-full px-6 py-3 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors font-semibold"
                    >
                      Schedule Lesson
                    </button>
                  </div>
                </div>
                
                <div className="md:w-2/3">
                  <h2 className="text-3xl font-bold mb-2">{selectedTeacher.name}</h2>
                  <p className="text-lg text-gray-600">
                    {selectedTeacher.current_school || 'School not set'}
                  </p>
                  <p className="text-sm text-gray-500 mb-4">Grade: {selectedTeacher.grade || 'Not set'}</p>
                  
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
                    <div className="p-4 rounded-lg bg-gray-50">
                      <h4 className="font-semibold mb-2">Subjects</h4>
                      <p>{formatSubjects(selectedTeacher.subjects)}</p>
                    </div>
                    <div className="p-4 rounded-lg bg-gray-50">
                      <h4 className="font-semibold mb-2">Experience</h4>
                      <p>{selectedTeacher.experience}</p>
                    </div>
                    <div className="p-4 rounded-lg bg-gray-50">
                      <h4 className="font-semibold mb-2">School</h4>
                      <p>{selectedTeacher.current_school || 'Not set'}</p>
                    </div>
                    <div className="p-4 rounded-lg bg-gray-50">
                      <h4 className="font-semibold mb-2">Hourly Rate</h4>
                      <p>{selectedTeacher.cost?.toLocaleString() || 0}</p>
                    </div>
                  </div>

                </div>
              </div>
            </div>
            <div className="px-6 pb-6">
              <h3 className="text-xl font-semibold mb-3">Courses</h3>
              {courses.length === 0 ? (
                <p className="text-sm text-gray-500">No courses available from this teacher yet.</p>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {courses.map((course) => (
                    <div key={course.id} className="rounded-lg border bg-gray-50 p-3">
                      <h4 className="font-semibold mb-1">{course.title}</h4>
                      <p className="text-sm text-gray-600 mb-2">{course.description}</p>
                      <p className="text-sm text-gray-500">Grade: {course.grade?.level || 'N/A'}</p>
                      <p className="text-sm text-gray-500">Subject: {course.subject?.name || 'N/A'}</p>
                      <p className="text-sm font-bold text-blue-600">Price: {course.price}</p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Scheduling Modal */}
      {isScheduling && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="p-6 rounded-xl shadow-2xl w-96 max-w-[90vw] bg-white">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-xl font-bold">Schedule Lesson</h2>
              <button 
                onClick={() => setIsScheduling(false)} 
                className="text-red-500 hover:text-red-700 transition-colors"
              >
                <FaTimes />
              </button>
            </div>

            <form onSubmit={handleScheduleSubmit}>
              <div className="mb-4">
                <label className="block font-semibold mb-2 text-gray-700">
                  Select Date:
                </label>
                <input
                  type="date"
                  value={formData.date}
                  onChange={handleDateChange}
                  className="w-full p-3 rounded-lg border bg-gray-50 border-gray-300 text-gray-800 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>

              <div className="mb-4">
                <label className="block font-semibold mb-2 text-gray-700">
                  Select Time:
                </label>
                <input
                  type="time"
                  value={formData.time}
                  onChange={handleTimeChange}
                  className="w-full p-3 rounded-lg border bg-gray-50 border-gray-300 text-gray-800 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>

              <div className="mb-4">
                <label className="block font-semibold mb-2 text-gray-700">
                  Duration (Hours):
                </label>
                <input
                  type="number"
                  step="0.5"
                  min="0.5"
                  max="4"
                  value={formData.duration_hours}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      duration_hours: parseFloat(e.target.value) || 0,
                    })
                  }
                  className="w-full p-3 rounded-lg border bg-gray-50 border-gray-300 text-gray-800 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>

              {(() => {
                const hourlyRate = Number(selectedTeacher?.cost || 0);
                const hours = Number(formData.duration_hours || 0);
                const escrowTotal = hourlyRate * hours;
                const insufficientFunds =
                  walletBalance !== null && escrowTotal > 0 && walletBalance < escrowTotal;
                const invalidDuration = hours <= 0;
                return (
                  <>
                    <div className="mb-4 rounded-xl border border-sky-100 bg-sky-50/70 p-3 text-sm">
                      <div className="flex justify-between text-gray-600">
                        <span>Base Hourly Rate</span>
                        <span className="font-medium text-gray-800">
                          KES {hourlyRate.toLocaleString("en-KE", { minimumFractionDigits: 2, maximumFractionDigits: 2 })} / hr
                        </span>
                      </div>
                      <div className="mt-1 flex justify-between text-gray-600">
                        <span>Selected Duration</span>
                        <span className="font-medium text-gray-800">
                          {hours} hour(s)
                        </span>
                      </div>
                      <div className="mt-2 flex justify-between border-t border-sky-200 pt-2 font-semibold text-[#015575]">
                        <span>Calculated Escrow Total</span>
                        <span>
                          KES {escrowTotal.toLocaleString("en-KE", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                        </span>
                      </div>
                      <p className="mt-1 text-xs text-gray-500">
                        Included in Escrow (30% platform / 70% tutor upon completion)
                      </p>
                      {insufficientFunds && (
                        <div className="mt-2 rounded-lg border border-amber-200 bg-amber-50 p-2 text-xs text-amber-800">
                          Insufficient wallet balance (KES {walletBalance.toLocaleString("en-KE", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}).{" "}
                          <Link
                            href="/student-dashboard"
                            className="font-semibold text-[#015575] underline"
                            onClick={() => setIsScheduling(false)}
                          >
                            Top Up Wallet
                          </Link>
                        </div>
                      )}
                    </div>

                    <button
                      type="submit"
                      disabled={invalidDuration || insufficientFunds}
                      className="w-full px-6 py-3 bg-green-500 text-white rounded-lg hover:bg-green-600 transition-colors font-semibold disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      Confirm Booking
                    </button>
                  </>
                );
              })()}
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default TeacherProfiles;
