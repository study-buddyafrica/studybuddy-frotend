'use client';
import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { GraduationCap, School, Users } from 'lucide-react';
import { verifyFirebaseLogin } from '@/lib/authHelpers';
import { authStorage } from '@/lib/authStorage';
import { authService } from '@/services/authService';
import { getDashboardPath, isOnboardingComplete, readStoredUser } from '@/utils/onboardingRoutes';

export default function RoleSelection() {
  const router = useRouter();
  const [isCheckingAuth, setIsCheckingAuth] = useState(true);
  const [canRender, setCanRender] = useState(false);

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
      const hasPendingRegistration =
        typeof window !== 'undefined' &&
        (Boolean(sessionStorage.getItem('pendingRegistration')) ||
          Boolean(sessionStorage.getItem('pendingGoogleAuth')));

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
      }

      if (isMounted) {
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

  const handleRoleSelect = async (role: 'student' | 'teacher' | 'parent') => {
    setSubmitError('');
    if (typeof window !== 'undefined') {
      localStorage.setItem('selectedRole', role);
      const pendingGoogleRaw = sessionStorage.getItem('pendingGoogleAuth');
      if (pendingGoogleRaw) {
        try {
          setSubmittingRole(role);
          const pendingGoogle = JSON.parse(pendingGoogleRaw);
          const fbResult = await verifyFirebaseLogin(pendingGoogle.idToken, role);
          if (fbResult.error || !fbResult.access) {
            setSubmitError(fbResult.error || 'Failed to complete Google role selection.');
            setSubmittingRole(null);
            return;
          }
          authStorage.setTokens(fbResult.access, fbResult.refresh || null);
          if (fbResult.user) {
            authStorage.setUserInfo(fbResult.user);
          }
          sessionStorage.removeItem('pendingGoogleAuth');
          router.push(`/onboarding/${role}?step=2`);
          return;
        } catch {
          setSubmitError('Failed to complete Google role selection.');
          setSubmittingRole(null);
          return;
        }
      }
    }

    router.push(`/onboarding/${role}?step=2`);
  };

  if (isCheckingAuth) {
    return (
      <div className="flex items-center justify-center min-h-[calc(100vh-5rem)] bg-slate-50 font-josefin text-gray-500">
        Checking session...
      </div>
    );
  }

  if (!canRender) {
    return null;
  }

  return (
    <div className="flex items-center justify-center min-h-[calc(100vh-5rem)] bg-slate-50 py-12 px-4 sm:px-6 lg:px-8 font-josefin">
      <div className="w-full max-w-md bg-white rounded-2xl shadow-xl border border-slate-100 p-8">
        <h1 className="text-2xl font-bold font-lilita text-center text-[#015575] mb-2">
          Choose Your Role
        </h1>
        <p className="text-center text-slate-500 text-sm mb-8">
          Select how you want to experience StudyBuddy
        </p>

        {submitError && (
          <div className="mb-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-xs font-medium text-red-700">
            {submitError}
          </div>
        )}

        <div className="space-y-3.5">
          <button
            type="button"
            disabled={Boolean(submittingRole)}
            onClick={() => handleRoleSelect('student')}
            className="w-full flex items-center justify-between p-4 border border-slate-200 rounded-xl hover:border-blue-500 hover:bg-blue-50/50 transition-all duration-200 group text-left"
          >
            <div className="flex items-center gap-3.5">
              <div className="w-10 h-10 rounded-lg bg-blue-100 text-[#015575] flex items-center justify-center font-bold">
                <GraduationCap className="w-5 h-5" />
              </div>
              <div>
                <h2 className="font-semibold text-slate-900 group-hover:text-blue-600 transition-colors">Student</h2>
                <p className="text-xs text-slate-500">Learn with interactive lessons and live classes</p>
              </div>
            </div>
          </button>

          <button
            type="button"
            onClick={() => handleRoleSelect('teacher')}
            className="w-full flex items-center justify-between p-4 border border-slate-200 rounded-xl hover:border-indigo-500 hover:bg-indigo-50/50 transition-all duration-200 group text-left"
          >
            <div className="flex items-center gap-3.5">
              <div className="w-10 h-10 rounded-lg bg-indigo-100 text-indigo-700 flex items-center justify-center font-bold">
                <School className="w-5 h-5" />
              </div>
              <div>
                <h2 className="font-semibold text-slate-900 group-hover:text-indigo-600 transition-colors">Teacher</h2>
                <p className="text-xs text-slate-500">Teach, schedule sessions, and mentor learners</p>
              </div>
            </div>
          </button>

          <button
            type="button"
            onClick={() => handleRoleSelect('parent')}
            className="w-full flex items-center justify-between p-4 border border-slate-200 rounded-xl hover:border-amber-500 hover:bg-amber-50/50 transition-all duration-200 group text-left"
          >
            <div className="flex items-center gap-3.5">
              <div className="w-10 h-10 rounded-lg bg-amber-100 text-amber-700 flex items-center justify-center font-bold">
                <Users className="w-5 h-5" />
              </div>
              <div>
                <h2 className="font-semibold text-slate-900 group-hover:text-amber-600 transition-colors">Parent</h2>
                <p className="text-xs text-slate-500">Track learner progress and manage subscriptions</p>
              </div>
            </div>
          </button>
        </div>
      </div>
    </div>
  );
}
