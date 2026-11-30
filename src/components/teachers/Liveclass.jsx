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
const Liveclass = () => {
  // Lists
  const [bookedSessions, setBookedSessions] = useState([]);
  const [liveSessions, setLiveSessions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  // Create form
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [form, setForm] = useState({
    session_booking_id: "",
    title: "",
    description: "",
  });
  const [creating, setCreating] = useState(false);

  // Room state
  const [view, setView] = useState("list"); // "list" | "room"
  const [activeSession, setActiveSession] = useState(null);
  const [joining, setJoining] = useState(false);

  const jitsiContainerRef = useRef(null);
  const jitsiApiRef = useRef(null);
  const heartbeatRef = useRef(null);
  const currentLiveSessionIdRef = useRef(null);

  /* ---------- Load data ---------- */
  const refreshLists = useCallback(async (token) => {
    try {
      const [bookedRes, liveRes] = await Promise.all([
        axios.get(`${FHOST}/api/booked-sessions/`, {
          headers: { Authorization: `Bearer ${token}` },
        }),
        axios.get(`${FHOST}/api/live-sessions/`, {
          headers: { Authorization: `Bearer ${token}` },
        }),
      ]);

      const booked = bookedRes.data?.results || bookedRes.data || [];
      const live = liveRes.data?.results || liveRes.data || [];

      setBookedSessions(Array.isArray(booked) ? booked : []);
      setLiveSessions(Array.isArray(live) ? live : []);
    } catch (err) {
      console.error("Failed to refresh lists", err);
      setError(getErrorMessage(err, "Could not load your sessions."));
    }
  }, []);

  const loadInitial = useCallback(async () => {
    setLoading(true);
    setError("");
    let token = authStorage.getAccessToken();
    if (!token && authStorage.getRefreshToken()) {
      try {
        token = await authService.refreshToken();
      } catch (e) {
        console.error(e);
      }
    }
    if (!token) {
      setError("Your session has expired. Please sign in again.");
      setLoading(false);
      return;
    }
    await refreshLists(token);
    setLoading(false);
  }, [refreshLists]);

  useEffect(() => {
    loadInitial();
  }, [loadInitial]);

  /* ---------- Leave room ---------- */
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
    setActiveSession(null);
    setJoining(false);
  }, []);

  /* ---------- B2: beforeunload / pagehide ---------- */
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

  /* ---------- Start / Join room ---------- */
  const enterRoom = async (session, isNew = false) => {
    setJoining(true);
    setError("");
    setSuccess("");
    setActiveSession(session);

    try {
      let payload;

      if (isNew && conferencingService.enabled) {
        // Teacher is creating/starting the session
        payload = await conferencingService.initialize(
          session.session_booking_id || session.id,
          {
            title: form.title || session.title || "Live Class",
            description: form.description || session.description || "",
          },
        );
      } else if (conferencingService.enabled && session.id) {
        payload = await conferencingService.join(session.id);
      } else {
        // Fallback
        payload = {
          room_url:
            session.teacher_meeting_link ||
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

      // Load Jitsi external API if needed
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
              "Teacher",
          },
          configOverwrite: {
            startWithAudioMuted: false,
            startWithVideoMuted: false,
            prejoinPageEnabled: false,
            disableDeepLinking: true,
            startAsModerator: true,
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
              "participants-pane",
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

        api.addListener("readyToClose", () => leaveRoom());
        api.addListener("videoConferenceLeft", () => leaveRoom());

        // Heartbeat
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

      // Refresh lists after successful start
      const token = authStorage.getAccessToken();
      if (token) await refreshLists(token);
    } catch (err) {
      console.error("Enter room failed:", err);
      setError(getErrorMessage(err, "Could not start/join the class."));
      setView("list");
    } finally {
      setJoining(false);
      setShowCreateForm(false);
    }
  };

  /* ---------- Create & Start ---------- */
  const handleCreateAndStart = async (e) => {
    e.preventDefault();
    if (!form.session_booking_id) {
      setError("Please select a booked session.");
      return;
    }
    setCreating(true);
    setError("");
    try {
      const booking = bookedSessions.find(
        (b) => String(b.id) === String(form.session_booking_id),
      );
      await enterRoom(
        {
          ...booking,
          session_booking_id: form.session_booking_id,
          title: form.title || booking?.title || booking?.course_title,
          description: form.description,
        },
        true,
      );
    } finally {
      setCreating(false);
    }
  };

  /* ---------- End Class ---------- */
  const handleEndClass = async () => {
    const liveId = currentLiveSessionIdRef.current || activeSession?.id;
    if (!liveId) return;

    setError("");
    try {
      if (conferencingService.enabled) {
        const result = await conferencingService.complete(liveId);
        setSuccess(
          result?.message ||
            `Class ended successfully. Settlement: ${
              result?.settlement_status || "processed"
            }`,
        );
      }
      const token = authStorage.getAccessToken();
      if (token) await refreshLists(token);
      leaveRoom();
    } catch (err) {
      setError(getErrorMessage(err, "Could not end the class."));
    }
  };

  /* ---------- Status badge ---------- */
  const getStatusBadge = (session) => {
    const status = (session.status || "").toLowerCase();
    if (status === "live" || status === "in_progress") {
      return (
        <span className="px-2.5 py-1 rounded-full text-xs font-medium bg-red-100 text-red-700 animate-pulse">
          Live
        </span>
      );
    }
    if (status === "completed" || status === "ended") {
      return (
        <span className="px-2.5 py-1 rounded-full text-xs font-medium bg-gray-100 text-gray-600">
          Ended
        </span>
      );
    }
    return (
      <span className="px-2.5 py-1 rounded-full text-xs font-medium bg-blue-100 text-blue-700">
        Ready
      </span>
    );
  };

  /* ---------- ROOM VIEW ---------- */
  if (view === "room" && activeSession) {
    const hasWhiteboard =
      activeSession.whiteboard_link || activeSession.whiteboard_url;

    return (
      <div className="fixed inset-0 z-50 bg-gray-900 flex flex-col">
        {/* Top bar */}
        <div className="flex items-center justify-between px-4 py-3 bg-[#015575] text-white shadow-md">
          <div className="flex flex-col sm:flex-row sm:items-center gap-1 sm:gap-4">
            <h2 className="tracking-wide text-lg font-semibold text-[#015575]">
              {activeSession.title || form.title || "Live Class"}
            </h2>
            <span className="text-sm opacity-80 font-josefin">
              {formatEAT(
                activeSession.started_at || activeSession.scheduled_start,
              )}
            </span>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={handleEndClass}
              className="px-4 py-1.5 rounded-lg bg-red-600 hover:bg-red-700 text-sm font-medium transition"
            >
              End Class
            </button>
            <button
              onClick={leaveRoom}
              className="px-4 py-1.5 rounded-lg bg-gray-600 hover:bg-gray-700 text-sm font-medium transition"
            >
              Leave
            </button>
          </div>
        </div>

        {/* Main area */}
        <div className="flex-1 flex flex-col md:flex-row overflow-hidden">
          {/* Whiteboard */}
          {hasWhiteboard && (
            <div className="w-full md:w-3/5 h-1/2 md:h-full border-r border-gray-700">
              <iframe
                src={
                  activeSession.whiteboard_link || activeSession.whiteboard_url
                }
                title={`${activeSession.title || "Class"} whiteboard`}
                className="w-full h-full border-0"
                allow="clipboard-read; clipboard-write"
              />
            </div>
          )}

          {/* Jitsi */}
          <div
            className={`w-full ${
              hasWhiteboard ? "md:w-2/5" : "md:w-full"
            } h-1/2 md:h-full bg-black`}
          >
            <div ref={jitsiContainerRef} className="w-full h-full" />
          </div>
        </div>
      </div>
    );
  }

  /* ---------- LIST VIEW ---------- */
  return (
    <DashboardPageShell
      title="Live Classes"
      subtitle="Start and manage your live teaching sessions"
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

      {/* Create / Start form */}
      <DashboardCard className="mb-6">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-xl font-semibold text-[#015575]">
            Start a New Class
          </h3>
          <button
            onClick={() => setShowCreateForm((v) => !v)}
            className="text-sm font-josefin text-[#015575] hover:underline"
          >
            {showCreateForm ? "Hide form" : "Show form"}
          </button>
        </div>

        {showCreateForm && (
          <form onSubmit={handleCreateAndStart} className="space-y-4">
            <div>
              <label className="block text-sm font-josefin font-medium text-gray-700 mb-1">
                Select Booked Session *
              </label>
              <select
                required
                value={form.session_booking_id}
                onChange={(e) =>
                  setForm((f) => ({ ...f, session_booking_id: e.target.value }))
                }
                className="w-full rounded-xl border border-gray-300 px-4 py-2.5 font-josefin focus:ring-2 focus:ring-[#01B0F1] focus:border-transparent"
              >
                <option value="">— Choose a booking —</option>
                {bookedSessions.map((b) => (
                  <option key={b.id} value={b.id}>
                    {b.title || b.course_title || `Booking #${b.id}`} —{" "}
                    {formatEAT(b.scheduled_start || b.started_at)}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-josefin font-medium text-gray-700 mb-1">
                Class Title
              </label>
              <input
                type="text"
                value={form.title}
                onChange={(e) =>
                  setForm((f) => ({ ...f, title: e.target.value }))
                }
                placeholder="e.g. Algebra – Quadratic Equations"
                className="w-full rounded-xl border border-gray-300 px-4 py-2.5 font-josefin focus:ring-2 focus:ring-[#01B0F1] focus:border-transparent"
              />
            </div>

            <div>
              <label className="block text-sm font-josefin font-medium text-gray-700 mb-1">
                Description (optional)
              </label>
              <textarea
                rows={3}
                value={form.description}
                onChange={(e) =>
                  setForm((f) => ({ ...f, description: e.target.value }))
                }
                placeholder="What will you cover in this session?"
                className="w-full rounded-xl border border-gray-300 px-4 py-2.5 font-josefin focus:ring-2 focus:ring-[#01B0F1] focus:border-transparent"
              />
            </div>

            <button
              type="submit"
              disabled={creating || joining}
              className="w-full py-3 rounded-xl bg-[#015575] hover:bg-[#01445c] text-white font-josefin font-medium transition disabled:opacity-60"
            >
              {creating || joining ? "Starting class…" : "Start Class Now"}
            </button>
          </form>
        )}
      </DashboardCard>

      {/* Active / Recent Live Sessions */}
      <h3 className="mb-4 text-xl font-semibold text-[#015575]">
        Your Live Sessions
      </h3>

      {loading ? (
        <div className="flex justify-center py-16">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#015575]" />
        </div>
      ) : liveSessions.length === 0 ? (
        <DashboardCard>
          <p className="text-center py-12 font-josefin text-gray-500">
            No live sessions yet. Start one from a booked session above.
          </p>
        </DashboardCard>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {liveSessions.map((session) => (
            <DashboardCard key={session.id} className="flex flex-col">
              <div className="flex items-start justify-between mb-3">
                <h4 className="leading-tight text-lg font-semibold text-[#015575]">
                  {session.title || "Untitled Class"}
                </h4>
                {getStatusBadge(session)}
              </div>

              <div className="space-y-1.5 text-sm font-josefin text-gray-600 mb-4 flex-1">
                <p>
                  <span className="font-medium text-gray-800">When:</span>{" "}
                  {formatEAT(session.started_at || session.scheduled_start)}
                </p>
                {session.student_name && (
                  <p>
                    <span className="font-medium text-gray-800">Student:</span>{" "}
                    {session.student_name}
                  </p>
                )}
              </div>

              <div className="flex gap-2">
                <button
                  onClick={() => enterRoom(session, false)}
                  disabled={joining}
                  className="flex-1 py-2.5 rounded-xl bg-[#015575] hover:bg-[#01445c] text-white font-josefin font-medium transition disabled:opacity-60"
                >
                  {joining && activeSession?.id === session.id
                    ? "Joining…"
                    : "Enter Room"}
                </button>
              </div>
            </DashboardCard>
          ))}
        </div>
      )}

      <div className="mt-6 text-center">
        <button
          onClick={loadInitial}
          className="text-sm font-josefin text-[#015575] hover:underline"
        >
          Refresh list
        </button>
      </div>
    </DashboardPageShell>
  );
};

export default Liveclass;
