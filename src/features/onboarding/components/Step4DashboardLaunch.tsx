import React, { useState, useMemo } from "react";
import { useRouter } from "next/navigation";
import {
  FaRocket,
  FaArrowLeft,
} from "react-icons/fa";
import { AuthAlert } from "@/components/auth";
import { authStorage } from "@/lib/authStorage";
import { onboardingService, getErrorMessage } from "@/services/onboardingService";

/**
 * Step4DashboardLaunch: Final step of student onboarding (Figma 7:94).
 * Removes irrelevant pill badge (2032454583) and hides regional cohort unless enrolled (2032455387).
 */
const Step4DashboardLaunch = ({ onBack }: any) => {
  const router = useRouter();
  const navigate = (to: string) => router.push(to);
  const [isLaunching, setIsLaunching] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  const step2Data = (() => {
    try {
      const stored = typeof window !== "undefined" ? sessionStorage.getItem("studentOnboardingStep2") : null;
      return stored ? JSON.parse(stored) : null;
    } catch {
      return null;
    }
  })();

  const step3Data = (() => {
    try {
      const stored = typeof window !== "undefined" ? sessionStorage.getItem("studentOnboardingStep3") : null;
      return stored ? JSON.parse(stored) : null;
    } catch {
      return null;
    }
  })();

  const curriculum = step2Data?.curriculum || "cbc";
  const gradeLevel = step2Data?.gradeLevel || "Junior Secondary - Grade 8 (JSS 2)";
  const subjectCount = step3Data?.selectedSubjectIds?.length || step3Data?.selectedSubjects?.length || 4;
  const studyPace = step3Data?.studyPace || "balanced";
  const targetScore = step3Data?.targetScore || "A";
  const isEnrolledInRegionalCohort = Boolean(step2Data?.regionalCohortEnrolled);

  const accreditation = useMemo(() => {
    if (curriculum === "844") {
      return {
        label: "KNEC Aligned",
        system: "8-4-4 KCSE Candidate Track",
      };
    }
    if (curriculum === "cambridge") {
      return {
        label: "Cambridge Assessment Aligned",
        system: "Cambridge IGCSE Curriculum",
      };
    }
    if (curriculum === "university") {
      return {
        label: "CUE / Higher Ed Track",
        system: "University & Higher Education",
      };
    }
    return {
      label: "KICD 2024 Approved",
      system: "CBC Curriculum",
    };
  }, [curriculum]);

  const handleLaunchDashboard = async () => {
    if (isLaunching) return;
    setIsLaunching(true);
    setErrorMessage("");

    let targetUrl = "/student-dashboard";

    if (onboardingService.enabled) {
      try {
        const res = await onboardingService.complete();
        const resData = res?.data || {};
        if (resData.tokens?.access) {
          authStorage.setTokens(resData.tokens.access, resData.tokens.refresh);
        }
        if ((resData as any).data?.user) {
          authStorage.setUserInfo((resData as any).data.user);
        }
        if (((resData as any).data as any)?.dashboard_url) {
          targetUrl = (resData as any).data.dashboard_url;
        }
      } catch (err: any) {
        console.warn("Student complete onboarding API warning:", err);
        const msg = getErrorMessage(err, "Failed to complete onboarding on server.");
        if (err.response?.status !== 400) {
          setErrorMessage(msg);
          setIsLaunching(false);
          return;
        }
      }
    }

    try {
      localStorage.setItem(
        "onboardingComplete",
        JSON.stringify({
          completedAt: new Date().toISOString(),
          curriculum,
          gradeLevel,
          subjectCount,
          studyPace,
          targetScore,
        }),
      );
      sessionStorage.removeItem("pendingRegistration");
    } catch (err) {
      console.warn("Could not save onboarding completion:", err);
    }

    setTimeout(() => {
      navigate(targetUrl);
    }, 400);
  };

  return (
    <div className="space-y-8 animate-fadeIn pb-4" data-node-id="7:94">
      {errorMessage && (
        <AuthAlert
          variant="error"
          message={errorMessage}
          onDismiss={() => setErrorMessage("")}
        />
      )}

      {/* Hero Announcement Block (No badge per Figma 7:94 & comment 2032454583) */}
      <div className="bg-gradient-to-br from-[#F0F7FF] via-[#EAF5FF] to-[#DDF0FF] rounded-3xl p-6 sm:p-10 border border-[#01B0F1]/20 shadow-sm relative overflow-hidden">
        <div
          className="absolute -top-16 -right-16 w-80 h-80 rounded-full bg-[#01B0F1]/15 blur-3xl pointer-events-none"
          aria-hidden="true"
        />
        <div
          className="absolute -bottom-16 left-1/3 w-72 h-72 rounded-full bg-[#C6E7FF]/40 blur-2xl pointer-events-none"
          aria-hidden="true"
        />

        <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-8">
          <div className="space-y-3 max-w-2xl">
            <h1 className="font-lilita text-3xl sm:text-4xl text-[#001E2D] tracking-tight leading-tight">
              Your personalized <br className="hidden sm:inline" />
              StudyBuddy is ready!
            </h1>

            <p className="font-josefin text-[#40484D] text-sm sm:text-base leading-relaxed">
              We have synthesized your <strong className="text-[#001E2D] font-semibold">{gradeLevel}</strong> syllabus,
              selected <strong className="text-[#001E2D] font-semibold">{subjectCount} subjects</strong>,
              and calibrated your study pacing for top exam performance.
            </p>
          </div>

          {/* Quick Launch Readiness Gauge */}
          <div className="bg-white rounded-2xl p-4 sm:p-5 shadow-sm border border-slate-200/80 flex items-center gap-4 shrink-0 self-start lg:self-auto">
            <div className="relative w-16 h-16 shrink-0 flex items-center justify-center">
              <svg className="w-full h-full -rotate-90" viewBox="0 0 36 36">
                <path
                  className="text-slate-100"
                  strokeWidth="3.5"
                  stroke="currentColor"
                  fill="none"
                  d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                />
                <path
                  className="text-[#015575]"
                  strokeDasharray="100, 100"
                  strokeWidth="3.5"
                  strokeLinecap="round"
                  stroke="currentColor"
                  fill="none"
                  d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                />
              </svg>
              <span className="absolute font-lilita text-sm text-[#003D55]">
                100%
              </span>
            </div>

            <div className="font-josefin">
              <p className="text-[10px] font-lilita text-slate-400 tracking-wider uppercase">
                CALIBRATION
              </p>
              <p className="font-lilita text-sm text-[#001E2D] tracking-wide mt-0.5">
                Curriculum Synced
              </p>
              <p className="text-[11px] font-semibold text-[#00658C] mt-0.5">
                {accreditation.label}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Regional Cohort Banner: Strictly hidden unless student is actually enrolled (Figma comment 2032455387) */}
      {isEnrolledInRegionalCohort && step2Data?.regionalCohortSummary && (
        <div className="bg-[#003D55] text-white rounded-3xl p-6 sm:p-8 shadow-md relative overflow-hidden">
          <div className="space-y-2 max-w-xl relative z-10">
            <p className="font-lilita text-xs text-[#81CFFF] tracking-wider uppercase">
              REGIONAL COHORT CONNECTED
            </p>
            <h2 className="font-lilita text-xl sm:text-2xl text-white tracking-wide leading-snug">
              {step2Data.regionalCohortSummary}
            </h2>
          </div>
        </div>
      )}

      {/* Footer Actions & Launch CTA */}
      <div className="pt-4 flex flex-col sm:flex-row items-center justify-between gap-4 border-t border-slate-200 font-josefin">
        <button
          type="button"
          onClick={() => onBack?.()}
          disabled={isLaunching}
          className="px-4 py-2.5 rounded-xl border border-slate-200 bg-white text-xs sm:text-sm font-bold text-slate-600 hover:text-slate-900 hover:bg-slate-50 flex items-center gap-2 transition-colors order-2 sm:order-1 disabled:opacity-50 cursor-pointer"
        >
          <FaArrowLeft className="w-3 h-3" />
          <span>Back: Subjects &amp; Goals</span>
        </button>

        <div className="w-full sm:w-auto order-1 sm:order-2">
          <button
            type="button"
            onClick={handleLaunchDashboard}
            disabled={isLaunching}
            className="w-full sm:w-auto px-8 py-4 rounded-xl font-lilita text-base sm:text-lg tracking-wide text-white bg-[#003D55] hover:bg-[#015575] hover:shadow-xl transition-all shadow-lg flex items-center justify-center gap-3 cursor-pointer disabled:opacity-75"
          >
            {isLaunching ? (
              <>
                <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                <span>Launching Workspace...</span>
              </>
            ) : (
              <>
                <span>Launch My StudyBuddy Dashboard</span>
                <FaRocket className="w-4 h-4 text-[#2ABCFE]" />
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
};

export default Step4DashboardLaunch;