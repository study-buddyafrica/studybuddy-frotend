"use client";

import React from "react";
import MainLayout from "@/components/layouts/MainLayout";
// @ts-expect-error legacy JS component
import Blog from "@/legacy-pages/Blog";

export default function BlogRoute() {
  return (
    <MainLayout>
      <Blog />
    </MainLayout>
  );
}
