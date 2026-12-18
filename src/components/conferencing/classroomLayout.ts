/**
 * Shared presentational building blocks for the live classroom.
 *
 * The classroom has two purely presentational layouts inside ONE mounted room:
 *  - "whiteboard": shared Excalidraw whiteboard + docked JaaS stage
 *  - "chat": read-only chat placeholder panel + persistent JaaS stage
 *
 * Every slot (whiteboard, chat panel, stage) is always mounted and toggled with
 * CSS (`hidden`) so React never unmounts/remounts the Jitsi container or the
 * whiteboard iframe while switching layouts. Layout state never touches the
 * conferencing control plane, heartbeat, or whiteboard snapshot lifecycle.
 */
import React from "react";
import {
  FaCamera,
  FaMicrophone,
  FaPhoneSlash,
  FaShareAlt,
  FaVideoSlash,
} from "react-icons/fa";

export type ClassroomLayoutMode = "whiteboard" | "chat";

export const CLASSROOM_LAYOUT_OPTIONS: ReadonlyArray<{
  mode: ClassroomLayoutMode;
  label: string;
}> = [
  { mode: "whiteboard", label: "Whiteboard" },
  { mode: "chat", label: "Chat" },
];

/** Jitsi toolbar buttons kept in the embedded media plane. Chat is removed. */
export const JAAS_TOOLBAR_BUTTONS = [
  "microphone",
  "camera",
  "desktop",
  "hangup",
  "tileview",
] as const;

export const CHAT_COMING_SOON_BANNER = "Chat functionality is coming soon";

export interface ClassroomLifecycleHandles {
  join?: () => unknown;
  initialize?: () => unknown;
  leave?: () => unknown;
  disposeJitsi?: () => unknown;
  stopHeartbeat?: () => unknown;
}

/**
 * Layout switching entry point. Intentionally only updates presentational
 * layout state; lifecycle handles are accepted purely to prove they are never
 * touched by a layout change.
 */
export function switchClassroomLayout(
  next: ClassroomLayoutMode,
  setLayoutMode: (mode: ClassroomLayoutMode) => void,
  _lifecycle?: ClassroomLifecycleHandles,
): void {
  if (next !== "whiteboard" && next !== "chat") return;
  setLayoutMode(next);
}

/**
 * Fail closed when the authorized control plane does not return a valid signed
 * room + JaaS token. Never allow unsigned/public room fallback.
 */
export function assertAuthorizedClassroomAccess(
  roomUrl: unknown,
  token: unknown,
  isUsableMeetingUrl: (url: unknown) => boolean,
): { roomUrl: string; token: string } {
  if (!roomUrl || typeof roomUrl !== "string" || !isUsableMeetingUrl(roomUrl)) {
    throw new Error("Classroom is currently unavailable. No valid meeting link returned.");
  }
  if (!token || typeof token !== "string") {
    throw new Error(
      "Classroom is currently unavailable: missing conferencing access token. Please verify configuration.",
    );
  }
  return { roomUrl, token };
}

/** Learner booking statuses that imply a paid/confirmed session. */
export const LEARNER_CLASS_ELIGIBLE_STATUSES = ["confirmed", "completed"] as const;

export function isLearnerClassEligible(status: unknown): boolean {
  if (typeof status !== "string") return false;
  return (LEARNER_CLASS_ELIGIBLE_STATUSES as readonly string[]).includes(status.toLowerCase());
}

export function canLearnerJoinLiveClass(params: {
  status?: unknown;
  hasLiveSession?: boolean;
  ended?: boolean;
  withinJoinWindow?: boolean;
}): boolean {
  const status = typeof params.status === "string" ? params.status.toLowerCase() : "";
  const statusAllows = status === "" ? false : isLearnerClassEligible(status);
  return Boolean(
    statusAllows &&
      params.hasLiveSession &&
      !params.ended &&
      params.withinJoinWindow !== false,
  );
}

/** Teacher review actions permitted by the merged backend contract. */
export type TeacherReviewAction = "accept" | "decline" | "suggest_time";

export function isTeacherReviewActionAllowed(
  status: unknown,
  action: TeacherReviewAction,
): boolean {
  const s = String(status || "").toLowerCase();
  if (action === "accept") return s === "pending";
  if (action === "decline") return s === "pending" || s === "accepted" || s === "confirmed";
  if (action === "suggest_time") return s === "pending" || s === "accepted";
  return false;
}

export interface ClassroomLayoutToggleProps {
  mode: ClassroomLayoutMode;
  onChange: (mode: ClassroomLayoutMode) => void;
}

