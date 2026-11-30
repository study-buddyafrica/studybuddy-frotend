'use client';
import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { FaEnvelope, FaLock } from "react-icons/fa";
import { FcGoogle } from "react-icons/fc";
import { GoogleAuthProvider, signInWithPopup } from "firebase/auth";
import { jwtDecode } from "jwt-decode";
import { checkUser, FHOST } from "@/components/constants/Functions";
import { firebaseAuth } from "@/firebaseConfig";
import { authStorage } from "@/services/authStorage";
import { getPostAuthRedirect, StoredUser } from "@/utils/onboardingRoutes";
import {
  AuthLayout,
  AuthInput,
  AuthPasswordInput,
  AuthAlert,
  authLinkClass,
} from "@/components/auth";

interface DecodedToken {
  is_superuser?: boolean | string | number;
  role?: string;
  [key: string]: any;
}

const getUserFromToken = (accessToken: string): StoredUser | null => {
  try {
    const decoded = jwtDecode<DecodedToken>(accessToken);
    const rawIsSuperUser = decoded?.is_superuser;
    const isSuperUser =
      rawIsSuperUser === true ||
      rawIsSuperUser === "true" ||
      rawIsSuperUser === 1 ||
      String(rawIsSuperUser).toLowerCase() === "true";

    return {
      ...decoded,
      is_superuser: isSuperUser,
      role: decoded?.role || undefined,
    };
  } catch (err) {
    console.error("JWT decode failed:", err);
    return null;
  }
};

