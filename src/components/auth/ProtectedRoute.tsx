"use client";

import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import "@/lib/axiosClient";
import { authStorage } from "@/lib/authStorage";
import { authService } from "@/services/authService";
import {
  getDashboardPath,
  getPostAuthRedirect,
  isOnboardingComplete,
  readStoredUser,
} from "@/utils/onboardingRoutes";

interface ProtectedRouteProps {
  children: React.ReactNode;
  requiredRole?: string;
}

export function ProtectedRoute({ children, requiredRole }: ProtectedRouteProps) {
  const router = useRouter();
  const [isAuthorized, setIsAuthorized] = useState<boolean | null>(null);

  useEffect(() => {
    let isMounted = true;

    const verifyAuth = async () => {
      if (typeof window === "undefined") return;

      if (!authStorage.isAuthenticated() && authStorage.getRefreshToken()) {
        try {
          await authService.refreshToken();
        } catch (err) {
          console.warn("Startup session hydration failed:", err);
        }
      }

      if (!authStorage.isAuthenticated()) {
        router.replace("/login");
        if (isMounted) setIsAuthorized(false);
        return;
      }

      const user = authStorage.getUserInfo() || readStoredUser();
      if (!user) {
        router.replace("/login");
        if (isMounted) setIsAuthorized(false);
        return;
      }

      if (!isOnboardingComplete(user)) {
        router.replace(getPostAuthRedirect(user));
        if (isMounted) setIsAuthorized(false);
        return;
      }

      const userRole = String(user.role || "").toLowerCase();
      if (requiredRole && userRole !== requiredRole.toLowerCase()) {
        if (user.is_superuser === true || userRole === "admin") {
          router.replace("/admin/dashboard");
        } else {
          router.replace(getDashboardPath(user.role));
        }
        if (isMounted) setIsAuthorized(false);
        return;
      }

      if (isMounted) setIsAuthorized(true);
    };

    verifyAuth();

    return () => {
      isMounted = false;
    };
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
