import React from "react";
import Link from "next/link";
import { Plus_Jakarta_Sans } from "next/font/google";
import {
  ArrowRight,
  BookOpen,
  CheckCircle2,
  CreditCard,
  Eye,
  ShieldCheck,
  Wifi,
} from "lucide-react";
import LandingHeader from "@/components/landing/LandingHeader";
import LandingFooter from "@/components/landing/LandingFooter";
import { PRIMARY_SECONDARY_PAGE_CONTENT } from "@/components/programs/programsData";

const plusJakartaSans = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
  display: "swap",
});

export const metadata = {
  title: "Primary & Secondary (K-12) Programs | StudyBuddy Africa",
  description:
    "1-on-1 tutoring for Kenyan CBC, KCSE (8-4-4), and Cambridge IGCSE & A-Levels with vetted educators and parent oversight.",
};

export default function PrimarySecondaryProgramPage() {
  const {
    hero,
    tracksHeading,
    tracksSubtitle,
    tracks,
    subjectsHeading,
    subjectsSubtitle,
    subjects,
    parentStrip,
    bottomCta,
  } = PRIMARY_SECONDARY_PAGE_CONTENT;

  return (
    <div
      className={`${plusJakartaSans.className} min-h-screen flex flex-col bg-[#f5faff] text-[#003d55] overflow-x-hidden`}
    >
      <LandingHeader activeHref="/programs/primary-secondary" />

      <main className="flex-1">
        {/* Hero Split */}
        <section className="bg-gradient-to-b from-[#eaf5ff] via-[#f5faff] to-[#f5faff] pt-14 pb-14 md:pt-18 md:pb-16">
          <div className="mx-auto max-w-[1280px] px-6">
            <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12">
              <div className="lg:col-span-7">
                <div className="inline-flex items-center gap-2 rounded-full border border-[#c0c7ce]/50 bg-white px-4 py-1.5 text-xs font-bold uppercase tracking-wider text-[#015575] shadow-xs">
                  <BookOpen aria-hidden="true" className="h-3.5 w-3.5 text-[#2abcfe]" />
                  <span>{hero.badge}</span>
                </div>

                <h1 className="mt-5 text-4xl font-extrabold tracking-tight text-[#001e2d] sm:text-5xl leading-[1.15]">
                  {hero.title}
                </h1>

                <p className="mt-4 max-w-2xl text-base sm:text-lg leading-relaxed text-[#40484d]">
                  {hero.subtitle}
                </p>

                <div className="mt-8 flex flex-col sm:flex-row items-stretch sm:items-center gap-4">
                  <Link
                    href={hero.primaryCta.href}
                    className="inline-flex items-center justify-center gap-2 rounded-lg bg-[#2abcfe] hover:bg-[#19aee8] px-6 py-3.5 text-sm font-bold text-[#001e2d] transition-colors shadow-xs focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#003d55]"
                  >
                    <span>{hero.primaryCta.label}</span>
                    <ArrowRight aria-hidden="true" className="h-4 w-4" />
                  </Link>
                  <Link
                    href={hero.secondaryCta.href}
                    className="inline-flex items-center justify-center rounded-lg border border-[#c0c7ce] bg-white hover:border-[#015575] px-6 py-3.5 text-sm font-bold text-[#003d55] transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#015575]"
                  >
                    {hero.secondaryCta.label}
                  </Link>
                </div>
              </div>

              <div className="lg:col-span-5">
                <div className="rounded-2xl border border-[#c0c7ce]/50 bg-white p-7 shadow-sm">
                  <p className="text-xs font-bold uppercase tracking-wider text-[#00658c]">
                    CURRICULUM &amp; FAMILY SUPPORT
                  </p>
                  <h2 className="mt-2 text-xl font-extrabold text-[#001e2d]">
                    Structured K–12 Learning With Parent Visibility
                  </h2>
                  <ul className="mt-5 space-y-3.5">
                    {[
                      "Kenyan CBC, KCSE (8-4-4), and Cambridge IGCSE & A-Levels",
                      "Vetted educators verified before teaching",
                      "Parent portal for lessons, attendance, and billing history",
                      "Mobile-friendly classroom engineered for low-bandwidth networks",
                    ].map((point) => (
                      <li
                        key={point}
                        className="flex items-start gap-2.5 text-sm text-[#40484d]"
                      >
                        <CheckCircle2
                          aria-hidden="true"
                          className="mt-0.5 h-4 w-4 flex-shrink-0 text-[#015575]"
                        />
                        <span>{point}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* 3 Curriculum Track Cards */}
        <section aria-label="K-12 curriculum tracks" className="py-14 md:py-16">
          <div className="mx-auto max-w-[1280px] px-6">
            <div className="max-w-2xl">
              <h2 className="text-3xl font-extrabold tracking-tight text-[#001e2d] sm:text-4xl">
                {tracksHeading}
              </h2>
              <p className="mt-3 text-base text-[#40484d]">
                {tracksSubtitle}
              </p>
            </div>

            <div className="mt-10 grid grid-cols-1 gap-6 lg:grid-cols-3">
              {tracks.map((track) => (
                <article
                  key={track.id}
                  className="rounded-2xl border border-[#c0c7ce]/50 bg-white p-7 shadow-xs flex flex-col justify-between"
                >
                  <div>
                    <span className="inline-block rounded-md bg-[#eaf5ff] px-2.5 py-1 text-[11px] font-bold uppercase tracking-wider text-[#015575]">
                      {track.badge}
                    </span>
                    <h3 className="mt-4 text-xl font-bold text-[#001e2d]">
                      {track.title}
                    </h3>
                    <p className="mt-2.5 text-sm leading-relaxed text-[#40484d]">
                      {track.description}
                    </p>
                    <ul className="mt-5 space-y-2">
                      {track.highlights.map((item) => (
                        <li
                          key={item}
                          className="flex items-center gap-2 text-sm font-medium text-[#003d55]"
                        >
                          <CheckCircle2
                            aria-hidden="true"
                            className="h-4 w-4 flex-shrink-0 text-[#00658c]"
                          />
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                  <div className="mt-6 pt-4 border-t border-[#c0c7ce]/40">
                    <Link
                      href="/tutors"
                      className="inline-flex items-center gap-1.5 text-sm font-bold text-[#015575] hover:text-[#003d55] transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#015575] rounded"
                    >
                      <span>Browse tutors</span>
                      <ArrowRight aria-hidden="true" className="h-4 w-4" />
                    </Link>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* Core Subjects Pill Grid */}
        <section
          aria-label="Core subjects"
          className="bg-[#eaf5ff]/60 py-14 md:py-16"
        >
          <div className="mx-auto max-w-[1280px] px-6">
            <div className="mx-auto max-w-2xl text-center">
              <h2 className="text-3xl font-extrabold tracking-tight text-[#001e2d] sm:text-4xl">
                {subjectsHeading}
              </h2>
              <p className="mt-3 text-base text-[#40484d]">
                {subjectsSubtitle}
              </p>
            </div>

            <div className="mx-auto mt-8 flex max-w-4xl flex-wrap items-center justify-center gap-3">
              {subjects.map((subject) => (
                <span
                  key={subject}
                  className="rounded-full border border-[#c0c7ce]/60 bg-white px-4 py-2 text-sm font-semibold text-[#003d55] shadow-xs"
                >
                  {subject}
                </span>
              ))}
            </div>
          </div>
        </section>

        {/* Parent Peace-of-Mind Strip */}
        <section aria-label="Parent peace of mind" className="py-14 md:py-16">
          <div className="mx-auto max-w-[1280px] px-6">
            <div className="max-w-2xl">
              <p className="text-xs font-bold uppercase tracking-wider text-[#00658c]">
                {parentStrip.eyebrow}
              </p>
              <h2 className="mt-2 text-3xl font-extrabold tracking-tight text-[#001e2d] sm:text-4xl">
                {parentStrip.heading}
              </h2>
            </div>

            <div className="mt-10 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {parentStrip.items.map((item, idx) => {
                const Icon =
                  idx === 0
                    ? ShieldCheck
                    : idx === 1
                      ? Eye
                      : idx === 2
                        ? CreditCard
                        : Wifi;
                return (
                  <article
                    key={item.id}
                    className="rounded-2xl border border-[#c0c7ce]/40 bg-white p-6 shadow-xs"
                  >
                    <div className="inline-flex h-11 w-11 items-center justify-center rounded-xl bg-[#eaf5ff] text-[#015575]">
                      <Icon aria-hidden="true" className="h-5 w-5" />
                    </div>
                    <h3 className="mt-4 text-lg font-bold text-[#001e2d]">
                      {item.title}
                    </h3>
                    <p className="mt-2 text-sm leading-relaxed text-[#40484d]">
                      {item.description}
                    </p>
                  </article>
                );
              })}
            </div>
          </div>
        </section>

        {/* Bottom CTA Banner */}
        <section className="pb-16 md:pb-20">
          <div className="mx-auto max-w-[1280px] px-6">
            <div className="rounded-2xl bg-[#015575] px-6 py-12 text-center text-white sm:px-12">
              <h2 className="text-3xl font-extrabold tracking-tight sm:text-4xl">
                {bottomCta.heading}
              </h2>
              <p className="mx-auto mt-3 max-w-2xl text-base leading-relaxed text-[#d2ecff]">
                {bottomCta.body}
              </p>
              <div className="mt-8 flex flex-col sm:flex-row items-center justify-center gap-4">
                <Link
                  href={bottomCta.primaryCta.href}
                  className="inline-flex w-full sm:w-auto items-center justify-center rounded-lg bg-[#2abcfe] hover:bg-[#19aee8] px-7 py-3.5 text-sm font-bold text-[#001e2d] transition-colors shadow-xs focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
                >
                  {bottomCta.primaryCta.label}
                </Link>
                <Link
                  href={bottomCta.secondaryCta.href}
                  className="inline-flex w-full sm:w-auto items-center justify-center rounded-lg border border-[#8cc8ed]/50 bg-transparent hover:bg-white/10 px-7 py-3.5 text-sm font-bold text-white transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
                >
                  {bottomCta.secondaryCta.label}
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
