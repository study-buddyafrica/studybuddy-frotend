import React, { useState, useRef } from "react";
import {
  FaCheckCircle,
  FaArrowLeft,
  FaArrowRight,
  FaGraduationCap,
  FaBookOpen,
  FaTag,
  FaMoneyBillWave,
  FaPenNib,
  FaCloudUploadAlt,
  FaFileAlt,
  FaCheck,
  FaTimes,
  FaPlus,
} from "react-icons/fa";
import { AuthAlert } from "@/components/auth";
import { onboardingService, onboardingPayloads, getErrorMessage } from "@/services/onboardingService";
import {
  TEACHER_MIN_HOURLY_RATE_KES,
  TEACHER_MAX_HOURLY_RATE_KES,
  calculateTeacherPayout,
} from "@/utils/onboardingRoutes";

export { TEACHER_MIN_HOURLY_RATE_KES, TEACHER_MAX_HOURLY_RATE_KES, calculateTeacherPayout };

export interface Step3TeacherQualificationsProps {
  registrationData?: any;
  onNext?: (() => void) | null;
  onBack?: (() => void) | null;
}

/**
 * Step 3 — Teacher Qualifications, Specializations & Rates (Figma 39:1134).
 * Accurate 30% platform / 70% teacher net payout split; KES 500–2,000 validation.
 */
