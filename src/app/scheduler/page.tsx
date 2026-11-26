"use client";

import React from "react";
import MainLayout from "@/components/layouts/MainLayout";
// @ts-expect-error legacy JS component
import Scheduler from "@/legacy-pages/Scheduler";

export default function SchedulerRoute() {
  return (
    <MainLayout>
      <Scheduler />
    </MainLayout>
  );
}
