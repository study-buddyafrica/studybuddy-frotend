"use client";

import React from "react";
import MainLayout from "@/components/layouts/MainLayout";
// @ts-expect-error legacy JS component
import ChildrenSafetyGuidelines from "@/legacy-pages/Children-Safety-Guidelines";

export default function ChildrenSafetyGuidelinesRoute() {
  return (
    <MainLayout>
      <ChildrenSafetyGuidelines />
    </MainLayout>
  );
}
