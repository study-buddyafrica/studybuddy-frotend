import { describe, it } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import {
  CHAT_COMING_SOON_BANNER,
  CLASSROOM_LAYOUT_OPTIONS,
  ClassroomControls,
  ClassroomLayoutToggle,
  ClassroomRoomLayout,
  END_CLASS_DIALOG_FOCUSABLE_SELECTOR,
  JAAS_TOOLBAR_BUTTONS,
  assertAuthorizedClassroomAccess,
  canLearnerJoinLiveClass,
  handleConfirmationDialogKeyDown,
  isLearnerClassEligible,
  isTeacherReviewActionAllowed,
  restoreFocusToElement,
  switchClassroomLayout,
} from "@/components/conferencing/classroomLayout";

const srcRoot = path.resolve(process.cwd(), "src");
const read = (rel: string) => fs.readFileSync(path.join(srcRoot, rel), "utf8");

describe("live classroom layout primitives", () => {
  it("offers exactly the two approved layouts", () => {
    assert.deepEqual(
      CLASSROOM_LAYOUT_OPTIONS.map((o) => o.mode),
      ["whiteboard", "chat"],
    );
    assert.deepEqual(
      CLASSROOM_LAYOUT_OPTIONS.map((o) => o.label),
      ["Whiteboard", "Chat"],
    );
  });

  it("keeps Jitsi microphone/camera/screen/hangup controls and removes chat", () => {
    const buttons = [...JAAS_TOOLBAR_BUTTONS];
    assert.deepEqual(buttons, ["microphone", "camera", "desktop", "hangup", "tileview"]);
    assert.equal(buttons.includes("chat"), false);
    for (const required of ["microphone", "camera", "desktop", "hangup"]) {
      assert.equal(buttons.includes(required), true);
    }
  });

  it("switches layout state without touching any conferencing lifecycle handle", () => {
    let joinCalls = 0;
    let initializeCalls = 0;
    let leaveCalls = 0;
    let disposeCalls = 0;
    let stopHeartbeatCalls = 0;
    const lifecycle = {
      join: () => { joinCalls += 1; },
      initialize: () => { initializeCalls += 1; },
      leave: () => { leaveCalls += 1; },
      disposeJitsi: () => { disposeCalls += 1; },
      stopHeartbeat: () => { stopHeartbeatCalls += 1; },
    };
    const updates: string[] = [];
    switchClassroomLayout("chat", (m) => updates.push(m), lifecycle);
    switchClassroomLayout("whiteboard", (m) => updates.push(m), lifecycle);
    assert.deepEqual(updates, ["chat", "whiteboard"]);
    assert.deepEqual(
      [joinCalls, initializeCalls, leaveCalls, disposeCalls, stopHeartbeatCalls],
      [0, 0, 0, 0, 0],
    );
  });

  it("accepts only known layout modes", () => {
    const updates: string[] = [];
    // @ts-expect-error invalid mode guard exercised at runtime
    switchClassroomLayout("bogus", (m) => updates.push(m));
    assert.deepEqual(updates, []);
  });

  it("fails closed when authorized room URL or JaaS token is missing", () => {
    const usable = (url: unknown) => typeof url === "string" && url.startsWith("https://8x8.vc/");
    assert.throws(
      () => assertAuthorizedClassroomAccess("https://8x8.vc/app/room", null, usable),
      /missing conferencing access token/,
    );
    assert.throws(
      () => assertAuthorizedClassroomAccess("", "signed.jwt.token", usable),
      /No valid meeting link/,
    );
    assert.throws(
      () => assertAuthorizedClassroomAccess("https://meet.jit.si/room", "signed.jwt.token", usable),
      /No valid meeting link/,
    );
    assert.deepEqual(
      assertAuthorizedClassroomAccess("https://8x8.vc/app/room", "signed.jwt.token", usable),
      { roomUrl: "https://8x8.vc/app/room", token: "signed.jwt.token" },
    );
  });
});

