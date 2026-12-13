"use client";

import React, { useState } from "react";
import { ChevronDown } from "lucide-react";
import { FAQ_PREVIEW_ITEMS } from "./landingData";

export default function LandingFaq() {
  const [openId, setOpenId] = useState<string | null>(null);

  return (
    <div className="space-y-3">
      {FAQ_PREVIEW_ITEMS.map((item) => {
        const isOpen = openId === item.id;
        const panelId = `${item.id}-panel`;
        const buttonId = `${item.id}-button`;
        return (
          <div
            key={item.id}
            className="rounded-xl border border-[#c0c7ce]/60 bg-white overflow-hidden"
          >
            <button
              id={buttonId}
              type="button"
              aria-expanded={isOpen}
              aria-controls={panelId}
              onClick={() => setOpenId(isOpen ? null : item.id)}
              className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left text-sm sm:text-base font-semibold text-[#003d55] hover:bg-[#f5faff] transition-colors focus-visible:outline-2 focus-visible:outline-inset focus-visible:outline-[#015575]"
            >
              <span>{item.question}</span>
              <ChevronDown
                aria-hidden="true"
                className={`h-4 w-4 flex-shrink-0 text-[#40484d] transition-transform duration-150 ${
                  isOpen ? "rotate-180" : ""
                }`}
              />
            </button>
            {isOpen && (
              <div
                id={panelId}
                role="region"
                aria-labelledby={buttonId}
                className="border-t border-[#c0c7ce]/40 px-5 py-4 text-sm leading-relaxed text-[#40484d]"
              >
                {item.answer}
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}
