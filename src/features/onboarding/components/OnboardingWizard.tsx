import React, { useState, useEffect, useCallback } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { useNextLocation } from "@/utils/navigationCompat";
import OnboardingLayout from "@/features/onboarding/components/OnboardingLayout";
import Step2AcademicProfile from "@/features/onboarding/components/Step2AcademicProfile";
import Step3SubjectsGoals from "@/features/onboarding/components/Step3SubjectsGoals";
import Step4DashboardLaunch from "@/features/onboarding/components/Step4DashboardLaunch";
import Step2TeacherProfile from "@/features/onboarding/components/Step2TeacherProfile";
import Step3TeacherQualifications from "@/features/onboarding/components/Step3TeacherQualifications";
import Step4TeacherDashboardLaunch from "@/features/onboarding/components/Step4TeacherDashboardLaunch";
import Step1ParentAccountOtp from "@/features/onboarding/components/Step1ParentAccountOtp";
import Step2ParentLearnerDetails from "@/features/onboarding/components/Step2ParentLearnerDetails";
import Step3ParentCurriculumGoals from "@/features/onboarding/components/Step3ParentCurriculumGoals";
import Step4ParentDashboardLaunch from "@/features/onboarding/components/Step4ParentDashboardLaunch";
import { FaGraduationCap } from "react-icons/fa";
import { authStorage } from "@/lib/authStorage";
import { onboardingService } from "@/services/onboardingService";
import {
  clampOnboardingStep,
  getDashboardPath,
  stepNumberFromOnboardingStep,
} from "@/utils/onboardingRoutes";

export interface OnboardingWizardProps {
  initialStep?: number;
}

/**
 * OnboardingWizard: Master container for role-based onboarding (Student, Teacher, Parent).
 * Enforces post-OTP entry at Step 2 for Student & Teacher (Step 1 is never re-opened inside onboarding).
 */
