import React, { Suspense } from "react";
import OnboardingClient from "./OnboardingClient";

export function generateStaticParams() {
  return [
    { role: "student" },
    { role: "teacher" },
    { role: "parent" },
  ];
}

async function OnboardingRoleContent({
  params,
}: {
  params: Promise<{ role: string }>;
}) {
  const { role } = await params;
  return <OnboardingClient initialRole={role} />;
}

export default function OnboardingRolePage({
  params,
}: {
  params: Promise<{ role: string }>;
}) {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen flex items-center justify-center bg-[#F5FAFF] font-josefin text-gray-500">
          Loading onboarding experience...
        </div>
      }
    >
      <OnboardingRoleContent params={params} />
    </Suspense>
  );
}