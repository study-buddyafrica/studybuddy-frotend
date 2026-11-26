"use client";

import React from "react";
import { ProtectedRoute } from "@/components/auth/ProtectedRoute";
// @ts-expect-error legacy JS component
import ParentDashboard from "@/components/ParentDashboard";

export default function ParentDashboardHome() {
  return (
    <ProtectedRoute requiredRole="parent">
      <ParentDashboard />
    </ProtectedRoute>
  );
}
