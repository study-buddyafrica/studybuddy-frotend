"use client";

import React from "react";
import { ProtectedRoute } from "@/components/auth/ProtectedRoute";
// @ts-expect-error legacy JS component
import TeacherDashboard from "@/components/TeacherDashboard";

export default function TeacherDashboardCatchAll() {
  return (
    <ProtectedRoute requiredRole="teacher">
      <TeacherDashboard />
    </ProtectedRoute>
  );
}