const Step3TeacherQualifications: React.FC<Step3TeacherQualificationsProps> = ({
  registrationData = null,
  onNext = null,
  onBack = null,
}) => {
  const savedData = (() => {
    try {
      const stored = typeof window !== "undefined" ? sessionStorage.getItem("teacherQualificationsData") : null;
      return stored ? JSON.parse(stored) : null;
    } catch {
      return null;
    }
  })();

  const savedKycData = (() => {
    try {
      const stored = typeof window !== "undefined" ? sessionStorage.getItem("teacherKycData") : null;
      return stored ? JSON.parse(stored) : null;
    } catch {
      return null;
    }
  })();

  const [highestQualification, setHighestQualification] = useState<string>(
    savedData?.highestQualification || "Bachelor of Education (B.Ed)",
  );
  const [institution, setInstitution] = useState<string>(
    savedData?.institution || savedKycData?.institution || registrationData?.school || "",
  );
  const [degreeDoc, setDegreeDoc] = useState<any>(
    savedData?.degreeDocName || savedData?.academic_certificate_url
      ? {
          name: savedData?.degreeDocName || "Uploaded Academic Certificate",
          size: savedData?.degreeDocSize || "Uploaded",
          uploaded: true,
          file: null,
        }
      : null,
  );
  const degreeInputRef = useRef<HTMLInputElement | null>(null);

  const [fieldErrors, setFieldErrors] = useState<Record<string, string | null>>({});
  const institutionRef = useRef<HTMLInputElement | null>(null);
  const curriculumsRef = useRef<HTMLDivElement | null>(null);
  const subjectsRef = useRef<HTMLDivElement | null>(null);
  const hourlyRateRef = useRef<HTMLInputElement | null>(null);
  const bioRef = useRef<HTMLTextAreaElement | null>(null);

  const [selectedCurriculums, setSelectedCurriculums] = useState<string[]>(
    Array.isArray(savedData?.curriculums) ? savedData.curriculums : [],
  );

  const CURRICULUMS = [
    {
      id: "cbc",
      badge: "NATIONAL STANDARD",
      title: "CBC (Junior & Senior School)",
      description: "Competency Based Curriculum framework",
    },
    {
      id: "844",
      badge: "TRADITIONAL TRACK",
      title: "8-4-4 (KCSE National Exam Track)",
      description: "High school exam preparation & revision",
    },
    {
      id: "cambridge",
      badge: "INTERNATIONAL STANDARD",
      title: "IGCSE / Cambridge International",
      description: "Global curriculum & examinations",
    },
    {
      id: "OTHER",
      badge: "HIGHER ED / SPECIALIZED",
      title: "University, TVET & Specialized Curriculums",
      description: "University modules, TVET, IB, American, or specialized accelerated tracks",
    },
  ];

  const toggleCurriculum = (id: string) => {
    setSelectedCurriculums((prev) => {
      const updated = prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id];
      if (updated.length > 0) {
        setFieldErrors((errs) => ({ ...errs, curriculums: null }));
      }
      return updated;
    });
  };

  const [subjects, setSubjects] = useState<string[]>(
    Array.isArray(savedData?.subjects) ? savedData.subjects : [],
  );
  const [showAddSubjectModal, setShowAddSubjectModal] = useState(false);
  const [newSubjectInput, setNewSubjectInput] = useState("");

  const POPULAR_SUBJECTS = [
    "Mathematics (All levels)",
    "Chemistry (Senior School)",
    "Biology (Senior School)",
    "Physics (Senior School)",
    "Integrated Science (CBC Grade 7–9)",
    "English & Literature",
    "Kiswahili (Fasihi & Lugha)",
    "Computer Science / ICT",
    "Business Studies",
    "Geography",
    "History & Government",
    "Agriculture & Nutrition",
  ];

  const handleAddSubject = (subjectName: string) => {
    const trimmed = subjectName.trim();
    if (!trimmed) return;
    if (subjects.length >= 3) {
      setErrorMessage("Maximum of 3 subject specializations allowed.");
      return;
    }
    if (!subjects.includes(trimmed)) {
      setSubjects((prev) => [...prev, trimmed]);
      setFieldErrors((prev) => ({ ...prev, subjects: null }));
    }
    setNewSubjectInput("");
    setShowAddSubjectModal(false);
  };

  const handleRemoveSubject = (subjectToRemove: string) => {
    setSubjects((prev) => prev.filter((s) => s !== subjectToRemove));
  };

  const [hourlyRate, setHourlyRate] = useState<number>(
    Number(savedData?.hourlyRate) > 0 ? Number(savedData.hourlyRate) : 1200,
  );

  const RATE_PRESETS = [
    { label: "Starter", rate: 500 },
    { label: "Standard", rate: 800 },
    { label: "Recommended", rate: 1200 },
    { label: "Senior", rate: 2000 },
  ];

  const { gross: numericRate, platformFeeKes, teacherNetKes } = calculateTeacherPayout(hourlyRate);

  const [bio, setBio] = useState<string>(savedData?.bio || "");
  const wordCount = bio.trim() ? bio.trim().split(/\s+/).length : 0;

  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [successMessage, setSuccessMessage] = useState("");

  const handleDegreeFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 5 * 1024 * 1024) {
        setErrorMessage("Degree certificate file exceeds maximum allowed limit of 5MB.");
        return;
      }
      setDegreeDoc({
        name: file.name,
        size: (file.size / (1024 * 1024)).toFixed(1) + " MB",
        uploaded: true,
        file,
      });
      setSuccessMessage(`Academic certificate (${file.name}) attached.`);
    }
  };

  const handleProceed = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (loading) return;

    const errors: Record<string, string> = {};
    if (!institution.trim()) {
      errors.institution = "Please enter the educational institution attended.";
    }
    if (selectedCurriculums.length === 0) {
      errors.curriculums = "Please select at least one curriculum you teach (e.g. CBC, 8-4-4, IGCSE, or Other).";
    }
    if (subjects.length === 0) {
      errors.subjects = "Please select or add at least one subject specialization (max 3).";
    }
    if (
      !Number.isFinite(Number(hourlyRate)) ||
      Number(hourlyRate) < TEACHER_MIN_HOURLY_RATE_KES ||
      Number(hourlyRate) > TEACHER_MAX_HOURLY_RATE_KES
    ) {
      errors.hourlyRate = `Please enter a tutoring rate between KES ${TEACHER_MIN_HOURLY_RATE_KES} and KES ${TEACHER_MAX_HOURLY_RATE_KES.toLocaleString()} per hour.`;
    }
    if (!bio.trim() || wordCount < 10) {
      errors.bio = "Please write a short professional bio (at least 10 words) explaining your teaching approach.";
    }

    if (Object.keys(errors).length > 0) {
      setFieldErrors(errors);
      setErrorMessage("Please complete all required fields highlighted in red below.");
      if (errors.institution && institutionRef.current) {
        institutionRef.current.scrollIntoView({ behavior: "smooth", block: "center" });
        institutionRef.current.focus();
      } else if (errors.curriculums && curriculumsRef.current) {
        curriculumsRef.current.scrollIntoView({ behavior: "smooth", block: "center" });
      } else if (errors.subjects && subjectsRef.current) {
        subjectsRef.current.scrollIntoView({ behavior: "smooth", block: "center" });
      } else if (errors.hourlyRate && hourlyRateRef.current) {
        hourlyRateRef.current.scrollIntoView({ behavior: "smooth", block: "center" });
        hourlyRateRef.current.focus();
      } else if (errors.bio && bioRef.current) {
        bioRef.current.scrollIntoView({ behavior: "smooth", block: "center" });
        bioRef.current.focus();
      }
      return;
    }

    setFieldErrors({});

    if (degreeDoc?.file && degreeDoc.file.size > 5 * 1024 * 1024) {
      setErrorMessage("Degree certificate file exceeds maximum allowed limit of 5MB.");
      return;
    }

    setLoading(true);
    setErrorMessage("");

    try {
      const qualificationsData = {
        highestQualification: highestQualification.trim(),
        institution: institution.trim(),
        degreeDocName: degreeDoc?.name || null,
        degreeDocSize: degreeDoc?.size || null,
        academic_certificate_url: savedData?.academic_certificate_url || null,
        curriculums: selectedCurriculums,
        subjects,
        hourlyRate: Number(hourlyRate),
        bio: bio.trim(),
      };
      sessionStorage.setItem("teacherQualificationsData", JSON.stringify(qualificationsData));

      if (onboardingService.enabled) {
        const formData = onboardingPayloads.teacherStep3FormData({
          highest_qualification: highestQualification.trim(),
          institution_attended: institution.trim(),
          curriculums_taught: selectedCurriculums,
          hourly_rate_kes: Number(hourlyRate),
          bio: bio.trim(),
          academic_certificate: degreeDoc?.file || null,
          subjects,
        });

        try {
          await onboardingService.step3(formData, { multipart: true });
        } catch (apiErr: any) {
          console.warn("Teacher step3 API error:", apiErr);
          const msg = getErrorMessage(apiErr, "Failed to submit qualifications and tutoring rates.");
          setErrorMessage(msg);
          setLoading(false);
          return;
        }
      }

      if (typeof onNext === "function") {
        onNext();
      }
    } catch {
      setErrorMessage("An unexpected error occurred while saving qualifications.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="w-full max-w-4xl mx-auto flex-1 flex flex-col justify-between space-y-6 sm:space-y-8 animate-fadeIn" data-node-id="39:1134">
      <input
        ref={degreeInputRef}
        type="file"
        accept=".pdf,image/png,image/jpeg"
        className="hidden"
        onChange={handleDegreeFileChange}
      />

      {/* Top Header Block */}
      <div className="space-y-6">
        <div className="space-y-2">
          <h1 className="text-3xl sm:text-4xl font-lilita text-[#001E2D] tracking-tight">
            Qualifications, Specializations &amp; Rates
          </h1>
          <p className="font-josefin text-[#40484D] text-sm sm:text-base leading-relaxed max-w-2xl">
            Define your academic degrees, curriculum expertise, subject mastery, and hourly tutoring rates.
          </p>
        </div>

        {errorMessage && (
          <AuthAlert
            variant="error"
            message={errorMessage}
            onDismiss={() => setErrorMessage("")}
          />
        )}
        {successMessage && (
          <AuthAlert
            variant="success"
            message={successMessage}
            onDismiss={() => setSuccessMessage("")}
          />
        )}

        {/* Form Sections Container */}
        <div className="bg-white rounded-2xl p-6 sm:p-8 shadow-sm border border-slate-200/80 space-y-8">
          {/* Section 1: Academic Background */}
          <div className="pb-6 border-b border-slate-200/80 space-y-5">
            <div className="flex items-center gap-2">
              <FaGraduationCap className="w-4 h-4 text-[#00658C]" />
              <h3 className="font-lilita text-lg text-[#001E2D]">
                1. Academic Background
              </h3>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 font-josefin">
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-700 uppercase tracking-wider flex items-center">
                  <span>Highest Qualification</span>
                  <span className="text-red-500 font-bold ml-1">*</span>
                </label>
                <select
                  value={highestQualification}
                  onChange={(e) => setHighestQualification(e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-[#EAF5FF]/60 border border-[#C4E7FF] rounded-lg text-sm text-[#001E2D] font-semibold focus:outline-none focus:border-[#01B0F1] focus:bg-white focus:ring-2 focus:ring-[#01B0F1]/20 transition-all"
                >
                  <option value="Bachelor of Education (B.Ed)">Bachelor of Education (B.Ed)</option>
                  <option value="Master of Education (M.Ed)">Master of Education (M.Ed)</option>
                  <option value="Postgraduate Diploma in Education (PGDE)">Postgraduate Diploma in Education (PGDE)</option>
                  <option value="Diploma in Teacher Education (DTE)">Diploma in Teacher Education (DTE)</option>
                  <option value="Bachelor of Science with Education (B.Sc Ed)">Bachelor of Science with Education (B.Sc Ed)</option>
                  <option value="Bachelor of Arts with Education (B.A Ed)">Bachelor of Arts with Education (B.A Ed)</option>
                  <option value="Doctor of Philosophy (Ph.D) in Education">Doctor of Philosophy (Ph.D) in Education</option>
                  <option value="Other Degree / Higher National Diploma">Other Degree / Higher National Diploma</option>
                </select>
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-700 uppercase tracking-wider flex items-center">
                  <span>Institution Attended</span>
                  <span className="text-red-500 font-bold ml-1">*</span>
                </label>
                <input
                  ref={institutionRef}
                  type="text"
                  value={institution}
                  onChange={(e) => {
                    setInstitution(e.target.value);
                    if (fieldErrors.institution) setFieldErrors((prev) => ({ ...prev, institution: null }));
                  }}
                  className={`w-full px-3.5 py-2.5 rounded-lg text-sm text-[#001E2D] font-semibold focus:outline-none transition-all ${
                    fieldErrors.institution
                      ? "border-2 border-red-500 bg-red-50/20 ring-2 ring-red-500/20"
                      : "bg-[#EAF5FF]/60 border border-[#C4E7FF] focus:border-[#01B0F1] focus:bg-white focus:ring-2 focus:ring-[#01B0F1]/20"
                  }`}
                  placeholder="e.g. Kenyatta University, University of Nairobi"
                />
                {fieldErrors.institution && (
                  <p className="text-xs text-red-600 font-semibold mt-1">{fieldErrors.institution}</p>
                )}
              </div>
            </div>

            {/* Academic Certificate Upload */}
            <div className="space-y-2 pt-2 font-josefin">
              <label className="text-xs font-bold text-slate-700 uppercase tracking-wider">
                Academic Certificate Upload (Degree or Diploma)
              </label>

              <div
                onClick={() => degreeInputRef.current?.click()}
                className={`rounded-xl p-4 flex items-center justify-between gap-3 cursor-pointer transition-all ${
                  degreeDoc?.uploaded
                    ? "bg-emerald-50/40 border-2 border-[#10B981] hover:bg-emerald-50/70"
                    : "bg-[#EAF5FF] border-2 border-slate-300 border-dashed hover:border-[#01B0F1]"
                }`}
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div className="w-10 h-10 rounded-lg bg-[#00658C]/10 flex items-center justify-center text-[#00658C] shrink-0">
                    {degreeDoc?.uploaded ? (
                      <FaFileAlt className="w-5 h-5 text-[#10B981]" />
                    ) : (
                      <FaCloudUploadAlt className="w-5 h-5 text-[#00658C]" />
                    )}
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="font-bold text-xs text-slate-900 truncate">
                      {degreeDoc?.name || "Upload Degree or Diploma Certificate (PDF, PNG, JPG)"}
                    </p>
                    <p className="text-[11px] text-slate-500">
                      {degreeDoc?.uploaded
                        ? `${degreeDoc.size} • Uploaded — pending review`
                        : "Drag and drop or browse files (Max 5MB)"}
                    </p>
                  </div>
                </div>

                {degreeDoc?.uploaded ? (
                  <div className="flex items-center gap-2 shrink-0">
                    <span className="text-xs font-bold text-[#10B981] flex items-center gap-1">
                      <FaCheckCircle className="w-4 h-4" />
                      <span className="hidden sm:inline">Uploaded</span>
                    </span>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        degreeInputRef.current?.click();
                      }}
                      className="text-xs font-bold text-[#00658C] bg-white px-2.5 py-1 rounded-md border border-slate-200 shadow-sm hover:bg-slate-50 transition-colors cursor-pointer"
                    >
                      Replace File
                    </button>
                  </div>
                ) : (
                  <span className="text-xs font-bold text-[#00658C] bg-white px-3 py-1.5 rounded-md border border-slate-200 shadow-sm shrink-0">
                    Browse
                  </span>
                )}
              </div>
            </div>
          </div>

          {/* Section 2: Curriculums Taught */}
          <div ref={curriculumsRef} className="pb-6 border-b border-slate-200/80 space-y-5">
            <div className="flex items-center gap-2">
              <FaBookOpen className="w-4 h-4 text-[#00658C]" />
              <h3 className="font-lilita text-lg text-[#001E2D] flex items-center">
                <span>2. Curriculums Taught</span>
                <span className="text-red-500 font-bold text-sm ml-1">*</span>
              </h3>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 font-josefin">
              {CURRICULUMS.map((curr) => {
                const isSelected = selectedCurriculums.includes(curr.id);
                const isWide = curr.id === "OTHER";
                return (
                  <button
                    key={curr.id}
                    type="button"
                    onClick={() => toggleCurriculum(curr.id)}
                    className={`text-left relative rounded-xl p-5 cursor-pointer border-2 transition-all flex flex-col justify-between ${
                      isWide ? "md:col-span-3" : ""
                    } ${
                      isSelected
                        ? "bg-[#EAF5FF] border-[#00658C] shadow-sm"
                        : "bg-white border-slate-200 hover:border-slate-300 hover:bg-slate-50/50"
                    }`}
                  >
                    <div className="space-y-3">
                      <div className="flex items-center justify-between">
                        <span className="text-[10px] font-bold tracking-wider text-[#00658C] uppercase">
                          {curr.badge}
                        </span>
                        <div
                          className={`w-5 h-5 rounded-full flex items-center justify-center transition-all ${
                            isSelected
                              ? "bg-[#00658C] text-white"
                              : "border border-slate-300 bg-white"
                          }`}
                        >
                          {isSelected && <FaCheck className="w-2.5 h-2.5" />}
                        </div>
                      </div>

                      <h4 className="font-bold text-sm text-[#001E2D] leading-snug">
                        {curr.title}
                      </h4>
                    </div>

                    <p className="text-xs text-slate-500 mt-3 leading-relaxed">
                      {curr.description}
                    </p>
                  </button>
                );
              })}
            </div>
            {fieldErrors.curriculums && (
              <p className="text-xs text-red-600 font-semibold mt-2">{fieldErrors.curriculums}</p>
            )}
          </div>

          {/* Section 3: Subject Specializations */}
          <div ref={subjectsRef} className="pb-6 border-b border-slate-200/80 space-y-5">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <FaTag className="w-4 h-4 text-[#00658C]" />
                <h3 className="font-lilita text-lg text-[#001E2D] flex items-center">
                  <span>3. Subject Specializations</span>
                  <span className="text-red-500 font-bold text-sm ml-1">*</span>
                </h3>
              </div>
              <span
                className={`text-xs font-josefin font-bold px-2.5 py-0.5 rounded-full ${
                  subjects.length >= 3
                    ? "text-amber-700 bg-amber-100/80"
                    : "text-slate-600 bg-slate-100"
                }`}
              >
                Specializations: ({subjects.length}/3 max)
              </span>
            </div>

            {/* Selected Subjects Pills */}
            <div className="flex flex-wrap gap-2.5 min-h-[46px] items-center p-3 bg-slate-50 rounded-xl border border-slate-200 font-josefin">
              {subjects.length === 0 ? (
                <p className="text-xs text-slate-400 italic">
                  No subjects selected yet. Choose KICD/curriculum subjects below or click &quot;+ Add Subject&quot;.
                </p>
              ) : (
                subjects.map((subj) => (
                  <span
                    key={subj}
                    className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-[#EAF5FF] border border-[#01B0F1]/40 text-[#001E2D] text-xs font-bold shadow-xs animate-fadeIn"
                  >
                    <span className="w-2 h-2 rounded-full bg-[#01B0F1]" />
                    <span>{subj}</span>
                    <button
                      type="button"
                      onClick={() => handleRemoveSubject(subj)}
                      className="text-slate-400 hover:text-red-500 p-0.5 rounded-full transition-colors cursor-pointer"
                      title="Remove subject"
                    >
                      <FaTimes className="w-2.5 h-2.5" />
                    </button>
                  </span>
                ))
              )}

              <button
                type="button"
                onClick={() => setShowAddSubjectModal(true)}
                disabled={subjects.length >= 3}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#DEF0FF] hover:bg-[#cbe8ff] text-[#003D55] text-xs font-bold transition-colors cursor-pointer border border-[#01B0F1]/30 ml-auto disabled:opacity-40 disabled:cursor-not-allowed"
              >
                <FaPlus className="w-2.5 h-2.5 text-[#00658C]" />
                <span>Add Subject</span>
              </button>
            </div>

            {fieldErrors.subjects && (
              <p className="text-xs text-red-600 font-semibold">{fieldErrors.subjects}</p>
            )}

            {/* Popular Subjects Quick Picks */}
            <div className="space-y-2 font-josefin">
              <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">
                Quick Add Common Specializations (Kenya KICD &amp; International)
              </label>
              <div className="flex flex-wrap gap-2">
                {POPULAR_SUBJECTS.map((popSubj) => {
                  const alreadyAdded = subjects.includes(popSubj);
                  const isMaxReached = subjects.length >= 3;
                  return (
                    <button
                      key={popSubj}
                      type="button"
                      disabled={alreadyAdded || isMaxReached}
                      onClick={() => handleAddSubject(popSubj)}
                      className={`text-xs px-3 py-1.5 rounded-lg border font-semibold transition-all ${
                        alreadyAdded
                          ? "bg-slate-100 text-slate-400 border-slate-200 cursor-not-allowed"
                          : isMaxReached
                            ? "bg-slate-50 text-slate-400 border-slate-200 cursor-not-allowed opacity-50"
                            : "bg-white text-slate-700 border-slate-200 hover:border-[#01B0F1] hover:text-[#00658C] hover:bg-sky-50/50 cursor-pointer"
                      }`}
                    >
                      {alreadyAdded ? "✓ " : "+ "}
                      {popSubj}
                    </button>
                  );
                })}
              </div>
            </div>

            {showAddSubjectModal && (
              <div className="p-4 bg-sky-50/70 border border-[#01B0F1]/30 rounded-xl space-y-3 font-josefin animate-fadeIn">
                <div className="flex items-center justify-between">
                  <h4 className="text-xs font-bold text-[#001E2D] uppercase tracking-wider">
                    Add Custom Subject or Level
                  </h4>
                  <button
                    type="button"
                    onClick={() => setShowAddSubjectModal(false)}
                    className="text-slate-400 hover:text-slate-600 cursor-pointer"
                  >
                    <FaTimes className="w-3 h-3" />
                  </button>
                </div>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={newSubjectInput}
                    onChange={(e) => setNewSubjectInput(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter") {
                        e.preventDefault();
                        handleAddSubject(newSubjectInput);
                      }
                    }}
                    placeholder="e.g. French, Music, Aviation Studies, Robotics..."
                    className="flex-1 px-3 py-2 bg-white border border-slate-300 rounded-lg text-xs font-semibold focus:outline-none focus:border-[#01B0F1]"
                  />
                  <button
                    type="button"
                    onClick={() => handleAddSubject(newSubjectInput)}
                    className="px-4 py-2 bg-[#003D55] text-white rounded-lg text-xs font-bold hover:bg-[#015575] transition-colors cursor-pointer"
                  >
                    Add
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Section 4: Tutoring Rate & Pricing */}
          <div className="pb-6 border-b border-slate-200/80 space-y-5">
            <div className="flex items-center gap-2">
              <FaMoneyBillWave className="w-4 h-4 text-[#00658C]" />
              <h3 className="font-lilita text-lg text-[#001E2D] flex items-center">
                <span>4. Tutoring Rate &amp; Pricing</span>
                <span className="text-red-500 font-bold text-sm ml-1">*</span>
              </h3>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 font-josefin">
              {/* Left: Hourly Rate Input + 30/70 Breakdown */}
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-bold text-slate-700 uppercase tracking-wider flex items-center">
                    <span>Hourly Tutoring Rate (KES)</span>
                    <span className="text-red-500 font-bold ml-1">*</span>
                  </label>
                  <span className="text-[11px] font-bold text-[#00658C] bg-[#EAF5FF] px-2 py-0.5 rounded-md">
                    Accepted: KES {TEACHER_MIN_HOURLY_RATE_KES.toLocaleString()} &ndash; {TEACHER_MAX_HOURLY_RATE_KES.toLocaleString()}
                  </span>
                </div>

                <div className="relative">
                  <span className="absolute left-3.5 top-1/2 -translate-y-1/2 font-bold text-sm text-slate-500">
                    KES
                  </span>
                  <input
                    ref={hourlyRateRef}
                    type="number"
                    min={TEACHER_MIN_HOURLY_RATE_KES}
                    max={TEACHER_MAX_HOURLY_RATE_KES}
                    step="50"
                    value={hourlyRate}
                    onChange={(e) => {
                      setHourlyRate(Number(e.target.value));
                      if (fieldErrors.hourlyRate) setFieldErrors((prev) => ({ ...prev, hourlyRate: null }));
                    }}
                    className={`w-full pl-14 pr-16 py-3 bg-[#EAF5FF]/40 rounded-xl text-lg text-[#001E2D] font-bold focus:outline-none transition-all ${
                      fieldErrors.hourlyRate
                        ? "border-2 border-red-500 bg-red-50/20 ring-2 ring-red-500/20"
                        : "border border-slate-300 focus:border-[#01B0F1] focus:ring-2 focus:ring-[#01B0F1]/20"
                    }`}
                  />
                  <span className="absolute right-3.5 top-1/2 -translate-y-1/2 font-bold text-xs text-slate-500">
                    / hr
                  </span>
                </div>
                {fieldErrors.hourlyRate && (
                  <p className="text-xs text-red-600 font-semibold mt-1">{fieldErrors.hourlyRate}</p>
                )}

                <div className="bg-[#EAF5FF] border border-[#01B0F1]/30 rounded-xl p-3.5 space-y-1.5 text-xs">
                  <div className="flex items-center justify-between text-slate-600">
                    <span>Gross Student Rate</span>
                    <span className="font-bold text-slate-900">KES {numericRate.toLocaleString()} / hr</span>
                  </div>
                  <div className="flex items-center justify-between text-slate-600">
                    <span>Platform Fee (30%)</span>
                    <span className="font-semibold text-slate-700">- KES {platformFeeKes.toLocaleString()} / hr</span>
                  </div>
                  <div className="pt-1.5 border-t border-[#01B0F1]/20 flex items-center justify-between">
                    <span className="font-bold text-[#003D55]">Your 70% Educator Share (Net Payout)</span>
                    <span className="font-bold text-sm text-[#00658C]">KES {teacherNetKes.toLocaleString()} / hr</span>
                  </div>
                  <p className="text-[11px] text-slate-500 pt-0.5">
                    Payment wallet is auto-created after verification with M-Pesa withdrawal upon 80% attendance.
                  </p>
                </div>
              </div>

              {/* Right: Range Slider + Quick Rate Select */}
              <div className="bg-[#EAF5FF]/50 border border-slate-200/80 rounded-xl p-4 sm:p-5 space-y-5 flex flex-col justify-between">
                <div className="space-y-3">
                  <div className="flex items-center justify-between text-xs font-bold">
                    <span className="text-slate-500">KES {TEACHER_MIN_HOURLY_RATE_KES}</span>
                    <span className="text-[#00658C]">KES {numericRate.toLocaleString()} (Selected)</span>
                    <span className="text-slate-500">KES {TEACHER_MAX_HOURLY_RATE_KES.toLocaleString()}</span>
                  </div>
                  <input
                    type="range"
                    min={TEACHER_MIN_HOURLY_RATE_KES}
                    max={TEACHER_MAX_HOURLY_RATE_KES}
                    step={50}
                    value={Math.min(TEACHER_MAX_HOURLY_RATE_KES, Math.max(TEACHER_MIN_HOURLY_RATE_KES, numericRate))}
                    onChange={(e) => {
                      setHourlyRate(Number(e.target.value));
                      if (fieldErrors.hourlyRate) setFieldErrors((prev) => ({ ...prev, hourlyRate: null }));
                    }}
                    aria-label="Hourly rate slider"
                    className="w-full accent-[#00658C] cursor-pointer"
                  />
                </div>

                <div className="space-y-2">
                  <label className="text-xs font-bold text-slate-700 uppercase tracking-wider block">
                    Quick Rate Select
                  </label>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                    {RATE_PRESETS.map((preset) => (
                      <button
                        key={preset.rate}
                        type="button"
                        onClick={() => {
                          setHourlyRate(preset.rate);
                          if (fieldErrors.hourlyRate) setFieldErrors((prev) => ({ ...prev, hourlyRate: null }));
                        }}
                        className={`px-2 py-2 rounded-lg text-xs font-bold border transition-all text-center cursor-pointer ${
                          hourlyRate === preset.rate
                            ? "bg-[#003D55] text-white border-[#003D55] shadow-xs"
                            : "bg-white text-slate-700 border-slate-200 hover:border-[#01B0F1]"
                        }`}
                      >
                        <div>KES {preset.rate.toLocaleString()}</div>
                        <div className="text-[10px] opacity-80">{preset.label}</div>
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Section 5: Teacher Bio & Approach */}
          <div className="space-y-4 font-josefin">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <FaPenNib className="w-4 h-4 text-[#00658C]" />
                <h3 className="font-lilita text-lg text-[#001E2D] flex items-center">
                  <span>5. Teacher Bio &amp; Approach</span>
                  <span className="text-red-500 font-bold text-sm ml-1">*</span>
                </h3>
              </div>
              <span className="text-xs text-slate-500 font-medium">
                {wordCount} / 300 words
              </span>
            </div>

            <div className="space-y-2">
              <textarea
                ref={bioRef}
                rows={5}
                value={bio}
                onChange={(e) => {
                  setBio(e.target.value);
                  if (fieldErrors.bio) setFieldErrors((prev) => ({ ...prev, bio: null }));
                }}
                placeholder="Share your teaching philosophy, classroom experience, mastery of CBC/KCSE or IGCSE syllabi, and how you mentor students to academic excellence..."
                className={`w-full p-4 rounded-xl text-sm text-[#001E2D] leading-relaxed font-normal focus:outline-none transition-all placeholder:text-slate-400 ${
                  fieldErrors.bio
                    ? "border-2 border-red-500 bg-red-50/20 ring-2 ring-red-500/20"
                    : "bg-[#EAF5FF]/40 border border-[#C4E7FF] focus:bg-white focus:border-[#01B0F1] focus:ring-2 focus:ring-[#01B0F1]/20"
                }`}
              />
              {fieldErrors.bio && (
                <p className="text-xs text-red-600 font-semibold mt-1">{fieldErrors.bio}</p>
              )}
              <p className="text-xs text-slate-500 leading-relaxed">
                This bio will be displayed publicly on your StudyBuddy Africa tutor profile once your KYC verification is approved.
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Navigation Action Footer */}
      <div className="pt-4 pb-2 border-t border-slate-200/90 flex flex-col sm:flex-row items-center justify-between gap-4 font-josefin mt-auto">
        <button
          type="button"
          onClick={() => {
            if (typeof onBack === "function") onBack();
          }}
          className="px-4 py-2.5 rounded-xl border border-slate-200 bg-white text-xs sm:text-sm font-bold text-slate-600 hover:text-slate-900 hover:bg-slate-50 flex items-center gap-2 transition-colors order-2 sm:order-1 cursor-pointer"
        >
          <FaArrowLeft className="w-3 h-3" />
          <span>Back to Step 2</span>
        </button>

        <div className="w-full sm:w-auto order-1 sm:order-2">
          <button
            type="button"
            onClick={handleProceed}
            disabled={loading}
            className="w-full sm:w-auto px-7 py-3.5 rounded-xl font-lilita text-base tracking-wide text-white bg-[#003D55] hover:bg-[#015575] hover:shadow-lg transition-all shadow-md flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50 disabled:pointer-events-none"
          >
            {loading ? (
              <span className="inline-flex items-center gap-2">
                <svg
                  className="animate-spin h-4 w-4 text-white"
                  xmlns="http://www.w3.org/2000/svg"
                  fill="none"
                  viewBox="0 0 24 24"
                >
                  <circle
                    className="opacity-25"
                    cx="12"
                    cy="12"
                    r="10"
                    stroke="currentColor"
                    strokeWidth="4"
                  />
                  <path
                    className="opacity-75"
                    fill="currentColor"
                    d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                  />
                </svg>
                Saving Qualifications...
              </span>
            ) : (
              <>
                <span>Save &amp; Continue to Final Review</span>
                <FaArrowRight className="w-3.5 h-3.5" />
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
};

export default Step3TeacherQualifications;