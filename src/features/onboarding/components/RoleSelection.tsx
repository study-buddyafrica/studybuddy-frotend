'use client';
import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import { ArrowRight, Check, CheckCircle2, GraduationCap, School, Users } from 'lucide-react';
import { FcGoogle } from 'react-icons/fc';
import { authSessionState } from '@/lib/authFlowUtils';
import { authStorage } from '@/lib/authStorage';
import { authService } from '@/services/authService';
import { getDashboardPath, getOnboardingPath, isOnboardingComplete, readStoredUser } from '@/utils/onboardingRoutes';

type SelectableRole = 'student' | 'teacher' | 'parent';

const ROLE_CARDS: Array<{
  id: SelectableRole;
  title: string;
  description: string;
  highlights: string[];
  icon: React.ComponentType<{ className?: string }>;
}> = [
  {
    id: 'student',
    title: 'Student',
    description: 'Learn with 1-on-1 verified tutors, interactive whiteboards & recorded lessons.',
    highlights: [
      'CBC, KCSE, IGCSE & University support',
      'Live Excalidraw whiteboard & recordings',
      'Personalized AI study plans',
    ],
    icon: GraduationCap,
  },
  {
    id: 'teacher',
    title: 'Teacher',
    description: 'Teach African learners online, manage your schedule, and earn 70% per session.',
    highlights: [
      'TSC & credential verification',
      'Interactive classroom & whiteboard',
      'Weekly M-Pesa payouts',
    ],
    icon: School,
  },
  {
    id: 'parent',
    title: 'Parent',
    description: "Monitor your child's learning progress, attendance, and weekly study reports.",
    highlights: [
      'Link student accounts easily',
      'Weekly WhatsApp & email summaries',
      'M-Pesa spend controls',
    ],
    icon: Users,
  },
];

