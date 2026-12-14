"use client";

import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import "@/lib/axiosClient";
import { authStorage } from "@/lib/authStorage";
import { authService } from "../../services/authService";

export default function AdminProtectedRoute({
  children,
}: {
  children: React.ReactNode;
}) {
  const router = useRouter();
  const [authorized, setAuthorized] = useState(false);
  const [isHydrating, setIsHydrating] = useState(true);

  useEffect(() => {
    let isMounted = true;

    const verifyAdmin = async () => {
      if (authStorage.getRefreshToken() && !authStorage.getAccessToken()) {
        try {
          await authService.refreshToken();
        } catch (err) {
          console.warn("Startup session hydration failed:", err);
        }
      }

      if (!authStorage.isAuthenticated()) {
        router.replace("/login");
        return;
      }

      const userInfoStr = localStorage.getItem("userInfo");
      if (userInfoStr) {
        try {
          const user = JSON.parse(userInfoStr);
          if (user.is_superuser === true || user.role === "admin") {
            if (isMounted) {
              setAuthorized(true);
              setIsHydrating(false);
            }
            return;
          }

          // Non-admin redirect by role
          const role = user.role;
          if (role === "teacher") {
            router.replace("/teacher-dashboard");
            return;
          }
          if (role === "student") {
            router.replace("/student-dashboard/home");
            return;
          }
          if (role === "parent") {
            router.replace("/parent-dashboard/home");
            return;
          }
          router.replace("/login");
          return;
        } catch (e) {
          console.error("Error parsing userInfo in AdminProtectedRoute:", e);
          router.replace("/login");
          return;
        }
      } else {
        router.replace("/login");
        return;
      }
    };

    verifyAdmin();

    return () => {
      isMounted = false;
    };
  }, [router]);

  if (isHydrating || !authorized) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#013349]">
        <div className="flex flex-col items-center justify-center space-y-4 font-josefin text-blue-200">
          <div className="h-12 w-12 animate-spin rounded-full border-4 border-[#01B0F1] border-t-transparent" />
          <p className="animate-pulse text-sm font-semibold">Verifying administrator credentials...</p>
        </div>
      </div>
    );
  }

  return <>{children}</>;
}
