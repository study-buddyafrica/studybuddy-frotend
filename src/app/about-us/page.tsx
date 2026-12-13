import React from "react";
import Link from "next/link";
import { Plus_Jakarta_Sans } from "next/font/google";
import {
  BookOpen,
  CheckCircle2,
  Eye,
  Rocket,
  ShieldCheck,
  Smile,
  Users,
} from "lucide-react";
import LandingHeader from "@/components/landing/LandingHeader";
import LandingFooter from "@/components/landing/LandingFooter";
import {
  ABOUT_CTA,
  ABOUT_HERO,
  ABOUT_METRICS,
  ABOUT_PILLARS,
  ABOUT_WHY_CHOOSE,
  type AboutMetricCard,
  type AboutPillarCard,
} from "@/components/about/aboutData";

const plusJakartaSans = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
  display: "swap",
});

export const metadata = {
  title: "About Us | StudyBuddy Africa",
  description:
    "Learn about StudyBuddy Africa, our vision, mission, and dedication to democratizing quality education across Africa.",
};

function renderMetricIcon(icon: AboutMetricCard["icon"]) {
  switch (icon) {
    case "users":
      return <Users aria-hidden="true" className="h-5 w-5 text-[#015575]" />;
    case "shield":
      return <ShieldCheck aria-hidden="true" className="h-5 w-5 text-[#015575]" />;
    case "book":
      return <BookOpen aria-hidden="true" className="h-5 w-5 text-[#015575]" />;
    case "smile":
      return <Smile aria-hidden="true" className="h-5 w-5 text-[#015575]" />;
  }
}

function renderPillarIcon(icon: AboutPillarCard["icon"]) {
  switch (icon) {
    case "eye":
      return <Eye aria-hidden="true" className="h-6 w-6 text-[#015575]" />;
    case "rocket":
      return <Rocket aria-hidden="true" className="h-6 w-6 text-[#015575]" />;
  }
}

export default function AboutUsPage() {
  return (
    <div
      className={`${plusJakartaSans.className} min-h-screen flex flex-col bg-[#f5faff] text-[#003d55] overflow-x-hidden`}
    >
      <LandingHeader activeHref="/about-us" />

      <main className="flex-1">
        {/* Centered Story Hero */}
        <section className="bg-[#f5faff] pt-16 pb-12 md:pt-20 md:pb-14">
          <div className="mx-auto max-w-[1280px] px-6">
            <div className="mx-auto max-w-3xl text-center">
              <div className="inline-flex items-center gap-2 rounded-full bg-[#d2ecff] px-3.5 py-1.5 text-xs font-bold tracking-wider uppercase text-[#003d55]">
                <span
                  aria-hidden="true"
                  className="h-2 w-2 rounded-full bg-[#2abcfe]"
                />
                <span>{ABOUT_HERO.badge}</span>
              </div>

              <h1 className="mt-6 text-4xl font-extrabold tracking-tight text-[#001e2d] sm:text-5xl leading-[1.15]">
                {ABOUT_HERO.title}
              </h1>

              <p className="mt-6 text-base sm:text-lg leading-relaxed text-[#40484d]">
                {ABOUT_HERO.description}
              </p>
            </div>
          </div>
        </section>

        {/* Four Metric Cards */}
        <section aria-label="Impact metrics" className="bg-[#f5faff] pb-14 md:pb-16">
          <div className="mx-auto max-w-[1280px] px-6">
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {ABOUT_METRICS.map((metric) => (
                <div
                  key={metric.id}
                  className="rounded-2xl border border-[#c0c7ce]/40 bg-white p-6 shadow-xs"
                >
                  <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#eaf5ff]">
                    {renderMetricIcon(metric.icon)}
                  </div>
                  <p className="mt-5 text-3xl font-extrabold tracking-tight text-[#001e2d]">
                    {metric.value}
                  </p>
                  <p className="mt-1.5 text-sm leading-snug text-[#40484d]">
                    {metric.label}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Two Vision & Mission Cards */}
        <section aria-label="Vision and mission" className="bg-[#f5faff] pb-16 md:pb-20">
          <div className="mx-auto max-w-[1280px] px-6">
            <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
              {ABOUT_PILLARS.map((pillar) => (
                <div
                  key={pillar.id}
                  className="rounded-2xl border border-[#c0c7ce]/40 bg-white p-8 shadow-xs"
                >
                  <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-[#eaf5ff]">
                    {renderPillarIcon(pillar.icon)}
                  </div>
                  <h2 className="mt-5 text-2xl font-bold text-[#001e2d]">
                    {pillar.title}
                  </h2>
                  <p className="mt-3 text-base leading-relaxed text-[#40484d]">
                    {pillar.description}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Why Choose StudyBuddy Africa */}
        <section className="bg-[#eaf5ff]/60 py-16 md:py-20">
          <div className="mx-auto max-w-[1280px] px-6">
            <div className="mx-auto max-w-2xl text-center">
              <h2 className="text-3xl font-extrabold tracking-tight text-[#001e2d] sm:text-4xl">
                {ABOUT_WHY_CHOOSE.heading}
              </h2>
              <p className="mt-3 text-base text-[#40484d]">
                {ABOUT_WHY_CHOOSE.subtitle}
              </p>
            </div>

            <div className="mt-12 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
              {ABOUT_WHY_CHOOSE.features.map((feature) => (
                <div
                  key={feature.id}
                  className="rounded-2xl border border-[#c0c7ce]/40 bg-white p-6 shadow-xs"
                >
                  <div className="flex items-start gap-3.5">
                    <CheckCircle2
                      aria-hidden="true"
                      className="mt-0.5 h-5 w-5 flex-shrink-0 text-[#00658c]"
                    />
                    <div>
                      <h3 className="text-lg font-bold text-[#001e2d]">
                        {feature.title}
                      </h3>
                      <p className="mt-2 text-sm leading-relaxed text-[#40484d]">
                        {feature.description}
                      </p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Bottom CTA Banner */}
        <section className="bg-[#f5faff] py-16 md:py-20">
          <div className="mx-auto max-w-[1280px] px-6">
            <div className="rounded-2xl bg-[#015575] px-6 py-12 text-center sm:px-12 md:py-16">
              <h2 className="text-3xl font-extrabold tracking-tight text-white sm:text-4xl">
                {ABOUT_CTA.heading}
              </h2>
              <p className="mx-auto mt-4 max-w-2xl text-base leading-relaxed text-[#8cc8ed]">
                {ABOUT_CTA.body}
              </p>
              <div className="mt-8 flex flex-col items-center justify-center gap-4 sm:flex-row">
                <Link
                  href={ABOUT_CTA.primaryHref}
                  className="inline-flex w-full sm:w-auto items-center justify-center rounded-lg bg-[#2abcfe] hover:bg-[#19aee8] px-7 py-3.5 text-sm font-bold text-[#001e2d] transition-colors shadow-xs focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
                >
                  {ABOUT_CTA.primaryLabel}
                </Link>
                <Link
                  href={ABOUT_CTA.secondaryHref}
                  className="inline-flex w-full sm:w-auto items-center justify-center rounded-lg border border-[#8cc8ed]/50 bg-transparent hover:bg-white/10 px-7 py-3.5 text-sm font-bold text-white transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
                >
                  {ABOUT_CTA.secondaryLabel}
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
