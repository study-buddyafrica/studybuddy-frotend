'use client';
import React from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import {
  FaCheck,
  FaShieldAlt,
  FaStar,
  FaQuestionCircle,
  FaSignOutAlt,
  FaWhatsapp,
  FaGraduationCap,
  FaBook,
  FaRocket,
  FaHeadset,
} from "react-icons/fa";

export const ONBOARDING_STEPS_CONFIG = [
  {
    number: 1,
    title: "Verification",
    subtitle: "Account & Email OTP",
    icon: FaShieldAlt,
  },
  {
    number: 2,
    title: "Academic Profile",
    subtitle: "Curriculum & Grade",
    icon: FaGraduationCap,
  },
  {
    number: 3,
    title: "Subjects & Goals",
    subtitle: "Tailored study syllabus",
    icon: FaBook,
  },
  {
    number: 4,
    title: "Dashboard Launch",
    subtitle: "Instant personalized access",
    icon: FaRocket,
  },
];

export const TEACHER_ONBOARDING_STEPS_CONFIG = [
  {
    number: 1,
    title: "Account Verification",
    subtitle: "Account & Email OTP",
    icon: FaShieldAlt,
  },
  {
    number: 2,
    title: "Professional Identity & KYC",
    subtitle: "TSC Registration & National ID",
    icon: FaGraduationCap,
  },
  {
    number: 3,
    title: "Qualifications & Specializations",
    subtitle: "Curriculum, Subjects & Degrees",
    icon: FaBook,
  },
  {
    number: 4,
    title: "Dashboard Launch",
    subtitle: "AI Studio Setup",
    icon: FaRocket,
  },
];

export const PARENT_ONBOARDING_STEPS_CONFIG = [
  {
    number: 1,
    title: "Account Verification",
    subtitle: "Phone & Email OTP",
    icon: FaShieldAlt,
  },
  {
    number: 2,
    title: "Learner & Child Details",
    subtitle: "Grade, School & ID",
    icon: FaGraduationCap,
  },
  {
    number: 3,
    title: "Goals & Curriculum",
    subtitle: "CBC, 8-4-4 & Cambridge",
    icon: FaBook,
  },
  {
    number: 4,
    title: "Portal Launch",
    subtitle: "WhatsApp Sync & Reports",
    icon: FaRocket,
  },
];

export interface OnboardingLayoutProps {
  children: React.ReactNode;
  currentStep?: number;
  role?: string;
  onStepClick?: ((step: number) => void) | null;
  onSaveAndExit?: (() => void) | null;
}

/**
 * OnboardingLayout: Shared responsive onboarding shell matching Figma 140:2 + fixed 64px top bar.
 * Step 1 is non-interactive for Student and Teacher (completed outside onboarding).
 */
