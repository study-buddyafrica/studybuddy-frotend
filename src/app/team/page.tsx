import React from "react";
import Link from "next/link";
import { Plus_Jakarta_Sans } from "next/font/google";
import { GraduationCap, Signal, Users } from "lucide-react";
import LandingHeader from "@/components/landing/LandingHeader";
import LandingFooter from "@/components/landing/LandingFooter";
import {
  TEAM_CTA,
  TEAM_HERO,
  TEAM_MEMBERS,
  TEAM_PRINCIPLES,
  TEAM_PRINCIPLES_SECTION,
  type TeamPrinciple,
} from "@/components/team/teamData";

const plusJakartaSans = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
  display: "swap",
});

export const metadata = {
  title: "Our Team | StudyBuddy Africa",
  description:
    "Meet the leadership, engineering, and marketing team building StudyBuddy Africa.",
};

function renderPrincipleIcon(icon: TeamPrinciple["icon"]) {
  switch (icon) {
    case "graduation":
      return <GraduationCap aria-hidden="true" className="h-5 w-5 text-[#015575]" />;
    case "users":
      return <Users aria-hidden="true" className="h-5 w-5 text-[#015575]" />;
    case "signal":
      return <Signal aria-hidden="true" className="h-5 w-5 text-[#015575]" />;
  }
}

export default function TeamPage() {
  return (
    <div
      className={`${plusJakartaSans.className} min-h-screen flex flex-col bg-[#f5faff] text-[#003d55] overflow-x-hidden`}
    >
      <LandingHeader activeHref="/team" />

      <main className="flex-1">
        {/* Editorial Hero */}
        <section className="bg-[#f5faff] pt-16 pb-12 md:pt-20 md:pb-14">
          <div className="mx-auto max-w-[1280px] px-6">
            <div className="max-w-3xl">
              <div className="inline-flex items-center gap-2 rounded-full bg-[#d2ecff] px-3.5 py-1.5 text-xs font-bold tracking-wider uppercase text-[#003d55]">
                <span
                  aria-hidden="true"
                  className="h-2 w-2 rounded-full bg-[#2abcfe]"
                />
                <span>{TEAM_HERO.badge}</span>
              </div>

              <h1 className="mt-6 text-4xl font-extrabold tracking-tight text-[#001e2d] sm:text-5xl leading-[1.15]">
                {TEAM_HERO.title}
              </h1>

              <p className="mt-6 text-base sm:text-lg leading-relaxed text-[#40484d]">
                {TEAM_HERO.description}
              </p>
            </div>
          </div>
        </section>

        {/* Core Team Grid */}
        <section aria-label="Core team members" className="bg-[#f5faff] pb-16 md:pb-20">
          <div className="mx-auto max-w-[1280px] px-6">
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {TEAM_MEMBERS.map((member) => (
                <article
                  key={member.id}
                  className="flex flex-col rounded-2xl border border-[#c0c7ce]/40 bg-white p-6 shadow-xs"
                >
                  <div
                    aria-hidden="true"
                    className="relative flex aspect-[4/3] w-full items-center justify-center overflow-hidden rounded-xl border border-[#d2ecff] bg-[#eaf5ff]"
                  >
                    <div className="flex h-20 w-20 items-center justify-center rounded-2xl border border-[#d2ecff] bg-white/80 shadow-xs">
                      <span className="text-3xl font-extrabold tracking-tight text-[#003d55]">
                        {member.initials}
                      </span>
                    </div>
                  </div>

                  <span className="mt-5 inline-flex self-start rounded-full bg-[#d2ecff] px-3 py-1 text-xs font-bold text-[#003d55]">
                    {member.role}
                  </span>

                  <h2 className="mt-3 text-xl font-bold tracking-tight text-[#001e2d]">
                    {member.name}
                  </h2>

                  <p className="mt-2 flex-1 text-sm leading-relaxed text-[#40484d]">
                    {member.description}
                  </p>

                  <div className="mt-5 border-t border-[#c0c7ce]/40 pt-3.5">
                    <p className="text-xs font-semibold uppercase tracking-wider text-[#00658c]">
                      {member.department}
                    </p>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* Principles Band */}
        <section className="bg-[#eaf5ff]/60 py-16 md:py-20">
          <div className="mx-auto max-w-[1280px] px-6">
            <div className="max-w-2xl">
              <p className="text-xs font-bold uppercase tracking-wider text-[#00658c]">
                {TEAM_PRINCIPLES_SECTION.badge}
              </p>
              <h2 className="mt-2 text-3xl font-extrabold tracking-tight text-[#001e2d] sm:text-4xl">
                {TEAM_PRINCIPLES_SECTION.heading}
              </h2>
            </div>

            <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-3">
              {TEAM_PRINCIPLES.map((principle) => (
                <div
                  key={principle.id}
                  className="rounded-2xl border border-[#c0c7ce]/40 bg-white p-7 shadow-xs"
                >
                  <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#eaf5ff]">
                    {renderPrincipleIcon(principle.icon)}
                  </div>
                  <h3 className="mt-5 text-lg font-bold text-[#001e2d]">
                    {principle.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-[#40484d]">
                    {principle.description}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Bottom CTA Banner */}
        <section className="bg-[#f5faff] py-16 md:py-20">
          <div className="mx-auto max-w-[1280px] px-6">
            <div className="flex flex-col items-start justify-between gap-8 rounded-2xl bg-[#015575] p-8 sm:p-12 lg:flex-row lg:items-center">
              <div className="max-w-2xl">
                <h2 className="text-3xl font-extrabold tracking-tight text-white sm:text-4xl">
                  {TEAM_CTA.heading}
                </h2>
                <p className="mt-3 text-base leading-relaxed text-[#d2ecff]">
                  {TEAM_CTA.body}
                </p>
              </div>
              <div className="flex w-full flex-shrink-0 flex-col items-stretch gap-4 sm:flex-row sm:items-center lg:w-auto">
                <Link
                  href={TEAM_CTA.primaryHref}
                  className="inline-flex items-center justify-center rounded-lg bg-[#2abcfe] hover:bg-[#19aee8] px-7 py-3.5 text-sm font-bold text-[#001e2d] transition-colors shadow-xs focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
                >
                  {TEAM_CTA.primaryLabel}
                </Link>
                <Link
                  href={TEAM_CTA.secondaryHref}
                  className="inline-flex items-center justify-center rounded-lg border border-[#8cc8ed]/50 bg-transparent hover:bg-white/10 px-7 py-3.5 text-sm font-bold text-white transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
                >
                  {TEAM_CTA.secondaryLabel}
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
