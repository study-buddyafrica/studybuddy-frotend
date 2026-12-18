/**
 * Authenticated API client for the Student Dashboard workspace.
 * Uses the shared axiosClient (in-memory bearer token + silent refresh on 401).
 * Never hardcodes a production URL: NEXT_PUBLIC_API_URL or same-origin/local fallback.
 */
import axios from "axios";
import apiClient from "@/lib/axiosClient";
import { FHOST } from "@/lib/authHelpers";
import type {
  CompletedLessonsResponse,
  CreateSessionRequestPayload,
  DepositInitiation,
  SessionBooking,
  StudentMeResponse,
  StudentPerformance,
  StudentProfileRecord,
  SubjectOption,
  TeacherListItem,
  WalletData,
} from "./types";

const API_ROOT = `${FHOST.replace(/\/+$/, "")}/api`;
const ORIGIN = FHOST.replace(/\/+$/, "");

export class StudentApiError extends Error {
  status?: number;
  code?: string;

  constructor(message: string, status?: number, code?: string) {
    super(message);
    this.name = "StudentApiError";
    this.status = status;
    this.code = code;
  }
}

function extractDetail(data: any, fallback: string): string {
  if (!data) return fallback;
  if (typeof data === "string") return data;
  if (Array.isArray(data.errors) && data.errors.length > 0) {
    const first = data.errors[0];
    return first?.detail || first?.message || fallback;
  }
  if (typeof data.detail === "string") return data.detail;
  if (typeof data.error === "string") return data.detail || data.error;
  if (typeof data.message === "string") return data.message;
  if (data.errors && typeof data.errors === "object") {
    const firstKey = Object.keys(data.errors)[0];
    const firstVal = data.errors[firstKey];
    if (Array.isArray(firstVal) && firstVal.length > 0) return String(firstVal[0]);
    if (typeof firstVal === "string") return firstVal;
  }
  return fallback;
}

async function request<T>(
  options: { method: "GET" | "POST" | "PATCH"; url: string; data?: unknown; params?: Record<string, string | number | undefined> },
  fallbackError: string,
): Promise<T> {
  try {
    const response = await apiClient.request<T>({
      baseURL: options.url.startsWith("/api") ? ORIGIN : API_ROOT,
      url: options.url.startsWith("/api") ? options.url : `/${options.url.replace(/^\/+/, "")}`,
      method: options.method,
      data: options.data,
      params: options.params,
    });
    return response.data;
  } catch (error: any) {
    if (axios.isAxiosError(error)) {
      const status = error.response?.status;
      const data = error.response?.data;
      const detail = extractDetail(data, fallbackError);
      throw new StudentApiError(detail, status, data?.code);
    }
    throw new StudentApiError(error?.message || fallbackError);
  }
}

export const asList = <T,>(payload: any): T[] => {
  if (Array.isArray(payload)) return payload as T[];
  if (payload && Array.isArray(payload.results)) return payload.results as T[];
  return [];
};

export const studentApi = {
  getStudentMe: () => request<StudentMeResponse>({ method: "GET", url: "/me/student/" }, "Could not load your student profile."),

  getSessionBookings: async (): Promise<SessionBooking[]> => {
    const data = await request<unknown>({ method: "GET", url: "/student/session-bookings/" }, "Could not load your lessons.");
    return asList<SessionBooking>(data);
  },

  createSessionRequest: (payload: CreateSessionRequestPayload) =>
    request<SessionBooking>({ method: "POST", url: "/student/session-requests/", data: payload }, "Could not send your lesson request."),

  confirmPay: (bookingId: string) =>
    request<SessionBooking>({ method: "POST", url: `/student/session-bookings/${bookingId}/confirm-pay/`, data: {} }, "Could not confirm and pay for this lesson."),

  cancelBooking: (bookingId: string) =>
    request<SessionBooking>({ method: "POST", url: `/student/session-bookings/${bookingId}/cancel/`, data: {} }, "Could not cancel this lesson."),

  getWallet: () => request<WalletData>({ method: "GET", url: "/wallet/" }, "Could not load your wallet."),

  initiateDeposit: (amount: string) =>
    request<DepositInitiation>({ method: "POST", url: "/wallet/deposit/", data: { amount } }, "Could not start the Paystack checkout."),

  getTeachers: async (params: Record<string, string | undefined> = {}): Promise<TeacherListItem[]> => {
    const cleaned: Record<string, string> = {};
    Object.entries(params).forEach(([key, value]) => {
      if (value) cleaned[key] = value;
    });
    const data = await request<unknown>({ method: "GET", url: "/teachers/list", params: cleaned }, "Could not load tutors.");
    return asList<TeacherListItem>(data);
  },

  getSubjects: async (): Promise<SubjectOption[]> => {
    const data = await request<unknown>({ method: "GET", url: "/subjects/" }, "Could not load subjects.");
    return asList<SubjectOption>(data);
  },

  getStudentProfile: () => request<StudentProfileRecord>({ method: "GET", url: "/student/profile/" }, "Could not load your profile."),

  updateStudentProfile: (payload: Partial<StudentProfileRecord>) =>
    request<StudentProfileRecord>({ method: "PATCH", url: "/student/profile/", data: payload }, "Could not save your profile."),

  // Performance and completed lessons are mounted at the origin root, not under /api.
  getPerformance: (studentId: string) =>
    request<StudentPerformance>({ method: "GET", url: `/api/performance/api/student-performance/${studentId}/` }, "Could not load performance data."),

  getCompletedLessons: (studentId: string) =>
    request<CompletedLessonsResponse>({ method: "GET", url: `/api/lessons/api/completed-lessons/${studentId}/` }, "Could not load completed lessons."),
};

export default studentApi;
