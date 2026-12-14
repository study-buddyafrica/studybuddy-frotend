import React, {
  useEffect,
  useMemo,
  useState,
  useRef,
  useCallback,
} from "react";
import {
  FaArrowLeft,
  FaBookOpen,
  FaCalendarAlt,
  FaCamera,
  FaDesktop,
  FaExternalLinkAlt,
  FaMicrophone,
  FaPaperPlane,
  FaPhoneSlash,
  FaRegClock,
  FaRedo,
  FaShareAlt,
  FaUsers,
  FaVideoSlash,
} from "react-icons/fa";
import axios from "axios";
import { FHOST } from "@/lib/authHelpers";
import { authStorage } from "@/lib/authStorage";
import { authService } from "@/services/authService";
import {
  conferencingService,
  getErrorMessage as confErr,
} from "@/services/conferencingService";
import { formatEATDateTime } from "@/utils/dateUtils";
import { getApiErrorMessage } from "@/utils/errorMessages";

const getSessionStartValue = (session: any) =>
  session?.started_at || session?.scheduled_start || session?.scheduled_time || null;

const getSessionStatus = (session: any) => {
  const now = Date.now();
  const startRaw = getSessionStartValue(session);
  const start = startRaw ? new Date(startRaw).getTime() : null;
  const end = session.ended_at ? new Date(session.ended_at).getTime() : null;

  if (
    session.status === "ended" ||
    session.status === "completed" ||
    (end && end <= now)
  ) {
    return "ended";
  }
  if (
    session.is_active === true ||
    session.status === "live" ||
    (start && start <= now && (!end || end > now))
  ) {
    return "live";
  }
  return "upcoming";
};

const isWithinJoinWindow = (session: any, now = Date.now()) => {
  const startRaw = getSessionStartValue(session);
  if (!startRaw) return true;
  const startMs = new Date(startRaw).getTime();
  if (Number.isNaN(startMs)) return true;
  return startMs - now <= 10 * 60 * 1000;
};

const getCountdownLabel = (session: any, now = Date.now()) => {
  const startRaw = getSessionStartValue(session);
  if (!startRaw) return null;
  const diffMs = new Date(startRaw).getTime() - now;
  if (Number.isNaN(diffMs) || diffMs <= 0) return null;
  const mins = Math.ceil(diffMs / 60000);
  if (mins < 60) return `Starts in ${mins}m`;
  const hrs = Math.floor(mins / 60);
  const remMins = mins % 60;
  return remMins > 0 ? `Starts in ${hrs}h ${remMins}m` : `Starts in ${hrs}h`;
};

const formatSessionDate = (value: any) => {
  if (!value) return "Time to be confirmed";
  return formatEATDateTime(value);
};

const getDurationLabel = (session: any) => {
  if (session.duration_minutes) return `${session.duration_minutes} min`;
  if (session.duration_hours) {
    const hours = Number(session.duration_hours);
    if (hours === 1) return "60 min";
    if (hours < 1) return `${Math.round(hours * 60)} min`;
    return `${hours} hr`;
  }
  if (session.started_at && session.ended_at) {
    const mins = Math.round(
      (new Date(session.ended_at).getTime() - new Date(session.started_at).getTime()) / 60000,
    );
    if (mins > 0) return `${mins} min`;
  }
  return null;
};

const getSubjectLabel = (session: any) =>
  session.subject_name ||
  session.subject?.name ||
  session.subject ||
  session.course_subject ||
  session.course?.subject?.name ||
  "CLASS";

const getTeacherLabel = (session: any) =>
  session.teacher_name ||
  session.teacher?.full_name ||
  (session.teacher?.first_name
    ? `${session.teacher.first_name} ${session.teacher.last_name || ""}`.trim()
    : null) ||
  session.instructor_name ||
  null;

const getJoinCount = (session: any) =>
  session.join_count ??
  session.participants_count ??
  session.attendees_count ??
  session.student_count ??
  null;

/** Reject Daily URLs, public meet.jit.si, and legacy meet.studybuddy.africa URLs */
const isUsableMeetingUrl = (url: any) => {
  if (!url || typeof url !== "string") return false;
  const u = url.toLowerCase();
  if (
    u.includes("mock.daily") ||
    u.includes("daily.co") ||
    u.includes("meet.studybuddy.africa") ||
    u.includes("meet.jit.si")
  ) {
    return false;
  }
  return true;
};

const parseJitsiRoom = (url: any) => {
  try {
    const u = new URL(url);
    const domain = u.hostname || "8x8.vc";
    if (domain === "meet.jit.si" || domain.includes("meet.studybuddy.africa")) {
      return { domain: "8x8.vc", roomName: null };
    }
    // Tenant-scoped room name retains all path segments (e.g. "app_id/room_name")
    const roomName = u.pathname.replace(/^\/+/, "").replace(/\/+$/, "");
    return { domain, roomName: roomName || null };
  } catch {
    return { domain: "8x8.vc", roomName: null };
  }
};

