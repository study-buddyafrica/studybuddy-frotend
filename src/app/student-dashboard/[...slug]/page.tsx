"use client";

import React from "react";
import { ProtectedRoute } from "@/components/auth/ProtectedRoute";
// @ts-expect-error legacy JSX component
import StudentDashboard from "@/components/StudentDashboard";

export default function StudentDashboardCatchAll() {
  return (
    <ProtectedRoute requiredRole="student">
      <StudentDashboard />
    </ProtectedRoute>
  );
}
