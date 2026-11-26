"use client";

import React from "react";
import MainLayout from "@/components/layouts/MainLayout";
// @ts-expect-error legacy JS component
import RoleSelection from "@/components/RoleSelection";

export default function RoleSelectionRoute() {
  return (
    <MainLayout>
      <RoleSelection />
    </MainLayout>
  );
}