const isAllowedWhiteboardUrl = (url: any) => {
  if (!url || typeof url !== "string") return false;
  try {
    const u = new URL(url);
    if (u.protocol !== "https:" && u.protocol !== "http:") return false;
    const host = u.hostname.toLowerCase();
    return (
      host.endsWith("excalidraw.com") ||
      host.endsWith("studybuddy.africa") ||
      host === "8x8.vc" ||
      host.endsWith("8x8.vc") ||
      host === "localhost" ||
      host === "127.0.0.1"
    );
  } catch {
    return false;
  }
};

const loadJitsiScript = (domain = "8x8.vc") =>
  new Promise<void>((resolve, reject) => {
    if ((window as any).JitsiMeetExternalAPI) {
      resolve();
      return;
    }
    const host = domain && domain !== "meet.jit.si" ? domain : "8x8.vc";
    const src = `https://${host}/external_api.js`;
    const existing = document.querySelector(
      `script[src*="${host}/external_api.js"], script[data-jitsi-external-api="true"]`,
    );
    if (existing) {
      if ((window as any).JitsiMeetExternalAPI) {
        resolve();
        return;
      }
      existing.addEventListener("load", () => resolve(), { once: true });
      existing.addEventListener(
        "error",
        () => reject(new Error(`Failed to load conferencing script from ${host}`)),
        { once: true },
      );
      return;
    }
    const script = document.createElement("script");
    script.src = src;
    script.async = true;
    script.dataset.jitsiExternalApi = "true";
    script.onload = () => resolve();
    script.onerror = () =>
      reject(new Error(`Failed to load conferencing script from ${host}`));
    document.body.appendChild(script);
  });

const statusBadge = (status: any) => {
  if (status === "live") {
    return (
      <span className="inline-flex items-center gap-1.5 rounded-full bg-red-50 px-2.5 py-1 text-xs font-semibold text-red-600">
        <span className="h-1.5 w-1.5 rounded-full bg-red-500" />
        LIVE NOW
      </span>
    );
  }
  if (status === "ended") {
    return (
      <span className="rounded-full bg-gray-100 px-2.5 py-1 text-xs font-semibold text-gray-600">
        ENDED
      </span>
    );
  }
  return (
    <span className="rounded-full bg-blue-50 px-2.5 py-1 text-xs font-semibold text-blue-600">
      UPCOMING
    </span>
  );
};

