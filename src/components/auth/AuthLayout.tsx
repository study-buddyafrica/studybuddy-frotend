'use client';
import React from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import {
  FaCheck,
  FaUser,
  FaGraduationCap,
  FaEnvelope,
  FaRocket,
  FaArrowLeft,
} from "react-icons/fa";

const ONBOARDING_STEPS = [
  {
    number: 1,
    title: "Account Info",
    description: "Name, email & secure password",
    icon: FaUser,
  },
  {
    number: 2,
    title: "Role & Curriculum",
    description: "Learner, educator, or parent tracks",
    icon: FaGraduationCap,
  },
  {
    number: 3,
    title: "Email Verification",
    description: "Confirm identity with 6-digit OTP",
    icon: FaEnvelope,
  },
  {
    number: 4,
    title: "Welcome to Dashboard",
    description: "Instant access to personalized learning",
    icon: FaRocket,
  },
];

export interface AuthLayoutProps {
  children: React.ReactNode;
  mode?: "login" | "signup" | "verify" | "onboarding";
  activeStep?: number;
  onStepClick?: ((step: number) => void) | null;
  title?: string;
  subtitle?: string;
}

const AuthLayout = ({
  children,
  mode = "login",
  activeStep = 1,
  onStepClick = null,
  title,
  subtitle,
}: AuthLayoutProps) => {
  const router = useRouter();
  const isLoginMode = mode === "login";
  const isSignupMode = mode === "signup";
  const isSimpleHero = isLoginMode || isSignupMode;
  const isStepperMode = !isSimpleHero;
  const currentStep = Math.max(1, Math.min(4, Number(activeStep) || 1));

  const handleBack = () => {
    if (typeof window !== "undefined" && window.history.length > 1) {
      router.back();
    } else {
      router.push("/");
    }
  };

  return (
    <div className="flex min-h-screen w-full flex-col bg-slate-50 text-slate-800 antialiased selection:bg-[#01B0F1]/20 selection:text-[#015575] md:flex-row">
      {/* Mobile Top Brand Banner (md:hidden) */}
      <header className="sticky top-0 z-30 bg-gradient-to-r from-[#015575] via-[#01425c] to-[#01B0F1] px-5 py-4 text-white shadow-md md:hidden">
        <div className="flex items-center justify-between gap-3">
          <button
            type="button"
            onClick={handleBack}
            className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-white/10 px-3 py-1.5 font-josefin text-xs font-medium text-white ring-1 ring-white/25 backdrop-blur-sm transition hover:bg-white/20"
          >
            <FaArrowLeft className="text-[10px]" />
            Back
          </button>

          <Link
            href="/"
            className="flex items-center gap-2 transition-opacity hover:opacity-90"
            aria-label="StudyBuddy Africa Home"
          >
            <div className="rounded-xl border border-white/20 bg-white/10 px-3 py-1.5 backdrop-blur-md">
              <Image
                src="/images/logo.png"
                alt="StudyBuddy Africa Logo"
                width={120}
                height={32}
                className="h-8 w-auto object-contain"
                priority
              />
            </div>
          </Link>
        </div>
      </header>

      {/* Left Brand Panel (Desktop) */}
      <aside className="relative hidden md:flex md:w-[45%] lg:w-[42%] flex-col justify-between overflow-hidden bg-gradient-to-br from-[#015575] via-[#01425c] to-[#01B0F1] p-8 lg:p-12 text-white shadow-2xl">
        <div className="pointer-events-none absolute -top-32 -left-32 h-96 w-96 rounded-full bg-[#01B0F1]/20 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-32 -right-32 h-96 w-96 rounded-full bg-[#015575]/40 blur-3xl" />

        {/* Header / Brand */}
        <div className="relative z-10">
          {isSimpleHero ? (
            <div className="flex items-center justify-between gap-4">
              <Link
                href="/"
                className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-4 py-2 font-josefin text-xs font-medium text-white backdrop-blur-sm transition hover:bg-white/20"
              >
                <FaArrowLeft className="text-[11px]" />
                Back To Home
              </Link>
              <Link
                href="/"
                className="inline-flex items-center transition-opacity hover:opacity-90"
                aria-label="StudyBuddy Africa Home"
              >
                <div className="rounded-xl border border-white/20 bg-white/10 px-3 py-1.5 backdrop-blur-md shadow-lg">
                  <Image
                    src="/images/logo.png"
                    alt="StudyBuddy Africa Logo"
                    width={132}
                    height={38}
                    className="h-9 w-auto object-contain"
                    priority
                  />
                </div>
              </Link>
            </div>
          ) : (
            <Link
              href="/"
              className="inline-flex items-center gap-3 transition-opacity hover:opacity-90"
              aria-label="StudyBuddy Africa Home"
            >
              <div className="rounded-2xl border border-white/20 bg-white/10 p-2.5 backdrop-blur-md shadow-lg">
                <Image
                  src="/images/logo.png"
                  alt="StudyBuddy Africa Logo"
                  width={140}
                  height={40}
                  className="h-10 w-auto object-contain"
                  priority
                />
              </div>
            </Link>
          )}
        </div>

        {/* Dynamic Left Content: Stepper or Social Proof Hero */}
        <div className="relative z-10 my-auto py-8">
          {isStepperMode ? (
            <div className="space-y-6">
              <div>
                <span className="inline-block rounded-full bg-[#01B0F1]/25 px-3 py-1 font-josefin text-xs font-semibold tracking-wider text-sky-200 uppercase ring-1 ring-sky-300/30">
                  Onboarding Progress
                </span>
                <h2 className="mt-3 font-lilita text-2xl lg:text-3xl text-white">
                  Let&apos;s set up your learning space
                </h2>
                <p className="mt-1 font-josefin text-sm text-slate-200/90">
                  Step {currentStep} of 4 • Takes less than 2 minutes
                </p>
              </div>

              <ol className="space-y-4 pt-2">
                {ONBOARDING_STEPS.map((step) => {
                  const isComplete = step.number < currentStep;
                  const isCurrent = step.number === currentStep;
                  const _isUpcoming = step.number > currentStep;
                  const StepIcon = step.icon;

                  return (
                    <li
                      key={step.number}
                      onClick={() => onStepClick && onStepClick(step.number)}
                      className={`group relative flex items-start gap-4 rounded-2xl p-3.5 transition-all ${
                        isCurrent
                          ? "bg-white/15 ring-1 ring-white/30 backdrop-blur-md shadow-lg"
                          : isComplete
                            ? "bg-white/5 hover:bg-white/10"
                            : "opacity-60"
                      } ${onStepClick ? "cursor-pointer" : ""}`}
                    >
                      <div
                        className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl font-lilita text-base transition-all ${
                          isComplete
                            ? "bg-emerald-400 text-slate-900 shadow-md shadow-emerald-900/30"
                            : isCurrent
                              ? "bg-[#01B0F1] text-white shadow-md shadow-cyan-900/40 ring-2 ring-white/50"
                              : "bg-white/10 text-white/70 ring-1 ring-white/20"
                        }`}
                      >
                        {isComplete ? (
                          <FaCheck className="h-4 w-4" />
                        ) : (
                          <StepIcon className="h-4 w-4" />
                        )}
                      </div>

                      <div className="min-w-0 flex-1 pt-0.5">
                        <div className="flex items-center gap-2">
                          <span className="font-josefin text-xs font-semibold uppercase tracking-wider text-sky-200/80">
                            Step {step.number}
                          </span>
                          {isComplete && (
                            <span className="text-[11px] font-medium text-emerald-300">
                              Completed
                            </span>
                          )}
                          {isCurrent && (
                            <span className="rounded-full bg-sky-400/30 px-2 py-0.5 text-[10px] font-semibold text-sky-100">
                              In progress
                            </span>
                          )}
                        </div>
                        <h3 className="font-lilita text-base text-white">
                          {step.title}
                        </h3>
                        <p className="font-josefin text-xs text-slate-200/80 leading-relaxed">
                          {step.description}
                        </p>
                      </div>
                    </li>
                  );
                })}
              </ol>
            </div>
          ) : isLoginMode ? (
            <div className="space-y-6">
              <div>
                <span className="inline-block rounded-full bg-[#01B0F1]/25 px-3.5 py-1 font-josefin text-xs font-semibold tracking-wider text-sky-200 uppercase ring-1 ring-sky-300/30">
                  Access Your Learning Hub
                </span>
                <h2 className="mt-4 font-lilita text-3xl lg:text-4xl leading-tight text-white drop-shadow-sm">
                  Welcome <span className="text-sky-300">Back!</span>
                </h2>
                <p className="mt-3 font-josefin text-base text-slate-200/90 leading-relaxed">
                  Pick up right where you left off. Your courses, study groups, and verified tutors are waiting.
                </p>
              </div>
            </div>
          ) : (
            <div className="space-y-8">
              <div>
                <span className="inline-block rounded-full bg-[#01B0F1]/25 px-3.5 py-1 font-josefin text-xs font-semibold tracking-wider text-sky-200 uppercase ring-1 ring-sky-300/30">
                  Africa&apos;s #1 Collaborative Study Hub
                </span>
                <h2 className="mt-4 font-lilita text-3xl lg:text-4xl leading-tight text-white drop-shadow-sm">
                  Start Your Journey to Better Grades
                </h2>
                <p className="mt-3 font-josefin text-base text-slate-200/90 leading-relaxed">
                  Join students, parents, and verified tutors across Kenya &amp; East Africa.
                </p>
              </div>

              <ul className="space-y-3">
                {[
                  "100% Verified Tutors",
                  "Interactive Whiteboard & Video",
                  "KCSE, CBC & IGCSE Aligned",
                ].map((item) => (
                  <li key={item} className="flex items-center gap-3 font-josefin text-sm text-slate-100">
                    <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#01B0F1]/25 text-sky-200 ring-1 ring-sky-300/30">
                      <FaCheck className="h-3 w-3" />
                    </span>
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>

        {/* Left Footer */}
        <div className="relative z-10 pt-4 border-t border-white/15 flex items-center justify-between font-josefin text-xs text-slate-200/80">
          <span>&copy; 2026 StudyBuddy Africa</span>
          <div className="flex items-center gap-4">
            <Link href="/privacy-policy" className="hover:text-white transition">
              Privacy
            </Link>
            <span>•</span>
            <Link href="/terms-and-conditions" className="hover:text-white transition">
              Terms
            </Link>
          </div>
        </div>
      </aside>

      {/* Right Content Area */}
      <main className="flex flex-1 flex-col justify-center px-4 py-8 sm:px-8 md:px-12 lg:px-16">
        <div className="mx-auto w-full max-w-xl">
          {(title || subtitle) && (
            <div className="mb-6 text-center md:text-left">
              {title && (
                <h1 className="font-lilita text-3xl sm:text-4xl text-[#015575]">
                  {title}
                </h1>
              )}
              {subtitle && (
                <p className="mt-1 font-josefin text-sm sm:text-base text-slate-600">
                  {subtitle}
                </p>
              )}
            </div>
          )}
          {children}
        </div>
      </main>
    </div>
  );
};

export default AuthLayout;
