'use client';
import React, { Suspense, useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import "@/lib/axiosClient";
import { authStorage } from "@/lib/authStorage";
import { authService } from "@/services/authService";
import OnboardingWizard from "@/features/onboarding/components/OnboardingWizard";
import {
  getDashboardPath,
  isOnboardingComplete,
  normalizeRole,
  readStoredUser,
} from "@/utils/onboardingRoutes";

function OnboardingInner({ initialRole }: { initialRole: string }) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const queryRole = searchParams.get("role");
  const _effectiveRole = normalizeRole(queryRole || initialRole);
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
        typeof window !== "undefined" &&
        Boolean(sessionStorage.getItem("pendingRegistration"));

      if (!isAuthenticated && !hasPendingRegistration) {
        router.replace("/signup");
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

  if (isCheckingAuth) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50 font-josefin text-gray-500">
        Loading onboarding experience...
      </div>
    );
  }

  if (!canRender) {
    return null;
  }

  // OnboardingWizard reads role from URL path/params
  return <OnboardingWizard />;
}

export default function OnboardingClient({ initialRole }: { initialRole: string }) {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen flex items-center justify-center bg-slate-50 font-josefin text-gray-500">
          Loading onboarding experience...
        </div>
      }
    >
      <OnboardingInner initialRole={initialRole} />
    </Suspense>
  );
}
