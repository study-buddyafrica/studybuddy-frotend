"use client";

import React, { useState } from "react";
import { FaDesktop, FaExternalLinkAlt, FaExpand, FaCompress } from "react-icons/fa";

export interface WhiteboardFrameProps {
  url: string | null;
  title?: string;
  className?: string;
  allowFullscreen?: boolean;
}

export const isAllowedWhiteboardUrl = (url: string | null): boolean => {
  if (!url || typeof url !== "string") return false;
  try {
    const u = new URL(url);
    if (u.protocol !== "https:" && u.protocol !== "http:") return false;
    const host = u.hostname.toLowerCase();
    return (
      host.endsWith("excalidraw.com") ||
      host.endsWith("studybuddy.africa") ||
      host === "8x8.vc" ||
      host.endsWith("8x8.vc") ||
      host === "localhost" ||
      host === "127.0.0.1"
    );
  } catch {
    return false;
  }
};

export default function WhiteboardFrame({
  url,
  title = "Shared Whiteboard",
  className = "h-full w-full",
  allowFullscreen = true,
}: WhiteboardFrameProps) {
  const [isFullscreen, setIsFullscreen] = useState(false);
  const isValid = isAllowedWhiteboardUrl(url);

  if (!url || !isValid) {
    return (
      <div className={`flex flex-col items-center justify-center min-h-[300px] bg-slate-50 border border-slate-200 rounded-xl p-6 text-slate-500 font-josefin ${className}`}>
        <FaDesktop className="text-4xl text-slate-300 mb-3" />
        <p className="font-medium text-slate-700">
          {url && !isValid ? "Whiteboard URL not permitted" : "No active whiteboard session"}
        </p>
        <p className="text-xs text-slate-400 mt-1">
          {url && !isValid
            ? "Only authorized Excalidraw or StudyBuddy domains are allowed."
            : "When the instructor launches the whiteboard, it will appear here."}
        </p>
      </div>
    );
  }

  return (
    <div
      className={`relative flex flex-col overflow-hidden bg-white rounded-xl border border-slate-200 shadow-sm ${
        isFullscreen ? "fixed inset-0 z-50 rounded-none" : className
      }`}
    >
      <div className="flex shrink-0 items-center justify-between border-b border-slate-100 bg-slate-50/80 px-4 py-2 font-josefin text-xs">
        <div className="flex items-center gap-2">
          <span className="flex h-6 w-6 items-center justify-center rounded bg-[#e8f7fc] text-[#01B0F1]">
            <FaDesktop />
          </span>
          <span className="font-semibold text-slate-800">{title}</span>
        </div>
        <div className="flex items-center gap-2">
          {allowFullscreen && (
            <button
              type="button"
              onClick={() => setIsFullscreen(!isFullscreen)}
              className="rounded border border-slate-200 bg-white px-2 py-1 text-slate-600 hover:bg-slate-100 transition flex items-center gap-1"
              title={isFullscreen ? "Exit Fullscreen" : "Fullscreen"}
            >
              {isFullscreen ? <FaCompress /> : <FaExpand />}
              <span>{isFullscreen ? "Exit" : "Fullscreen"}</span>
            </button>
          )}
          <a
            href={url}
            target="_blank"
            rel="noopener noreferrer"
            className="rounded border border-slate-200 bg-white px-2 py-1 text-slate-600 hover:bg-slate-100 transition flex items-center gap-1"
          >
            <FaExternalLinkAlt className="text-[10px]" />
            <span>Open in Tab</span>
          </a>
        </div>
      </div>
      <div className="relative flex-1 min-h-[350px] w-full bg-white">
        <iframe
          title={title}
          src={url}
          className="absolute inset-0 h-full w-full border-0"
          allow="camera; microphone; display-capture; autoplay"
          sandbox="allow-same-origin allow-scripts allow-forms allow-popups"
        />
      </div>
    </div>
  );
}
