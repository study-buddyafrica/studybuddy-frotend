"use client";

import React from "react";
import MainLayout from "@/components/layouts/MainLayout";
// @ts-expect-error legacy JS component
import CookiesPolicy from "@/legacy-pages/CookiesPolicy";

export default function CookiesPolicyRoute() {
  return (
    <MainLayout>
      <CookiesPolicy />
    </MainLayout>
  );
}