export function ClassroomLayoutToggle({ mode, onChange }: ClassroomLayoutToggleProps) {
  return React.createElement(
    "div",
    {
      role: "group",
      "aria-label": "Classroom layout",
      "data-testid": "classroom-layout-toggle",
      className: "inline-flex items-center gap-1 rounded-xl border border-slate-200 bg-white p-1",
    },
    CLASSROOM_LAYOUT_OPTIONS.map((option) =>
      React.createElement(
        "button",
        {
          key: option.mode,
          type: "button",
          "aria-pressed": mode === option.mode,
          "data-testid": `classroom-layout-${option.mode}`,
          onClick: () => switchClassroomLayout(option.mode, onChange),
          className:
            mode === option.mode
              ? "rounded-lg bg-[#015575] px-2.5 py-1.5 text-xs font-semibold text-white"
              : "rounded-lg px-2.5 py-1.5 text-xs font-semibold text-slate-600 hover:bg-slate-50",
        },
        option.label,
      ),
    ),
  );
}

export interface ClassroomRoomLayoutProps {
  mode: ClassroomLayoutMode;
  whiteboard: React.ReactNode;
  stage: React.ReactNode;
}

/**
 * Always renders all three slots. Inactive panels are hidden with CSS only so
 * the whiteboard iframe and the Jitsi stage container keep their DOM identity.
 */
export function ClassroomRoomLayout({ mode, whiteboard, stage }: ClassroomRoomLayoutProps) {
  const whiteboardHidden = mode !== "whiteboard";
  const chatHidden = mode !== "chat";
  return React.createElement(
    "div",
    {
      "data-testid": "classroom-layout",
      "data-layout": mode,
      className:
        "grid min-h-0 flex-1 grid-cols-1 overflow-hidden lg:grid-cols-[minmax(0,1.2fr)_minmax(280px,0.8fr)]",
    },
    React.createElement(
      "section",
      {
        "data-testid": "classroom-whiteboard-panel",
        "aria-hidden": whiteboardHidden || undefined,
        className: `flex min-h-0 flex-col overflow-hidden p-2 sm:p-3${whiteboardHidden ? " hidden" : ""}`,
      },
      whiteboard,
    ),
    React.createElement(
      "section",
      {
        "data-testid": "classroom-chat-panel",
        "aria-label": "Class chat",
        "aria-hidden": chatHidden || undefined,
        className: `flex min-h-0 flex-col overflow-hidden p-2 sm:p-3${chatHidden ? " hidden" : ""}`,
      },
      React.createElement(
        "div",
        {
          "data-testid": "chat-coming-soon-panel",
          className:
            "flex min-h-0 flex-1 flex-col items-center justify-center rounded-2xl border border-gray-200 bg-white p-6 text-center shadow-sm",
        },
        React.createElement(
          "span",
          {
            "aria-hidden": "true",
            className:
              "mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-[#e8f7fc] text-2xl text-[#01B0F1]",
          },
          "💬",
        ),
        React.createElement(
          "h2",
          { className: "font-lilita text-xl text-[#015575]" },
          "Class chat",
        ),
        React.createElement(
          "p",
          {
            role: "status",
            "data-testid": "chat-coming-soon-banner",
            className:
              "mt-2 rounded-xl border border-amber-200 bg-amber-50 px-4 py-2 text-sm font-semibold text-amber-800",
          },
          CHAT_COMING_SOON_BANNER,
        ),
        React.createElement(
          "p",
          { className: "mt-3 max-w-sm text-xs text-gray-500" },
          "Chat is not available in this classroom. Use the video call controls for discussion while the class is live.",
        ),
      ),
    ),
    React.createElement(
      "aside",
      {
        "data-testid": "classroom-stage-panel",
        className:
          "flex min-h-0 flex-col overflow-hidden border-t border-gray-200 bg-white lg:border-l lg:border-t-0",
      },
      stage,
    ),
  );
}

/**
 * Keyboard/focus helpers for confirmation dialogs (e.g. teacher End class).
 * Pure and dependency-free so focus-trap behaviour can be unit tested without
 * a browser DOM while still being used by the live modal.
 */
export const END_CLASS_DIALOG_FOCUSABLE_SELECTOR =
  'button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';

export interface DialogKeyEventLike {
  key: string;
  shiftKey?: boolean;
  preventDefault?: () => void;
}

export interface ConfirmationDialogKeyOptions {
  focusables: Array<{ focus: () => void }>;
  activeElement?: unknown;
  onCancel: () => void;
  onFocusChange?: (index: number) => void;
}

