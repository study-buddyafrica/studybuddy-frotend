import React from "react";
import Link from "next/link";
import { Plus_Jakarta_Sans } from "next/font/google";
import { ArrowRight, BookOpen, Film, Layers, Wifi } from "lucide-react";
import LandingHeader from "@/components/landing/LandingHeader";
import LandingFooter from "@/components/landing/LandingFooter";
import { LESSONS_PAGE_CONTENT } from "@/components/programs/programsData";

const plusJakartaSans = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
  display: "swap",
});

export const metadata = {
  title: "Video Lessons Library | StudyBuddy Africa",
  description:
    "Explore StudyBuddy Africa's upcoming low-bandwidth video lessons library or connect with verified tutors for live 1-on-1 sessions.",
};

export default function LessonsPage() {
  const { hero, previewCard, emptyCatalog, bottomCta } = LESSONS_PAGE_CONTENT;

  return (
    <div
      className={`${plusJakartaSans.className} min-h-screen flex flex-col bg-[#f5faff] text-[#003d55] overflow-x-hidden`}
    >
      <LandingHeader activeHref="/lessons" />

      <main className="flex-1">
        {/* Hero Section */}
        <section className="bg-gradient-to-b from-[#eaf5ff] via-[#f5faff] to-[#f5faff] pt-14 pb-12 md:pt-18 md:pb-14">
          <div className="mx-auto max-w-[1280px] px-6">
            <div className="mx-auto max-w-3xl text-center">
              <div className="inline-flex items-center gap-2 rounded-full border border-[#c0c7ce]/50 bg-white px-4 py-1.5 text-xs font-bold uppercase tracking-wider text-[#015575] shadow-xs">
                <span
                  aria-hidden="true"
                  className="h-2 w-2 rounded-full bg-[#2abcfe]"
                />
                <span>{hero.badge}</span>
              </div>

              <h1 className="mt-5 text-4xl font-extrabold tracking-tight text-[#001e2d] sm:text-5xl leading-[1.15]">
                {hero.title}
              </h1>

              <p className="mt-4 text-base sm:text-lg leading-relaxed text-[#40484d]">
                {hero.subtitle}
              </p>

              <div className="mt-8 flex flex-col sm:flex-row items-center justify-center gap-4">
                <Link
                  href={hero.primaryCta.href}
                  className="inline-flex w-full sm:w-auto items-center justify-center gap-2 rounded-lg bg-[#2abcfe] hover:bg-[#19aee8] px-6 py-3.5 text-sm font-bold text-[#001e2d] transition-colors shadow-xs focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#003d55]"
                >
                  <span>{hero.primaryCta.label}</span>
                  <ArrowRight aria-hidden="true" className="h-4 w-4" />
                </Link>
                <Link
                  href={hero.secondaryCta.href}
                  className="inline-flex w-full sm:w-auto items-center justify-center rounded-lg border border-[#c0c7ce] bg-white hover:border-[#015575] px-6 py-3.5 text-sm font-bold text-[#003d55] transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#015575]"
                >
                  {hero.secondaryCta.label}
                </Link>
              </div>
            </div>
          </div>
        </section>

        {/* Platform Capability Preview Card */}
        <section aria-label="Learning capabilities" className="py-10 md:py-12">
          <div className="mx-auto max-w-[1280px] px-6">
            <div className="rounded-2xl border border-[#c0c7ce]/50 bg-white p-7 sm:p-10 shadow-xs">
              <div className="max-w-2xl">
                <p className="text-xs font-bold uppercase tracking-wider text-[#00658c]">
                  {previewCard.eyebrow}
                </p>
                <h2 className="mt-2 text-2xl sm:text-3xl font-extrabold text-[#001e2d]">
                  {previewCard.title}
                </h2>
                <p className="mt-3 text-sm sm:text-base leading-relaxed text-[#40484d]">
                  {previewCard.description}
                </p>
              </div>

              <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-3">
                {previewCard.capabilities.map((item, idx) => {
                  const Icon =
                    idx === 0 ? Wifi : idx === 1 ? Film : Layers;
                  return (
                    <article
                      key={item.id}
                      className="rounded-xl border border-[#c0c7ce]/40 bg-[#f5faff] p-6"
                    >
                      <div className="inline-flex h-10 w-10 items-center justify-center rounded-lg bg-[#eaf5ff] text-[#015575]">
                        <Icon aria-hidden="true" className="h-5 w-5" />
                      </div>
                      <h3 className="mt-4 text-base font-bold text-[#001e2d]">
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
          </div>
        </section>

        {/* Truthful Empty Catalog State */}
        <section
          aria-label="Public video catalog status"
          className="bg-[#eaf5ff]/60 py-14 md:py-16"
        >
          <div className="mx-auto max-w-[1280px] px-6">
            <div className="mx-auto max-w-3xl rounded-2xl border border-[#c0c7ce]/60 bg-white p-8 sm:p-12 text-center shadow-xs">
              <div className="mx-auto inline-flex h-14 w-14 items-center justify-center rounded-2xl bg-[#eaf5ff] text-[#015575]">
                <BookOpen aria-hidden="true" className="h-7 w-7" />
              </div>
              <p className="mt-5 text-xs font-bold uppercase tracking-wider text-[#00658c]">
                {emptyCatalog.badge}
              </p>
              <h2 className="mt-2 text-2xl sm:text-3xl font-extrabold text-[#001e2d]">
                {emptyCatalog.title}
              </h2>
              <p className="mx-auto mt-3 max-w-2xl text-sm sm:text-base leading-relaxed text-[#40484d]">
                {emptyCatalog.description}
              </p>
              <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
                {emptyCatalog.actions.map((action) => (
                  <Link
                    key={action.href}
                    href={action.href}
                    className="inline-flex items-center justify-center rounded-lg border border-[#c0c7ce] bg-[#f5faff] hover:border-[#015575] hover:bg-[#eaf5ff] px-5 py-2.5 text-sm font-bold text-[#003d55] transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#015575]"
                  >
                    {action.label}
                  </Link>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* Bottom CTA Banner */}
        <section className="py-14 md:py-18">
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
