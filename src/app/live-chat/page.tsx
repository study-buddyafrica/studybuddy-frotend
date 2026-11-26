"use client";

import React from "react";
import MainLayout from "@/components/layouts/MainLayout";
// @ts-expect-error legacy JS component
import LiveChatPage from "@/legacy-pages/LiveChatPage";

export default function LiveChatRoute() {
  return (
    <MainLayout>
      <LiveChatPage />
    </MainLayout>
  );
}
