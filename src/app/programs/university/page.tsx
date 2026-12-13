import React from "react";
import Link from "next/link";
import { Plus_Jakarta_Sans } from "next/font/google";
import {
  ArrowRight,
  BookOpen,
  CheckCircle2,
  Cpu,
  Film,
  FlaskConical,
  GraduationCap,
  Layers,
  TrendingUp,
  Wifi,
} from "lucide-react";
import LandingHeader from "@/components/landing/LandingHeader";
import LandingFooter from "@/components/landing/LandingFooter";
import { UNIVERSITY_PAGE_CONTENT } from "@/components/programs/programsData";

const plusJakartaSans = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
  display: "swap",
});

export const metadata = {
  title: "University & Higher Education Programs | StudyBuddy Africa",
  description:
    "1-on-1 university tutoring across Engineering, Computer Science, Health Sciences, Business, and Humanities on StudyBuddy Africa.",
};

function renderFacultyIcon(id: string) {
  switch (id) {
    case "engineering-cs":
      return <Cpu aria-hidden="true" className="h-5 w-5 text-[#015575]" />;
    case "health-sciences":
      return (
        <FlaskConical aria-hidden="true" className="h-5 w-5 text-[#015575]" />
      );
    case "business-finance":
      return (
        <TrendingUp aria-hidden="true" className="h-5 w-5 text-[#015575]" />
      );
    default:
      return <BookOpen aria-hidden="true" className="h-5 w-5 text-[#015575]" />;
  }
}

export default function UniversityProgramPage() {
  const {
    hero,
    facultiesHeading,
    facultiesSubtitle,
    faculties,
    toolsHeading,
    toolsSubtitle,
    tools,
    pricingStrip,
    bottomCta,
  } = UNIVERSITY_PAGE_CONTENT;

  return (
    <div
      className={`${plusJakartaSans.className} min-h-screen flex flex-col bg-[#f5faff] text-[#003d55] overflow-x-hidden`}
    >
      <LandingHeader activeHref="/programs/university" />

      <main className="flex-1">
        {/* Hero Split */}
        <section className="bg-gradient-to-b from-[#eaf5ff] via-[#f5faff] to-[#f5faff] pt-14 pb-14 md:pt-18 md:pb-16">
          <div className="mx-auto max-w-[1280px] px-6">
            <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12">
              <div className="lg:col-span-7">
                <div className="inline-flex items-center gap-2 rounded-full border border-[#c0c7ce]/50 bg-white px-4 py-1.5 text-xs font-bold uppercase tracking-wider text-[#015575] shadow-xs">
                  <GraduationCap aria-hidden="true" className="h-3.5 w-3.5 text-[#2abcfe]" />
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
                    HIGHER EDUCATION SUPPORT
                  </p>
                  <h2 className="mt-2 text-xl font-extrabold text-[#001e2d]">
                    Built for Quantitative &amp; Technical Modules
                  </h2>
                  <ul className="mt-5 space-y-3.5">
                    {[
                      "1-on-1 live sessions with verified educators",
                      "Synchronized Excalidraw whiteboard for derivations & diagrams",
                      "Recorded sessions available for exam revision",
                      "Transparent KES Monthly Bundles & Pay-As-You-Go pricing",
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

        {/* 4 Academic Faculty Tracks */}
        <section aria-label="Academic faculties" className="py-14 md:py-16">
          <div className="mx-auto max-w-[1280px] px-6">
            <div className="max-w-2xl">
              <h2 className="text-3xl font-extrabold tracking-tight text-[#001e2d] sm:text-4xl">
                {facultiesHeading}
              </h2>
              <p className="mt-3 text-base text-[#40484d]">
                {facultiesSubtitle}
              </p>
            </div>

            <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-2">
              {faculties.map((faculty) => (
                <article
                  key={faculty.id}
                  className="rounded-2xl border border-[#c0c7ce]/50 bg-white p-7 shadow-xs flex flex-col justify-between"
                >
                  <div>
                    <div className="flex items-center justify-between gap-3">
                      <span className="inline-block rounded-md bg-[#eaf5ff] px-2.5 py-1 text-[11px] font-bold uppercase tracking-wider text-[#015575]">
                        {faculty.badge}
                      </span>
                      <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#eaf5ff]">
                        {renderFacultyIcon(faculty.id)}
                      </div>
                    </div>
                    <h3 className="mt-4 text-xl font-bold text-[#001e2d]">
                      {faculty.title}
                    </h3>
                    <p className="mt-2.5 text-sm leading-relaxed text-[#40484d]">
                      {faculty.description}
                    </p>
                    <ul className="mt-5 space-y-2">
                      {faculty.highlights.map((item) => (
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

        {/* Live Classroom Tools */}
        <section
          aria-label="Classroom tools"
          className="bg-[#eaf5ff]/60 py-14 md:py-16"
        >
          <div className="mx-auto max-w-[1280px] px-6">
            <div className="mx-auto max-w-2xl text-center">
              <h2 className="text-3xl font-extrabold tracking-tight text-[#001e2d] sm:text-4xl">
                {toolsHeading}
              </h2>
              <p className="mt-3 text-base text-[#40484d]">
                {toolsSubtitle}
              </p>
            </div>

            <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-3">
              {tools.map((tool, idx) => {
                const Icon = idx === 0 ? Layers : idx === 1 ? Wifi : Film;
                return (
                  <article
                    key={tool.id}
                    className="rounded-2xl border border-[#c0c7ce]/40 bg-white p-7 shadow-xs"
                  >
                    <div className="inline-flex h-11 w-11 items-center justify-center rounded-xl bg-[#eaf5ff] text-[#015575]">
                      <Icon aria-hidden="true" className="h-5 w-5" />
                    </div>
                    <h3 className="mt-5 text-lg font-bold text-[#001e2d]">
                      {tool.title}
                    </h3>
                    <p className="mt-2 text-sm leading-relaxed text-[#40484d]">
                      {tool.description}
                    </p>
                  </article>
                );
              })}
            </div>
          </div>
        </section>

        {/* Pay-Per-Session & Monthly Pricing Strip */}
        <section aria-label="Pricing overview" className="py-12 md:py-14">
          <div className="mx-auto max-w-[1280px] px-6">
            <div className="rounded-2xl border border-[#c0c7ce]/50 bg-white p-8 sm:p-10 shadow-xs flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
              <div className="max-w-2xl">
                <span className="inline-block rounded-md bg-[#def0ff] px-2.5 py-1 text-[11px] font-bold uppercase tracking-wider text-[#003d55]">
                  {pricingStrip.badge}
                </span>
                <h2 className="mt-3 text-2xl sm:text-3xl font-extrabold text-[#001e2d]">
                  {pricingStrip.heading}
                </h2>
                <p className="mt-2 text-sm sm:text-base leading-relaxed text-[#40484d]">
                  {pricingStrip.description}
                </p>
              </div>
              <div className="flex flex-col sm:flex-row gap-3 flex-shrink-0">
                <Link
                  href={pricingStrip.primaryCta.href}
                  className="inline-flex items-center justify-center rounded-lg bg-[#015575] hover:bg-[#003d55] px-6 py-3 text-sm font-bold text-white transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#015575]"
                >
                  {pricingStrip.primaryCta.label}
                </Link>
                <Link
                  href={pricingStrip.secondaryCta.href}
                  className="inline-flex items-center justify-center rounded-lg border border-[#c0c7ce] bg-[#f5faff] hover:border-[#015575] px-6 py-3 text-sm font-bold text-[#003d55] transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#015575]"
                >
                  {pricingStrip.secondaryCta.label}
                </Link>
              </div>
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
