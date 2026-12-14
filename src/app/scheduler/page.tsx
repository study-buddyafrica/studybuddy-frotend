"use client";

import dynamic from "next/dynamic";
import MainLayout from "@/components/layout/MainLayout";
import { authStorage } from "@/lib/authStorage";

const Scheduler = dynamic(() => import("@/features/teachers/components/Scheduler"), {
  ssr: false,
});

export default function SchedulerRoute() {
  const userInfo = authStorage.getUserInfo() || {};
  return (
    <MainLayout>
      <Scheduler userInfo={userInfo} />
    </MainLayout>
  );
}
