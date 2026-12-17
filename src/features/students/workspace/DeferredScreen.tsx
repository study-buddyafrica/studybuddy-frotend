"use client";

import React from "react";
import Link from "next/link";
import { Compass } from "lucide-react";

export default function DeferredScreen({
  title,
  description,
}: {
  title: string;
  description: string;
}) {
  return (
    <div className="mx-auto max-w-2xl rounded-2xl border border-dashed border-slate-200 bg-white p-8 text-center shadow-sm">
      <span className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-2xl bg-[#01B0F1]/10 text-[#015575]">
        <Compass className="h-5 w-5" aria-hidden="true" />
      </span>
      <h2 className="font-lilita text-2xl text-[#015575]">{title}</h2>
      <p className="mx-auto mt-2 max-w-md font-josefin text-sm text-slate-500">{description}</p>
      <Link
        href="/student-dashboard"
        className="mt-5 inline-flex items-center justify-center rounded-xl bg-[#015575] px-4 py-2.5 font-josefin text-sm font-semibold text-white transition hover:bg-[#01B0F1]"
      >
        Back to Overview
      </Link>
    </div>
  );
}
