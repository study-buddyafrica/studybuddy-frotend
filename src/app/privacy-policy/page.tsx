"use client";

import React from "react";
import MainLayout from "@/components/layouts/MainLayout";
// @ts-expect-error legacy JS component
import PrivacyPolicy from "@/legacy-pages/PrivacyPolicy";

export default function PrivacyPolicyRoute() {
  return (
    <MainLayout>
      <PrivacyPolicy />
    </MainLayout>
  );
}
