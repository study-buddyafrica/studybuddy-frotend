/**
 * Onboarding API client — contracts from SBA-SAD-2026-006 §7 & PR #38 Handoff Report.
 * Dashboard hydration: SBA-SPEC-2026-007 §4
 * Target: https://studybuddy-backend-6vya.onrender.com/api
 */
import axios from "axios";
import { authStorage } from "./authStorage";

const getBaseUrl = () => {
  const rawBase = (
    process.env.NEXT_PUBLIC_API_URL ||
    process.env.REACT_APP_API_URL ||
    "https://studybuddy-backend-testing.onrender.com/api"
  ).replace(/\/+$/, "");
  return rawBase.endsWith("/api") ? rawBase : `${rawBase}/api`;
};

export const client = axios.create({
  baseURL: getBaseUrl(),
  headers: { "Content-Type": "application/json", Accept: "application/json" },
});

client.interceptors.request.use((config) => {
  config.baseURL = getBaseUrl();
  const token =
    typeof authStorage.getAccessToken === "function"
      ? authStorage.getAccessToken()
      : null;
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export const ONBOARDING_API_ENABLED = true;

export const normalizeCurriculumType = (val) => {
  const v = String(val || "")
    .trim()
    .toUpperCase();
  if (v === "CBC") return "CBC";
  if (v === "844" || v === "8-4-4" || v === "8_4_4") return "8_4_4";
  if (v === "CAMBRIDGE" || v === "IGCSE") return "IGCSE";
  return "OTHER";
};

export const normalizeRelationshipType = (val) => {
  const v = String(val || "")
    .trim()
    .toLowerCase();
  if (v === "father") return "Father";
  if (v === "mother") return "Mother";
  if (v === "sponsor") return "Sponsor";
  return "Guardian";
};

export const getErrorMessage = (
  error,
  fallback = "An unexpected error occurred.",
) => {
  if (!error) return fallback;
  const data = error.response?.data;
  if (!data) return error.message || fallback;

  if (Array.isArray(data.errors) && data.errors.length > 0) {
    const first = data.errors[0];
    return first.detail || first.message || fallback;
  }
  if (data.detail) return data.detail;
  if (data.message) return data.message;
  if (typeof data === "string") return data;
  return fallback;
};

const auth = {
  register: (payload) => client.post("/users/register/", payload),
  requestOtp: (email) => client.post("/verify-email/request/", { email }),
  verifyOtp: (payload) => client.post("/verify-email/confirm/", payload),
  requestToken: async (email, password) => {
    const res = await client.post("/token/request/", { email, password });
    const access = res.data?.access;
    const refresh = res.data?.refresh;
    if (access) {
      authStorage.setTokens(access, refresh);
    }
    return res;
  },
  refreshToken: (refresh) => client.post("/token/refresh/", { refresh }),
};

const onboarding = {
  status: () => client.get("/v1/onboarding/status/"),
  getStatus: () => client.get("/v1/onboarding/status/"),

  step2: (data, { multipart = false } = {}) =>
    client.patch("/v1/onboarding/step-2/", data, {
      headers: multipart
        ? { "Content-Type": "multipart/form-data" }
        : { "Content-Type": "application/json" },
    }),
  submitStep2: (data, isMultipart = false) =>
    client.patch("/v1/onboarding/step-2/", data, {
      headers: isMultipart
        ? { "Content-Type": "multipart/form-data" }
        : { "Content-Type": "application/json" },
    }),

  step3: (data, { multipart = false } = {}) =>
    client.patch("/v1/onboarding/step-3/", data, {
      headers: multipart
        ? { "Content-Type": "multipart/form-data" }
        : { "Content-Type": "application/json" },
    }),
  submitStep3: (data, isMultipart = false) =>
    client.patch("/v1/onboarding/step-3/", data, {
      headers: isMultipart
        ? { "Content-Type": "multipart/form-data" }
        : { "Content-Type": "application/json" },
    }),

  complete: async () => {
    const response = await client.post("/v1/onboarding/complete/", {});
    const data = response.data;
    if (data?.tokens) {
      authStorage.setTokens(data.tokens.access, data.tokens.refresh);
    }
    if (data?.data?.user) {
      authStorage.setUserInfo(data.data.user);
    } else if (data?.user) {
      authStorage.setUserInfo(data.user);
    }
    return response;
  },
  completeOnboarding: async () => {
    const response = await client.post("/v1/onboarding/complete/", {});
    const data = response.data;
    if (data?.tokens) {
      authStorage.setTokens(data.tokens.access, data.tokens.refresh);
    }
    if (data?.data?.user) {
      authStorage.setUserInfo(data.data.user);
    } else if (data?.user) {
      authStorage.setUserInfo(data.user);
    }
    return response;
  },
};

export const onboardingPayloads = {
  studentStep2: ({
    curriculum_type,
    education_level_id = null,
    grade_id = null,
    school_name = "",
    gender = "",
  }) => ({
    curriculum_type: normalizeCurriculumType(curriculum_type),
    education_level_id: education_level_id || null,
    grade_id: grade_id || null,
    school_name: school_name ? school_name.trim().slice(0, 150) : "",
    gender: gender ? gender.trim().slice(0, 50) : "",
  }),

  studentStep3: ({
    target_subjects = [],
    primary_learning_goal = "",
    parent_phone_number = "",
  }) => ({
    target_subjects: Array.isArray(target_subjects) ? target_subjects : [],
    primary_learning_goal: primary_learning_goal
      ? primary_learning_goal.trim().slice(0, 255)
      : "",
    parent_phone_number: parent_phone_number
      ? parent_phone_number.trim().slice(0, 50)
      : "",
  }),

  parentStep2: ({
    child_identifier = "",
    relationship_type = "Guardian",
    child_name = "",
  }) => ({
    relationship_type: normalizeRelationshipType(relationship_type),
    child_identifier: (child_identifier || child_name || "")
      .trim()
      .slice(0, 150),
  }),

  parentStep3: ({
    mpesa_billing_phone = "",
    weekly_spend_limit_kes = "5000.00",
    notification_preferences = { sms_attendance: true, weekly_report: true },
  }) => ({
    mpesa_billing_phone: mpesa_billing_phone
      ? mpesa_billing_phone.trim().slice(0, 50)
      : "",
    weekly_spend_limit_kes: String(weekly_spend_limit_kes || "5000.00"),
    notification_preferences:
      typeof notification_preferences === "object"
        ? notification_preferences
        : { sms_attendance: true, weekly_report: true },
  }),

  teacherStep2FormData: ({
    national_identity_number = "",
    tsc_number = "",
    experience = 0,
    national_identity_card = null,
    bio = "",
  }) => {
    const fd = new FormData();
    if (national_identity_number)
      fd.append(
        "national_identity_number",
        national_identity_number.trim().slice(0, 30),
      );
    if (tsc_number) fd.append("tsc_number", tsc_number.trim().slice(0, 50));
    if (experience != null) fd.append("experience", String(experience));
    if (bio) fd.append("bio", bio.trim());
    if (national_identity_card instanceof File)
      fd.append("national_identity_card", national_identity_card);
    return fd;
  },

  teacherStep3FormData: ({
    highest_qualification = "",
    institution_attended = "",
    curriculums_taught = [],
    hourly_rate_kes = 1200,
    bio = "",
    academic_certificate = null,
    subjects = [],
  }) => {
    const fd = new FormData();
    if (highest_qualification)
      fd.append(
        "highest_qualification",
        highest_qualification.trim().slice(0, 100),
      );
    if (institution_attended)
      fd.append(
        "institution_attended",
        institution_attended.trim().slice(0, 255),
      );
    if (Array.isArray(curriculums_taught)) {
      curriculums_taught.forEach((c) => {
        if (c) fd.append("curriculums_taught", String(c));
      });
    } else if (curriculums_taught) {
      fd.append("curriculums_taught", String(curriculums_taught));
    }
    if (hourly_rate_kes != null)
      fd.append("hourly_rate_kes", String(hourly_rate_kes));
    if (bio) fd.append("bio", bio.trim());
    if (academic_certificate instanceof File)
      fd.append("academic_certificate", academic_certificate);
    if (Array.isArray(subjects)) {
      subjects.forEach((s) => {
        if (s) fd.append("subjects", String(s));
      });
    } else if (subjects) {
      fd.append("subjects", String(subjects));
    }
    return fd;
  },
};

/**
 * GET /api/v1/onboarding/status/ → normalized dashboard payload (SBA-SPEC-2026-007).
 */
export async function getUserDashboardData() {
  const empty = {
    ok: false,
    user: null,
    profile: null,
    wallet: { balance: "0.00", currency: "KES" },
    role: null,
    onboarding_step: null,
    is_complete: false,
    raw: null,
  };

  if (!ONBOARDING_API_ENABLED) return empty;

  try {
    const res = await client.get("/v1/onboarding/status/");
    const body = res.data || {};
    const data = body.data || body;

    const profile =
      data.profile || data.student_profile || data.draft_data || {};
    const wallet = data.wallet || {
      balance: data.balance ?? "0.00",
      currency: data.currency || "KES",
    };

    const user = {
      id: data.user_id || data.id,
      email: data.email,
      first_name: data.first_name,
      last_name: data.last_name,
      role: data.role,
      onboarding_step: data.onboarding_step,
    };

    try {
      const prev = authStorage.getUserInfo() || {};
      authStorage.setUserInfo({
        ...prev,
        ...user,
        profile,
      });
    } catch {
      /* ignore */
    }

    return {
      ok: true,
      user,
      profile: {
        curriculum_type: profile.curriculum_type || profile.curriculum || "",
        grade_name: profile.grade_name || profile.grade || "",
        school_name: profile.school_name || profile.school || "",
        gender: profile.gender || "",
        target_subjects: Array.isArray(profile.target_subjects)
          ? profile.target_subjects
          : Array.isArray(profile.subjects)
            ? profile.subjects
            : [],
        primary_learning_goal:
          profile.primary_learning_goal || profile.learning_goal || "",
        target_exam_year: profile.target_exam_year || null,
        study_pace: profile.study_pace || "",
        linked_children: profile.linked_children || [],
        is_verified: profile.is_verified,
        kyc_status: profile.kyc_status || profile.verification_status,
        hourly_rate_kes: profile.hourly_rate_kes ?? profile.hourly_rate,
        subjects: profile.subjects || profile.target_subjects || [],
        curriculums_taught: profile.curriculums_taught || [],
      },
      wallet: {
        balance: String(wallet.balance ?? "0.00"),
        currency: wallet.currency || "KES",
      },
      role: data.role || null,
      onboarding_step: data.onboarding_step || null,
      is_complete: Boolean(
        data.is_complete ||
        String(data.onboarding_step || "").toLowerCase() === "completed",
      ),
      raw: data,
    };
  } catch (err) {
    console.warn("getUserDashboardData failed:", getErrorMessage(err));
    return { ...empty, error: err };
  }
}

export const onboardingService = {
  ...auth,
  ...onboarding,
  enabled: ONBOARDING_API_ENABLED,
  normalizeCurriculumType,
  normalizeRelationshipType,
  getErrorMessage,
  payloads: onboardingPayloads,
  getUserDashboardData,
};

export default onboardingService;