const StudentLiveClass = ({ onEnterRoom, onLeaveRoom }: any) => {
  const [sessions, setSessions] = useState<any[]>([]);
  const [selectedSession, setSelectedSession] = useState<any>(null);
  const [view, setView] = useState("list");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [meetingUrl, setMeetingUrl] = useState<any>(null);
  const [meetingToken, setMeetingToken] = useState<any>(null);
  const [meetingRoomName, setMeetingRoomName] = useState<any>(null);
  const [meetingDomain, setMeetingDomain] = useState("8x8.vc");
  const [meetingLoading, setMeetingLoading] = useState(false);
  const [micOn, setMicOn] = useState(true);
  const [cameraOn, setCameraOn] = useState(true);
  const [shareOn, setShareOn] = useState(false);
  const [currentTime, setCurrentTime] = useState(Date.now());
  const [liveSessionId, setLiveSessionId] = useState<any>(null);
  const [isPreview, setIsPreview] = useState(false);
  const [previewSecondsLeft, setPreviewSecondsLeft] = useState<any>(null);

  const jitsiApiRef = useRef<any>(null);
  const jitsiContainerRef = useRef<any>(null);
  const heartbeatRef = useRef<any>(null);
  const [jitsiReady, setJitsiReady] = useState(false);
  const [chatMessages, setChatMessages] = useState<any[]>([]);
  const [chatInput, setChatInput] = useState("");

  const disposeJitsi = useCallback(() => {
    if (jitsiApiRef.current) {
      try {
        jitsiApiRef.current.dispose();
      } catch (_: any) {
        /* ignore */
      }
      jitsiApiRef.current = null;
    }
    setJitsiReady(false);
  }, []);

  const leaveRoom = useCallback(() => {
    if (heartbeatRef.current) {
      clearInterval(heartbeatRef.current);
      heartbeatRef.current = null;
    }
    if (liveSessionId && conferencingService.enabled) {
      conferencingService.leave(liveSessionId).catch(() => {});
    }
    if (jitsiApiRef.current) {
      try {
        jitsiApiRef.current.executeCommand("hangup");
      } catch (_: any) {
        /* ignore */
      }
    }
    disposeJitsi();
    setView("list");
    setMeetingUrl(null);
    setMeetingToken(null);
    setMeetingRoomName(null);
    setMeetingDomain("8x8.vc");
    setMeetingLoading(false);
    setShareOn(false);
    setLiveSessionId(null);
    setIsPreview(false);
    setPreviewSecondsLeft(null);
    onLeaveRoom?.();
  }, [disposeJitsi, liveSessionId, onLeaveRoom]);

  useEffect(() => {
    if (view !== "room") return undefined;

    const handleBeforeUnload = (event: BeforeUnloadEvent) => {
      event.preventDefault();
      event.returnValue =
        "An active classroom is in progress. Leaving will pause your session attendance.";
      return event.returnValue;
    };

    const handlePageHide = () => {
      if (heartbeatRef.current) {
        clearInterval(heartbeatRef.current);
        heartbeatRef.current = null;
      }
      if (liveSessionId && conferencingService.enabled) {
        conferencingService.leave(liveSessionId).catch(() => {});
      }
      disposeJitsi();
    };

    window.addEventListener("beforeunload", handleBeforeUnload);
    window.addEventListener("pagehide", handlePageHide);
    return () => {
      window.removeEventListener("beforeunload", handleBeforeUnload);
      window.removeEventListener("pagehide", handlePageHide);
    };
  }, [view, liveSessionId, disposeJitsi]);

  useEffect(() => {
    const interval = setInterval(() => setCurrentTime(Date.now()), 30000);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    let cancelled = false;

    if (!meetingUrl) {
      disposeJitsi();
      return undefined;
    }

    const initJitsi = async () => {
      try {
        const parsed = parseJitsiRoom(meetingUrl);
        const domain = meetingDomain || parsed.domain || "8x8.vc";
        const roomName = meetingRoomName || parsed.roomName;

        if (!roomName) {
          console.error("Could not determine tenant-scoped room name:", meetingUrl);
          setMeetingLoading(false);
          setError("Invalid meeting link for this class.");
          return;
        }

        if (!meetingToken) {
          console.error("No JaaS JWT token available for external API initialization.");
          setMeetingLoading(false);
          setError(
            "Classroom requires a valid conferencing token to join. Please contact support.",
          );
          return;
        }

        await loadJitsiScript(domain);
        if (cancelled || !jitsiContainerRef.current) return;

        disposeJitsi();

        const user = authStorage.getUserInfo?.() || {};
        const displayName =
          user.first_name || user.full_name || user.email || "Student";

        const api = new (window as any).JitsiMeetExternalAPI(domain, {
          roomName,
          jwt: meetingToken,
          parentNode: jitsiContainerRef.current,
          width: "100%",
          height: "100%",
          userInfo: { displayName },
          configOverwrite: {
            startWithAudioMuted: !micOn,
            startWithVideoMuted: !cameraOn,
            prejoinPageEnabled: false,
          },
          interfaceConfigOverwrite: {
            TOOLBAR_BUTTONS: [
              "microphone",
              "camera",
              "desktop",
              "hangup",
              "chat",
              "tileview",
            ],
          },
        });

        jitsiApiRef.current = api;
        setJitsiReady(true);
        setMeetingLoading(false);

        api.addEventListener("audioMuteStatusChanged", ({ muted }: any) => {
          setMicOn(!muted);
        });
        api.addEventListener("videoMuteStatusChanged", ({ muted }: any) => {
          setCameraOn(!muted);
        });
        api.addEventListener("readyToClose", () => {
          if (!cancelled) leaveRoom();
        });
      } catch (err: any) {
        if (!cancelled) {
          console.error("Jitsi init failed:", err);
          setMeetingLoading(false);
          setError(
            err.message
              ? `Could not start the in-app meeting: ${err.message}`
              : "Could not start the in-app meeting. Try Open in new tab.",
          );
          disposeJitsi();
        }
      }
    };

    initJitsi();
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [meetingUrl, meetingToken, meetingRoomName, meetingDomain]);

  useEffect(() => {
    if (!jitsiReady || !liveSessionId || !conferencingService.enabled) {
      return undefined;
    }

    const tick = () => {
      conferencingService
        .heartbeat(liveSessionId, {
          media_state: {
            audio_enabled: micOn,
            video_enabled: cameraOn,
          },
        })
        .catch((e: any) => console.warn("heartbeat:", confErr(e)));
    };

    tick();
    heartbeatRef.current = setInterval(tick, 30000);
    return () => {
      if (heartbeatRef.current) {
        clearInterval(heartbeatRef.current);
        heartbeatRef.current = null;
      }
    };
  }, [jitsiReady, liveSessionId, micOn, cameraOn]);

  useEffect(() => {
    if (!isPreview || !jitsiReady) {
      setPreviewSecondsLeft(null);
      return undefined;
    }

    setPreviewSecondsLeft(30);
    const id = setInterval(() => {
      setPreviewSecondsLeft((s: any) => {
        if (s == null) return s;
        if (s <= 1) {
          clearInterval(id);
          disposeJitsi();
          setMeetingUrl(null);
          setError(
            "Preview ended. Top up your wallet to continue the full class when payments are enabled.",
          );
          return 0;
        }
        return s - 1;
      });
    }, 1000);

    return () => clearInterval(id);
  }, [isPreview, jitsiReady, disposeJitsi]);

  const loadSessions = async () => {
    setLoading(true);
    setError("");

    let token = authStorage.getAccessToken();
    if (!token && authStorage.getRefreshToken()) {
      try {
        token = await authService.refreshToken();
      } catch (refreshError: any) {
        console.error("Unable to refresh token:", refreshError);
      }
    }
    if (!token) {
      setError(
        "Your session has expired. Please sign in again to view classes.",
      );
      setLoading(false);
      return;
    }

    try {
      const [sessionsRes, bookingsRes] = await Promise.all([
        axios.get(`${FHOST}/api/live-sessions/`, {
          headers: { Authorization: `Bearer ${token}` },
        }),
        axios
          .get(`${FHOST}/api/student/session-bookings/`, {
            headers: { Authorization: `Bearer ${token}` },
          })
          .catch(() => ({ data: [] })),
      ]);
      const liveList = sessionsRes.data?.results || sessionsRes.data || [];
      const bookingList = bookingsRes.data?.results || bookingsRes.data || [];
      const byId = new Map();

      (Array.isArray(liveList) ? liveList : []).forEach((s) => {
        byId.set(String(s.id), { ...s, _source: "live" });
      });

      (Array.isArray(bookingList) ? bookingList : []).forEach((b) => {
        const key = String(b.live_session_id || b.session_id || b.id);
        if (!byId.has(key)) {
          byId.set(key, {
            ...b,
            id: key,
            session_booking_id: b.id,
            started_at: b.scheduled_start || b.scheduled_time || b.started_at,
            title: b.topic || b.title || b.course_title || "Booked class",
            teacher_name: b.teacher_name || b.teacher?.full_name,
            _source: "booking",
          });
        } else {
          const existing = byId.get(key);
          byId.set(key, {
            ...existing,
            session_booking_id: b.id,
            is_allowed: b.is_allowed ?? existing.is_allowed,
            attended: b.attended ?? existing.attended,
            cost: b.cost ?? existing.cost,
            teacher_name:
              existing.teacher_name || b.teacher_name || b.teacher?.full_name,
          });
        }
      });

      const nextSessions = Array.from(byId.values()).sort((a, b) => {
        const da = new Date(getSessionStartValue(a) || 0).getTime();
        const db = new Date(getSessionStartValue(b) || 0).getTime();
        return db - da;
      });
      setSessions(nextSessions);
      setSelectedSession((current: any) =>
        current
          ? nextSessions.find((session: any) => String(session.id) === String(current.id)) || null
          : null,
      );
    } catch (requestError: any) {
      console.error("Error fetching sessions:", requestError);
      setError(
        getApiErrorMessage(
          requestError,
          "We could not load your classes. Check your connection and try again.",
        ),
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadSessions();
  }, []);

  const groupedSessions = useMemo(() => {
    return sessions.reduce(
      (groups, session) => {
        groups[getSessionStatus(session)].push(session);
        return groups;
      },
      { live: [], upcoming: [], ended: [] },
    );
  }, [sessions, currentTime]);

  const resolveLiveSessionId = async (session: any) => {
    if (!session) return null;

    // 1. Explicit live session id on payload
    if (session.live_session_id) {
      return session.live_session_id;
    }
    if (
      session.live_session &&
      typeof session.live_session === "object" &&
      session.live_session.id
    ) {
      return session.live_session.id;
    }
    if (
      typeof session.live_session === "string" &&
      session.live_session.trim()
    ) {
      return session.live_session.trim();
    }

    // 2. Explicit session_id if distinct from booking id
    if (
      session.session_id &&
      session.session_id !== session.id &&
      session.session_id !== session.session_booking_id &&
      session.session_id !== session.booking_id
    ) {
      return session.session_id;
    }

    // 3. If session represents a booking, resolve the actual LiveSession model ID from the backend
    const bookingId =
      session.session_booking_id ||
      session.booking_id ||
      (session.scheduled_start ||
      session.teacher_id ||
      session.cost ||
      session.is_allowed !== undefined ||
      session.attended !== undefined ||
      session.course !== undefined
        ? session.id
        : null);

    if (bookingId) {
      const token = authStorage.getAccessToken();
      if (token) {
        try {
          const res = await axios.post(
            `${FHOST}/api/student/live-session/${bookingId}/join/`,
            {},
            { headers: { Authorization: `Bearer ${token}` } },
          );
          const resolvedId =
            res.data?.session?.id || res.data?.session?.live_session_id;
          if (resolvedId) {
            return resolvedId;
          }
        } catch {
          // Teacher has not created/initialized the live session for this booking
          return null;
        }
      }
      return null;
    }

    // 4. Session payload explicitly proves equivalence to a LiveSession model
    // (e.g. from GET /api/live-sessions/ with LiveSessionSerializer fields).
    // Must NOT be an unverified booking route ID or booking object.
    const isProvenLiveSession =
      session.id &&
      !session.scheduled_start &&
      !session.teacher_id &&
      !session.course &&
      session.is_allowed === undefined &&
      (session.student_meeting_link !== undefined ||
        session.teacher_meeting_link !== undefined ||
        session.started_at !== undefined);

    if (isProvenLiveSession) {
      return session.id;
    }

    return null;
  };

  const resolveMeetingForSession = async (session: any) => {
    const id = await resolveLiveSessionId(session);
    if (!id) {
      const err = new Error(
        "This class session has not been initialized by the teacher yet.",
      );
      (err as any).isUninitialized = true;
      throw err;
    }

    if (!conferencingService.enabled) {
      throw new Error(
        "Classroom is currently unavailable. Conferencing service is disabled.",
      );
    }

    const joined = await conferencingService.join(id);
    if (!joined) {
      throw new Error(
        "Classroom is currently unavailable. Failed to join session.",
      );
    }

    if (!joined.room_url || !isUsableMeetingUrl(joined.room_url)) {
      throw new Error(
        "Classroom is currently unavailable. No valid meeting link returned.",
      );
    }

    if (!joined.token) {
      throw new Error(
        "Classroom is currently unavailable: missing conferencing access token. Please verify configuration.",
      );
    }

    setLiveSessionId(joined.live_session_id || id);
    setIsPreview(Boolean(joined.is_preview));
    if (joined.whiteboard_link) {
      setSelectedSession((s: any) =>
        s
          ? {
              ...s,
              whiteboard_link: s.whiteboard_link || joined.whiteboard_link,
            }
          : s,
      );
    }

    return joined;
  };

  const openRoom = async (session: any, shouldJoinCall = true) => {
    setError("");
    setSelectedSession(session);
    setView("room");
    setMeetingUrl(null);
    setMeetingToken(null);
    setMeetingRoomName(null);
    setMeetingDomain("8x8.vc");
    setLiveSessionId(null);
    setIsPreview(false);
    setPreviewSecondsLeft(null);
    disposeJitsi();
    onEnterRoom?.();

    setChatMessages([
      {
        id: "sys-1",
        author: "StudyBuddy",
        text: "Use the footer for mic, camera and share when connected.",
        at: new Date().toISOString(),
      },
    ]);

    if (!shouldJoinCall) return;

    try {
      setMeetingLoading(true);
      const joinedData = await resolveMeetingForSession(session);
      let targetUrl = joinedData.room_url;
      if (joinedData.token && targetUrl && !targetUrl.includes("#jwt=")) {
        targetUrl = `${targetUrl}#jwt=${joinedData.token}`;
      }
      setMeetingUrl(targetUrl);
      setMeetingToken(joinedData.token);
      setMeetingRoomName(joinedData.jaas_room_name || joinedData.room_name);
      setMeetingDomain(joinedData.domain || "8x8.vc");
    } catch (err: any) {
      console.error("Meeting join failed:", err);
      setMeetingUrl(null);
      setMeetingToken(null);
      setMeetingRoomName(null);
      setMeetingDomain("8x8.vc");
      setLiveSessionId(null);
      disposeJitsi();

      const status = err.response?.status;
      if (
        err.isUninitialized ||
        err.message ===
          "This class session has not been initialized by the teacher yet." ||
        err.response?.data?.detail === "Live session not created yet."
      ) {
        setError(
          "This class session has not been initialized by the teacher yet.",
        );
      } else if (
        err.message &&
        err.message.includes("missing conferencing access token")
      ) {
        setError(err.message);
      } else if (status === 503) {
        setError(
          confErr(
            err,
            "Conferencing service is currently misconfigured or unavailable. Please contact support.",
          ),
        );
      } else if (status === 404) {
        setError(
          "Classroom is currently unavailable. Session not found.",
        );
      } else if (status === 401) {
        setError("Classroom is currently unavailable. Please sign in again.");
      } else if (status === 403) {
        setError(
          "Classroom is currently unavailable. You are not authorized to join this session.",
        );
      } else if (status && status >= 500) {
        setError(
          confErr(
            err,
            "Classroom is currently unavailable. Please try again later.",
          ),
        );
      } else if (err.code === "ERR_NETWORK" || !err.response) {
        setError(
          err.message?.includes("Classroom is currently unavailable")
            ? err.message
            : "Classroom is currently unavailable. Check your connection and try again.",
        );
      } else {
        setError(
          confErr(
            err,
            "Classroom is currently unavailable. Please try again later.",
          ),
        );
      }
    } finally {
      setMeetingLoading(false);
    }
  };

  const toggleMic = () => {
    if (jitsiApiRef.current) {
      jitsiApiRef.current.executeCommand("toggleAudio");
    } else {
      setMicOn((v) => !v);
    }
  };

  const toggleCamera = () => {
    if (jitsiApiRef.current) {
      jitsiApiRef.current.executeCommand("toggleVideo");
    } else {
      setCameraOn((v) => !v);
    }
  };

  const toggleShare = () => {
    if (jitsiApiRef.current) {
      jitsiApiRef.current.executeCommand("toggleShareScreen");
      setShareOn((v) => !v);
    } else {
      setShareOn((v) => !v);
    }
  };

  const handleMarkAttended = async (session: any) => {
    const token = authStorage.getAccessToken();
    if (!token) {
      setError("Your session has expired. Please sign in again.");
      return;
    }

    try {
      const bookingId =
        session.session_booking_id ||
        session.booking_id ||
        session.session?.id ||
        session.id;

      await axios.patch(
        `${FHOST}/api/student/session-bookings/${bookingId}/`,
        { attended: true },
        { headers: { Authorization: `Bearer ${token}` } },
      );
      setSessions((previous: any) =>
        previous.map((item: any) =>
          item.id === session.id ? { ...item, attended: true } : item,
        ),
      );
      setSelectedSession((previous: any) =>
        previous && previous.id === session.id
          ? { ...previous, attended: true }
          : previous,
      );
    } catch (requestError: any) {
      setError(
        requestError.response?.data?.detail ||
          "We could not update attendance. Please try again.",
      );
    }
  };

  const sendChat = (e: any) => {
    e.preventDefault();
    const text = chatInput.trim();
    if (!text) return;

    if (jitsiApiRef.current && jitsiReady) {
      try {
        jitsiApiRef.current.executeCommand("sendChatMessage", text);
      } catch (err: any) {
        console.error("Jitsi sendChatMessage failed:", err);
      }
    }

    setChatMessages((prev) => [
      ...prev,
      {
        id: `${Date.now()}`,
        author: "You",
        text,
        at: new Date().toISOString(),
      },
    ]);
    setChatInput("");
  };

  const renderSessionCard = (session: any) => {
    const status = getSessionStatus(session);
    const withinJoinWindow = isWithinJoinWindow(session, currentTime);
    const canOpen = status === "live" || (status !== "ended" && withinJoinWindow);
    const countdown = status === "upcoming" ? getCountdownLabel(session, currentTime) : null;
    const duration = getDurationLabel(session);
    const teacher = getTeacherLabel(session);
    const joinCount = getJoinCount(session);
    const subject = getSubjectLabel(session);
    const metaParts = [
      formatSessionDate(getSessionStartValue(session)),
      countdown,
      duration,
      teacher,
    ].filter(Boolean);

    return (
      <div
        key={session.id}
        className="w-full rounded-2xl border border-gray-200 bg-white p-5 text-left transition hover:shadow-md"
      >
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0 flex-1">
            <p className="text-xs font-semibold uppercase tracking-wide text-[#01B0F1]">
              {subject}
            </p>
            <h3 className="mt-1 text-lg font-semibold text-gray-900">
              {session.title || "Live class"}
            </h3>
            <p className="mt-1 text-sm text-gray-500">
              {metaParts.join(" · ")}
            </p>
            {joinCount != null && (
              <p className="mt-2 flex items-center gap-1.5 text-sm text-gray-500">
                <FaUsers className="text-gray-400" />
                {joinCount} joining
              </p>
            )}
          </div>
          <div className="flex flex-col items-end gap-3">
            {statusBadge(status)}
            {status === "ended" ? (
              <button
                type="button"
                onClick={() => openRoom(session, false)}
                className="text-sm font-semibold text-[#015575] hover:underline"
              >
                View recap →
              </button>
            ) : (
              <button
                type="button"
                onClick={() => openRoom(session, true)}
                disabled={!canOpen}
                className={`text-sm font-semibold ${
                  canOpen ? "text-[#015575] hover:underline" : "text-gray-400"
                }`}
              >
                Open class →
              </button>
            )}
          </div>
        </div>
      </div>
    );
  };

  if (view === "room" && selectedSession) {
    const status = getSessionStatus(selectedSession);
    const teacher = getTeacherLabel(selectedSession);
    const subject = getSubjectLabel(selectedSession);
    const joinCount = getJoinCount(selectedSession);

    return (
      <div className="flex h-[100dvh] max-h-[100dvh] flex-col overflow-hidden bg-[#f7f8fa]">
        <header className="flex shrink-0 items-center justify-between gap-4 border-b border-gray-200 bg-white px-4 py-3 sm:px-6">
          <div className="flex min-w-0 items-start gap-3">
            <button
              type="button"
              onClick={leaveRoom}
              className="mt-1 rounded-lg p-2 text-gray-500 hover:bg-gray-100"
              aria-label="Back"
            >
              <FaArrowLeft />
            </button>
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-[11px] font-bold uppercase tracking-wider text-[#01B0F1]">
                  {subject}
                </span>
                {statusBadge(status)}
              </div>
              <h1 className="truncate text-lg font-bold text-gray-900 sm:text-xl">
                {selectedSession.title || "Live class"}
              </h1>
              <p className="mt-0.5 flex flex-wrap items-center gap-x-2 text-sm text-gray-500">
                <span className="inline-flex items-center gap-1">
                  <FaRegClock />
                  {formatSessionDate(selectedSession.started_at)}
                </span>
                {getDurationLabel(selectedSession) && (
                  <span>· {getDurationLabel(selectedSession)}</span>
                )}
                {joinCount != null && (
                  <span className="inline-flex items-center gap-1">
                    · <FaUsers className="text-gray-400" /> {joinCount} joining
                  </span>
                )}
                {teacher && <span>· {teacher}</span>}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={leaveRoom}
            className="inline-flex shrink-0 items-center gap-2 rounded-xl bg-red-500 px-4 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-red-600"
          >
            <FaPhoneSlash /> Leave class
          </button>
        </header>

        {previewSecondsLeft != null && previewSecondsLeft > 0 && (
          <div className="shrink-0 bg-amber-50 px-4 py-2 text-center text-sm font-medium text-amber-900">
            Preview mode: {previewSecondsLeft}s left
          </div>
        )}

        {error && (
          <div className="shrink-0 border-b border-red-100 bg-red-50 px-4 py-2 text-center text-sm text-red-700">
            {error}
          </div>
        )}

        <div className="grid min-h-0 flex-1 grid-cols-1 overflow-hidden lg:grid-cols-[minmax(0,1.2fr)_minmax(280px,0.8fr)]">
          <section className="flex min-h-0 flex-col overflow-hidden p-2 sm:p-3">
            <div className="flex min-h-0 flex-1 flex-col overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-sm">
              <div className="flex shrink-0 items-center justify-between border-b border-gray-100 px-3 py-2">
                <div className="flex items-center gap-2">
                  <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#e8f7fc] text-[#01B0F1]">
                    <FaDesktop />
                  </span>
                  <div>
                    <p className="text-sm font-semibold text-gray-800">
                      Shared whiteboard
                    </p>
                    <p className="text-xs text-gray-500">
                      Live with everyone in class
                    </p>
                  </div>
                </div>
                {selectedSession.whiteboard_link && (
                  <a
                    href={selectedSession.whiteboard_link}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="rounded-lg border border-gray-200 px-2.5 py-1 text-xs font-semibold text-gray-600 hover:bg-gray-50"
                  >
                    Open full
                  </a>
                )}
              </div>

              <div className="relative min-h-0 flex-1 overflow-hidden bg-white">
                {selectedSession.whiteboard_link && isAllowedWhiteboardUrl(selectedSession.whiteboard_link) ? (
                  <iframe
                    title={`${selectedSession.title || "Class"} whiteboard`}
                    src={selectedSession.whiteboard_link}
                    className="absolute inset-0 h-full w-full border-0"
                  />
                ) : (
                  <div className="flex h-full min-h-[280px] flex-col items-center justify-center text-center text-gray-500">
                    <FaDesktop className="text-3xl text-gray-300" />
                    <p className="mt-3 font-medium text-gray-700">
                      No whiteboard link yet
                    </p>
                  </div>
                )}
              </div>
            </div>
          </section>

          <aside className="flex min-h-0 flex-col overflow-hidden border-t border-gray-200 bg-white lg:border-l lg:border-t-0">
            <div className="relative shrink-0 bg-[#0f2744] px-3 pb-3 pt-3 text-white">
              <div className="relative aspect-video min-h-[220px] w-full overflow-hidden rounded-xl bg-black/40 sm:min-h-[260px]">
                {meetingLoading && !jitsiReady && (
                  <div className="absolute inset-0 z-10 flex items-center justify-center bg-black/50 text-sm text-blue-100">
                    Starting meeting…
                  </div>
                )}
                {meetingUrl ? (
                  <div
                    ref={jitsiContainerRef}
                    className="absolute inset-0 h-full w-full"
                  />
                ) : (
                  <div className="flex h-full flex-col items-center justify-center gap-1 px-3 text-center text-sm text-blue-100">
                    <p>{error || "No meeting link yet"}</p>
                    <p className="text-xs text-blue-200/80">
                      {error
                        ? "Please wait for your teacher or try again later"
                        : "Whiteboard still works on the left"}
                    </p>
                  </div>
                )}
              </div>
              <div className="mt-2 flex items-center justify-between gap-2 px-1">
                <div className="min-w-0">
                  <p className="truncate text-sm font-semibold">
                    {teacher || "Teacher"}
                  </p>
                  <p className="text-[11px] text-blue-200">
                    {meetingLoading && !jitsiReady
                      ? "Connecting…"
                      : jitsiReady
                        ? "Connected · use footer controls"
                        : meetingUrl
                          ? "Meeting link ready"
                          : "Waiting for meeting"}
                  </p>
                </div>
                {meetingUrl && (
                  <a
                    href={meetingUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex shrink-0 items-center gap-1.5 rounded-lg bg-white/15 px-2.5 py-1.5 text-[11px] font-semibold text-white hover:bg-white/25"
                  >
                    <FaExternalLinkAlt className="text-[10px]" />
                    Open in new tab
                  </a>
                )}
              </div>
            </div>

            <div className="min-h-0 flex-1 space-y-4 overflow-y-auto px-4 py-3">
              {chatMessages.map((msg) => (
                <div key={msg.id}>
                  <p className="mb-1 text-xs font-semibold text-gray-700">
                    {msg.author}
                  </p>
                  <div
                    className={`inline-block max-w-[95%] rounded-2xl px-3 py-2 text-sm leading-relaxed ${
                      msg.author === "You"
                        ? "bg-[#e8f7fc] text-gray-800"
                        : "bg-[#eef2ff] text-gray-700"
                    }`}
                  >
                    {msg.text}
                  </div>
                </div>
              ))}
            </div>

            <form
              onSubmit={sendChat}
              className="flex shrink-0 gap-2 border-t border-gray-100 p-3"
            >
              <input
                type="text"
                value={chatInput}
                onChange={(e: any) => setChatInput(e.target.value)}
                placeholder="Message the class..."
                className="flex-1 rounded-full border border-gray-200 bg-gray-50 px-4 py-2.5 text-sm outline-none focus:border-[#01B0F1] focus:bg-white focus:ring-1 focus:ring-[#01B0F1]"
              />
              <button
                type="submit"
                className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#015575] text-white hover:bg-[#01415e]"
              >
                <FaPaperPlane className="text-sm" />
              </button>
            </form>
          </aside>
        </div>

        <footer className="flex shrink-0 items-center justify-between gap-3 border-t border-gray-200 bg-white px-4 py-3 sm:px-6">
          <p className="hidden items-center gap-2 text-sm text-emerald-600 sm:inline-flex">
            <span className="h-2 w-2 rounded-full bg-emerald-500" />
            {jitsiReady
              ? "Controls linked to call"
              : meetingUrl
                ? "Meeting ready"
                : "In classroom"}
          </p>

          <div className="mx-auto flex items-center gap-2 sm:mx-0">
            <button
              type="button"
              onClick={toggleMic}
              className={`flex h-11 w-11 items-center justify-center rounded-full border ${
                micOn
                  ? "border-gray-200 bg-gray-50 text-gray-700"
                  : "border-red-500 bg-red-500 text-white"
              }`}
              aria-label="Microphone"
            >
              <FaMicrophone />
            </button>
            <button
              type="button"
              onClick={toggleCamera}
              className={`flex h-11 w-11 items-center justify-center rounded-full border ${
                cameraOn
                  ? "border-gray-200 bg-gray-50 text-gray-700"
                  : "border-red-500 bg-red-500 text-white"
              }`}
              aria-label="Camera"
            >
              {cameraOn ? <FaCamera /> : <FaVideoSlash />}
            </button>
            <button
              type="button"
              onClick={toggleShare}
              className={`flex h-11 w-11 items-center justify-center rounded-full border ${
                shareOn
                  ? "border-[#01B0F1] bg-[#01B0F1] text-white"
                  : "border-gray-200 bg-gray-50 text-gray-700"
              }`}
              aria-label="Share screen"
            >
              <FaShareAlt />
            </button>
            <button
              type="button"
              onClick={leaveRoom}
              className="flex h-11 w-11 items-center justify-center rounded-full bg-red-500 text-white hover:bg-red-600"
              aria-label="Leave"
            >
              <FaPhoneSlash />
            </button>
          </div>

          <div className="flex items-center gap-2">
            {!selectedSession.attended && status !== "upcoming" && (
              <button
                type="button"
                onClick={() => handleMarkAttended(selectedSession)}
                className="rounded-full bg-green-600 px-3 py-2 text-xs font-semibold text-white hover:bg-green-700"
              >
                Mark attended
              </button>
            )}
          </div>
        </footer>
      </div>
    );
  }

  return (
    <div className="min-h-0 bg-transparent">
      <div className="mb-6 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="mb-1 text-xs font-semibold uppercase tracking-wide text-[#01B0F1]">
            StudyBuddy · Learning room
          </p>
          <h1 className="text-2xl font-bold text-gray-900 sm:text-3xl">
            My classes
          </h1>
          <p className="mt-1 text-gray-500">
            Tap a class to open the live call, chat and whiteboard.
          </p>
        </div>
        <button
          type="button"
          onClick={loadSessions}
          className="inline-flex items-center justify-center gap-2 rounded-full border border-gray-200 bg-white px-4 py-2 text-sm font-semibold text-gray-700 hover:bg-gray-50"
        >
          <FaRedo /> Refresh
        </button>
      </div>

      {error && view === "list" && (
        <div className="mb-5 flex flex-col justify-between gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700 sm:flex-row sm:items-center">
          <span>{error}</span>
          <button
            type="button"
            onClick={loadSessions}
            className="font-semibold underline"
          >
            Try again
          </button>
        </div>
      )}

      {loading ? (
        <div className="rounded-2xl border border-gray-200 bg-white p-10 text-center">
          <div className="mx-auto h-10 w-10 animate-spin rounded-full border-4 border-gray-200 border-t-[#01B0F1]" />
          <p className="mt-4 text-gray-600">Loading your classes...</p>
        </div>
      ) : sessions.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-gray-300 bg-white p-10 text-center">
          <FaBookOpen className="mx-auto text-4xl text-gray-300" />
          <h2 className="mt-4 text-lg font-semibold text-gray-800">
            No classes yet
          </h2>
          <p className="mx-auto mt-2 max-w-md text-gray-500">
            Once a teacher schedules a class for you, it will appear here.
          </p>
        </div>
      ) : (
        <section className="mx-auto max-w-3xl space-y-8">
          <div>
            <h2 className="mb-3 flex items-center gap-2 text-xs font-semibold uppercase tracking-wide text-gray-500">
              <FaCalendarAlt className="text-gray-400" />
              Happening now
            </h2>
            <div className="space-y-3">
              {groupedSessions.live.length ? (
                groupedSessions.live.map(renderSessionCard)
              ) : (
                <p className="rounded-2xl border border-dashed border-gray-200 bg-white px-4 py-6 text-sm text-gray-500">
                  No live classes right now.
                </p>
              )}
            </div>
          </div>

          <div>
            <h2 className="mb-3 flex items-center gap-2 text-xs font-semibold uppercase tracking-wide text-gray-500">
              <FaCalendarAlt className="text-gray-400" />
              Upcoming
            </h2>
            <div className="space-y-3">
              {groupedSessions.upcoming.length ? (
                groupedSessions.upcoming.map(renderSessionCard)
              ) : (
                <p className="rounded-2xl border border-dashed border-gray-200 bg-white px-4 py-6 text-sm text-gray-500">
                  No upcoming classes.
                </p>
              )}
            </div>
          </div>

          <div>
            <h2 className="mb-3 flex items-center gap-2 text-xs font-semibold uppercase tracking-wide text-gray-500">
              <FaCalendarAlt className="text-gray-400" />
              Past sessions
            </h2>
            <div className="space-y-3">
              {groupedSessions.ended.length ? (
                groupedSessions.ended.map(renderSessionCard)
              ) : (
                <p className="rounded-2xl border border-dashed border-gray-200 bg-white px-4 py-6 text-sm text-gray-500">
                  No past sessions yet.
                </p>
              )}
            </div>
          </div>
        </section>
      )}
    </div>
  );
};

export default StudentLiveClass;
