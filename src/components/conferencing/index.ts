"use client";

import dynamic from "next/dynamic";

export const JitsiMeetingRoom = dynamic(
  () => import("./JitsiMeetingRoom"),
  { ssr: false }
);

export const WhiteboardFrame = dynamic(
  () => import("./WhiteboardFrame"),
  { ssr: false }
);
