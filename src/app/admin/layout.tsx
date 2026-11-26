"use client";

import React from "react";
import { AdminProtectedRoute } from "@/components/auth/AdminProtectedRoute";
// @ts-expect-error legacy JSX component
import AdminLayout from "@/components/layout/AdminLayout";

export default function AdminAppLayout({ children }: { children: React.ReactNode }) {
  return (
    <AdminProtectedRoute>
      <AdminLayout>
        {children}
      </AdminLayout>
    </AdminProtectedRoute>
  );
}
