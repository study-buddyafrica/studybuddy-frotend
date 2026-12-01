"use client";

import React from "react";
import { ProtectedRoute } from "@/components/auth/ProtectedRoute";
import StudentDashboard from "@/features/students/components/StudentDashboard";

export default function StudentDashboardCatchAll() {
  return (
    <ProtectedRoute requiredRole="student">
      <StudentDashboard />
    </ProtectedRoute>
  );
}
