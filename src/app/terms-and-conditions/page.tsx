"use client";

import React from "react";
import MainLayout from "@/components/layouts/MainLayout";
// @ts-expect-error legacy JS component
import TermsAndConditions from "@/legacy-pages/Terms-and-Conditions";

export default function TermsAndConditionsRoute() {
  return (
    <MainLayout>
      <TermsAndConditions />
    </MainLayout>
  );
}
