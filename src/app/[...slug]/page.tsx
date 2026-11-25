'use client';
import React, { use } from "react";
import ClientAppBridge from "@/app/ClientAppBridge";

interface PageProps {
  params: Promise<{ slug: string[] }>;
}

export default function CatchAllRoutePage({ params }: PageProps) {
  const resolvedParams = use(params);
  return <ClientAppBridge slug={resolvedParams.slug} />;
}
