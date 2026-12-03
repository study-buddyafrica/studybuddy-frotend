import React from "react";
import OnboardingClient from "./OnboardingClient";

export function generateStaticParams() {
  return [
    { role: "student" },
    { role: "teacher" },
    { role: "parent" },
  ];
}

export default async function OnboardingRolePage({
  params,
}: {
  params: Promise<{ role: string }>;
}) {
  const { role } = await params;
  return <OnboardingClient initialRole={role} />;
}