export default function LoginPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [errorMessage, setErrorMessage] = useState("");
  const [isEmailLoading, setIsEmailLoading] = useState(false);
  const [isGoogleLoading, setIsGoogleLoading] = useState(false);
  const router = useRouter();

  const redirectByRole = (userInfo: StoredUser) => {
    const safeUserInfo = { ...userInfo };
    delete safeUserInfo.access;
    delete safeUserInfo.refresh;
    delete safeUserInfo.access_token;
    delete safeUserInfo.refresh_token;
    if (typeof window !== "undefined") {
      localStorage.setItem("userInfo", JSON.stringify(safeUserInfo));
    }

    const path = getPostAuthRedirect(userInfo);
    if (path === "/login") {
      setErrorMessage("Unexpected role: " + (userInfo.role || "unknown"));
      return;
    }
    router.push(path);
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!email || !password) {
      setErrorMessage("Email and password are required!");
      return;
    }

    setIsEmailLoading(true);
    setErrorMessage("");

    try {
      const tokenResp = await fetch(`${FHOST}/api/login/`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
        },
        body: JSON.stringify({ email, password }),
      });

      let tokenData: any = null;
      try {
        tokenData = await tokenResp.json();
      } catch (_) {
        // Ignore non-JSON body
      }

      if (!tokenResp.ok) {
        const errorMsg =
          tokenData?.detail ||
          tokenData?.message ||
          tokenData?.error ||
          tokenData?.errors?.[0]?.detail ||
          "Login failed. Please try again.";
        setErrorMessage(errorMsg);
        return;
      }

      const accessToken = tokenData?.access;
      const refreshToken = tokenData?.refresh;

      if (!accessToken) {
        setErrorMessage("Login failed: no token received.");
        return;
      }

      authStorage.setTokens(accessToken, refreshToken);

      const userInfo = getUserFromToken(accessToken);

      if (!userInfo) {
        setErrorMessage("Login failed: could not read token.");
        return;
      }

      redirectByRole(userInfo);
    } catch (error) {
      console.error("Login error:", error);
      setErrorMessage(
        "Login failed. Please check your connection and try again.",
      );
    } finally {
      setIsEmailLoading(false);
    }
  };

  const handleLoginGoogle = async () => {
    const provider = new GoogleAuthProvider();
    setIsGoogleLoading(true);
    setErrorMessage("");

    try {
      if (!firebaseAuth) {
        setErrorMessage("Authentication service is not configured.");
        return;
      }
      const { user } = await signInWithPopup(firebaseAuth, provider);
      if (!user.email) {
        setErrorMessage("Google authentication did not provide an email address.");
        return;
      }

      const UserInfo = await checkUser(user.email);

      if (UserInfo.error) {
        setErrorMessage(UserInfo.error);
        if (typeof window !== "undefined") {
          localStorage.removeItem("userInfo");
        }
        return;
      }

      if (
        UserInfo.exists === false ||
        String(UserInfo.exists).toLowerCase() === "false"
      ) {
        setErrorMessage("No account found. Redirecting to Sign Up...");
        setTimeout(() => {
          if (typeof window !== "undefined") {
            sessionStorage.setItem(
              "pendingRegistration",
              JSON.stringify({
                email: user.email,
                prefillName: user.displayName,
              }),
            );
          }
          router.push("/signup");
        }, 1500);
        return;
      }

      const accessToken = typeof UserInfo.access === "string" ? UserInfo.access : null;
      const refreshToken = typeof UserInfo.refresh === "string" ? UserInfo.refresh : null;

      authStorage.setTokens(accessToken, refreshToken);

      let fullUserData: any = null;

      if (accessToken) {
        try {
          const listResp = await fetch(`${FHOST}/api/users/users-list`, {
            headers: {
              Authorization: `Bearer ${accessToken}`,
              Accept: "application/json",
            },
          });
          const listData = listResp.ok ? await listResp.json() : null;

          if (listData?.results?.length) {
            fullUserData =
              listData.results.find(
                (u: any) => u.email?.toLowerCase() === user.email?.toLowerCase(),
              ) || listData.results[0];
          }
        } catch (err) {
          console.warn("users-list fetch failed, trying /me/", err);
        }

        if (!fullUserData) {
          try {
            const meResp = await fetch(`${FHOST}/api/users/me/`, {
              headers: {
                Authorization: `Bearer ${accessToken}`,
                Accept: "application/json",
              },
            });
            if (meResp.ok) {
              fullUserData = await meResp.json();
            }
          } catch (meErr) {
            console.warn("/me/ fetch failed", meErr);
          }
        }
      }

      const userInfoFromToken = accessToken ? getUserFromToken(accessToken) : null;
      const mergedUserInfo: StoredUser = {
        ...(userInfoFromToken || {}),
        ...(fullUserData || {}),
        email: user.email,
      };

      redirectByRole(mergedUserInfo);
    } catch (error: any) {
      console.error("Google login error:", error);
      setErrorMessage(
        error?.message || "Google login failed. Please try again.",
      );
    } finally {
      setIsGoogleLoading(false);
    }
  };

  const isLoading = isEmailLoading || isGoogleLoading;

  return (
    <AuthLayout
      mode="login"
      title="Welcome Back!"
      subtitle="Log in to access your classes, resources, and live sessions."
    >
      <div className="space-y-6">
        {errorMessage && (
          <AuthAlert
            message={errorMessage}
            variant="error"
            onDismiss={() => setErrorMessage("")}
          />
        )}

        {/* Google OAuth Button */}
        <button
          type="button"
          onClick={handleLoginGoogle}
          disabled={isLoading}
          className="w-full flex items-center justify-center gap-3 py-3 px-4 border border-gray-300 rounded-xl font-josefin text-sm font-semibold text-gray-700 bg-white hover:bg-gray-50 hover:border-gray-400 transition-all shadow-sm disabled:opacity-50 disabled:cursor-not-allowed"
        >
          <FcGoogle className="text-xl shrink-0" />
          <span>
            {isGoogleLoading ? "Signing in with Google..." : "Continue with Google"}
          </span>
        </button>

        {/* Divider */}
        <div className="relative flex items-center justify-center">
          <div className="border-t border-gray-200 w-full" />
          <span className="bg-slate-50 px-3 font-josefin text-xs text-gray-400 uppercase tracking-wider relative">
            or with email
          </span>
        </div>

        {/* Email/Password Form */}
        <form onSubmit={handleLogin} className="space-y-4">
          <div>
            <label className="block font-josefin text-xs font-semibold text-gray-700 mb-1.5">
              Email Address
            </label>
            <AuthInput
              type="email"
              placeholder="name@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              icon={<FaEnvelope className="text-gray-400" />}
              required
              disabled={isLoading}
              autoComplete="email"
            />
          </div>

          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label className="block font-josefin text-xs font-semibold text-gray-700">
                Password
              </label>
              <Link
                href="/forgot-password"
                className={`${authLinkClass} text-xs font-medium`}
              >
                Forgot password?
              </Link>
            </div>
            <AuthPasswordInput
              placeholder="Enter your password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              icon={<FaLock className="text-gray-400" />}
              required
              disabled={isLoading}
              autoComplete="current-password"
            />
          </div>

          <button
            type="submit"
            disabled={isLoading}
            className="w-full py-3.5 px-4 rounded-xl font-lilita text-base tracking-wide text-white bg-gradient-to-r from-[#01B0F1] to-[#015575] hover:from-[#019ed9] hover:to-[#01425c] transition-all shadow-md shadow-[#015575]/20 disabled:opacity-60 disabled:cursor-not-allowed"
          >
            {isEmailLoading ? "Logging in..." : "Log In"}
          </button>
        </form>

        {/* Sign up link */}
        <div className="text-center font-josefin text-sm text-gray-600 pt-2">
          Don&apos;t have an account?{" "}
          <Link href="/signup" className={authLinkClass}>
            Create one now
          </Link>
        </div>
      </div>
    </AuthLayout>
  );
}
