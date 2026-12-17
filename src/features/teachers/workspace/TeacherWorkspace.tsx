"use client";

import React from "react";
import TeacherShell, { type TeacherSection } from "./TeacherShell";
import TeacherOverviewScreen from "./OverviewScreen";
import TeacherClassesScreen from "./ClassesScreen";
import TeacherWalletScreen from "./WalletScreen";
import TeacherProfileScreen from "./ProfileScreen";
import TeacherVideosScreen from "./VideosScreen";
import LiveClass from "@/features/teachers/components/Liveclass";
import { authStorage } from "@/lib/authStorage";

export const TEACHER_SECTION_BY_SLUG: Record<string, TeacherSection> = {
  "": "overview",
  classes: "classes",
  "live-class": "live-class",
  videos: "videos",
  wallet: "wallet",
  profile: "profile",
};

export function teacherSectionFromSlug(slug?: string[] | string | null): TeacherSection {
  if (!slug) return "overview";
  const key = Array.isArray(slug) ? slug.join("/") : slug;
  return TEACHER_SECTION_BY_SLUG[key] || "overview";
}

function SectionContent({ section }: { section: TeacherSection }) {
  switch (section) {
    case "classes":
      return <TeacherClassesScreen />;
    case "wallet":
      return <TeacherWalletScreen />;
    case "profile":
      return <TeacherProfileScreen />;
    case "videos":
      return <TeacherVideosScreen />;
    case "overview":
    default:
      return <TeacherOverviewScreen />;
  }
}

export default function TeacherWorkspace({ section }: { section: TeacherSection }) {
  /**
   * Live Class Host is a bridge to the existing protected JaaS/conferencing
   * experience (Liveclass.tsx). Its Stitch host-room visual redesign is
   * deferred; lifecycle behavior is not reimplemented here.
   */
  if (section === "live-class") {
    const storedUser = authStorage.getUserInfo();
    return (
      <div className="app-dashboard min-h-screen bg-[#F5FAFF]">
        <LiveClass userInfo={storedUser} />
      </div>
    );
  }

  return (
    <TeacherShell section={section}>
      <SectionContent section={section} />
    </TeacherShell>
  );
}