describe("live classroom layout rendering", () => {
  const renderLayout = (mode: "whiteboard" | "chat") =>
    renderToStaticMarkup(
      React.createElement(ClassroomRoomLayout, {
        mode,
        whiteboard: React.createElement("iframe", {
          "data-testid": "whiteboard-iframe",
          title: "Whiteboard",
          src: "https://excalidraw.com/",
        }),
        stage: React.createElement(
          "div",
          { "data-testid": "jitsi-stage-slot" },
          "stage",
        ),
      }),
    );

  const sectionTag = (html: string, testId: string) => {
    const match = html.match(new RegExp(`<section[^>]*data-testid="${testId}"[^>]*>`));
    return match ? match[0] : "";
  };

  it("mounts the whiteboard iframe and Jitsi stage in BOTH layouts (no unmount)", () => {
    const whiteboardHtml = renderLayout("whiteboard");
    const chatHtml = renderLayout("chat");
    for (const html of [whiteboardHtml, chatHtml]) {
      assert.match(html, /data-testid="whiteboard-iframe"/);
      assert.match(html, /data-testid="jitsi-stage-slot"/);
      assert.match(html, /data-testid="classroom-stage-panel"/);
      assert.match(html, /data-testid="classroom-whiteboard-panel"/);
      assert.match(html, /data-testid="classroom-chat-panel"/);
    }
  });

  it("hides the inactive layout panel with CSS only (hidden class, not unmounted)", () => {
    const whiteboardHtml = renderLayout("whiteboard");
    assert.doesNotMatch(sectionTag(whiteboardHtml, "classroom-whiteboard-panel"), / hidden"/);
    assert.match(sectionTag(whiteboardHtml, "classroom-chat-panel"), / hidden"/);

    const chatHtml = renderLayout("chat");
    assert.match(sectionTag(chatHtml, "classroom-whiteboard-panel"), / hidden"/);
    assert.doesNotMatch(sectionTag(chatHtml, "classroom-chat-panel"), / hidden"/);
  });

  it("chat layout shows the coming-soon banner and has no composer or sample messages", () => {
    const chatHtml = renderLayout("chat");
    const start = chatHtml.indexOf('data-testid="classroom-chat-panel"');
    const end = chatHtml.indexOf('data-testid="classroom-stage-panel"');
    const chatPanel = chatHtml.slice(start, end);
    assert.match(chatHtml, new RegExp(CHAT_COMING_SOON_BANNER));
    assert.match(chatHtml, /data-testid="chat-coming-soon-banner"/);
    assert.doesNotMatch(chatPanel, /<input\b/i);
    assert.doesNotMatch(chatPanel, /<textarea\b/i);
    assert.doesNotMatch(chatPanel, /<form\b/i);
    assert.doesNotMatch(chatPanel, /<button\b/i);
    assert.doesNotMatch(chatPanel, /sendChatMessage|Message the class|type="submit"/i);
  });

  it("renders the layout toggle with an accessible selected state", () => {
    const html = renderToStaticMarkup(
      React.createElement(ClassroomLayoutToggle, { mode: "chat", onChange: () => {} }),
    );
    assert.match(html, /aria-label="Classroom layout"/);
    const whiteboardButton = html.match(/<button[^>]*data-testid="classroom-layout-whiteboard"[^>]*>/)?.[0] || "";
    const chatButton = html.match(/<button[^>]*data-testid="classroom-layout-chat"[^>]*>/)?.[0] || "";
    assert.match(whiteboardButton, /aria-pressed="false"/);
    assert.match(chatButton, /aria-pressed="true"/);
    assert.match(html, />Whiteboard</);
    assert.match(html, />Chat</);
  });

  it("shared footer keeps mic/camera/share toggles and leave action reachable", () => {
    const html = renderToStaticMarkup(
      React.createElement(ClassroomControls, {
        micOn: true,
        cameraOn: false,
        shareOn: false,
        onToggleMic: () => {},
        onToggleCamera: () => {},
        onToggleShare: () => {},
        onLeave: () => {},
        status: React.createElement("span", null, "Controls linked to call"),
      }),
    );
    const button = (testId: string) =>
      html.match(new RegExp(`<button[^>]*data-testid="${testId}"[^>]*>`))?.[0] || "";
    const mic = button("classroom-control-mic");
    const camera = button("classroom-control-camera");
    const share = button("classroom-control-share");
    const leave = html.match(/<button[^>]*aria-label="Leave"[^>]*>/)?.[0] || "";

    // Toggle state is exposed programmatically and derived from props.
    assert.match(mic, /aria-pressed="true"/);
    assert.match(mic, /aria-label="Microphone on — mute microphone"/);
    assert.match(camera, /aria-pressed="false"/);
    assert.match(camera, /aria-label="Camera off — turn camera on"/);
    assert.match(share, /aria-pressed="false"/);
    assert.match(share, /aria-label="Screen share off — share screen"/);

    // Leave remains an action, not a toggle.
    assert.match(leave, /aria-label="Leave"/);
    assert.doesNotMatch(leave, /aria-pressed/);
    assert.match(html, /Controls linked to call/);
    assert.doesNotMatch(html, /aria-label="Chat"/);
  });

  it("mic/camera/share aria-pressed and labels flip when parent state changes", () => {
    const render = (micOn: boolean, cameraOn: boolean, shareOn: boolean) =>
      renderToStaticMarkup(
        React.createElement(ClassroomControls, {
          micOn,
          cameraOn,
          shareOn,
          onToggleMic: () => {},
          onToggleCamera: () => {},
          onToggleShare: () => {},
          onLeave: () => {},
        }),
      );
    const first = render(true, true, true);
    const second = render(false, false, false);
    const button = (html: string, testId: string) =>
      html.match(new RegExp(`<button[^>]*data-testid="${testId}"[^>]*>`))?.[0] || "";

    assert.match(button(first, "classroom-control-mic"), /aria-pressed="true"/);
    assert.match(button(first, "classroom-control-mic"), /aria-label="Microphone on — mute microphone"/);
    assert.match(button(second, "classroom-control-mic"), /aria-pressed="false"/);
    assert.match(button(second, "classroom-control-mic"), /aria-label="Microphone off — unmute microphone"/);

    assert.match(button(first, "classroom-control-camera"), /aria-pressed="true"/);
    assert.match(button(first, "classroom-control-camera"), /aria-label="Camera on — turn camera off"/);
    assert.match(button(second, "classroom-control-camera"), /aria-pressed="false"/);
    assert.match(button(second, "classroom-control-camera"), /aria-label="Camera off — turn camera on"/);

    assert.match(button(first, "classroom-control-share"), /aria-pressed="true"/);
    assert.match(button(first, "classroom-control-share"), /aria-label="Screen share on — stop sharing screen"/);
    assert.match(button(second, "classroom-control-share"), /aria-pressed="false"/);
    assert.match(button(second, "classroom-control-share"), /aria-label="Screen share off — share screen"/);
  });

  it("confirmation dialog key handler traps Tab/Shift+Tab and cancels on Escape only", () => {
    const focused: number[] = [];
    const makeFocusable = (index: number) => ({
      focus: () => focused.push(index),
    });
    const focusables = [makeFocusable(0), makeFocusable(1)];

    let cancelled = 0;
    let prevented = 0;
    const onCancel = () => {
      cancelled += 1;
    };
    const options = {
      focusables,
      activeElement: focusables[0],
      onCancel,
    };

    // Tab from last wraps to first; Shift+Tab from first wraps to last.
    let ev = { key: "Tab", preventDefault: () => { prevented += 1; } };
    assert.equal(handleConfirmationDialogKeyDown(ev, { ...options, activeElement: focusables[1] }), "focused");
    assert.deepEqual(focused, [0]);
    assert.equal(cancelled, 0);

    ev = { key: "Tab", shiftKey: true, preventDefault: () => { prevented += 1; } };
    assert.equal(handleConfirmationDialogKeyDown(ev, options), "focused");
    assert.deepEqual(focused, [0, 1]);
    assert.equal(cancelled, 0);

    // Tab with focus outside the dialog is pulled back inside.
    assert.equal(handleConfirmationDialogKeyDown({ key: "Tab", preventDefault: () => {} }, { ...options, activeElement: {} }), "focused");
    assert.equal(focused[focused.length - 1], 0);

    // Escape cancels via the cancel callback; the key handler has no confirm path.
    let escapePrevented = 0;
    const result = handleConfirmationDialogKeyDown(
      { key: "Escape", preventDefault: () => { escapePrevented += 1; } },
      { ...options, onCancel: () => { cancelled += 1; } },
    );
    assert.equal(result, "cancelled");
    assert.equal(escapePrevented, 1);
    assert.equal(cancelled, 1);

    // Other keys are ignored; no navigation or cancel.
    assert.equal(handleConfirmationDialogKeyDown({ key: "Enter" }, options), "ignored");
    assert.equal(cancelled, 1);
    assert.equal(prevented, 2);
    assert.match(END_CLASS_DIALOG_FOCUSABLE_SELECTOR, /button:not\(\[disabled\]\)/);
  });

  it("restoreFocusToElement safely returns focus to the invoking control", () => {
    let focused = 0;
    restoreFocusToElement({ focus: () => { focused += 1; } });
    assert.equal(focused, 1);
    assert.doesNotThrow(() => restoreFocusToElement(null));
    assert.doesNotThrow(() => restoreFocusToElement({ focus: () => { throw new Error("detached"); } }));
  });
});

describe("learner and teacher flow policies against merged backend contracts", () => {
  it("only confirmed/completed learner bookings are eligible live classes", () => {
    assert.equal(isLearnerClassEligible("confirmed"), true);
    assert.equal(isLearnerClassEligible("completed"), true);
    assert.equal(isLearnerClassEligible("pending"), false);
    assert.equal(isLearnerClassEligible("accepted"), false);
    assert.equal(isLearnerClassEligible("declined"), false);
    assert.equal(isLearnerClassEligible("cancelled"), false);
    assert.equal(isLearnerClassEligible(undefined), false);
  });

  it("a learner can only open a confirmed class with an initialized live session", () => {
    const base = {
      status: "confirmed",
      hasLiveSession: true,
      ended: false,
      withinJoinWindow: true,
    };
    assert.equal(canLearnerJoinLiveClass(base), true);
    assert.equal(canLearnerJoinLiveClass({ ...base, status: "pending" }), false);
    assert.equal(canLearnerJoinLiveClass({ ...base, status: "accepted" }), false);
    assert.equal(canLearnerJoinLiveClass({ ...base, hasLiveSession: false }), false);
    assert.equal(canLearnerJoinLiveClass({ ...base, ended: true }), false);
    assert.equal(canLearnerJoinLiveClass({ ...base, withinJoinWindow: false }), false);
  });

  it("teacher review actions match backend status gates", () => {
    assert.equal(isTeacherReviewActionAllowed("pending", "accept"), true);
    assert.equal(isTeacherReviewActionAllowed("accepted", "accept"), false);
    assert.equal(isTeacherReviewActionAllowed("confirmed", "accept"), false);

    assert.equal(isTeacherReviewActionAllowed("pending", "decline"), true);
    assert.equal(isTeacherReviewActionAllowed("accepted", "decline"), true);
    assert.equal(isTeacherReviewActionAllowed("confirmed", "decline"), true);
    assert.equal(isTeacherReviewActionAllowed("declined", "decline"), false);
    assert.equal(isTeacherReviewActionAllowed("cancelled", "decline"), false);

    assert.equal(isTeacherReviewActionAllowed("pending", "suggest_time"), true);
    assert.equal(isTeacherReviewActionAllowed("accepted", "suggest_time"), true);
    assert.equal(isTeacherReviewActionAllowed("confirmed", "suggest_time"), false);
  });
});

describe("classroom component wiring invariants", () => {
  const teacherSource = read("features/teachers/components/Liveclass.tsx");
  const studentSource = read("features/students/components/StudentLiveClass.tsx");

  it("both rooms use the shared layout, toggle, controls, and chat-free Jitsi toolbar", () => {
    for (const source of [teacherSource, studentSource]) {
      assert.match(source, /ClassroomRoomLayout/);
      assert.match(source, /ClassroomLayoutToggle/);
      assert.match(source, /ClassroomControls/);
      assert.match(source, /JAAS_TOOLBAR_BUTTONS/);
      assert.doesNotMatch(source, /sendChatMessage/);
      assert.doesNotMatch(source, /chatMessages|chatInput|FaPaperPlane/);
    }
  });

  it("layout state is never part of a Jitsi/heartbeat/whiteboard effect dependency list", () => {
    for (const source of [teacherSource, studentSource]) {
      assert.equal(
        /useEffect\([\s\S]*?\},\s*\[[^\]]*layoutMode[^\]]*\]\s*\);/.test(source),
        false,
      );
    }
  });

  it("teacher room authorizes through teacher initialize, not the student-only join API", () => {
    assert.match(teacherSource, /conferencingService\.initialize\(/);
    assert.doesNotMatch(teacherSource, /conferencingService\.join\(/);
  });

  it("student room does not render a self-attendance control (teacher/admin only in backend)", () => {
    assert.doesNotMatch(studentSource, /Mark attended/);
    assert.doesNotMatch(studentSource, /handleMarkAttended/);
  });

  it("teacher End class dialog manages focus, restores trigger, and Escape cancels without complete", () => {
    assert.match(teacherSource, /handleConfirmationDialogKeyDown/);
    assert.match(teacherSource, /restoreFocusToElement/);
    assert.match(teacherSource, /endCancelRef\.current\?\.focus\(\)/);
    assert.match(teacherSource, /role="dialog"/);
    assert.match(teacherSource, /aria-modal="true"/);
    assert.match(teacherSource, /ref=\{endDialogRef\}/);
    assert.match(teacherSource, /ref=\{endCancelRef\}/);
    assert.match(teacherSource, /requestEndClass\(roomSession\.id, event\.currentTarget\)/);
    assert.match(teacherSource, /Confirm end class/);

    const effectStart = teacherSource.indexOf("if (!pendingEndSessionId) return undefined;");
    const effectEnd = teacherSource.indexOf("}, [pendingEndSessionId]);");
    assert.ok(effectStart > -1 && effectEnd > effectStart);
    const keyEffectBlock = teacherSource.slice(effectStart, effectEnd);
    assert.match(keyEffectBlock, /onCancel:\s*\(\)\s*=>\s*setPendingEndSessionId\(null\)/);
    assert.doesNotMatch(keyEffectBlock, /handleEndClass\(/);
    assert.doesNotMatch(keyEffectBlock, /setPendingEndSessionId\(null\)[\s\S]*handleEndClass/);
  });
});
