import React, { Suspense } from "react";
import ClientAppBridge from "@/app/ClientAppBridge";

interface PageProps {
  params: Promise<{ slug?: string[] }>;
}

export function generateStaticParams() {
  return [{ slug: ["portal"] }];
}

async function SlugBridge({ params }: PageProps) {
  const resolvedParams = await params;
  return <ClientAppBridge slug={resolvedParams?.slug} />;
}

export default function CatchAllRoutePage({ params }: PageProps) {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-white">
          <div className="h-10 w-10 animate-spin rounded-full border-4 border-[#015575] border-t-transparent" />
        </div>
      }
    >
      <SlugBridge params={params} />
    </Suspense>
  );
}