const OnboardingLayout = ({
  children,
  currentStep = 2,
  role = "student",
  onStepClick = null,
  onSaveAndExit = null,
}: OnboardingLayoutProps) => {
  const router = useRouter();
  const navigate = (path: string) => router.push(path);
  const safeRole = role === "teacher" || role === "parent" ? role : "student";
  const boundedStep = Math.min(
    4,
    Math.max(safeRole === "parent" ? 1 : 2, Number(currentStep) || 2),
  );
  const stepPercentage = Math.round((boundedStep / 4) * 100);

  const stepsConfig =
    safeRole === "teacher"
      ? TEACHER_ONBOARDING_STEPS_CONFIG
      : safeRole === "parent"
        ? PARENT_ONBOARDING_STEPS_CONFIG
        : ONBOARDING_STEPS_CONFIG;

  const handleDefaultSaveAndExit = () => {
    if (typeof onSaveAndExit === "function") {
      onSaveAndExit();
    } else {
      navigate("/");
    }
  };

  const supportHref =
    "https://wa.me/254700000000?text=Hi%20StudyBuddy%2C%20I%20need%20help%20with%20onboarding";

  return (
    <div className="min-h-screen md:h-screen w-full flex flex-col md:flex-row bg-[#F5FAFF] text-slate-800 antialiased selection:bg-[#01B0F1]/20 selection:text-[#015575] md:overflow-hidden">
      {/* ========================================================================= */}
      {/* Mobile Top Header (md:hidden)                                             */}
      {/* ========================================================================= */}
      <header className="md:hidden sticky top-0 z-30 bg-[#013349] text-white px-4 py-3.5 shadow-md shrink-0">
        <div className="flex items-center justify-between gap-2">
          <Link href="/" className="flex items-center gap-2 shrink-0" aria-label="StudyBuddy Africa Home">
            <div className="bg-white/10 backdrop-blur-md px-2.5 py-1.5 rounded-xl border border-white/20">
              <Image
                src="/images/logo.png"
                alt="StudyBuddy Africa Logo"
                width={108}
                height={28}
                className="h-7 w-auto object-contain"
                priority
              />
            </div>
          </Link>
          <div className="flex items-center gap-2">
            <span className="text-[11px] font-josefin text-sky-200 tracking-wider uppercase font-semibold">
              Step {boundedStep}/4 ({stepPercentage}%)
            </span>
            <a
              href={supportHref}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Onboarding Help"
              className="p-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-sky-200 transition-colors"
            >
              <FaQuestionCircle className="w-3.5 h-3.5" />
            </a>
            <button
              type="button"
              onClick={handleDefaultSaveAndExit}
              className="text-xs text-white/90 hover:text-white px-2.5 py-1 rounded-lg bg-white/10 hover:bg-white/20 transition-all font-josefin font-semibold"
            >
              Exit
            </button>
          </div>
        </div>

        {/* Mobile Step Bar */}
        <div className="mt-3">
          <div className="flex items-center justify-between text-xs font-josefin mb-1.5 text-white/90">
            <span className="font-semibold truncate">
              {stepsConfig[boundedStep - 1]?.title || "Onboarding"}
            </span>
            <span className="text-sky-200 text-[11px] shrink-0 ml-2">
              {stepsConfig[boundedStep - 1]?.subtitle}
            </span>
          </div>
          <div className="grid grid-cols-4 gap-1.5 h-1.5 w-full">
            {stepsConfig.map((step) => {
              const isCompleted = step.number < boundedStep;
              const isActive = step.number === boundedStep;
              return (
                <div
                  key={step.number}
                  className={`rounded-full transition-all duration-300 ${
                    isCompleted
                      ? "bg-[#10B981]"
                      : isActive
                        ? "bg-[#01B0F1] shadow-sm"
                        : "bg-white/20"
                  }`}
                />
              );
            })}
          </div>
        </div>
      </header>

      {/* ========================================================================= */}
      {/* Desktop Left Rail — Fixed/Sticky Anchor (Figma 140:2)                     */}
      {/* ========================================================================= */}
      <aside className="hidden md:flex md:w-[300px] lg:w-[330px] xl:w-[350px] bg-[#013349] text-white p-6 lg:p-7 flex-col justify-between relative shadow-2xl z-20 shrink-0 h-screen sticky top-0 overflow-y-auto">
        {/* Ambient Decorative Shapes */}
        <div
          className="absolute -top-20 -left-20 w-72 h-72 rounded-full bg-[#01B0F1]/12 blur-3xl pointer-events-none"
          aria-hidden="true"
        />
        <div
          className="absolute bottom-16 -right-20 w-72 h-72 rounded-full bg-[#01B0F1]/8 blur-3xl pointer-events-none"
          aria-hidden="true"
        />

        {/* Top: Brand Logo + Role Portal Identifier */}
        <div className="relative z-10 shrink-0">
          <Link
            href="/"
            className="inline-flex flex-col items-start gap-2.5 group transition-opacity hover:opacity-90"
            aria-label="StudyBuddy Africa Home"
          >
            <div className="bg-white/10 backdrop-blur-md px-3.5 py-2 rounded-2xl border border-white/15 shadow-md">
              <Image
                src="/images/logo.png"
                alt="StudyBuddy Africa Logo"
                width={136}
                height={36}
                className="h-8 w-auto object-contain"
                priority
              />
            </div>
            {safeRole === "teacher" && (
              <span className="text-[10px] tracking-wider uppercase font-josefin font-bold text-[#81CFFF] bg-white/10 px-2.5 py-0.5 rounded-full border border-white/15">
                Teacher &amp; Educator Portal
              </span>
            )}
            {safeRole === "parent" && (
              <span className="text-[10px] tracking-wider uppercase font-josefin font-bold text-[#81CFFF] bg-white/10 px-2.5 py-0.5 rounded-full border border-white/15">
                Parent &amp; Guardian Portal
              </span>
            )}
          </Link>
        </div>

        {/* Middle: 4-Step Vertical Stepper */}
        <div className="relative z-10 my-auto py-6">
          <nav aria-label="Onboarding Progress" className="space-y-0">
            {stepsConfig.map((step, idx) => {
              const isCompleted = step.number < boundedStep;
              const isActive = step.number === boundedStep;
              const isLast = idx === stepsConfig.length - 1;
              // Mandatory rule: Step 1 is completed outside onboarding and MUST stay non-interactive for Student & Teacher.
              const isInteractive =
                typeof onStepClick === "function" &&
                isCompleted &&
                (safeRole === "parent" || step.number >= 2);

              return (
                <div key={step.number} className="relative">
                  {/* Vertical Connector Line */}
                  {!isLast && (
                    <div
                      className={`absolute left-[17px] top-9 w-[2px] h-9 transition-colors duration-300 ${
                        isCompleted ? "bg-[#10B981]" : "bg-white/15"
                      }`}
                      aria-hidden="true"
                    />
                  )}

                  {isInteractive ? (
                    <button
                      type="button"
                      onClick={() => onStepClick(step.number)}
                      className="w-full text-left flex items-start gap-3.5 pb-6 transition-all cursor-pointer group focus:outline-none"
                    >
                      <div className="relative z-10 w-9 h-9 rounded-full flex items-center justify-center font-lilita text-sm shrink-0 bg-[#10B981] text-white shadow-md transition-transform group-hover:scale-105">
                        <FaCheck className="w-3.5 h-3.5 text-white" />
                      </div>
                      <div className="pt-0.5 min-w-0">
                        <p className="text-sm font-josefin font-bold tracking-wide leading-tight text-white/95 group-hover:text-cyan-200 transition-colors">
                          {step.title}
                        </p>
                        <p className="font-josefin text-xs mt-0.5 leading-snug text-[#8CA5BE]">
                          {step.subtitle}
                        </p>
                      </div>
                    </button>
                  ) : (
                    <div
                      aria-disabled={step.number === 1 && safeRole !== "parent" ? "true" : undefined}
                      className="flex items-start gap-3.5 pb-6 select-none"
                    >
                      <div
                        className={`relative z-10 w-9 h-9 rounded-full flex items-center justify-center font-lilita text-sm shrink-0 transition-all duration-300 ${
                          isActive
                            ? "bg-[#01B0F1] text-white shadow-lg shadow-[#01B0F1]/40 ring-4 ring-[#01B0F1]/25"
                            : isCompleted
                              ? "bg-[#10B981] text-white shadow-md"
                              : "bg-white/10 border border-white/20 text-[#9FB8CC]"
                        }`}
                      >
                        {isCompleted ? (
                          <FaCheck className="w-3.5 h-3.5 text-white" />
                        ) : (
                          <span>{step.number}</span>
                        )}
                      </div>
                      <div className="pt-0.5 min-w-0">
                        <p
                          className={`text-sm font-josefin font-bold tracking-wide leading-tight ${
                            isActive
                              ? "text-white"
                              : isCompleted
                                ? "text-white/95"
                                : "text-[#B4C8DC]"
                          }`}
                        >
                          {step.title}
                        </p>
                        <p
                          className={`font-josefin text-xs mt-0.5 leading-snug ${
                            isActive
                              ? "text-sky-200"
                              : isCompleted
                                ? "text-[#8CA5BE]"
                                : "text-[#8CA5BE]/75"
                          }`}
                        >
                          {step.subtitle}
                        </p>
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </nav>
        </div>

        {/* Bottom: Role-Appropriate Context Card & Assistance Row */}
        <div className="relative z-10 space-y-4 shrink-0">
          {safeRole === "teacher" && boundedStep < 4 && (
            <div className="rounded-xl bg-white/5 border border-white/15 px-4 py-3 flex items-center gap-3">
              <div className="w-8 h-8 rounded-lg bg-[#01B0F1]/20 text-[#81CFFF] flex items-center justify-center shrink-0">
                <FaShieldAlt className="w-4 h-4" />
              </div>
              <div className="min-w-0">
                <p className="font-josefin font-bold text-xs text-white leading-tight">
                  Official Educator Vetting
                </p>
                <p className="font-josefin text-[11px] text-[#91B0C7] leading-snug mt-0.5">
                  Ministry of Education Compliant
                </p>
              </div>
            </div>
          )}

          {safeRole === "teacher" && boundedStep === 4 && (
            <div className="rounded-xl bg-white/5 border border-white/15 p-4 space-y-2">
              <div className="flex items-center gap-2.5">
                <div className="w-7 h-7 rounded-lg bg-[#01B0F1]/20 text-[#81CFFF] flex items-center justify-center shrink-0">
                  <FaHeadset className="w-3.5 h-3.5" />
                </div>
                <p className="font-josefin font-bold text-[11px] uppercase tracking-wider text-white">
                  Educator Concierge Support
                </p>
              </div>
              <p className="font-josefin text-xs text-[#9FB8CC] leading-relaxed">
                Have questions during verification? Reach our Teacher Operations desk on WhatsApp.
              </p>
              <a
                href={supportHref}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 text-xs font-josefin font-bold text-[#81CFFF] hover:text-white underline underline-offset-2 transition-colors"
              >
                <FaWhatsapp className="w-3.5 h-3.5" />
                <span>Chat with Support</span>
              </a>
            </div>
          )}

          {safeRole === "parent" && (
            <div className="backdrop-blur-md bg-white/5 border border-white/15 rounded-2xl p-4 space-y-2.5 shadow-inner">
              <div className="flex items-center gap-1.5">
                {[...Array(5)].map((_, i) => (
                  <FaStar key={i} className="w-3 h-3 text-[#FFB800]" />
                ))}
                <span className="font-josefin font-bold text-xs text-white ml-1">
                  5.0/5
                </span>
              </div>
              <p className="font-josefin text-xs text-[#C4E7FF] leading-relaxed">
                &quot;StudyBuddy gives me peace of mind knowing my child&apos;s CBC curriculum progress is tracked daily and sessions are fully escrow-protected.&quot;
              </p>
              <div className="pt-2 border-t border-white/10 flex items-center justify-between">
                <div>
                  <p className="font-josefin font-bold text-xs text-white">
                    Wanjiku Mwangi
                  </p>
                  <p className="font-josefin text-[10px] text-[#8CA5BE]">
                    Nairobi Parent &bull; Grade 7 CBC
                  </p>
                </div>
                <span className="font-josefin font-semibold text-[10px] text-[#81CFFF] bg-[#01B0F1]/15 px-2 py-0.5 rounded-full border border-[#01B0F1]/30">
                  Escrow Protected
                </span>
              </div>
            </div>
          )}

          {!(safeRole === "teacher" && boundedStep === 4) && (
            <div className="pt-4 border-t border-white/10 flex items-center justify-between px-1 text-xs font-josefin">
              <span className="inline-flex items-center gap-2 text-[#91CEF3]/80">
                <FaHeadset className="w-3.5 h-3.5 text-[#81CFFF]" />
                <span>Need assistance?</span>
              </span>
              <a
                href={supportHref}
                target="_blank"
                rel="noopener noreferrer"
                className="text-[#81CFFF] hover:text-white font-semibold underline underline-offset-2 inline-flex items-center gap-1 transition-colors"
              >
                <span>Need Help?</span>
              </a>
            </div>
          )}
        </div>
      </aside>

      {/* ========================================================================= */}
      {/* Right Focus Surface — #F5FAFF Canvas with Fixed 64px Top Utility Header    */}
      {/* ========================================================================= */}
      <main className="flex-1 flex flex-col min-h-0 md:h-screen md:overflow-y-auto">
        {/* Desktop Fixed/Sticky 64px Top Utility Header */}
        <div className="hidden md:flex h-16 items-center justify-between px-8 lg:px-12 border-b border-slate-200/80 bg-white/95 backdrop-blur-md sticky top-0 z-10 shrink-0 font-josefin">
          {boundedStep === 4 ? (
            <div>
              <div className="flex items-center gap-2.5">
                <span className="text-[11px] font-bold tracking-wider uppercase text-[#00658C]">
                  STEP 4 OF 4
                </span>
                <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-700 text-[11px] font-bold">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#10B981]" />
                  100% Ready to Launch
                </span>
              </div>
              <p className="font-josefin font-bold text-sm text-[#001E2D] mt-0.5 leading-none">
                {safeRole === "parent" ? "Family Wallet & Portal Launch" : "Dashboard Launch & Setup"}
              </p>
            </div>
          ) : (
            <div className="flex items-center gap-4">
              <span className="inline-flex items-center px-3 py-1 rounded-full bg-[#EAF5FF] border border-[#C4E7FF] text-[#00658C] text-[11px] font-bold tracking-wider uppercase">
                STEP {boundedStep} OF 4
              </span>
              <div className="w-36 h-2 bg-[#D2ECFF] rounded-full overflow-hidden">
                <div
                  className="h-full bg-[#01B0F1] rounded-full transition-all duration-500"
                  style={{ width: `${stepPercentage}%` }}
                />
              </div>
              <span className="text-xs font-semibold text-slate-600">
                {stepPercentage}% Completed
              </span>
            </div>
          )}

          {/* Right: Global Actions (Help + Save & Exit) */}
          <div className="flex items-center gap-3">
            <a
              href={supportHref}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold text-slate-600 hover:text-slate-900 hover:bg-slate-100 transition-colors font-josefin"
            >
              <FaQuestionCircle className="w-3.5 h-3.5 text-[#00658C]" />
              <span>Help</span>
            </a>

            <button
              type="button"
              onClick={handleDefaultSaveAndExit}
              className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-bold bg-white border border-slate-200 text-[#001E2D] hover:bg-slate-50 hover:border-slate-300 transition-all shadow-xs font-josefin cursor-pointer"
            >
              <FaSignOutAlt className="w-3 h-3 text-slate-500" />
              <span>Save &amp; Exit</span>
            </button>
          </div>
        </div>

        {/* Main Content Area */}
        <div className="flex-1 px-4 sm:px-6 md:px-10 lg:px-12 py-7 lg:py-9 max-w-5xl w-full mx-auto flex flex-col">
          {children}
        </div>
      </main>
    </div>
  );
};

export default OnboardingLayout;