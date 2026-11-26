"use client";

import React from "react";
import MainLayout from "@/components/layouts/MainLayout";
// @ts-expect-error legacy JS component
import TestimonialsPage from "@/legacy-pages/TestimonialsPage";

export default function TestimonialsRoute() {
  return (
    <MainLayout>
      <TestimonialsPage />
    </MainLayout>
  );
}
