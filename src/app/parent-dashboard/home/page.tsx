"use client";

import React from "react";
import { ProtectedRoute } from "@/components/auth/ProtectedRoute";
import ParentDashboard from "@/components/ParentDashboard";

export default function ParentDashboardHome() {
  return (
    <ProtectedRoute requiredRole="parent">
      <ParentDashboard />
    </ProtectedRoute>
  );
}
