import React, { useState } from "react";
import {
  FaCheck,
  FaGraduationCap,
  FaBook,
  FaGlobe,
  FaUniversity,
  FaSchool,
  FaCalendarAlt,
  FaArrowRight,
  FaChevronDown,
} from "react-icons/fa";
import { AuthAlert } from "@/components/auth";
import { onboardingService, onboardingPayloads, getErrorMessage } from "@/services/onboardingService";

export interface Step2AcademicProfileProps {
  onNext?: ((data?: any) => void) | null;
  initialData?: any;
}

/**
 * Step 2 — Student Academic Profile (Figma 7:30 + comments 2043160472, 2043156329).
 * No Back to Step 1 control; no irrelevant curriculum-enrollment card.
 */
const Step2AcademicProfile: React.FC<Step2AcademicProfileProps> = ({
  onNext = null,
  initialData = null,
}) => {
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  const savedData = (() => {
    try {
      const stored = typeof window !== "undefined" ? sessionStorage.getItem("studentOnboardingStep2") : null;
      return stored ? JSON.parse(stored) : null;
    } catch {
      return null;
    }
  })();

  const [curriculum, setCurriculum] = useState<string>(
    initialData?.curriculum || savedData?.curriculum || "cbc",
  );
  const [cbcTier, setCbcTier] = useState<string>(
    initialData?.cbcTier || savedData?.cbcTier || "junior",
  );
  const [gradeLevel, setGradeLevel] = useState<string>(
    initialData?.gradeLevel ||
      savedData?.gradeLevel ||
      "Junior Secondary - Grade 8 (JSS 2)",
  );
  const [targetExamYear, setTargetExamYear] = useState<string>(
    initialData?.targetExamYear || savedData?.targetExamYear || "2027",
  );
  const [schoolName, setSchoolName] = useState<string>(
    initialData?.schoolName ?? savedData?.schoolName ?? "",
  );

  const getGradeOptions = () => {
    if (curriculum === "cbc") {
      if (cbcTier === "primary") {
        return [
          "Primary - Grade 1",
          "Primary - Grade 2",
          "Primary - Grade 3",
          "Primary - Grade 4",
          "Primary - Grade 5",
          "Primary - Grade 6 (KPSEA Candidate)",
        ];
      }
      if (cbcTier === "senior") {
        return [
          "Senior School - Grade 10",
          "Senior School - Grade 11",
          "Senior School - Grade 12 (National Assessment)",
        ];
      }
      return [
        "Junior Secondary - Grade 7 (JSS 1)",
        "Junior Secondary - Grade 8 (JSS 2)",
        "Junior Secondary - Grade 9 (KJSEA Candidate)",
      ];
    }

    if (curriculum === "844") {
      return [
        "Secondary - Form 1",
        "Secondary - Form 2",
        "Secondary - Form 3",
        "Secondary - Form 4 (KCSE Candidate)",
      ];
    }

    if (curriculum === "university") {
      return [
        "Undergraduate — Year 1",
        "Undergraduate — Year 2",
        "Undergraduate — Year 3",
        "Undergraduate — Year 4+",
        "Postgraduate / Masters",
        "TVET / Diploma & Higher Ed",
      ];
    }

    return [
      "Year 7 (Key Stage 3)",
      "Year 8 (Key Stage 3)",
      "Year 9 (Checkpoint)",
      "Year 10 (IGCSE Foundation)",
      "Year 11 (IGCSE Candidate)",
      "Year 12 (AS-Level)",
      "Year 13 (A-Level Candidate)",
    ];
  };

  const handleCurriculumSelect = (selectedKey: string) => {
    setCurriculum(selectedKey);
    if (selectedKey === "cbc") {
      setGradeLevel(
        cbcTier === "primary"
          ? "Primary - Grade 6 (KPSEA Candidate)"
          : cbcTier === "senior"
            ? "Senior School - Grade 10"
            : "Junior Secondary - Grade 8 (JSS 2)",
      );
    } else if (selectedKey === "844") {
      setGradeLevel("Secondary - Form 4 (KCSE Candidate)");
    } else if (selectedKey === "university") {
      setGradeLevel("Undergraduate — Year 1");
    } else {
      setGradeLevel("Year 11 (IGCSE Candidate)");
    }
  };

  const handleCbcTierSelect = (tierKey: string) => {
    setCurriculum("cbc");
    setCbcTier(tierKey);
    if (tierKey === "primary") {
      setGradeLevel("Primary - Grade 6 (KPSEA Candidate)");
    } else if (tierKey === "senior") {
      setGradeLevel("Senior School - Grade 10");
    } else {
      setGradeLevel("Junior Secondary - Grade 8 (JSS 2)");
    }
  };

  const handleProceed = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (loading) return;

    const step2Payload = {
      curriculum,
      cbcTier: curriculum === "cbc" ? cbcTier : null,
      gradeLevel,
      targetExamYear,
      schoolName: schoolName.trim(),
    };

    sessionStorage.setItem("studentOnboardingStep2", JSON.stringify(step2Payload));

    if (onboardingService.enabled) {
      setLoading(true);
      setErrorMessage("");
      try {
        const apiPayload = onboardingPayloads.studentStep2({
          curriculum_type: curriculum === "university" ? "OTHER" : curriculum,
          education_level_id: null,
          education_level_code: curriculum === "university" ? "university" : "k12",
          grade_id: null,
          school_name: schoolName.trim(),
          gender: "",
        });
        await onboardingService.step2(apiPayload);
      } catch (err: any) {
        console.warn("Backend step2 sync warning:", err);
        const msg = getErrorMessage(err, "Failed to save academic profile to server.");
        setErrorMessage(msg);
        setLoading(false);
        return;
      } finally {
        setLoading(false);
      }
    }

    if (typeof onNext === "function") {
      onNext(step2Payload);
    }
  };

  const popularSchools = [
    "Alliance High",
    "Kenya High",
    "Moi Girls Eldoret",
    "Mang'u High",
    "Nairobi School",
  ];

  return (
    <div className="space-y-8 animate-fadeIn" data-node-id="7:30">
      {/* Top Heading Block */}
      <div className="space-y-2.5">
        <h1 className="text-3xl sm:text-4xl font-lilita text-[#001E2D] tracking-tight">
          Set Up Your Academic Profile
        </h1>
        <p className="font-josefin text-[#40484D] text-sm sm:text-base leading-relaxed max-w-2xl">
          Tell us your curriculum and grade so we match you with the right educators.
        </p>
      </div>

      {errorMessage && (
        <AuthAlert
          variant="error"
          message={errorMessage}
          onDismiss={() => setErrorMessage("")}
        />
      )}

      {/* Section 1: Curriculum Cards */}
      <div className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1">
          <label className="font-josefin font-bold text-xs text-slate-700 tracking-wider uppercase">
            1. Select Your Curriculum
          </label>
          <span className="font-josefin text-xs text-[#00658C]">
            You can modify this later in profile settings
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {/* Card A: Kenyan CBC */}
          <button
            type="button"
            onClick={() => handleCurriculumSelect("cbc")}
            className={`text-left cursor-pointer rounded-2xl p-5 transition-all flex flex-col justify-between relative ${
              curriculum === "cbc"
                ? "bg-[#EAF5FF]/60 border-2 border-[#01B0F1] shadow-md ring-4 ring-[#01B0F1]/10"
                : "bg-white border border-slate-200 hover:border-slate-300"
            }`}
          >
            <div>
              <div className="flex items-center justify-between mb-4">
                <div className="w-10 h-10 rounded-xl bg-[#DEF0FF] text-[#00658C] flex items-center justify-center">
                  <FaGraduationCap className="w-5 h-5" />
                </div>
                {curriculum === "cbc" && (
                  <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#01B0F1] text-white text-[11px] font-bold font-josefin">
                    <FaCheck className="w-2.5 h-2.5" />
                    Selected
                  </span>
                )}
              </div>
              <h3 className="font-lilita text-[#001E2D] text-lg tracking-wide">
                Kenyan CBC
              </h3>
              <p className="font-josefin text-xs text-slate-500 mt-1 leading-relaxed">
                Competency Based Curriculum
              </p>
            </div>
            <div className="mt-5 pt-3 border-t border-slate-200/70 flex items-center justify-between text-xs font-josefin font-semibold text-slate-600">
              <span>Grade 1 &ndash; Grade 12</span>
              <FaArrowRight className="w-3 h-3 text-[#01B0F1]" />
            </div>
          </button>

          {/* Card B: 8-4-4 System / KCSE */}
          <button
            type="button"
            onClick={() => handleCurriculumSelect("844")}
            className={`text-left cursor-pointer rounded-2xl p-5 transition-all flex flex-col justify-between relative ${
              curriculum === "844"
                ? "bg-[#EAF5FF]/60 border-2 border-[#01B0F1] shadow-md ring-4 ring-[#01B0F1]/10"
                : "bg-white border border-slate-200 hover:border-slate-300"
            }`}
          >
            <div>
              <div className="flex items-center justify-between mb-4">
                <div className="w-10 h-10 rounded-xl bg-[#FEF3C7] text-[#D97706] flex items-center justify-center">
                  <FaBook className="w-5 h-5" />
                </div>
                {curriculum === "844" ? (
                  <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#01B0F1] text-white text-[11px] font-bold font-josefin">
                    <FaCheck className="w-2.5 h-2.5" />
                    Selected
                  </span>
                ) : (
                  <span className="inline-flex items-center px-2.5 py-0.5 rounded-full bg-[#FEF3C7] text-[#B45309] text-[10px] font-bold font-josefin">
                    National Exam Focus
                  </span>
                )}
              </div>
              <h3 className="font-lilita text-[#001E2D] text-lg tracking-wide">
                8&ndash;4&ndash;4 System / KCSE
              </h3>
              <p className="font-josefin text-xs text-slate-500 mt-1 leading-relaxed">
                National Secondary
              </p>
            </div>
            <div className="mt-5 pt-3 border-t border-slate-200/70 flex items-center justify-between text-xs font-josefin font-semibold text-slate-600">
              <span>Form 1 &ndash; Form 4</span>
              <FaArrowRight className="w-3 h-3 text-[#01B0F1]" />
            </div>
          </button>

          {/* Card C: Cambridge & IGCSE */}
          <button
            type="button"
            onClick={() => handleCurriculumSelect("cambridge")}
            className={`text-left cursor-pointer rounded-2xl p-5 transition-all flex flex-col justify-between relative ${
              curriculum === "cambridge"
                ? "bg-[#EAF5FF]/60 border-2 border-[#01B0F1] shadow-md ring-4 ring-[#01B0F1]/10"
                : "bg-white border border-slate-200 hover:border-slate-300"
            }`}
          >
            <div>
              <div className="flex items-center justify-between mb-4">
                <div className="w-10 h-10 rounded-xl bg-[#DEF0FF] text-[#00658C] flex items-center justify-center">
                  <FaGlobe className="w-5 h-5" />
                </div>
                {curriculum === "cambridge" ? (
                  <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#01B0F1] text-white text-[11px] font-bold font-josefin">
                    <FaCheck className="w-2.5 h-2.5" />
                    Selected
                  </span>
                ) : (
                  <span className="inline-flex items-center px-2.5 py-0.5 rounded-full bg-[#DEF0FF] text-[#00658C] text-[10px] font-bold font-josefin">
                    International
                  </span>
                )}
              </div>
              <h3 className="font-lilita text-[#001E2D] text-lg tracking-wide">
                Cambridge &amp; IGCSE
              </h3>
              <p className="font-josefin text-xs text-slate-500 mt-1 leading-relaxed">
                International
              </p>
            </div>
            <div className="mt-5 pt-3 border-t border-slate-200/70 flex items-center justify-between text-xs font-josefin font-semibold text-slate-600">
              <span>Years 7 &ndash; 13</span>
              <FaArrowRight className="w-3 h-3 text-[#01B0F1]" />
            </div>
          </button>

          {/* Card D: University & Higher Education (Figma comment 2043156329) */}
          <button
            type="button"
            onClick={() => handleCurriculumSelect("university")}
            className={`text-left cursor-pointer rounded-2xl p-5 transition-all flex flex-col justify-between relative md:col-span-3 ${
              curriculum === "university"
                ? "bg-[#EAF5FF]/60 border-2 border-[#01B0F1] shadow-md ring-4 ring-[#01B0F1]/10"
                : "bg-white border border-slate-200 hover:border-slate-300"
            }`}
          >
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="flex items-start gap-3.5">
                <div className="w-10 h-10 rounded-xl bg-[#DEF0FF] text-[#00658C] flex items-center justify-center shrink-0 mt-0.5">
                  <FaUniversity className="w-5 h-5" />
                </div>
                <div>
                  <div className="flex flex-wrap items-center gap-2 mb-1">
                    <h3 className="font-lilita text-[#001E2D] text-lg tracking-wide">
                      University &amp; Higher Education
                    </h3>
                    <span className="inline-flex items-center px-2.5 py-0.5 rounded-full bg-[#DEF0FF] text-[#00658C] text-[10px] font-bold font-josefin">
                      Higher Education &amp; TVET
                    </span>
                  </div>
                  <p className="font-josefin text-xs text-slate-500 leading-relaxed">
                    Undergraduate degrees, diplomas, postgraduate research, and TVET tracks across Kenyan &amp; international universities.
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-2 shrink-0 self-end sm:self-center">
                {curriculum === "university" ? (
                  <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#01B0F1] text-white text-[11px] font-bold font-josefin">
                    <FaCheck className="w-2.5 h-2.5" />
                    Selected
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1.5 text-xs font-josefin font-semibold text-slate-600">
                    <span>Year 1 &ndash; Postgraduate</span>
                    <FaArrowRight className="w-3 h-3 text-[#01B0F1]" />
                  </span>
                )}
              </div>
            </div>
          </button>
        </div>
      </div>

      {/* Section 2: Class, Institution & Target Year */}
      <div className="bg-white rounded-2xl p-6 sm:p-8 shadow-sm border border-slate-200/80 space-y-6">
        <h2 className="font-lilita text-lg sm:text-xl text-[#001E2D] tracking-wide uppercase">
          2. Class, Institution &amp; Target Year
        </h2>

        {/* CBC Level Tier Selector when Kenyan CBC is active */}
        {curriculum === "cbc" && (
          <div className="space-y-2">
            <span className="font-josefin font-bold text-xs text-slate-700 tracking-wider uppercase block">
              CBC Education Tier
            </span>
            <div className="flex flex-wrap gap-2 font-josefin">
              {[
                { id: "primary", label: "Primary (Grades 1–6)" },
                { id: "junior", label: "Junior Secondary (7–9)" },
                { id: "senior", label: "Senior School (10–12)" },
              ].map((tier) => (
                <button
                  key={tier.id}
                  type="button"
                  onClick={() => handleCbcTierSelect(tier.id)}
                  className={`px-3.5 py-2 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
                    cbcTier === tier.id
                      ? "bg-[#003D55] text-white shadow-sm"
                      : "bg-[#EAF5FF]/70 text-slate-700 border border-slate-200 hover:border-[#01B0F1]"
                  }`}
                >
                  {tier.label}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Row: Grade Level & Target National Exam Year */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          <div className="space-y-2">
            <label className="font-josefin font-bold text-xs text-slate-700 tracking-wider uppercase flex items-center gap-1.5">
              <span>Current Class / Grade Level</span>
              <span className="text-red-500">*</span>
            </label>
            <div className="relative">
              <select
                value={gradeLevel}
                onChange={(e) => setGradeLevel(e.target.value)}
                className="w-full pl-4 pr-10 py-3 bg-[#EAF5FF]/60 border border-[#C4E7FF] rounded-xl font-josefin text-sm text-[#001E2D] font-semibold focus:outline-none focus:border-[#01B0F1] focus:bg-white appearance-none cursor-pointer"
              >
                {getGradeOptions().map((opt) => (
                  <option key={opt} value={opt}>
                    {opt}
                  </option>
                ))}
              </select>
              <div className="absolute inset-y-0 right-0 pr-3.5 flex items-center pointer-events-none text-slate-500">
                <FaChevronDown className="w-3 h-3" />
              </div>
            </div>
            <p className="text-[11px] text-slate-500 font-josefin">
              Coursework and mock assessments will match this specific grade standard.
            </p>
          </div>

          <div className="space-y-2">
            <label className="font-josefin font-bold text-xs text-slate-700 tracking-wider uppercase flex items-center gap-1.5">
              <FaCalendarAlt className="w-3 h-3 text-[#00658C]" />
              <span>Target National Exam Year</span>
              <span className="text-red-500">*</span>
            </label>
            <div className="grid grid-cols-3 gap-2">
              {[
                { year: "2026", label: "Immediate" },
                { year: "2027", label: "Selected" },
                { year: "2028+", label: "Future" },
              ].map((item) => {
                const isSelected = targetExamYear === item.year;
                return (
                  <button
                    key={item.year}
                    type="button"
                    onClick={() => setTargetExamYear(item.year)}
                    className={`py-2 px-3 rounded-xl border text-center transition-all font-josefin cursor-pointer ${
                      isSelected
                        ? "bg-[#DEF0FF] border-[#01B0F1] shadow-sm ring-2 ring-[#01B0F1]/20"
                        : "bg-slate-50 border-slate-200 hover:bg-slate-100"
                    }`}
                  >
                    <span
                      className={`font-lilita text-base block ${
                        isSelected ? "text-[#00658C]" : "text-slate-700"
                      }`}
                    >
                      {item.year}
                    </span>
                    <span
                      className={`text-[10px] font-semibold block uppercase ${
                        isSelected ? "text-[#00658C]" : "text-slate-400"
                      }`}
                    >
                      {isSelected ? "Selected" : item.label}
                    </span>
                  </button>
                );
              })}
            </div>
            <p className="text-[11px] text-slate-500 font-josefin">
              StudyBuddy creates a custom countdown pacing calendar for your exam timetable.
            </p>
          </div>
        </div>

        {/* School or Institution Name */}
        <div className="space-y-2 pt-2">
          <label className="font-josefin font-bold text-xs text-slate-700 tracking-wider uppercase flex items-center gap-1.5">
            <span>School or Institution Name (Optional)</span>
          </label>
          <div className="relative">
            <FaSchool className="w-4 h-4 text-[#00658C] absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={schoolName}
              onChange={(e) => setSchoolName(e.target.value)}
              placeholder="e.g. Nairobi Academy – Karen Campus"
              className="w-full pl-11 pr-4 py-3 bg-[#EAF5FF]/60 border border-[#C4E7FF] rounded-xl font-josefin text-sm text-[#001E2D] placeholder:text-slate-400 focus:outline-none focus:border-[#01B0F1] focus:bg-white"
            />
          </div>

          {/* Popular Suggestions */}
          <div className="flex flex-wrap items-center gap-2 pt-1 font-josefin text-xs">
            <span className="font-semibold text-[#00658C]">Popular suggestions:</span>
            {popularSchools.map((school, idx) => (
              <React.Fragment key={school}>
                <button
                  type="button"
                  onClick={() => setSchoolName(school)}
                  className="underline underline-offset-2 text-slate-600 hover:text-[#00658C] transition-colors text-xs cursor-pointer"
                >
                  {school}
                </button>
                {idx < popularSchools.length - 1 && (
                  <span className="text-slate-300">&bull;</span>
                )}
              </React.Fragment>
            ))}
          </div>
        </div>
      </div>

      {/* Navigation Footer — No Back to Step 1 on Step 2 */}
      <div className="pt-4 flex items-center justify-end border-t border-slate-200 font-josefin">
        <button
          type="button"
          disabled={loading}
          onClick={handleProceed}
          className={`w-full sm:w-auto px-7 py-3.5 rounded-xl font-lilita text-base tracking-wide text-white bg-[#003D55] hover:bg-[#015575] hover:shadow-lg transition-all shadow-md flex items-center justify-center gap-2 ${
            loading ? "opacity-75 cursor-wait" : "cursor-pointer"
          }`}
        >
          <span>{loading ? "Saving Profile..." : "Next Step: Subjects & Goals"}</span>
          <FaArrowRight className="w-3.5 h-3.5" />
        </button>
      </div>
    </div>
  );
};

export default Step2AcademicProfile;