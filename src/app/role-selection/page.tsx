"use client";

import React from "react";
import MainLayout from "@/components/layout/MainLayout";
import RoleSelection from "@/features/onboarding/components/RoleSelection";

export default function RoleSelectionRoute() {
  return (
    <MainLayout>
      <RoleSelection />
    </MainLayout>
  );
}
