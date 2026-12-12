'use client';
import React, { useState, useEffect, Suspense } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import {
  FaEnvelope,
  FaLock,
  FaUser,
  FaGraduationCap,
  FaChalkboardTeacher,
  FaUserFriends,
} from "react-icons/fa";
import { FcGoogle } from "react-icons/fc";
import { GoogleAuthProvider, signInWithPopup } from "firebase/auth";
import { FHOST, verifyFirebaseLogin } from "@/lib/authHelpers";
import { authStorage } from "@/lib/authStorage";
import { getPostAuthRedirect } from "@/utils/onboardingRoutes";
import { firebaseAuth } from "@/firebaseConfig";
import {
  AuthLayout,
  AuthInput,
  AuthPasswordInput,
  AuthAlert,
  authLinkClass,
} from "@/components/auth";

function SignUpContent() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const [prefill, setPrefill] = useState<{ email?: string; name?: string }>({});

  useEffect(() => {
    if (typeof window !== "undefined") {
      try {
        const stored = sessionStorage.getItem("pendingRegistration");
        if (stored) {
          const parsed = JSON.parse(stored);
          setPrefill({ email: parsed.email, name: parsed.prefillName });
        }
      } catch {
        // Ignore
      }
    }
  }, []);

  const paramRole = searchParams.get("role");
  const initialRole = (paramRole === "teacher" || paramRole === "parent" || paramRole === "student")
    ? paramRole
    : "student";

  const initialFirstName = prefill.name ? prefill.name.split(" ")[0] : "";
  const initialLastName = prefill.name ? prefill.name.split(" ").slice(1).join(" ") : "";
  const initialUsername = initialFirstName
    ? `${initialFirstName.toLowerCase().replace(/[^a-z0-9]/g, "")}${Math.floor(100 + Math.random() * 900)}`
    : "";

  const [formData, setFormData] = useState({
    first_name: initialFirstName,
    last_name: initialLastName,
    username: initialUsername,
    email: prefill.email || "",
    role: initialRole,
    password: "",
    confirmPassword: "",
  });

  useEffect(() => {
    if (prefill.email || prefill.name) {
      setFormData((prev) => ({
        ...prev,
        email: prefill.email || prev.email,
        first_name: initialFirstName || prev.first_name,
        last_name: initialLastName || prev.last_name,
        username: initialUsername || prev.username,
      }));
    }
  }, [prefill, initialFirstName, initialLastName, initialUsername]);

  const [errorMessage, setErrorMessage] = useState("");
  const [informationalMessage, setInformationalMessage] = useState("");
  const [loading, setLoading] = useState(false);
  const [isGoogleLoading, setIsGoogleLoading] = useState(false);
  const [passwordStrength, setPasswordStrength] = useState("");
  const [passwordRequirements, setPasswordRequirements] = useState({
    length: false,
    uppercase: false,
    lowercase: false,
    number: false,
    special: false,
  });

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const evaluatePasswordStrength = (password: string) => {
    const hasUpper = /[A-Z]/.test(password);
    const hasLower = /[a-z]/.test(password);
    const hasNumber = /[0-9]/.test(password);
    const hasSpecial = /[^A-Za-z0-9]/.test(password);
    const isLongEnough = password.length >= 8;

    setPasswordRequirements({
      length: isLongEnough,
      uppercase: hasUpper,
      lowercase: hasLower,
      number: hasNumber,
      special: hasSpecial,
    });

    return hasUpper && hasLower && hasNumber && hasSpecial && isLongEnough
      ? "strong"
      : "weak";
  };

  useEffect(() => {
    if (formData.password.length > 0) {
      setPasswordStrength(evaluatePasswordStrength(formData.password));
    } else {
      setPasswordStrength("");
      setPasswordRequirements({
        length: false,
        uppercase: false,
        lowercase: false,
        number: false,
        special: false,
      });
    }
  }, [formData.password]);

  const handleSignup = async (e: React.FormEvent) => {
    e.preventDefault();
    if (loading) return;

    setErrorMessage("");
    setInformationalMessage("");

    const firstNameTrimmed = formData.first_name.trim();
    const lastNameTrimmed = formData.last_name.trim();
    const emailTrimmed = formData.email.trim();

    if (!firstNameTrimmed || !lastNameTrimmed) {
      setErrorMessage("Please provide both your first and last name.");
      return;
    }

    if (!emailTrimmed) {
      setErrorMessage("Please provide a valid email address.");
      return;
    }

    if (!formData.password) {
      setErrorMessage("Please provide a password.");
      return;
    }

    if (formData.password !== formData.confirmPassword) {
      setErrorMessage("Passwords do not match.");
      return;
    }

    if (passwordStrength !== "strong") {
      setErrorMessage(
        "Please choose a stronger password that meets all 5 security criteria.",
      );
      return;
    }

    setLoading(true);

    try {
      const safeRole =
        formData.role === "teacher" || formData.role === "parent"
          ? formData.role
          : "student";
      const payload = {
        email: emailTrimmed,
        password: formData.password,
        username: formData.username.trim() || undefined,
        first_name: firstNameTrimmed,
        last_name: lastNameTrimmed,
        role: safeRole,
      };

      const response = await fetch(`${FHOST}/api/verify-email/request/`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
        },
        body: JSON.stringify({ email: emailTrimmed }),
      });

      let data: any = null;
      try {
        data = await response.json();
      } catch {
        // Ignore non-json response
      }

      if (!response.ok) {
        let msg = "Failed to send verification code. Please check your details and try again.";
        if (data) {
          if (typeof data.detail === "string") {
            msg = data.detail;
          } else if (typeof data.message === "string") {
            msg = data.message;
          } else if (typeof data === "object") {
            const fieldErrors = Object.entries(data)
              .map(([field, errs]) => {
                const errList = Array.isArray(errs) ? errs.join(", ") : String(errs);
                return `${field}: ${errList}`;
              })
              .join(" | ");
            if (fieldErrors) msg = fieldErrors;
          }
        }
        setErrorMessage(msg);
        return;
      }

      if (typeof window !== "undefined") {
        sessionStorage.setItem("pendingRegistration", JSON.stringify(payload));
        sessionStorage.setItem(
          "sb_nav_state",
          JSON.stringify({
            email: emailTrimmed,
            role: safeRole,
          }),
        );
      }

      setInformationalMessage(
        "Verification code sent! Redirecting to email verification...",
      );
      setTimeout(() => {
        router.push(`/verify-code?email=${encodeURIComponent(emailTrimmed)}&role=${safeRole}`);
      }, 1000);
    } catch (err: any) {
      console.error("Signup error:", err);
      setErrorMessage(err?.message || "An unexpected network error occurred.");
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleSignup = async () => {
    const provider = new GoogleAuthProvider();
    setIsGoogleLoading(true);
    setErrorMessage("");

    try {
      if (!firebaseAuth) {
        setErrorMessage("Authentication service is not configured.");
        return;
      }
      const { user } = await signInWithPopup(firebaseAuth, provider);
      const idToken = await user.getIdToken();
      const fbResult = await verifyFirebaseLogin(idToken);

      if (fbResult.error) {
        setErrorMessage(fbResult.error);
        return;
      }

      if (fbResult.access) {
        authStorage.setTokens(fbResult.access, fbResult.refresh || null);
        if (fbResult.user) {
          authStorage.setUserInfo(fbResult.user);
        }
        setInformationalMessage("Account found! Signing you in...");
        router.push(getPostAuthRedirect(fbResult.user || { role: fbResult.role }));
        return;
      }

      if (fbResult.needs_role) {
        if (typeof window !== "undefined") {
          sessionStorage.setItem(
            "pendingGoogleAuth",
            JSON.stringify({
              idToken,
              email: fbResult.email || user.email,
              first_name: fbResult.first_name || "",
              last_name: fbResult.last_name || "",
            }),
          );
        }
        router.push("/role-selection");
        return;
      }
    } catch (error: any) {
      console.error("Google signup error:", error);
      setErrorMessage(error?.message || "Google authentication failed.");
    } finally {
      setIsGoogleLoading(false)
    }
  };

  return (
    <AuthLayout
      mode="signup"
      title="Create Your Account"
      subtitle="Join thousands of African students, teachers, and parents learning and growing with StudyBuddy."
    >
      <div className="space-y-6">
        {errorMessage && (
          <AuthAlert
            message={errorMessage}
            variant="error"
            onDismiss={() => setErrorMessage("")}
          />
        )}
        {informationalMessage && (
          <AuthAlert
            message={informationalMessage}
            variant="info"
            onDismiss={() => setInformationalMessage("")}
          />
        )}

        {/* Google OAuth Button */}
        <button
          type="button"
          onClick={handleGoogleSignup}
          disabled={loading || isGoogleLoading}
          className="w-full flex items-center justify-center gap-3 py-3 px-4 border border-gray-300 rounded-xl font-josefin text-sm font-semibold text-gray-700 bg-white hover:bg-gray-50 hover:border-gray-400 transition-all shadow-sm disabled:opacity-50 disabled:cursor-not-allowed"
        >
          <FcGoogle className="text-xl shrink-0" />
          <span>
            {isGoogleLoading ? "Connecting to Google..." : "Sign up with Google"}
          </span>
        </button>

        {/* Divider */}
        <div className="relative flex items-center justify-center">
          <div className="border-t border-gray-200 w-full" />
          <span className="bg-slate-50 px-3 font-josefin text-xs text-gray-400 uppercase tracking-wider relative">
            or fill out details
          </span>
        </div>

        {/* Signup Form */}
        <form onSubmit={handleSignup} className="space-y-4">
          {/* Role Selection Tabs */}
          <div>
            <label className="block font-josefin text-xs font-semibold text-gray-700 mb-2">
              I am joining as a:
            </label>
            <div className="grid grid-cols-3 gap-2">
              {[
                { id: "student", label: "Student", icon: FaGraduationCap },
                { id: "teacher", label: "Teacher", icon: FaChalkboardTeacher },
                { id: "parent", label: "Parent", icon: FaUserFriends },
              ].map((roleOption) => {
                const Icon = roleOption.icon;
                const isSelected = formData.role === roleOption.id;
                return (
                  <button
                    key={roleOption.id}
                    type="button"
                    onClick={() =>
                      setFormData((prev) => ({ ...prev, role: roleOption.id }))
                    }
                    className={`flex flex-col items-center justify-center py-2.5 px-2 rounded-xl border text-xs font-josefin font-medium transition-all ${
                      isSelected
                        ? "border-[#015575] bg-[#015575]/5 text-[#015575] ring-2 ring-[#015575]/20 font-semibold"
                        : "border-gray-200 hover:border-gray-300 text-gray-600 bg-white"
                    }`}
                  >
                    <Icon className={`text-base mb-1 ${isSelected ? "text-[#015575]" : "text-gray-400"}`} />
                    <span>{roleOption.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Names Row */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block font-josefin text-xs font-semibold text-gray-700 mb-1.5">
                First Name
              </label>
              <AuthInput
                type="text"
                placeholder="e.g. John"
                name="first_name"
                value={formData.first_name}
                onChange={handleInputChange}
                icon={<FaUser className="text-gray-400" />}
                required
                disabled={loading}
                autoComplete="given-name"
              />
            </div>
            <div>
              <label className="block font-josefin text-xs font-semibold text-gray-700 mb-1.5">
                Last Name
              </label>
              <AuthInput
                type="text"
                placeholder="e.g. Doe"
                name="last_name"
                value={formData.last_name}
                onChange={handleInputChange}
                icon={<FaUser className="text-gray-400" />}
                required
                disabled={loading}
                autoComplete="family-name"
              />
            </div>
          </div>

          {/* Email */}
          <div>
            <label className="block font-josefin text-xs font-semibold text-gray-700 mb-1.5">
              Email Address
            </label>
            <AuthInput
              type="email"
              placeholder="name@example.com"
              name="email"
              value={formData.email}
              onChange={handleInputChange}
              icon={<FaEnvelope className="text-gray-400" />}
              required
              disabled={loading}
              autoComplete="email"
            />
          </div>

          {/* Username */}
          <div>
            <label className="block font-josefin text-xs font-semibold text-gray-700 mb-1.5">
              Username
            </label>
            <AuthInput
              type="text"
              placeholder="Choose a unique username"
              name="username"
              value={formData.username}
              onChange={handleInputChange}
              icon={<FaUser className="text-gray-400" />}
              required
              disabled={loading}
              autoComplete="username"
            />
          </div>

          {/* Password */}
          <div>
            <label className="block font-josefin text-xs font-semibold text-gray-700 mb-1.5">
              Password
            </label>
            <AuthPasswordInput
              placeholder="At least 8 characters"
              name="password"
              value={formData.password}
              onChange={handleInputChange}
              icon={<FaLock className="text-gray-400" />}
              required
              disabled={loading}
              autoComplete="new-password"
            />
          </div>

          {/* Password Requirements Checklist */}
          {formData.password && (
            <div className="bg-gray-50 border border-gray-100 rounded-xl p-3 text-xs space-y-1 font-josefin">
              <p className="font-semibold text-gray-600 mb-1">
                Password must contain:
              </p>
              <div className="grid grid-cols-2 gap-1 text-[11px]">
                <div className={passwordRequirements.length ? "text-green-600 flex items-center gap-1" : "text-gray-400 flex items-center gap-1"}>
                  <span>{passwordRequirements.length ? "✓" : "○"}</span> At least 8 characters
                </div>
                <div className={passwordRequirements.uppercase ? "text-green-600 flex items-center gap-1" : "text-gray-400 flex items-center gap-1"}>
                  <span>{passwordRequirements.uppercase ? "✓" : "○"}</span> Uppercase letter
                </div>
                <div className={passwordRequirements.lowercase ? "text-green-600 flex items-center gap-1" : "text-gray-400 flex items-center gap-1"}>
                  <span>{passwordRequirements.lowercase ? "✓" : "○"}</span> Lowercase letter
                </div>
                <div className={passwordRequirements.number ? "text-green-600 flex items-center gap-1" : "text-gray-400 flex items-center gap-1"}>
                  <span>{passwordRequirements.number ? "✓" : "○"}</span> A number (0-9)
                </div>
                <div className={passwordRequirements.special ? "text-green-600 flex items-center gap-1" : "text-gray-400 flex items-center gap-1"}>
                  <span>{passwordRequirements.special ? "✓" : "○"}</span> Special symbol
                </div>
              </div>
            </div>
          )}

          {/* Confirm Password */}
          <div>
            <label className="block font-josefin text-xs font-semibold text-gray-700 mb-1.5">
              Confirm Password
            </label>
            <AuthPasswordInput
              placeholder="Re-enter password"
              name="confirmPassword"
              value={formData.confirmPassword}
              onChange={handleInputChange}
              icon={<FaLock className="text-gray-400" />}
              required
              disabled={loading}
              autoComplete="new-password"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3.5 px-4 rounded-xl font-lilita text-base tracking-wide text-white bg-gradient-to-r from-[#01B0F1] to-[#015575] hover:from-[#019ed9] hover:to-[#01425c] transition-all shadow-md shadow-[#015575]/20 disabled:opacity-60 disabled:cursor-not-allowed mt-2"
          >
            {loading ? "Creating Account..." : "Create Account"}
          </button>
        </form>

        {/* Terms notice */}
        <p className="text-center text-[11px] text-gray-500 font-josefin">
          By signing up, you agree to our{" "}
          <Link href="/terms-and-conditions" className={authLinkClass}>
            Terms of Service
          </Link>{" "}
          and{" "}
          <Link href="/privacy-policy" className={authLinkClass}>
            Privacy Policy
          </Link>
          .
        </p>

        {/* Login link */}
        <div className="text-center font-josefin text-sm text-gray-600 border-t border-gray-100 pt-4">
          Already have an account?{" "}
          <Link href="/login" className={authLinkClass}>
            Log in here
          </Link>
        </div>
      </div>
    </AuthLayout>
  );
}

export default function SignUpPage() {
  return (
    <Suspense fallback={<div className="min-h-screen flex items-center justify-center">Loading...</div>}>
      <SignUpContent />
    </Suspense>
  );
}
