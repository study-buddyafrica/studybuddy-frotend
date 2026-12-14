import React from "react";
import Link from "next/link";
import { Plus_Jakarta_Sans } from "next/font/google";
import LandingHeader from "@/components/landing/LandingHeader";
import LandingFooter from "@/components/landing/LandingFooter";
import TutorsDirectoryClient from "@/components/tutors/TutorsDirectoryClient";
import { TUTORS_CTA, TUTORS_HERO } from "@/components/tutors/tutorsData";

const plusJakartaSans = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
  display: "swap",
});

export const metadata = {
  title: "Verified Tutors Directory | StudyBuddy Africa",
  description:
    "Browse vetted, verified StudyBuddy Africa educators for 1-on-1 online lessons.",
};

export default function TutorsDirectoryPage() {
  return (
    <div
      className={`${plusJakartaSans.className} min-h-screen flex flex-col bg-[#f5faff] text-[#003d55] overflow-x-hidden`}
    >
      <LandingHeader activeHref="/tutors" />

      <main className="flex-1">
        {/* Dark Teal Verified-Educator Hero */}
        <section className="bg-gradient-to-br from-[#015575] to-[#003d55] pt-14 pb-24 md:pt-18 md:pb-28">
          <div className="mx-auto max-w-[1280px] px-6">
            <div className="max-w-3xl">
              <div className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3.5 py-1.5 text-xs font-bold uppercase tracking-wider text-[#d2ecff] border border-white/15">
                <span
                  aria-hidden="true"
                  className="h-2 w-2 rounded-full bg-[#2abcfe]"
                />
                <span>{TUTORS_HERO.badge}</span>
              </div>

              <h1 className="mt-5 text-4xl font-extrabold tracking-tight text-white sm:text-5xl leading-[1.15]">
                {TUTORS_HERO.title}
              </h1>

              <p className="mt-5 text-base sm:text-lg leading-relaxed text-[#d2ecff]">
                {TUTORS_HERO.description}
              </p>
            </div>
          </div>
        </section>

        {/* Interactive Public Directory */}
        <TutorsDirectoryClient />

        {/* Educator Recruitment CTA */}
        <section className="bg-[#f5faff] pb-16 md:pb-20">
          <div className="mx-auto max-w-[1280px] px-6">
            <div className="flex flex-col items-start justify-between gap-8 rounded-2xl bg-[#015575] p-8 sm:p-12 lg:flex-row lg:items-center">
              <div className="max-w-2xl">
                <h2 className="text-3xl font-extrabold tracking-tight text-white sm:text-4xl">
                  {TUTORS_CTA.heading}
                </h2>
                <p className="mt-3 text-base leading-relaxed text-[#d2ecff]">
                  {TUTORS_CTA.body}
                </p>
              </div>
              <div className="flex w-full flex-shrink-0 flex-col items-stretch gap-4 sm:flex-row sm:items-center lg:w-auto">
                <Link
                  href={TUTORS_CTA.primaryHref}
                  className="inline-flex items-center justify-center rounded-lg bg-[#2abcfe] hover:bg-[#19aee8] px-7 py-3.5 text-sm font-bold text-[#001e2d] transition-colors shadow-xs focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
                >
                  {TUTORS_CTA.primaryLabel}
                </Link>
                <Link
                  href={TUTORS_CTA.secondaryHref}
                  className="inline-flex items-center justify-center rounded-lg border border-[#8cc8ed]/50 bg-transparent hover:bg-white/10 px-7 py-3.5 text-sm font-bold text-white transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
                >
                  {TUTORS_CTA.secondaryLabel}
                </Link>
              </div>
            </div>
          </div>
        </section>
      </main>

      <LandingFooter />
    </div>
  );
}