export default function RoleSelection() {
  const router = useRouter();
  const [isCheckingAuth, setIsCheckingAuth] = useState(true);
  const [canRender, setCanRender] = useState(false);
  const [selectedRole, setSelectedRole] = useState<SelectableRole>('student');
  const [googleEmail, setGoogleEmail] = useState<string>('');
  const [isGooglePending, setIsGooglePending] = useState(false);

  useEffect(() => {
    let isMounted = true;

    const verifyAccess = async () => {
      if (!authStorage.isAuthenticated() && authStorage.getRefreshToken()) {
        try {
          await authService.refreshToken();
        } catch {
          // Silent refresh failed; fallback to pendingRegistration check
        }
      }

      const isAuthenticated = authStorage.isAuthenticated();
      const pendingReg = authSessionState.getPendingRegistration();
      const pendingGoogle = authSessionState.getPendingGoogleAuth();
      const hasPendingRegistration = Boolean(pendingReg) || Boolean(pendingGoogle);

      if (!isAuthenticated && !hasPendingRegistration) {
        router.replace('/signup');
        if (isMounted) {
          setCanRender(false);
          setIsCheckingAuth(false);
        }
        return;
      }

      if (isAuthenticated) {
        const user = authStorage.getUserInfo() || readStoredUser();
        if (user && isOnboardingComplete(user)) {
          router.replace(getDashboardPath(user.role));
          if (isMounted) {
            setCanRender(false);
            setIsCheckingAuth(false);
          }
          return;
        }
        if (isMounted && user?.email) {
          setGoogleEmail(user.email);
        }
      }

      if (isMounted) {
        if (pendingGoogle?.email) {
          setGoogleEmail(pendingGoogle.email);
          setIsGooglePending(true);
        } else if (pendingReg?.email) {
          setGoogleEmail(pendingReg.email);
        }
        setCanRender(true);
        setIsCheckingAuth(false);
      }
    };

    verifyAccess();

    return () => {
      isMounted = false;
    };
  }, [router]);

  const [submitError, setSubmitError] = useState('');
  const [submittingRole, setSubmittingRole] = useState<string | null>(null);

  const handleRoleSelect = async (role: SelectableRole) => {
    setSubmitError('');
    if (typeof window !== 'undefined') {
      localStorage.setItem('selectedRole', role);
      const pendingGoogle = authSessionState.getPendingGoogleAuth();
      if (pendingGoogle?.idToken) {
        try {
          setSubmittingRole(role);
          const result = await authService.completeGoogleRoleSelection(
            pendingGoogle.idToken,
            role,
          );
          if (!result.ok) {
            setSubmitError(result.error || 'Failed to complete Google role selection.');
            setSubmittingRole(null);
            return;
          }
          authSessionState.clearPendingGoogleAuth();
          router.push(getOnboardingPath(role, 2));
          return;
        } catch {
          setSubmitError('Failed to complete Google role selection.');
          setSubmittingRole(null);
          return;
        }
      }
    }

    router.push(getOnboardingPath(role, 2));
  };

  const handleSwitchAccount = () => {
    authSessionState.clearPendingGoogleAuth();
    authSessionState.clearPendingRegistration();
    router.push('/login');
  };

  if (isCheckingAuth) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-[#F5FAFF] font-josefin text-gray-500">
        Checking session...
      </div>
    );
  }

  if (!canRender) {
    return null;
  }

  const activeRoleTitle = ROLE_CARDS.find((r) => r.id === selectedRole)?.title || 'Student';

  return (
    <div className="min-h-screen flex flex-col bg-[#F5FAFF] text-[#001E2D] font-josefin antialiased">
      {/* Clean Top NavBar */}
      <header className="w-full bg-[#F5FAFF] border-b border-[#C0C7CE]/30">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6 py-4 flex flex-wrap items-center justify-between gap-3">
          <Link href="/" className="inline-flex items-center gap-2.5 transition-opacity hover:opacity-90">
            <div className="rounded-xl bg-[#015575] p-1.5 shadow-sm">
              <Image
                src="/images/logo.png"
                alt="StudyBuddy Africa Logo"
                width={110}
                height={32}
                className="h-7 w-auto object-contain"
                priority
              />
            </div>
          </Link>

          {googleEmail && (
            <div className="bg-white border border-[#C0C7CE]/50 rounded-full px-3.5 py-1.5 shadow-xs flex items-center gap-2.5 text-xs sm:text-sm">
              <span className="w-5 h-5 rounded-full bg-[#EAF5FF] flex items-center justify-center shrink-0">
                <FcGoogle className="w-3.5 h-3.5" />
              </span>
              <span className="font-medium text-[#001E2D] truncate max-w-[180px] sm:max-w-none">
                {googleEmail}
              </span>
              {isGooglePending && (
                <>
                  <span className="text-[#40484D] hidden sm:inline">•</span>
                  <span className="font-semibold text-[#00658C] hidden sm:inline">Verified via Google</span>
                </>
              )}
              <CheckCircle2 className="w-4 h-4 text-[#00658C] shrink-0" />
            </div>
          )}
        </div>
      </header>

      {/* Main Centered Content */}
      <main className="flex-1 flex flex-col items-center justify-center px-4 sm:px-6 py-10 sm:py-16">
        <div className="w-full max-w-[1024px] mx-auto space-y-10">
          {/* Centered Header */}
          <div className="max-w-[672px] mx-auto text-center space-y-3">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#DEF0FF] text-[#015575] text-xs font-bold tracking-wider uppercase">
              <span className="w-1.5 h-1.5 rounded-full bg-[#2ABCFE]" />
              <span>ONE LAST STEP</span>
            </div>
            <h1 className="font-lilita text-3xl sm:text-4xl text-[#001E2D] tracking-tight">
              How will you use StudyBuddy Africa?
            </h1>
            <p className="text-base sm:text-lg text-[#40484D] leading-relaxed">
              Select your account role to personalize your onboarding and dashboard.
            </p>
          </div>

          {submitError && (
            <div className="max-w-xl mx-auto rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-xs font-medium text-red-700 text-center">
              {submitError}
            </div>
          )}

          {/* 3 Side-by-Side Selectable Role Cards */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {ROLE_CARDS.map((card) => {
              const Icon = card.icon;
              const isSelected = selectedRole === card.id;
              return (
                <button
                  key={card.id}
                  type="button"
                  disabled={Boolean(submittingRole)}
                  onClick={() => setSelectedRole(card.id)}
                  className={`relative rounded-xl p-7 text-left transition-all flex flex-col justify-between cursor-pointer disabled:opacity-60 ${
                    isSelected
                      ? 'bg-[#EAF5FF] border-2 border-[#015575] shadow-md'
                      : 'bg-white border border-[#C0C7CE]/60 hover:border-[#01B0F1] shadow-xs'
                  }`}
                >
                  <div>
                    <div className="flex items-center justify-between mb-5">
                      <div
                        className={`w-12 h-12 rounded-xl flex items-center justify-center transition-colors ${
                          isSelected
                            ? 'bg-[#015575] text-white'
                            : 'bg-[#EAF5FF] text-[#015575]'
                        }`}
                      >
                        <Icon className="w-6 h-6" />
                      </div>
                      {isSelected && (
                        <span className="w-6 h-6 rounded-full bg-[#015575] text-white flex items-center justify-center">
                          <Check className="w-3.5 h-3.5" />
                        </span>
                      )}
                    </div>

                    <h2 className="font-lilita text-xl text-[#001E2D] mb-2">
                      {card.title}
                    </h2>
                    <p className="text-sm text-[#40484D] leading-relaxed mb-5">
                      {card.description}
                    </p>
                  </div>

                  <ul className="space-y-2.5 pt-4 border-t border-[#C0C7CE]/30">
                    {card.highlights.map((item) => (
                      <li key={item} className="flex items-start gap-2.5 text-sm text-[#001E2D]">
                        <Check className="w-4 h-4 text-[#00658C] shrink-0 mt-0.5" />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </button>
              );
            })}
          </div>

          {/* Primary CTA + Switch Account */}
          <div className="flex flex-col items-center gap-4 pt-2">
            <button
              type="button"
              disabled={Boolean(submittingRole)}
              onClick={() => handleRoleSelect(selectedRole)}
              className="w-full sm:w-auto min-w-[260px] px-8 py-3.5 rounded-xl font-lilita text-base tracking-wide text-white bg-gradient-to-r from-[#01B0F1] to-[#015575] hover:from-[#019ed9] hover:to-[#01425c] transition-all shadow-md shadow-[#015575]/20 disabled:opacity-60 flex items-center justify-center gap-2 cursor-pointer"
            >
              <span>
                {submittingRole
                  ? `Continuing as ${activeRoleTitle}...`
                  : `Continue as ${activeRoleTitle}`}
              </span>
              <ArrowRight className="w-4 h-4" />
            </button>

            <button
              type="button"
              onClick={handleSwitchAccount}
              className="text-sm font-medium text-[#40484D] hover:text-[#015575] transition-colors cursor-pointer"
            >
              Switch Google account
            </button>
          </div>
        </div>
      </main>
    </div>
  );
}
