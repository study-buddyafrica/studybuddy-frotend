"use client";

import React from "react";
import { ProtectedRoute } from "@/components/auth/ProtectedRoute";
import StudentDashboard from "@/components/StudentDashboard";

export default function StudentDashboardPage() {
  return (
    <ProtectedRoute requiredRole="student">
      <StudentDashboard />
    </ProtectedRoute>
  );
}
