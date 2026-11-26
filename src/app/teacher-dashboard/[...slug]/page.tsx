"use client";

import React from "react";
import { ProtectedRoute } from "@/components/auth/ProtectedRoute";
import TeacherDashboard from "@/components/TeacherDashboard";

export default function TeacherDashboardCatchAll() {
  return (
    <ProtectedRoute requiredRole="teacher">
      <TeacherDashboard />
    </ProtectedRoute>
  );
}
