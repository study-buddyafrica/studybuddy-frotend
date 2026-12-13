import React from "react";
import Link from "next/link";
import { Mail, MessageCircle, Phone } from "lucide-react";
import { LANDING_FOOTER_COLUMNS } from "./landingData";

export default function LandingFooter() {
  return (
    <footer className="bg-[#015575] text-white">
      <div className="mx-auto max-w-[1280px] px-6 py-14">
        <div className="grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-5">
          {LANDING_FOOTER_COLUMNS.map((column) => (
            <div key={column.heading}>
              <h3 className="text-sm font-bold text-white">
                {column.heading}
              </h3>
              <ul className="mt-4 space-y-2.5">
                {column.links.map((link) => (
                  <li key={link.label}>
                    <Link
                      href={link.href}
                      className="text-sm text-[#8cc8ed] hover:text-white transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white rounded"
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}

          <div>
            <h3 className="text-sm font-bold text-white">Contact</h3>
            <ul className="mt-4 space-y-2.5">
              <li>
                <a
                  href="tel:+254790624153"
                  className="inline-flex items-center gap-2 text-sm text-[#8cc8ed] hover:text-white transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white rounded"
                >
                  <Phone aria-hidden="true" className="h-4 w-4" />
                  <span>+254 790 624153</span>
                </a>
              </li>
              <li>
                <a
                  href="https://wa.me/254790624153"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 text-sm text-[#8cc8ed] hover:text-white transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white rounded"
                >
                  <MessageCircle aria-hidden="true" className="h-4 w-4" />
                  <span>WhatsApp</span>
                </a>
              </li>
              <li>
                <a
                  href="mailto:info@studybuddy.africa"
                  className="inline-flex items-center gap-2 text-sm text-[#8cc8ed] hover:text-white transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white rounded"
                >
                  <Mail aria-hidden="true" className="h-4 w-4" />
                  <span>info@studybuddy.africa</span>
                </a>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-12 flex flex-col items-center justify-between gap-4 border-t border-[#8cc8ed]/25 pt-8 sm:flex-row">
          <span className="text-base font-extrabold text-white">
            StudyBuddy Africa
          </span>
          <p className="text-xs text-[#8cc8ed]">
            © 2026 StudyBuddy Africa. All rights reserved.
          </p>
        </div>
      </div>
    </footer>
  );
}
