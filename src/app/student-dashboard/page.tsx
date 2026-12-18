"use client";

import React from "react";
import { ProtectedRoute } from "@/components/auth/ProtectedRoute";
import StudentWorkspace from "@/features/students/workspace/StudentWorkspace";

export default function StudentDashboardPage() {
  return (
    <ProtectedRoute requiredRole="student">
      <StudentWorkspace section="overview" />
    </ProtectedRoute>
  );
}
