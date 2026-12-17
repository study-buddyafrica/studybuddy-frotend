/**
 * Authenticated API client for the Teacher Dashboard workspace.
 * Uses shared axiosClient (in-memory bearer token + silent refresh on 401).
 * Base URL comes from NEXT_PUBLIC_API_URL or same-origin/local fallback.
 */
import axios from "axios";
import apiClient from "@/lib/axiosClient";
import { FHOST } from "@/lib/authHelpers";
import { asList } from "@/features/students/workspace/api";
import type {
  AvailabilitySlot,
  CalendarEventRecord,
  CourseOption,
  ReviewActionPayload,
  SessionBooking,
  SubjectOption,
  TeacherMeResponse,
  TeacherProfileRecord,
  TeacherRatingSummary,
  TeacherVideo,
  WalletData,
  WithdrawPayload,
  WithdrawResponse,
} from "./types";

const API_ROOT = `${FHOST.replace(/\/+$/, "")}/api`;
const ORIGIN = FHOST.replace(/\/+$/, "");

export class TeacherApiError extends Error {
  status?: number;
  code?: string;

  constructor(message: string, status?: number, code?: string) {
    super(message);
    this.name = "TeacherApiError";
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
  if (typeof data.message === "string") return data.message;
  if (typeof data.error === "string") return data.detail || data.error;
  if (data.errors && typeof data.errors === "object") {
    const firstKey = Object.keys(data.errors)[0];
    const firstVal = data.errors[firstKey];
    if (Array.isArray(firstVal) && firstVal.length > 0) return String(firstVal[0]);
    if (typeof firstVal === "string") return firstVal;
  }
  return fallback;
}

async function request<T>(
  options: {
    method: "GET" | "POST" | "PATCH" | "DELETE";
    url: string;
    data?: unknown;
    params?: Record<string, string | number | undefined>;
  },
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
      throw new TeacherApiError(extractDetail(data, fallbackError), status, data?.code);
    }
    throw new TeacherApiError(error?.message || fallbackError);
  }
}

export const teacherApi = {
  getTeacherMe: () =>
    request<TeacherMeResponse>({ method: "GET", url: "/me/teacher/" }, "Could not load your educator profile."),

  getSessionBookings: async (): Promise<SessionBooking[]> => {
    const data = await request<unknown>(
      { method: "GET", url: "/student/session-bookings/" },
      "Could not load your classes.",
    );
    return asList<SessionBooking>(data);
  },

  reviewBooking: (bookingId: string, payload: ReviewActionPayload) =>
    request<SessionBooking>(
      {
        method: "POST",
        url: `/teacher/session-bookings/${bookingId}/review/`,
        data: payload,
      },
      "Could not submit your review of this request.",
    ),

  getWallet: () => request<WalletData>({ method: "GET", url: "/wallet/" }, "Could not load your wallet."),

  withdraw: (payload: WithdrawPayload) =>
    request<WithdrawResponse>(
      { method: "POST", url: "/withdraw/", data: payload },
      "Could not create your payout request.",
    ),

  getTeacherProfile: () =>
    request<TeacherProfileRecord>({ method: "GET", url: "/teacher/profile/" }, "Could not load your teacher profile."),

  updateTeacherProfile: (payload: Partial<TeacherProfileRecord>) =>
    request<TeacherProfileRecord>(
      { method: "PATCH", url: "/teacher/profile/", data: payload },
      "Could not save your profile.",
    ),

  getSubjects: async (): Promise<SubjectOption[]> => {
    const data = await request<unknown>({ method: "GET", url: "/subjects/" }, "Could not load subjects.");
    return asList<SubjectOption>(data);
  },

  getAvailability: async (): Promise<AvailabilitySlot[]> => {
    const data = await request<unknown>({ method: "GET", url: "/availability/" }, "Could not load availability.");
    return asList<AvailabilitySlot>(data);
  },

  createAvailability: (payload: { date: string; end_date: string }) =>
    request<AvailabilitySlot>(
      { method: "POST", url: "/availability/", data: payload },
      "Could not save the availability slot.",
    ),

  getCalendarEvents: async (): Promise<CalendarEventRecord[]> => {
    const data = await request<unknown>(
      { method: "GET", url: "/calendar/events/" },
      "Could not load your calendar.",
    );
    return asList<CalendarEventRecord>(data);
  },

  getTeacherVideos: async (teacherId: string): Promise<TeacherVideo[]> => {
    const data = await request<unknown>(
      { method: "GET", url: `/api/lessons/api/videos/teacher/${teacherId}/` },
      "Could not load your lesson videos.",
    );
    return asList<TeacherVideo>(data);
  },

  getMyCourses: async (): Promise<CourseOption[]> => {
    const data = await request<unknown>(
      { method: "GET", url: "/courses/", params: { mine: "1" } },
      "Could not load your courses.",
    );
    return asList<CourseOption>(data);
  },

  uploadTopicVideo: (payload: { course: string; title: string; description?: string; file: File }) => {
    const form = new FormData();
    form.append("course", payload.course);
    form.append("title", payload.title);
    if (payload.description) form.append("description", payload.description);
    form.append("content_file", payload.file);
    return request<TeacherVideo>(
      { method: "POST", url: "/topics/", data: form },
      "Could not upload this lesson video.",
    );
  },

  getTeacherRatings: async (teacherId: string): Promise<TeacherRatingSummary> => {
    try {
      return await request<TeacherRatingSummary>(
        { method: "GET", url: `/teachers/${teacherId}/ratings/` },
        "Could not load ratings.",
      );
    } catch (error) {
      if (error instanceof TeacherApiError && error.status === 404) {
        return { average_rating: null, rating_count: 0 };
      }
      throw error;
    }
  },
};

export default teacherApi;
