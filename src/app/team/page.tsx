"use client";

import React from "react";
import MainLayout from "@/components/layouts/MainLayout";
// @ts-expect-error legacy JS component
import TeamPage from "@/legacy-pages/TeamPage";

export default function TeamRoute() {
  return (
    <MainLayout>
      <TeamPage />
    </MainLayout>
  );
}
