/**
 * Conferencing control plane — SBA-SAD-2026-004
 * Media plane: Jitsi / 8x8 (in-app embedding only)
 */
import axios from "axios";
import { authStorage } from "./authStorage";
import { getApiErrorMessage } from "../utils/errorMessages";

const getBaseUrl = () => {
  const rawBase = (
    process.env.REACT_APP_API_URL ||
    "https://studybuddy-backend-6vya.onrender.com/api"
  ).replace(/\/+$/, "");
  return rawBase.endsWith("/api") ? rawBase : `${rawBase}/api`;
};

const PREFIX = "/v1/conferencing";

export const client = axios.create({
  baseURL: getBaseUrl(),
  headers: {
    "Content-Type": "application/json",
    Accept: "application/json",
  },
});

// Attach Bearer token on every request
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

/** Set to false if backend conferencing routes are temporarily down */
export const CONFERENCING_API_ENABLED = true;

export const getErrorMessage = getApiErrorMessage;

/**
 * Normalize any backend response into a consistent shape
 * that both teacher and student classrooms can consume.
 */
export function adaptSessionPayload(data = {}) {
  return {
    live_session_id: data.live_session_id || data.id || null,
    room_url:
      data.room_url ||
      data.teacher_meeting_link ||
      data.student_meeting_link ||
      data.meeting_link ||
      data.link ||
      null,
    token: data.token || data.jwt || null,
    domain: data.domain || data.jitsi_domain || null,
    jaas_room_name: data.jaas_room_name || data.room_name || null,
    whiteboard_link: data.whiteboard_link || data.whiteboard_url || null,
    is_preview: Boolean(data.is_preview),
    preview_seconds: data.preview_seconds ?? data.preview_duration_seconds,
    raw: data,
  };
}

/**
 * Teacher creates / starts a live session
 * @param {string|number} sessionBookingId
 * @param {object} extra - { title, description }
 */
export async function initializeSession(sessionBookingId, extra = {}) {
  const body = {
    session_booking_id: sessionBookingId,
    ...(extra.title ? { title: extra.title } : {}),
    ...(extra.description ? { description: extra.description } : {}),
  };

  const res = await client.post(`${PREFIX}/initialize/`, body);
  return adaptSessionPayload(res.data);
}

/**
 * Student (or teacher re-join) joins an already initialized session
 */
export async function joinSession(liveSessionId, extra = {}) {
  const res = await client.post(`${PREFIX}/${liveSessionId}/join/`, extra);
  return adaptSessionPayload(res.data);
}

/**
 * Heartbeat – keep session alive + report media state
 */
export async function sendHeartbeat(liveSessionId, mediaState = {}) {
  const res = await client.post(`${PREFIX}/${liveSessionId}/heartbeat/`, {
    media_state: mediaState,
  });
  return res.data;
}

/**
 * Optional whiteboard snapshot persistence
 */
export async function saveWhiteboardSnapshot(liveSessionId, payload = {}) {
  const res = await client.post(
    `${PREFIX}/${liveSessionId}/whiteboard/`,
    payload,
  );
  return res.data;
}

/**
 * Teacher ends the class → triggers settlement
 */
export async function completeSession(liveSessionId, payload = {}) {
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
  whiteboard: saveWhiteboardSnapshot,
  complete: completeSession,
  getErrorMessage,
};

export default conferencingService;
