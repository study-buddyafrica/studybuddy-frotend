import React, { useState, useEffect, useRef, useCallback } from "react";
import axios from "axios";
import { authStorage } from "../../services/authStorage";
import { authService } from "../../services/authService";
import conferencingService, {
  getErrorMessage,
} from "../../services/conferencingService";
import DashboardPageShell, {
  DashboardCard,
} from "../layout/DashboardPageShell";

const FHOST =
  process.env.REACT_APP_API_URL ||
  "https://studybuddy-backend-6vya.onrender.com";

/* ---------- Helpers ---------- */
const formatEAT = (value) => {
  if (!value) return "Time to be confirmed";
  try {
    return new Date(value).toLocaleString("en-KE", {
      timeZone: "Africa/Nairobi",
      weekday: "short",
      month: "short",
      day: "numeric",
      hour: "numeric",
      minute: "2-digit",
    });
  } catch {
    return "Invalid date";
  }
};

const isUsableMeetingUrl = (url) => {
  if (!url || typeof url !== "string") return false;
  // Block only known mock/daily links
  if (url.includes("mock.daily") || url.includes("daily.co/mock")) return false;
  return true;
};

const parseJitsiRoom = (roomUrl, domainHint) => {
  if (!roomUrl) return { domain: domainHint || "meet.jit.si", roomName: null };

  try {
    const url = new URL(roomUrl);
    const domain = domainHint || url.hostname;
    const roomName = url.pathname.replace(/^\//, "") || null;
    return { domain, roomName };
  } catch {
    return { domain: domainHint || "meet.jit.si", roomName: roomUrl };
  }
};

/* ---------- Component ---------- */
const StudentLiveClass = () => {
  const [sessions, setSessions] = useState([]);
  const [selectedSession, setSelectedSession] = useState(null);
  const [view, setView] = useState("list"); // "list" | "room"
  const [loading, setLoading] = useState(true);
  const [joining, setJoining] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const jitsiContainerRef = useRef(null);
  const jitsiApiRef = useRef(null);
  const heartbeatRef = useRef(null);
  const currentLiveSessionIdRef = useRef(null);

  /* ---------- Load sessions (B1: merge live-sessions + bookings) ---------- */
  const loadSessions = useCallback(async () => {
    setLoading(true);
    setError("");
    setSuccess("");

    let token = authStorage.getAccessToken();
    if (!token && authStorage.getRefreshToken()) {
      try {
        token = await authService.refreshToken();
      } catch (e) {
        console.error("Token refresh failed", e);
      }
    }

    if (!token) {
      setError("Your session has expired. Please sign in again.");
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
        byId.set(String(s.id), {
          ...s,
          _source: "live",
        });
      });

      (Array.isArray(bookingList) ? bookingList : []).forEach((b) => {
        const key = String(b.live_session_id || b.session_id || b.id);
        if (!byId.has(key)) {
          byId.set(key, {
            ...b,
            id: key,
            session_booking_id: b.id,
            started_at: b.scheduled_start || b.started_at,
            title: b.title || b.course_title || "Booked class",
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
        const da = new Date(a.started_at || a.scheduled_start || 0);
        const db = new Date(b.started_at || b.scheduled_start || 0);
        return db - da;
      });

      setSessions(nextSessions);
      setSelectedSession((current) =>
        current
          ? nextSessions.find((s) => String(s.id) === String(current.id)) ||
            null
          : null,
      );
    } catch (err) {
      console.error("Error loading sessions:", err);
      setError(
        getErrorMessage(
          err,
          "We could not load your classes. Please check your connection.",
        ),
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadSessions();
  }, [loadSessions]);

  /* ---------- Leave room helper ---------- */
  const leaveRoom = useCallback(() => {
    if (heartbeatRef.current) {
      clearInterval(heartbeatRef.current);
      heartbeatRef.current = null;
    }

    if (jitsiApiRef.current) {
      try {
        jitsiApiRef.current.dispose();
      } catch (e) {
        console.warn("Jitsi dispose error", e);
      }
      jitsiApiRef.current = null;
    }

    currentLiveSessionIdRef.current = null;
    setView("list");
    setSelectedSession(null);
    setJoining(false);
  }, []);

  /* ---------- B2: beforeunload / pagehide guard ---------- */
  useEffect(() => {
    if (view !== "room") return undefined;

    const onBeforeUnload = (e) => {
      e.preventDefault();
      e.returnValue = "";
    };

    const onPageHide = () => {
      if (heartbeatRef.current) {
        clearInterval(heartbeatRef.current);
        heartbeatRef.current = null;
      }
      // Best-effort leave (no navigation block)
      if (jitsiApiRef.current) {
        try {
          jitsiApiRef.current.dispose();
        } catch (_) {}
      }
    };

    window.addEventListener("beforeunload", onBeforeUnload);
    window.addEventListener("pagehide", onPageHide);

    return () => {
      window.removeEventListener("beforeunload", onBeforeUnload);
      window.removeEventListener("pagehide", onPageHide);
    };
  }, [view]);

  /* ---------- Join class ---------- */
  const handleJoin = async (session) => {
    if (!session) return;

    setJoining(true);
    setError("");
    setSuccess("");
    setSelectedSession(session);

    try {
      let payload;

      if (conferencingService.enabled && session.id) {
        payload = await conferencingService.join(session.id);
      } else {
        // Fallback if control plane is temporarily disabled
        payload = {
          room_url:
            session.student_meeting_link ||
            session.meeting_link ||
            session.room_url,
          token: session.token || session.jwt,
          domain: session.domain || session.jitsi_domain,
          whiteboard_link: session.whiteboard_link || session.whiteboard_url,
          live_session_id: session.id,
        };
      }

      const roomUrl = payload.room_url;
      if (!isUsableMeetingUrl(roomUrl)) {
        throw new Error(
          "Meeting link is not ready yet. Please wait a moment and try again.",
        );
      }

      const { domain, roomName } = parseJitsiRoom(roomUrl, payload.domain);

      if (!roomName) {
        throw new Error("Could not determine the meeting room name.");
      }

      // Load Jitsi script if needed
      if (!window.JitsiMeetExternalAPI) {
        await new Promise((resolve, reject) => {
          const script = document.createElement("script");
          script.src = `https://${domain}/external_api.js`;
          script.async = true;
          script.onload = resolve;
          script.onerror = () =>
            reject(new Error(`Failed to load Jitsi script from ${domain}`));
          document.body.appendChild(script);
        });
      }

      setView("room");
      currentLiveSessionIdRef.current = payload.live_session_id || session.id;

      // Small delay so the container is mounted
      setTimeout(() => {
        if (!jitsiContainerRef.current) return;

        const options = {
          roomName,
          parentNode: jitsiContainerRef.current,
          width: "100%",
          height: "100%",
          userInfo: {
            displayName:
              authStorage.getUserInfo()?.full_name ||
              authStorage.getUserInfo()?.first_name ||
              "Student",
          },
          configOverwrite: {
            startWithAudioMuted: false,
            startWithVideoMuted: false,
            prejoinPageEnabled: false,
            disableDeepLinking: true,
          },
          interfaceConfigOverwrite: {
            TOOLBAR_BUTTONS: [
              "microphone",
              "camera",
              "desktop",
              "fullscreen",
              "hangup",
              "chat",
              "raisehand",
              "tileview",
            ],
            SHOW_JITSI_WATERMARK: false,
            SHOW_WATERMARK_FOR_GUESTS: false,
          },
        };

        if (payload.token) {
          options.jwt = payload.token;
        }

        const api = new window.JitsiMeetExternalAPI(domain, options);
        jitsiApiRef.current = api;

        api.addListener("readyToClose", () => {
          leaveRoom();
        });

        api.addListener("videoConferenceLeft", () => {
          leaveRoom();
        });

        // Heartbeat every 30s
        if (currentLiveSessionIdRef.current && conferencingService.enabled) {
          heartbeatRef.current = setInterval(() => {
            conferencingService
              .heartbeat(currentLiveSessionIdRef.current, {
                audio: true,
                video: true,
              })
              .catch((err) => console.warn("Heartbeat failed", err));
          }, 30000);
        }
      }, 150);
    } catch (err) {
      console.error("Join failed:", err);
      setError(getErrorMessage(err, "Could not join the class."));
      setView("list");
    } finally {
      setJoining(false);
    }
  };

  /* ---------- Status badge ---------- */
  const getStatusBadge = (session) => {
    const now = new Date();
    const start = new Date(session.started_at || session.scheduled_start);
    const isLive =
      session.status === "live" ||
      session.status === "in_progress" ||
      (start && now >= start && session.status !== "completed");

    if (session.attended) {
      return (
        <span className="px-2.5 py-1 rounded-full text-xs font-medium bg-green-100 text-green-800">
          Attended
        </span>
      );
    }
    if (isLive) {
      return (
        <span className="px-2.5 py-1 rounded-full text-xs font-medium bg-red-100 text-red-700 animate-pulse">
          Live Now
        </span>
      );
    }
    if (session.status === "completed" || session.status === "ended") {
      return (
        <span className="px-2.5 py-1 rounded-full text-xs font-medium bg-gray-100 text-gray-600">
          Ended
        </span>
      );
    }
    return (
      <span className="px-2.5 py-1 rounded-full text-xs font-medium bg-blue-100 text-blue-700">
        Upcoming
      </span>
    );
  };

  /* ---------- Render ---------- */
  if (view === "room" && selectedSession) {
    return (
      <div className="fixed inset-0 z-50 bg-gray-900 flex flex-col">
        {/* Top bar */}
        <div className="flex items-center justify-between px-4 py-3 bg-[#015575] text-white shadow-md">
          <div className="flex items-center gap-3">
            <h2 className="tracking-wide text-lg font-semibold text-[#015575]">
              {selectedSession.title || "Live Class"}
            </h2>
            <span className="text-sm opacity-80 font-josefin">
              {formatEAT(
                selectedSession.started_at || selectedSession.scheduled_start,
              )}
            </span>
          </div>
          <button
            onClick={leaveRoom}
            className="px-4 py-1.5 rounded-lg bg-red-600 hover:bg-red-700 text-sm font-medium transition"
          >
            Leave Class
          </button>
        </div>

        {/* Main room area */}
        <div className="flex-1 flex flex-col md:flex-row overflow-hidden">
          {/* Whiteboard (if available) */}
          {selectedSession.whiteboard_link || selectedSession.whiteboard_url ? (
            <div className="w-full md:w-3/5 h-1/2 md:h-full border-r border-gray-700">
              <iframe
                src={
                  selectedSession.whiteboard_link ||
                  selectedSession.whiteboard_url
                }
                title={`${selectedSession.title || "Class"} whiteboard`}
                className="w-full h-full border-0"
                allow="clipboard-read; clipboard-write"
              />
            </div>
          ) : null}

          {/* Jitsi container */}
          <div
            className={`w-full ${
              selectedSession.whiteboard_link || selectedSession.whiteboard_url
                ? "md:w-2/5"
                : "md:w-full"
            } h-1/2 md:h-full bg-black`}
          >
            <div ref={jitsiContainerRef} className="w-full h-full" />
          </div>
        </div>
      </div>
    );
  }

  // List view
  return (
    <DashboardPageShell
      title="My Live Classes"
      subtitle="Join your booked and ongoing sessions"
    >
      {error && (
        <div className="mb-4 p-4 rounded-xl bg-red-50 border border-red-200 text-red-700 font-josefin text-sm">
          {error}
        </div>
      )}
      {success && (
        <div className="mb-4 p-4 rounded-xl bg-green-50 border border-green-200 text-green-700 font-josefin text-sm">
          {success}
        </div>
      )}

      {loading ? (
        <div className="flex justify-center py-20">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#015575]" />
        </div>
      ) : sessions.length === 0 ? (
        <DashboardCard>
          <div className="text-center py-16">
            <p className="font-josefin text-gray-500 text-lg">
              You have no live classes yet.
            </p>
            <p className="font-josefin text-gray-400 mt-2 text-sm">
              Book a session with a teacher to see it here.
            </p>
          </div>
        </DashboardCard>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {sessions.map((session) => (
            <DashboardCard key={session.id} className="flex flex-col">
              <div className="flex items-start justify-between mb-3">
                <h3 className="leading-tight text-lg font-semibold text-[#015575]">
                  {session.title || "Untitled Class"}
                </h3>
                {getStatusBadge(session)}
              </div>

              <div className="space-y-1.5 text-sm font-josefin text-gray-600 mb-4 flex-1">
                <p>
                  <span className="font-medium text-gray-800">Teacher:</span>{" "}
                  {session.teacher_name || session.teacher?.full_name || "—"}
                </p>
                <p>
                  <span className="font-medium text-gray-800">When:</span>{" "}
                  {formatEAT(session.started_at || session.scheduled_start)}
                </p>
                {session.cost != null && (
                  <p>
                    <span className="font-medium text-gray-800">Cost:</span> KES{" "}
                    {Number(session.cost).toLocaleString()}
                  </p>
                )}
              </div>

              <button
                onClick={() => handleJoin(session)}
                disabled={joining}
                className="w-full mt-auto py-2.5 rounded-xl bg-[#015575] hover:bg-[#01445c] text-white font-josefin font-medium transition disabled:opacity-60 disabled:cursor-not-allowed"
              >
                {joining && selectedSession?.id === session.id
                  ? "Joining…"
                  : "Join Class"}
              </button>
            </DashboardCard>
          ))}
        </div>
      )}

      <div className="mt-6 text-center">
        <button
          onClick={loadSessions}
          className="text-sm font-josefin text-[#015575] hover:underline"
        >
          Refresh list
        </button>
      </div>
    </DashboardPageShell>
  );
};

export default StudentLiveClass;
