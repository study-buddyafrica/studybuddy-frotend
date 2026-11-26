"use client";

import dynamic from "next/dynamic";
import MainLayout from "@/components/layouts/MainLayout";
import { authStorage } from "@/services/authStorage";

const Scheduler = dynamic(() => import("@/components/teachers/Scheduler"), {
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
