"use client";

import React, { Suspense } from "react";
import { useParams } from "next/navigation";
import { ProtectedRoute } from "@/components/auth/ProtectedRoute";
import StudentWorkspace, {
  sectionFromSlug,
} from "@/features/students/workspace/StudentWorkspace";

function StudentDashboardCatchAllContent() {
  const params = useParams<{ slug?: string[] | string }>();
  const section = sectionFromSlug(params?.slug);

  return (
    <ProtectedRoute requiredRole="student">
      <StudentWorkspace section={section} />
    </ProtectedRoute>
  );
}

export default function StudentDashboardCatchAll() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-[#F5FAFF]">
          <div className="h-10 w-10 animate-spin rounded-full border-b-2 border-t-2 border-[#01B0F1]" />
        </div>
      }
    >
      <StudentDashboardCatchAllContent />
    </Suspense>
  );
}
