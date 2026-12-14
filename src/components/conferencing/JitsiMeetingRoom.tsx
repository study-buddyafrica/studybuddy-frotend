"use client";

import React, { useEffect, useRef, useState } from "react";

export interface JitsiMeetingRoomProps {
  domain?: string;
  roomName: string;
  jwt?: string | null;
  displayName?: string;
  email?: string;
  onReady?: (api: any) => void;
  onHangup?: () => void;
  className?: string;
}

const loadJitsiScript = (domain = "8x8.vc"): Promise<void> => {
  return new Promise((resolve, reject) => {
    if (typeof window === "undefined") return resolve();
    if ((window as any).JitsiMeetExternalAPI) {
      resolve();
      return;
    }
    const host = domain || "8x8.vc";
    const src = `https://${host}/external_api.js`;
    const existing = document.querySelector(
      `script[src*="external_api.js"], script[data-jitsi-external-api="true"]`
    );
    if (existing) {
      if ((window as any).JitsiMeetExternalAPI) {
        resolve();
        return;
      }
      existing.addEventListener("load", () => resolve(), { once: true });
      existing.addEventListener(
        "error",
        () => reject(new Error(`Failed to load conferencing script from ${host}`)),
        { once: true }
      );
      return;
    }
    const script = document.createElement("script");
    script.src = src;
    script.async = true;
    script.dataset.jitsiExternalApi = "true";
    script.onload = () => resolve();
    script.onerror = () =>
      reject(new Error(`Failed to load conferencing script from ${host}`));
    document.body.appendChild(script);
  });
};

export default function JitsiMeetingRoom({
  domain = "8x8.vc",
  roomName,
  jwt,
  displayName,
  email,
  onReady,
  onHangup,
  className = "w-full h-full",
}: JitsiMeetingRoomProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const apiRef = useRef<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let isMounted = true;

    if (!roomName) {
      setError("Room name is required to start conferencing.");
      setLoading(false);
      return;
    }

    setLoading(true);
    setError(null);

    loadJitsiScript(domain)
      .then(() => {
        if (!isMounted || !containerRef.current) return;
        const JitsiAPI = (window as any).JitsiMeetExternalAPI;
        if (!JitsiAPI) {
          throw new Error("Jitsi API failed to initialize.");
        }

        if (apiRef.current) {
          try {
            apiRef.current.dispose();
          } catch (_) {}
          apiRef.current = null;
        }

        const options: Record<string, any> = {
          roomName,
          parentNode: containerRef.current,
          jwt: jwt || undefined,
          userInfo: {
            displayName: displayName || "Participant",
            email: email || undefined,
          },
          configOverwrite: {
            prejoinPageEnabled: false,
            disableDeepLinking: true,
          },
          interfaceConfigOverwrite: {
            SHOW_JITSI_WATERMARK: false,
            SHOW_WATERMARK_FOR_GUESTS: false,
          },
        };

        const api = new JitsiAPI(domain, options);
        apiRef.current = api;

        if (onHangup) {
          api.addEventListener("readyToClose", () => {
            onHangup();
          });
        }

        setLoading(false);
        if (onReady) {
          onReady(api);
        }
      })
      .catch((err) => {
        if (isMounted) {
          setError(err.message || "Failed to load meeting room");
          setLoading(false);
        }
      });

    return () => {
      isMounted = false;
      if (apiRef.current) {
        try {
          apiRef.current.dispose();
        } catch (_) {}
        apiRef.current = null;
      }
    };
  }, [domain, roomName, jwt, displayName, email, onHangup, onReady]);

  return (
    <div className={`relative min-h-[300px] overflow-hidden bg-black/80 rounded-xl ${className}`}>
      {loading && (
        <div className="absolute inset-0 z-10 flex flex-col items-center justify-center bg-black/60 text-blue-100 font-josefin">
          <div className="h-8 w-8 animate-spin rounded-full border-2 border-white border-t-transparent mb-2" />
          <p className="text-sm font-medium">Connecting to JaaS video room...</p>
        </div>
      )}
      {error && (
        <div className="absolute inset-0 z-10 flex flex-col items-center justify-center bg-black/70 text-red-200 px-4 text-center font-josefin">
          <p className="text-sm font-semibold">{error}</p>
        </div>
      )}
      <div ref={containerRef} className="h-full w-full" />
    </div>
  );
}
