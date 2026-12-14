/**
 * Conferencing control plane — SBA-SAD-2026-004 endpoints.
 * Media plane: Jitsi / 8x8 (not Daily.co embeds).
 */
import axios, { type AxiosInstance, type InternalAxiosRequestConfig } from "axios";
import { authStorage } from "@/lib/authStorage";
import type {
  AdaptedSessionPayload,
  ConferencingExtra,
} from "@/types/conferencing";

const getBaseUrl = (): string => {
  const rawBase = (
    process.env.NEXT_PUBLIC_API_URL ||
    (typeof window !== "undefined" && window.location?.origin
      ? `${window.location.origin}/api`
      : "http://127.0.0.1:8000/api")
  ).replace(/\/+$/, "");
  return rawBase.endsWith("/api") ? rawBase : `${rawBase}/api`;
};

const PREFIX = "/v1/conferencing";

export const client: AxiosInstance = axios.create({
  baseURL: getBaseUrl(),
  headers: { "Content-Type": "application/json", Accept: "application/json" },
});

client.interceptors.request.use((config: InternalAxiosRequestConfig) => {
  config.baseURL = getBaseUrl();
  const token = authStorage.getAccessToken();
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

/** Flip false if backend routes are down */
export const CONFERENCING_API_ENABLED = true;

export const getErrorMessage = (
  err: any,
  fallback: string = "Something went wrong",
): string => {
  const data = err?.response?.data;
  if (!data) return err?.message || fallback;
  if (typeof data === "string") return data;
  if (data.detail) return String(data.detail);
  if (data.message) return String(data.message);
  if (Array.isArray(data.errors) && data.errors[0]?.detail) {
    return data.errors[0].detail;
  }
  try {
    return JSON.stringify(data);
  } catch {
    return fallback;
  }
};

export function adaptSessionPayload(
  data: Record<string, any> = {},
): AdaptedSessionPayload {
  const d = data?.data || data || {};
  return {
    live_session_id: d.live_session_id || d.id || null,
    session_id: d.session_id || d.booking_id || null,
    room_name: d.room_name || d.jaas_room_name || null,
    jaas_room_name: d.jaas_room_name || d.room_name || null,
    room_url:
      d.room_url ||
      d.teacher_meeting_link ||
      d.student_meeting_link ||
      d.meeting_link ||
      d.link ||
      null,
    student_meeting_link: d.student_meeting_link || null,
    teacher_meeting_link: d.teacher_meeting_link || null,
    token: d.token || d.jwt || null,
    jwt: d.jwt || d.token || null,
    domain: d.domain || d.jitsi_domain || "8x8.vc",
    subject: d.subject || d.course_title || "Live Class",
    whiteboard_link: d.whiteboard_link || d.whiteboard_url || null,
    whiteboard: d.whiteboard || null,
    is_preview: Boolean(d.is_preview),
    preview_seconds: d.preview_seconds ?? d.preview_duration_seconds,
    raw: d,
  };
}

export async function initializeSession(
  sessionBookingId: string | number,
  extra: ConferencingExtra = {},
): Promise<AdaptedSessionPayload> {
  const body = {
    session_booking_id: sessionBookingId,
    ...(extra.title ? { title: extra.title } : {}),
    ...(extra.description ? { description: extra.description } : {}),
  };
  const res = await client.post(`${PREFIX}/initialize/`, body);
  return adaptSessionPayload(res.data);
}

export async function joinSession(
  liveSessionId: string | number,
  extra: Record<string, unknown> = {},
): Promise<AdaptedSessionPayload> {
  const res = await client.post(`${PREFIX}/${liveSessionId}/join/`, extra);
  return adaptSessionPayload(res.data);
}

export async function sendHeartbeat(
  liveSessionId: string | number,
  mediaState: Record<string, unknown> = {},
): Promise<unknown> {
  const res = await client.post(`${PREFIX}/${liveSessionId}/heartbeat/`, {
    media_state: mediaState,
  });
  return res.data;
}

export async function saveWhiteboardSnapshot(
  liveSessionId: string | number,
  payload: any = {},
): Promise<unknown> {
  const body =
    payload?.snapshot !== undefined ? payload : { snapshot: payload };
  const res = await client.post(
    `${PREFIX}/${liveSessionId}/whiteboard/`,
    body,
  );
  return res.data;
}

export const saveWhiteboard = saveWhiteboardSnapshot;

export async function leaveSession(
  liveSessionId: string | number,
  payload: Record<string, unknown> = {},
): Promise<unknown> {
  const res = await client.post(
    `${PREFIX}/${liveSessionId}/leave/`,
    payload,
  );
  return res.data;
}

export async function completeSession(
  liveSessionId: string | number,
  payload: Record<string, unknown> = {},
): Promise<unknown> {
  const res = await client.post(
    `${PREFIX}/${liveSessionId}/complete/`,
    payload,
  );
  return res.data;
}

export const conferencingService = {
  enabled: CONFERENCING_API_ENABLED,
  initialize: initializeSession,
  join: joinSession,
  heartbeat: sendHeartbeat,
  leave: leaveSession,
  whiteboard: saveWhiteboardSnapshot,
  saveWhiteboard: saveWhiteboardSnapshot,
  complete: completeSession,
};

export default conferencingService;
