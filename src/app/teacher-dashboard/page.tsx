"use client";

import React from "react";
import { ProtectedRoute } from "@/components/auth/ProtectedRoute";
import TeacherWorkspace from "@/features/teachers/workspace/TeacherWorkspace";

export default function TeacherDashboardPage() {
  return (
    <ProtectedRoute requiredRole="teacher">
      <TeacherWorkspace section="overview" />
    </ProtectedRoute>
  );
}
