"use client";

import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

interface ProtectedRouteProps {
  children: React.ReactNode;
  requiredRole?: string;
}

export function ProtectedRoute({ children, requiredRole }: ProtectedRouteProps) {
  const router = useRouter();
  const [isAuthorized, setIsAuthorized] = useState<boolean | null>(null);

  useEffect(() => {
    if (typeof window === "undefined") return;

    const token = localStorage.getItem("access_token");
    const role = localStorage.getItem("role");

    if (!token) {
      router.replace("/login");
      setIsAuthorized(false);
      return;
    }

    if (requiredRole && role !== requiredRole) {
      // Role mismatch redirect to appropriate home or login
      if (role === "student") {
        router.replace("/student-dashboard/home");
      } else if (role === "teacher") {
        router.replace("/teacher-dashboard/home");
      } else if (role === "parent") {
        router.replace("/parent-dashboard/home");
      } else if (role === "admin") {
        router.replace("/admin/dashboard");
      } else {
        router.replace("/login");
      }
      setIsAuthorized(false);
      return;
    }

    setIsAuthorized(true);
  }, [router, requiredRole]);

  if (isAuthorized === null) {
    return (
      <div style={{ minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center" }}>
        <div className="spinner-border text-primary" role="status">
          <span className="visually-hidden">Loading...</span>
        </div>
      </div>
    );
  }

  if (!isAuthorized) {
    return null;
  }

  return <>{children}</>;
}

export function AdminProtectedRoute({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const [isAuthorized, setIsAuthorized] = useState<boolean | null>(null);

  useEffect(() => {
    if (typeof window === "undefined") return;

    const token = localStorage.getItem("access_token");
    const role = localStorage.getItem("role");
    const isSuperuser = localStorage.getItem("is_superuser") === "true";

    if (!token) {
      router.replace("/login");
      setIsAuthorized(false);
      return;
    }

    if (role !== "admin" && !isSuperuser) {
      router.replace("/login");
      setIsAuthorized(false);
      return;
    }

    setIsAuthorized(true);
  }, [router]);

  if (isAuthorized === null) {
    return (
      <div style={{ minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center" }}>
        <div className="spinner-border text-primary" role="status">
          <span className="visually-hidden">Loading...</span>
        </div>
      </div>
    );
  }

  if (!isAuthorized) {
    return null;
  }

  return <>{children}</>;
}
