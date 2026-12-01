'use client';
import React, { Suspense } from "react";
import { useSearchParams } from "next/navigation";
import OnboardingWizard from "@/features/onboarding/components/OnboardingWizard";
import { normalizeRole } from "@/utils/onboardingRoutes";

function OnboardingInner({ initialRole }: { initialRole: string }) {
  const searchParams = useSearchParams();
  const queryRole = searchParams.get("role");
  const _effectiveRole = normalizeRole(queryRole || initialRole);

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
