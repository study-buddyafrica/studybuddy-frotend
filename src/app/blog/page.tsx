"use client";

import React from "react";
import MainLayout from "@/components/layouts/MainLayout";
import BlogPage from "@/components/pages/BlogPage";

export default function BlogRoute() {
  return (
    <MainLayout>
      <BlogPage />
    </MainLayout>
  );
}
