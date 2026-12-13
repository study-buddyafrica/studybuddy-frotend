import React from "react";
import type { Metadata } from "next";
import { Plus_Jakarta_Sans } from "next/font/google";
import { HelpCircle, Mail, MessageCircle } from "lucide-react";
import LandingHeader from "@/components/landing/LandingHeader";
import LandingFooter from "@/components/landing/LandingFooter";
import FaqClient from "@/components/faq/FaqClient";
import { FAQ_CONTACT_PANEL, FAQ_HERO } from "@/components/faq/faqData";

const plusJakartaSans = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
  display: "swap",
});

export const metadata: Metadata = {
  title: "Frequently Asked Questions | StudyBuddy Africa",
  description:
    "Find clear answers about StudyBuddy Africa, supported curricula, published pricing, and how to contact our team.",
};

export default function FaqPage() {
  return (
    <div
      className={`${plusJakartaSans.className} min-h-screen flex flex-col bg-[#f5faff] text-[#171c20] antialiased`}
    >
      <LandingHeader activeHref="/faq" />

      <main className="flex-1">
        {/* Hero Section */}
        <section className="bg-gradient-to-b from-[#eaf5ff] to-[#f5faff] pt-14 pb-8 sm:pt-20 sm:pb-10">
          <div className="mx-auto max-w-[880px] px-4 sm:px-6 text-center">
            <div className="mx-auto mb-5 inline-flex h-14 w-14 items-center justify-center rounded-2xl bg-[#2abcfe]/15 text-[#015575] shadow-xs">
              <HelpCircle aria-hidden="true" className="h-7 w-7" />
            </div>
            <p className="text-xs font-extrabold uppercase tracking-[0.14em] text-[#015575]">
              {FAQ_HERO.badge}
            </p>
            <h1 className="mt-2.5 text-3xl sm:text-5xl font-extrabold tracking-tight text-[#003d55]">
              {FAQ_HERO.title}
            </h1>
            <p className="mx-auto mt-4 max-w-2xl text-base sm:text-lg leading-relaxed text-[#40484d]">
              {FAQ_HERO.subtitle}
            </p>
          </div>
        </section>

        {/* Search, Category Filters & Accordion */}
        <section className="pb-16 pt-2 sm:pb-20">
          <FaqClient />
        </section>

        {/* Redesigned Contact Panel */}
        <section
          id="contact-support"
          aria-labelledby="faq-contact-heading"
          className="pb-20"
        >
          <div className="mx-auto max-w-[880px] px-4 sm:px-6">
            <div className="rounded-3xl bg-[#015575] p-8 sm:p-10 text-center text-white shadow-md">
              <h2
                id="faq-contact-heading"
                className="text-2xl sm:text-3xl font-extrabold tracking-tight text-white"
              >
                {FAQ_CONTACT_PANEL.heading}
              </h2>
              <p className="mx-auto mt-3 max-w-xl text-sm sm:text-base leading-relaxed text-[#d4ecfb]">
                {FAQ_CONTACT_PANEL.description}
              </p>
              <div className="mt-7 flex flex-col sm:flex-row items-center justify-center gap-3.5">
                <a
                  href={FAQ_CONTACT_PANEL.whatsappHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex w-full sm:w-auto items-center justify-center gap-2 rounded-xl bg-[#2abcfe] px-6 py-3 text-sm font-bold text-[#001e2d] hover:bg-[#19aee8] transition-colors shadow-xs focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
                >
                  <MessageCircle aria-hidden="true" className="h-4 w-4" />
                  <span>{FAQ_CONTACT_PANEL.whatsappLabel}</span>
                </a>
                <a
                  href={FAQ_CONTACT_PANEL.emailHref}
                  className="inline-flex w-full sm:w-auto items-center justify-center gap-2 rounded-xl border border-white/30 bg-white/10 px-6 py-3 text-sm font-bold text-white hover:bg-white/20 transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
                >
                  <Mail aria-hidden="true" className="h-4 w-4" />
                  <span>{FAQ_CONTACT_PANEL.emailLabel}</span>
                </a>
              </div>
            </div>
          </div>
        </section>
      </main>

      <LandingFooter />
    </div>
  );
}
