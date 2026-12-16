import React, { useState, useEffect } from "react";
import { FaStar, FaChartLine, FaGraduationCap, FaBookOpen, FaClock, FaFlag, FaThumbsUp, FaUserGraduate } from "react-icons/fa";
import { FHOST } from "@/lib/authHelpers";
import axios from "axios";
import { formatSubjects, normalizeSubjectList } from "@/lib/subjectUtils";

const Performance = ({ userInfo }: any) => {
  const [activeTab, setActiveTab] = useState("academic");
  const [teachers, setTeachers] = useState<any[]>([]);
  const [academicData, setAcademicData] = useState<any>(null);
  const [academicError, setAcademicError] = useState("");
  const [selectedTeacher, setSelectedTeacher] = useState<any>(null);
  const [ratingForm, setRatingForm] = useState({
    rating: 5,
    comment: "",
    teacher_id: null
  });
  const [reportForm, setReportForm] = useState({
    reason: "",
    description: "",
    teacher_id: null
  });
  const [loading, setLoading] = useState(true);
  const [showRatingModal, setShowRatingModal] = useState(false);
  const [showReportModal, setShowReportModal] = useState(false);

  useEffect(() => {
    fetchTeachers();
    fetchAcademicData();
  }, []);

  const fetchTeachers = async () => {
    try {
      // First, get completed lessons for the student
      const lessonsResponse = await axios.get(`${FHOST}/lessons/api/completed-lessons/${userInfo?.id}`);
      
      if (lessonsResponse.data.success) {
        const completedLessons = lessonsResponse.data.lessons || [];
        
        // Extract unique teacher IDs from completed lessons
        const teacherIds = [...new Set(completedLessons.map((lesson: any) => lesson.teacher_id))];
        
        if (teacherIds.length > 0) {
          // Fetch teacher details for those IDs
          const teachersResponse = await axios.get(`${FHOST}/users/api/teachers-by-ids`, {
            params: { teacher_ids: teacherIds }
          });
          
          if (teachersResponse.data.success) {
            // Combine teacher data with lesson data and ratings
            const teachersWithData = teachersResponse.data.teachers.map((teacher: any) => {
              const teacherLessons = completedLessons.filter((lesson: any) => lesson.teacher_id === teacher.id);
              const totalLessons = teacherLessons.length;
              const totalHours = teacherLessons.reduce((sum: number, lesson: any) => sum + (lesson.duration || 1), 0);
              
              return {
                ...teacher,
                subjects: normalizeSubjectList(teacher.subjects),
                totalLessons,
                totalHours,
                lastLessonDate: teacherLessons.length > 0 ? 
                  new Date(Math.max(...teacherLessons.map((l: any) => new Date(l.date).getTime()))) : null
              };
            });
            
            setTeachers(teachersWithData);
          }
        } else {
          setTeachers([]);
        }
      }
    } catch (error: any) {
      console.error('Error fetching teachers:', error);
    }
  };

  const fetchAcademicData = async () => {
    try {
      setAcademicError("");
      const response = await axios.get(`${FHOST}/performance/api/student-performance/${userInfo?.id}`);
      if (response.data.success) {
        setAcademicData(response.data.performance);
      } else {
        setAcademicData(null);
        setAcademicError(response.data?.message || "Performance data is not available yet.");
      }
    } catch (error: any) {
      console.error('Error fetching academic data:', error);
      setAcademicData(null);
      setAcademicError(error.response?.data?.detail || "Could not load performance data.");
    } finally {
      setLoading(false);
    }
  };

  const handleRatingSubmit = async (e: any) => {
    e.preventDefault();
    try {
      const response = await axios.post(`${FHOST}/ratings/api/submit-rating`, {
        teacher_id: ratingForm.teacher_id,
        student_id: userInfo?.id,
        rating: ratingForm.rating,
        comment: ratingForm.comment
      });
      
      if (response.data.success) {
        alert('Rating submitted successfully!');
        setRatingForm({ rating: 5, comment: "", teacher_id: null });
        setShowRatingModal(false);
        setSelectedTeacher(null);
        fetchTeachers(); // Refresh to show updated ratings
      }
    } catch (_error: any) {
      alert('Failed to submit rating. Please try again.');
    }
  };

  const handleReportSubmit = async (e: any) => {
    e.preventDefault();
    try {
      const response = await axios.post(`${FHOST}/reports/api/submit-report`, {
        teacher_id: reportForm.teacher_id,
        student_id: userInfo?.id,
        reason: reportForm.reason,
        description: reportForm.description
      });
      
      if (response.data.success) {
        alert('Report submitted successfully! We will review this issue.');
        setReportForm({ reason: "", description: "", teacher_id: null });
        setShowReportModal(false);
        setSelectedTeacher(null);
      }
    } catch (_error: any) {
      alert('Failed to submit report. Please try again.');
    }
  };

  const openRatingModal = (teacher: any) => {
    setSelectedTeacher(teacher);
    setRatingForm({ ...ratingForm, teacher_id: teacher.id });
    setShowRatingModal(true);
  };

  const openReportModal = (teacher: any) => {
    setSelectedTeacher(teacher);
    setReportForm({ ...reportForm, teacher_id: teacher.id });
    setShowReportModal(true);
  };

  const closeModals = () => {
    setShowRatingModal(false);
    setShowReportModal(false);
    setSelectedTeacher(null);
    setRatingForm({ rating: 5, comment: "", teacher_id: null });
    setReportForm({ reason: "", description: "", teacher_id: null });
  };

  if (loading) {
    return (
      <div className="flex min-h-64 items-center justify-center">
        <div className="h-10 w-10 animate-spin rounded-full border-2 border-sky-600 border-t-transparent" aria-label="Loading performance" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F8FAFC] font-josefin text-slate-700">
      <div className="max-w-7xl mx-auto p-6">
        {/* Header */}
        <div className="mb-6">
          <h1 className="mb-2 font-lilita text-2xl text-[#015575] sm:text-3xl">Performance &amp; Attendance</h1>
          <p className="text-sm text-slate-600 sm:text-base">
            Track your academic progress and provide feedback to teachers you&apos;ve worked with
          </p>
        </div>

        {/* Navigation Tabs */}
        <div className="mb-6">
          <nav className="rounded-2xl border border-slate-100 bg-white p-2 shadow-sm">
          <div className="flex flex-wrap gap-2">
              <button
                onClick={() => setActiveTab("academic")}
                className={`flex-1 rounded-xl px-4 py-2 transition-all ${
                  activeTab === "academic"
                    ? "bg-[#015575] text-white shadow-sm"
                    : "bg-[#eaf6fc] text-[#015575] hover:bg-[#cdeafd]"
                }`}
              >
                <FaChartLine className="inline mr-2" />
                Academic Performance
              </button>
              <button
                onClick={() => setActiveTab("teachers")}
                className={`flex-1 rounded-xl px-4 py-2 transition-all ${
                  activeTab === "teachers"
                    ? "bg-[#015575] text-white shadow-sm"
                    : "bg-[#eaf6fc] text-[#015575] hover:bg-[#cdeafd]"
                }`}
              >
                <FaGraduationCap className="inline mr-2" />
                Rate & Report Teachers
              </button>
            </div>
          </nav>
        </div>

        {/* Academic Performance Tab */}
        {activeTab === "academic" && (
          <section className="space-y-5">
            {academicError && !academicData ? (
              <div role="alert" className="rounded-lg border border-rose-200 bg-rose-50 p-5 text-sm text-rose-700">
                <p>{academicError}</p>
                <button type="button" onClick={() => void fetchAcademicData()} className="mt-3 font-semibold underline">Try again</button>
              </div>
            ) : !academicData ? (
              <div className="rounded-lg border border-slate-200 bg-white p-10 text-center text-sm text-slate-500">Performance information is not available yet.</div>
            ) : (
              <>
                <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                  {[
                    { label: "OVERALL ATTENDANCE", value: academicData.attendance_rate ?? academicData.attendanceRate },
                    { label: "AVERAGE QUIZ SCORE", value: academicData.average_quiz_score ?? academicData.averageQuizScore },
                    { label: "STUDY STREAK", value: academicData.study_streak ?? academicData.studyStreak, suffix: " days" },
                    { label: "SESSIONS ATTENDED", value: academicData.sessions_attended ?? academicData.sessionsAttended },
                  ].map((metric) => (
                    <article key={metric.label} className="rounded-lg border border-slate-200 bg-white p-5 shadow-sm">
                      <p className="text-xs font-semibold tracking-wide text-slate-500">{metric.label}</p>
                      <p className="mt-2 text-3xl font-bold text-[#092A3A]">{metric.value == null ? "—" : `${metric.value}${metric.suffix || (metric.label.includes("ATTENDANCE") || metric.label.includes("SCORE") ? "%" : "")}`}</p>
                    </article>
                  ))}
                </div>

                <div className="grid gap-5 xl:grid-cols-[1.35fr_.9fr]">
                  <section className="rounded-lg border border-slate-200 bg-white p-6 shadow-sm">
                    <div className="mb-5"><h2 className="text-lg font-bold text-[#0B2635]">Subject Mastery &amp; Progress</h2><p className="mt-1 text-sm text-slate-500">Progress reported for your subjects</p></div>
                    {Array.isArray(academicData.subjects) && academicData.subjects.length > 0 ? <div className="space-y-5">{academicData.subjects.map((subject: any) => {
                      const score = Number(subject.progress ?? subject.score ?? subject.mastery);
                      const hasScore = Number.isFinite(score);
                      return <div key={subject.id || subject.name || subject.subject}>
                        <div className="mb-2 flex justify-between gap-3 text-sm"><span className="font-semibold">{subject.name || subject.subject || "Subject"}</span><span className="font-semibold text-[#006082]">{hasScore ? `${score}%` : "—"}</span></div>
                        <div className="h-2.5 overflow-hidden rounded-full bg-sky-100"><div className="h-full rounded-full bg-[#006082]" style={{ width: `${hasScore ? Math.max(0, Math.min(100, score)) : 0}%` }} /></div>
                      </div>;
                    })}</div> : <p className="rounded-md bg-slate-50 p-6 text-center text-sm text-slate-500">No subject progress has been recorded.</p>}
                  </section>

                  <section className="rounded-lg border border-slate-200 bg-white p-6 shadow-sm">
                    <h2 className="text-lg font-bold text-[#0B2635]">Learning summary</h2>
                    <div className="mt-5 divide-y divide-slate-100">
                      {[
                        ["Overall progress", academicData.overallProgress],
                        ["Completed lessons", academicData.completedLessons],
                        ["Study time", academicData.totalStudyTime == null ? null : `${academicData.totalStudyTime} hrs`],
                        ["Average tutor rating", academicData.averageRating == null ? null : `${academicData.averageRating} ★`],
                      ].map(([label, value]) => <div key={String(label)} className="flex justify-between gap-4 py-3 text-sm"><span className="text-slate-600">{label}</span><span className="font-semibold text-[#0B2635]">{value == null ? "—" : `${value}${label === "Overall progress" ? "%" : ""}`}</span></div>)}
                    </div>
                  </section>
                </div>

                {Array.isArray(academicData.assessments) && academicData.assessments.length > 0 && <section className="overflow-hidden rounded-lg border border-slate-200 bg-white shadow-sm">
                  <div className="border-b border-slate-200 p-5"><h2 className="font-bold text-[#0B2635]">Recent Assessments</h2></div>
                  <div className="divide-y divide-slate-100">{academicData.assessments.map((assessment: any, index: number) => <div key={assessment.id || index} className="grid gap-1 px-5 py-4 sm:grid-cols-[1fr_1fr_auto] sm:items-center"><span className="font-medium">{assessment.subject || assessment.title || "Assessment"}</span><span className="text-sm text-slate-500">{assessment.date || assessment.created_at || ""}</span><span className="text-sm font-semibold text-[#006082]">{assessment.score ?? assessment.grade ?? "—"}</span></div>)}</div>
                </section>}
              </>
            )}
          </section>
        )}

        {/* Rate & Report Teachers Tab */}
        {activeTab === "teachers" && (
          <div className="space-y-6">
            <div className="p-6 rounded-xl shadow-lg bg-white">
              <h2 className="text-2xl font-bold mb-6 text-gray-800">Rate & Report Teachers</h2>
              <p className="text-lg mb-6 text-gray-600">
                Provide feedback and ratings for teachers you&apos;ve worked with
              </p>
              
              {teachers.length === 0 ? (
                <div className="text-center py-12 text-gray-500">
                  <FaUserGraduate className="text-6xl mx-auto mb-4 text-gray-300" />
                  <p className="text-xl mb-2">No teachers to rate yet</p>
                  <p>Complete some lessons with teachers to rate and review them</p>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {teachers.map((teacher: any) => (
                    <div 
                      key={teacher.id} 
                      className="p-4 rounded-lg border bg-gray-50 border-gray-200 hover:shadow-lg transition-all"
                    >
                      <div className="flex items-center mb-3">
                        <img 
                          src={teacher.profilePicture || 'https://via.placeholder.com/50'} 
                          alt={teacher.name} 
                          className="w-12 h-12 rounded-full mr-3"
                        />
                        <div>
                          <h4 className="font-semibold">{teacher.name}</h4>
                          <p className="text-sm text-gray-600">
                            {formatSubjects(teacher.subjects, "Multiple Subjects")}
                          </p>
                        </div>
                      </div>
                      
                      <div className="mb-3 space-y-2">
                        <div className="flex items-center">
                          <FaStar className="text-yellow-500 mr-1" />
                          <span className="font-semibold">{teacher.rating || "No rating"}</span>
                        </div>
                        <div className="flex items-center text-sm text-gray-500">
                          <FaBookOpen className="mr-1" />
                          <span>{teacher.totalLessons} lessons</span>
                        </div>
                        <div className="flex items-center text-sm text-gray-500">
                          <FaClock className="mr-1" />
                          <span>{teacher.totalHours}h total</span>
                        </div>
                        {teacher.lastLessonDate && (
                          <div className="text-xs text-gray-400">
                            Last lesson: {teacher.lastLessonDate.toLocaleDateString()}
                          </div>
                        )}
                      </div>
                      
                      <div className="flex space-x-3 mt-4">
                        <button
                          onClick={() => openRatingModal(teacher)}
                          className="flex-1 rounded-xl border border-[#015575] bg-[#015575] px-4 py-3 text-sm font-semibold text-white shadow-sm transition-all hover:border-[#01415e] hover:bg-[#01415e]"
                        >
                          <FaThumbsUp className="inline mr-2 text-lg" />
                          Rate Teacher
                        </button>
                        <button
                          onClick={() => openReportModal(teacher)}
                          className="flex-1 px-4 py-3 bg-gradient-to-r from-red-500 to-red-600 text-white rounded-lg hover:from-red-600 hover:to-red-700 transition-all duration-200 text-sm font-semibold shadow-md hover:shadow-lg border-2 border-red-400 hover:border-red-500"
                        >
                          <FaFlag className="inline mr-2 text-lg" />
                          Report Issue
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}
      </div>

      {/* Rating Modal */}
      {showRatingModal && selectedTeacher && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="p-6 rounded-xl shadow-2xl w-96 max-w-[90vw] bg-white">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-lg font-bold">Rate {selectedTeacher.name}</h3>
              <button 
                onClick={closeModals} 
                className="text-gray-500 hover:text-gray-700"
              >
                ×
              </button>
            </div>
            
            <form onSubmit={handleRatingSubmit}>
              <div className="mb-4">
                <label className="block font-semibold mb-2">Rating:</label>
                <div className="flex space-x-2">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <button
                      key={star}
                      type="button"
                      onClick={() => setRatingForm({ ...ratingForm, rating: star })}
                      className={`text-2xl ${ratingForm.rating >= star ? 'text-yellow-500' : 'text-gray-300'}`}
                    >
                      ★
                    </button>
                  ))}
                </div>
              </div>
              
              <div className="mb-4">
                <label className="block font-semibold mb-2">Comment (optional):</label>
                <textarea
                  value={ratingForm.comment}
                  onChange={(e: any) => setRatingForm({ ...ratingForm, comment: e.target.value })}
                  className="w-full p-2 rounded border bg-gray-50 border-gray-300"
                  rows={3}
                  placeholder="Share your experience with this teacher..."
                />
              </div>
              
              <button 
                type="submit" 
                className="w-full px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors"
              >
                Submit Rating
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Report Modal */}
      {showReportModal && selectedTeacher && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="p-6 rounded-xl shadow-2xl w-96 max-w-[90vw] bg-white">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-lg font-bold">Report {selectedTeacher.name}</h3>
              <button 
                onClick={closeModals} 
                className="text-gray-500 hover:text-gray-700"
              >
                ×
              </button>
            </div>
            
            <form onSubmit={handleReportSubmit}>
              <div className="mb-4">
                <label className="block font-semibold mb-2">Reason:</label>
                <select
                  value={reportForm.reason}
                  onChange={(e: any) => setReportForm({ ...reportForm, reason: e.target.value })}
                  className="w-full p-2 rounded border bg-gray-50 border-gray-300"
                >
                  <option value="">Select a reason</option>
                  <option value="inappropriate_behavior">Inappropriate Behavior</option>
                  <option value="poor_teaching">Poor Teaching Quality</option>
                  <option value="unprofessional">Unprofessional Conduct</option>
                  <option value="scheduling_issues">Scheduling Issues</option>
                  <option value="other">Other</option>
                </select>
              </div>
              
              <div className="mb-4">
                <label className="block font-semibold mb-2">Description:</label>
                <textarea
                  value={reportForm.description}
                  onChange={(e: any) => setReportForm({ ...reportForm, description: e.target.value })}
                  className="w-full p-2 rounded border bg-gray-50 border-gray-300"
                  rows={3}
                  placeholder="Please provide details about the issue..."
                  required
                />
              </div>
              
              <button 
                type="submit" 
                className="w-full px-4 py-2 bg-red-500 text-white rounded-lg hover:bg-red-600 transition-colors"
              >
                Submit Report
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Performance;
