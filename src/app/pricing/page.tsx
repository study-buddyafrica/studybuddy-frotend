import React from "react";
import Link from "next/link";
import { Plus_Jakarta_Sans } from "next/font/google";
import LandingHeader from "@/components/landing/LandingHeader";
import LandingFooter from "@/components/landing/LandingFooter";
import PricingExperienceClient from "@/components/pricing/PricingExperienceClient";
import { PRICING_FINAL_CTA, PRICING_HERO } from "@/components/pricing/pricingData";

const plusJakartaSans = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
  display: "swap",
});

export const metadata = {
  title: "Pricing Plans | StudyBuddy Africa",
  description:
    "Simple, transparent pricing for 1-on-1 tutoring on StudyBuddy Africa. Compare Monthly Bundles and Pay-As-You-Go Sessions in KES.",
};

export default function PricingPage() {
  return (
    <div
      className={`${plusJakartaSans.className} min-h-screen flex flex-col bg-[#f5faff] text-[#003d55] overflow-x-hidden`}
    >
      <LandingHeader activeHref="/pricing" />

      <main className="flex-1">
        {/* Centered Pricing Hero */}
        <section className="bg-gradient-to-b from-[#eaf5ff] via-[#f5faff] to-[#f5faff] pt-14 pb-10 md:pt-18 md:pb-12">
          <div className="mx-auto max-w-[1280px] px-6">
            <div className="mx-auto max-w-3xl text-center">
              <div className="inline-flex items-center gap-2 rounded-full border border-[#c0c7ce]/50 bg-white px-4 py-1.5 text-xs font-bold uppercase tracking-wider text-[#015575] shadow-xs">
                <span
                  aria-hidden="true"
                  className="h-2 w-2 rounded-full bg-[#2abcfe]"
                />
                <span>{PRICING_HERO.badge}</span>
              </div>

              <h1 className="mt-5 text-4xl font-extrabold tracking-tight text-[#001e2d] sm:text-5xl leading-[1.15]">
                {PRICING_HERO.title}
              </h1>

              <p className="mt-4 text-base sm:text-lg leading-relaxed text-[#40484d]">
                {PRICING_HERO.subtitle}
              </p>
            </div>
          </div>
        </section>

        {/* Interactive Toggle, Plans, Trust Strip & Verified FAQ */}
        <PricingExperienceClient />

        {/* Final CTA Banner */}
        <section className="pb-16 md:pb-20">
          <div className="mx-auto max-w-[1280px] px-6">
            <div className="rounded-2xl bg-[#015575] p-8 sm:p-12 text-center text-white">
              <h2 className="text-3xl font-extrabold tracking-tight sm:text-4xl">
                {PRICING_FINAL_CTA.heading}
              </h2>
              <p className="mx-auto mt-3 max-w-2xl text-base leading-relaxed text-[#d2ecff]">
                {PRICING_FINAL_CTA.body}
              </p>
              <div className="mt-8 flex flex-col sm:flex-row items-center justify-center gap-4">
                <Link
                  href={PRICING_FINAL_CTA.primaryHref}
                  className="inline-flex w-full sm:w-auto items-center justify-center rounded-lg bg-[#2abcfe] hover:bg-[#19aee8] px-7 py-3.5 text-sm font-bold text-[#001e2d] transition-colors shadow-xs focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
                >
                  {PRICING_FINAL_CTA.primaryLabel}
                </Link>
                <Link
                  href={PRICING_FINAL_CTA.secondaryHref}
                  className="inline-flex w-full sm:w-auto items-center justify-center rounded-lg border border-[#8cc8ed]/50 bg-transparent hover:bg-white/10 px-7 py-3.5 text-sm font-bold text-white transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
                >
                  {PRICING_FINAL_CTA.secondaryLabel}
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