const OnboardingWizard: React.FC<OnboardingWizardProps> = ({ initialStep = 2 }) => {
  const searchParams = useSearchParams();
  const location = useNextLocation();
  const router = useRouter();
  const navigate = useCallback(
    (to: string, opts?: { replace?: boolean }) => {
      if (opts?.replace) router.replace(to);
      else router.push(to);
    },
    [router],
  );

  // Retrieve staged registration data (from /signup or session storage)
  const [registrationData] = useState(() => {
    if (location.state?.registrationData) {
      return location.state.registrationData;
    }
    const stored = typeof window !== "undefined" ? sessionStorage.getItem("pendingRegistration") : null;
    if (stored) {
      try {
        return JSON.parse(stored);
      } catch {
        return null;
      }
    }
    return null;
  });

  // Determine active role: URL path (/onboarding/:role) > query param (?role=) > state > session > student
  const pathRole = location.pathname.startsWith("/onboarding/")
    ? location.pathname.replace("/onboarding/", "").split("/")[0]
    : null;
  const roleParam = searchParams.get("role");
  const role = (
    pathRole ||
    roleParam ||
    location.state?.role ||
    registrationData?.role ||
    (typeof window !== "undefined" ? sessionStorage.getItem("userRole") : null) ||
    "student"
  ).toLowerCase();

  // Read and clamp step from URL param; Student/Teacher always clamp to [2..4].
  const rawStep = searchParams.get("step");
  const parsedStep = rawStep ? parseInt(rawStep, 10) : NaN;
  const initialClamped = clampOnboardingStep(
    role,
    Number.isFinite(parsedStep) ? parsedStep : initialStep,
  );
  const [currentStep, setCurrentStep] = useState<number>(initialClamped);

  const email = location.state?.email || registrationData?.email || "";
  const phone =
    location.state?.phone ||
    registrationData?.phone ||
    registrationData?.phone_number ||
    "";

  // Keep URL in sync with step and role; never allow Student/Teacher back to ?step=1
  const goToStep = useCallback(
    (stepNumber: number) => {
      const clamped = clampOnboardingStep(role, stepNumber);
      setCurrentStep(clamped);
      const base = `/onboarding/${role === "teacher" || role === "parent" ? role : "student"}`;
      navigate(`${base}?step=${clamped}`, { replace: true });
    },
    [navigate, role],
  );

  // Sync step if URL search param changes (including browser back/forward attempts to ?step=1)
  useEffect(() => {
    if (role !== "parent" && rawStep === "1") {
      goToStep(2);
      return;
    }
    if (Number.isFinite(parsedStep)) {
      const clamped = clampOnboardingStep(role, parsedStep);
      if (clamped !== parsedStep) {
        goToStep(clamped);
      } else if (clamped !== currentStep) {
        setCurrentStep(clamped);
      }
    }
  }, [rawStep, parsedStep, role, currentStep, goToStep]);

  // Hydration & Resume Guard (SAD SBA-SAD-2026-006 §7 & PR #38)
  useEffect(() => {
    let isMounted = true;

    const hydrateFromStatus = async () => {
      if (!authStorage.isAuthenticated() || !onboardingService.enabled) {
        return;
      }

      try {
        const res = await onboardingService.status();
        if (!isMounted) return;

        const data = res?.data?.data || res?.data || {};
        const isComplete =
          data.is_complete ||
          data.onboarding_completed ||
          data.onboarding_step === "completed";

        if (isComplete) {
          const dashboardUrl = data.dashboard_url || getDashboardPath(role);
          navigate(dashboardUrl, { replace: true });
          return;
        }

        // Hydrate draft data into sessionStorage if available
        if (data.draft_data && typeof data.draft_data === "object") {
          try {
            const draft = data.draft_data;
            const effectiveRole = (data.role || role || "student").toLowerCase();

            if (effectiveRole === "teacher") {
              const step2 = draft.step_2 || {
                fullName: draft.full_name || "",
                idNumber: draft.national_identity_number || "",
                tscNumber: draft.tsc_number || "",
                experienceYears:
                  draft.experience != null ? `${draft.experience} yrs` : "1–3 yrs",
                institution: draft.institution_attended || "",
                bio: draft.bio || "",
                national_identity_card_url: draft.national_identity_card_url || null,
                teacher_license_certificate_url: draft.teacher_license_certificate_url || null,
              };
              if (
                draft.step_2 ||
                draft.national_identity_number ||
                draft.tsc_number ||
                draft.experience != null ||
                draft.national_identity_card_url ||
                draft.teacher_license_certificate_url
              ) {
                sessionStorage.setItem("teacherKycData", JSON.stringify(step2));
              }

              const step3 = draft.step_3 || {
                highestQualification:
                  draft.highest_qualification || "Bachelor of Education (B.Ed)",
                institution: draft.institution_attended || "",
                curriculums: Array.isArray(draft.curriculums_taught)
                  ? draft.curriculums_taught
                  : [],
                subjects: Array.isArray(draft.subjects) ? draft.subjects : [],
                hourlyRate: draft.hourly_rate || 1200,
                bio: draft.bio || "",
                academic_certificate_url: draft.academic_certificate_url || null,
              };
              if (
                draft.step_3 ||
                draft.highest_qualification ||
                draft.curriculums_taught ||
                draft.hourly_rate != null
              ) {
                sessionStorage.setItem("teacherQualificationsData", JSON.stringify(step3));
              }
            } else if (effectiveRole === "parent") {
              const primaryChild =
                Array.isArray(draft.linked_children) && draft.linked_children.length > 0
                  ? draft.linked_children[0]
                  : null;
              const childFullName = primaryChild
                ? `${primaryChild.first_name || ""} ${primaryChild.last_name || ""}`.trim() ||
                  primaryChild.email
                : "";

              const step2 = draft.step_2 || {
                primaryWard: primaryChild
                  ? {
                      fullName: childFullName,
                      academicStage: primaryChild.grade || "",
                      linkedEmail: primaryChild.email || null,
                      isAccountLinked: !!primaryChild.email,
                      childId: primaryChild.child_id,
                    }
                  : null,
                relationship: draft.relationship_type || "Guardian",
                linked_children: draft.linked_children || [],
              };
              if (draft.step_2 || draft.relationship_type || primaryChild) {
                sessionStorage.setItem("parentWardData", JSON.stringify(step2));
                if (primaryChild) {
                  sessionStorage.setItem(
                    "parentLearnerData",
                    JSON.stringify({
                      fullName: childFullName,
                      gradeStage: primaryChild.grade || "",
                      school: primaryChild.school || "",
                      avatarInitials:
                        childFullName
                          .split(" ")
                          .map((w: string) => w[0])
                          .join("")
                          .slice(0, 2)
                          .toUpperCase() || "SW",
                    }),
                  );
                }
              }

              const step3 = draft.step_3 || {
                mpesaBillingPhone: draft.mpesa_billing_phone || "",
                weeklySpendLimit:
                  draft.weekly_spend_limit_kes != null
                    ? String(draft.weekly_spend_limit_kes)
                    : "5000",
                notification_preferences: draft.notification_preferences || {},
              };
              if (
                draft.step_3 ||
                draft.mpesa_billing_phone ||
                draft.weekly_spend_limit_kes != null
              ) {
                sessionStorage.setItem("parentCurriculumData", JSON.stringify(step3));
              }
            } else {
              // Student role (default)
              let curriculum = "cbc";
              const levelName = String(draft.education_level_name || "").toLowerCase();
              const ct = String(draft.curriculum_type || "").toUpperCase();
              if (levelName.includes("university") || ct === "OTHER") {
                curriculum = "university";
              } else if (ct === "8_4_4" || ct === "844") {
                curriculum = "844";
              } else if (ct === "IGCSE" || ct === "CAMBRIDGE") {
                curriculum = "cambridge";
              } else {
                curriculum = "cbc";
              }

              const step2 = draft.step_2 || {
                curriculum,
                gradeLevel:
                  draft.grade_name ||
                  draft.grade_id ||
                  (curriculum === "university"
                    ? "Undergraduate — Year 1"
                    : curriculum === "844"
                      ? "Secondary - Form 4 (KCSE Candidate)"
                      : curriculum === "cambridge"
                        ? "Year 11 (IGCSE Candidate)"
                        : "Junior Secondary - Grade 8 (JSS 2)"),
                schoolName: draft.school_name || "",
                education_level_id: draft.education_level_id || null,
                grade_id: draft.grade_id || null,
                school_id: draft.school_id || null,
                gender: draft.gender || "",
              };
              if (
                draft.step_2 ||
                draft.curriculum_type ||
                draft.school_name ||
                draft.grade_name ||
                draft.education_level_name
              ) {
                sessionStorage.setItem("studentOnboardingStep2", JSON.stringify(step2));
              }

              const targetSubjects = Array.isArray(draft.target_subjects)
                ? draft.target_subjects
                : [];
              const step3 = draft.step_3 || {
                selectedSubjects: targetSubjects,
                selectedSubjectIds: [],
                primaryLearningGoal: draft.primary_learning_goal || "",
                parentPhone: draft.parent_phone_number || "",
                studyPace: "balanced",
                targetScore: "A",
              };
              if (
                draft.step_3 ||
                targetSubjects.length > 0 ||
                draft.primary_learning_goal
              ) {
                sessionStorage.setItem("studentOnboardingStep3", JSON.stringify(step3));
              }
            }
          } catch (e) {
            console.warn("Failed to persist draft data to sessionStorage:", e);
          }
        }

        // Determine resume step; Student/Teacher always clamp to >= 2 inside onboarding
        const rawBackendStep = data.current_step || data.onboarding_step;
        const targetStep = clampOnboardingStep(
          role,
          stepNumberFromOnboardingStep(rawBackendStep),
        );

        if (!Number.isFinite(parsedStep) && targetStep !== currentStep) {
          goToStep(targetStep);
        }
      } catch (err) {
        console.warn("Onboarding status check skipped or failed:", err);
      }
    };

    hydrateFromStatus();

    return () => {
      isMounted = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleStep1Success = () => {
    goToStep(2);
  };

  const handleStep2Success = () => {
    goToStep(3);
  };

  const handleStep3Success = () => {
    goToStep(4);
  };

  return (
    <OnboardingLayout
      currentStep={currentStep}
      role={role}
      onStepClick={(step: number) => {
        // Student & Teacher may navigate back within onboarding (>= 2), never to Step 1.
        const minStep = role === "parent" ? 1 : 2;
        if (step >= minStep && step <= currentStep) {
          goToStep(step);
        }
      }}
      onSaveAndExit={() => {
        navigate("/");
      }}
    >
      {/* ========================================================================= */}
      {/* TEACHER ONBOARDING FLOW (Steps 2–4; Step 1 occurs outside onboarding)     */}
      {/* ========================================================================= */}
      {role === "teacher" && (
        <>
          {currentStep <= 2 && (
            <Step2TeacherProfile
              registrationData={registrationData}
              onNext={handleStep2Success}
            />
          )}

          {currentStep === 3 && (
            <Step3TeacherQualifications
              registrationData={registrationData}
              onNext={handleStep3Success}
              onBack={() => goToStep(2)}
            />
          )}

          {currentStep === 4 && (
            <Step4TeacherDashboardLaunch
              registrationData={registrationData}
              onBack={() => goToStep(3)}
            />
          )}

          {currentStep > 4 && (
            <div className="bg-white rounded-3xl border border-slate-100 shadow-sm p-8 text-center max-w-lg mx-auto">
              <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-[#01B0F1]/20 to-[#015575]/20 flex items-center justify-center text-[#015575] mx-auto mb-5">
                <FaGraduationCap className="text-3xl" />
              </div>
              <h2 className="text-2xl font-lilita text-slate-900 mb-2">
                Teacher Onboarding Complete
              </h2>
              <p className="text-slate-500 font-josefin text-sm mb-6">
                Your educator account is active. Click below to enter your Teacher Dashboard.
              </p>
              <div className="flex items-center justify-center gap-3">
                <button
                  type="button"
                  onClick={() => navigate("/teacher-dashboard")}
                  className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-[#003D55] text-white font-lilita text-base shadow-md hover:bg-[#015575] transition-all"
                >
                  Go to Teacher Dashboard
                </button>
              </div>
            </div>
          )}
        </>
      )}

      {/* ========================================================================= */}
      {/* PARENT ONBOARDING FLOW (Deferred)                                         */}
      {/* ========================================================================= */}
      {role === "parent" && (
        <>
          {currentStep === 1 && (
            <Step1ParentAccountOtp
              email={email}
              phone={phone}
              registrationData={registrationData}
              onVerificationSuccess={handleStep1Success}
            />
          )}

          {currentStep === 2 && (
            <Step2ParentLearnerDetails
              registrationData={registrationData}
              onNext={handleStep2Success}
              onBack={() => goToStep(1)}
            />
          )}

          {currentStep === 3 && (
            <Step3ParentCurriculumGoals
              registrationData={registrationData}
              onNext={handleStep3Success}
              onBack={() => goToStep(2)}
            />
          )}

          {currentStep === 4 && (
            <Step4ParentDashboardLaunch
              registrationData={registrationData}
              onBack={() => goToStep(3)}
            />
          )}
        </>
      )}

      {/* ========================================================================= */}
      {/* STUDENT ONBOARDING FLOW (Steps 2–4; Step 1 occurs outside onboarding)     */}
      {/* ========================================================================= */}
      {role !== "teacher" && role !== "parent" && (
        <>
          {currentStep <= 2 && (
            <Step2AcademicProfile onNext={handleStep2Success} />
          )}

          {currentStep === 3 && (
            <Step3SubjectsGoals
              onNext={handleStep3Success}
              onBack={() => goToStep(2)}
            />
          )}

          {currentStep === 4 && (
            <Step4DashboardLaunch onBack={() => goToStep(3)} />
          )}
        </>
      )}
    </OnboardingLayout>
  );
};

export default OnboardingWizard;