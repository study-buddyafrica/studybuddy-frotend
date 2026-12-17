"use client";

import React from "react";
import StudentShell, { type StudentSection } from "./StudentShell";
import OverviewScreen from "./OverviewScreen";
import MyLessonsScreen from "./MyLessonsScreen";
import TutorsScreen from "./TutorsScreen";
import PerformanceScreen from "./PerformanceScreen";
import WalletScreen from "./WalletScreen";
import ProfileScreen from "./ProfileScreen";
import DeferredScreen from "./DeferredScreen";

export const SECTION_BY_SLUG: Record<string, StudentSection> = {
  "": "overview",
  lessons: "lessons",
  tutors: "tutors",
  "live-class": "live-class",
  performance: "performance",
  wallet: "wallet",
  videos: "videos",
  profile: "profile",
};

export function sectionFromSlug(slug?: string[] | string | null): StudentSection {
  if (!slug) return "overview";
  const key = Array.isArray(slug) ? slug.join("/") : slug;
  return SECTION_BY_SLUG[key] || "overview";
}

function SectionContent({ section }: { section: StudentSection }) {
  switch (section) {
    case "lessons":
      return <MyLessonsScreen />;
    case "tutors":
      return <TutorsScreen />;
    case "performance":
      return <PerformanceScreen />;
    case "wallet":
      return <WalletScreen />;
    case "profile":
      return <ProfileScreen />;
    case "live-class":
      return (
        <DeferredScreen
          title="Live Class room is deferred"
          description="The full JaaS live classroom is outside this Student Dashboard delivery slice. Join links from confirmed lessons will be wired once the live-class screen is implemented."
        />
      );
    case "videos":
      return (
        <DeferredScreen
          title="Video Library is deferred"
          description="The student video library and Q&A forum are outside this Figma-scoped delivery slice and are not mocked here. The backend video catalog endpoint remains available for a later build."
        />
      );
    case "overview":
    default:
      return <OverviewScreen />;
  }
}

export default function StudentWorkspace({ section }: { section: StudentSection }) {
  return (
    <StudentShell section={section}>
      <SectionContent section={section} />
    </StudentShell>
  );
}