export function handleConfirmationDialogKeyDown(
  event: DialogKeyEventLike,
  options: ConfirmationDialogKeyOptions,
): "cancelled" | "focused" | "ignored" {
  if (event.key === "Escape") {
    event.preventDefault?.();
    options.onCancel();
    return "cancelled";
  }
  if (event.key !== "Tab") return "ignored";
  const focusables = options.focusables || [];
  if (focusables.length === 0) return "ignored";
  event.preventDefault?.();
  const activeIndex = focusables.findIndex(
    (el) => el === options.activeElement,
  );
  const nextIndex = event.shiftKey
    ? activeIndex <= 0
      ? focusables.length - 1
      : activeIndex - 1
    : activeIndex < 0 || activeIndex >= focusables.length - 1
      ? 0
      : activeIndex + 1;
  focusables[nextIndex].focus();
  options.onFocusChange?.(nextIndex);
  return "focused";
}

export function restoreFocusToElement(
  element: { focus?: () => void } | null | undefined,
): void {
  if (element && typeof element.focus === "function") {
    try {
      element.focus();
    } catch {
      // Target may have been unmounted when the dialog closed.
    }
  }
}

export interface ClassroomControlsProps {
  micOn: boolean;
  cameraOn: boolean;
  shareOn: boolean;
  onToggleMic: () => void;
  onToggleCamera: () => void;
  onToggleShare: () => void;
  onLeave: () => void;
  status?: React.ReactNode;
  rightAccessory?: React.ReactNode;
}

export function ClassroomControls({
  micOn,
  cameraOn,
  shareOn,
  onToggleMic,
  onToggleCamera,
  onToggleShare,
  onLeave,
  status,
  rightAccessory,
}: ClassroomControlsProps) {
  return React.createElement(
    "footer",
    {
      "data-testid": "classroom-controls",
      className:
        "flex shrink-0 items-center justify-between gap-3 border-t border-gray-200 bg-white px-4 py-3 sm:px-6",
    },
    React.createElement(
      "div",
      { className: "hidden items-center gap-2 text-sm text-emerald-600 sm:flex" },
      status || null,
    ),
    React.createElement(
      "div",
      { className: "mx-auto flex items-center gap-2 sm:mx-0" },
      React.createElement(
        "button",
        {
          type: "button",
          onClick: onToggleMic,
          "aria-label": micOn
            ? "Microphone on — mute microphone"
            : "Microphone off — unmute microphone",
          "aria-pressed": micOn,
          "data-testid": "classroom-control-mic",
          className: `flex h-11 w-11 items-center justify-center rounded-full border ${
            micOn
              ? "border-gray-200 bg-gray-50 text-gray-700"
              : "border-red-500 bg-red-500 text-white"
          }`,
        },
        React.createElement(FaMicrophone),
      ),
      React.createElement(
        "button",
        {
          type: "button",
          onClick: onToggleCamera,
          "aria-label": cameraOn
            ? "Camera on — turn camera off"
            : "Camera off — turn camera on",
          "aria-pressed": cameraOn,
          "data-testid": "classroom-control-camera",
          className: `flex h-11 w-11 items-center justify-center rounded-full border ${
            cameraOn
              ? "border-gray-200 bg-gray-50 text-gray-700"
              : "border-red-500 bg-red-500 text-white"
          }`,
        },
        cameraOn ? React.createElement(FaCamera) : React.createElement(FaVideoSlash),
      ),
      React.createElement(
        "button",
        {
          type: "button",
          onClick: onToggleShare,
          "aria-label": shareOn
            ? "Screen share on — stop sharing screen"
            : "Screen share off — share screen",
          "aria-pressed": shareOn,
          "data-testid": "classroom-control-share",
          className: `flex h-11 w-11 items-center justify-center rounded-full border ${
            shareOn
              ? "border-[#01B0F1] bg-[#01B0F1] text-white"
              : "border-gray-200 bg-gray-50 text-gray-700"
          }`,
        },
        React.createElement(FaShareAlt),
      ),
      React.createElement(
        "button",
        {
          type: "button",
          onClick: onLeave,
          "aria-label": "Leave",
          className:
            "flex h-11 w-11 items-center justify-center rounded-full bg-red-500 text-white hover:bg-red-600",
        },
        React.createElement(FaPhoneSlash),
      ),
    ),
    React.createElement(
      "div",
      { className: "flex items-center gap-2" },
      rightAccessory || null,
    ),
  );
}
