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
  JAAS_TOOLBAR_BUTTONS,
  assertAuthorizedClassroomAccess,
  canLearnerJoinLiveClass,
  isLearnerClassEligible,
  isTeacherReviewActionAllowed,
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

  it("shared footer keeps mic/camera/share/leave reachable in both roles", () => {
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
    for (const label of ["Microphone", "Camera", "Share screen", "Leave"]) {
      assert.match(html, new RegExp(`aria-label="${label}"`));
    }
    assert.match(html, /Controls linked to call/);
    assert.doesNotMatch(html, /aria-label="Chat"/);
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
});
