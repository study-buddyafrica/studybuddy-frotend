"use client";

import React, { useState } from "react";
import Link from "next/link";
import { CheckCircle2, ChevronDown, ShieldCheck } from "lucide-react";
import {
  PRICING_FAQS,
  PRICING_TIERS,
  PRICING_TRUST_STRIP,
  type BillingMode,
} from "./pricingData";

export default function PricingExperienceClient() {
  const [billingMode, setBillingMode] = useState<BillingMode>("monthly");
  const [openFaqId, setOpenFaqId] = useState<string | null>(PRICING_FAQS[0]?.id ?? null);

  return (
    <>
      {/* Billing Mode Toggle & Pricing Tiers */}
      <section className="pb-14 md:pb-18">
        <div className="mx-auto max-w-[1280px] px-6">
          {/* Segmented Pill Toggle */}
          <div className="flex flex-col items-center justify-center">
            <div
              role="group"
              aria-label="Select pricing view"
              className="inline-flex flex-wrap items-center justify-center gap-1.5 rounded-full border border-[#c0c7ce]/70 bg-white p-1.5 shadow-xs"
            >
              <button
                type="button"
                aria-pressed={billingMode === "monthly"}
                onClick={() => setBillingMode("monthly")}
                className={`rounded-full px-5 py-2.5 text-sm font-bold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#015575] ${
                  billingMode === "monthly"
                    ? "bg-[#003d55] text-white shadow-xs"
                    : "text-[#40484d] hover:bg-[#eaf5ff] hover:text-[#003d55]"
                }`}
              >
                Monthly Bundles
              </button>
              <button
                type="button"
                aria-pressed={billingMode === "payg"}
                onClick={() => setBillingMode("payg")}
                className={`rounded-full px-5 py-2.5 text-sm font-bold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#015575] ${
                  billingMode === "payg"
                    ? "bg-[#003d55] text-white shadow-xs"
                    : "text-[#40484d] hover:bg-[#eaf5ff] hover:text-[#003d55]"
                }`}
              >
                Pay-As-You-Go Sessions
              </button>
            </div>
            <p aria-live="polite" className="mt-3 text-xs font-medium text-[#40484d]">
              {billingMode === "monthly"
                ? "Showing monthly bundle rates in KES (/month)"
                : "Showing pay-as-you-go hourly rates in KES (/hour)"}
            </p>
          </div>

          {/* 3-Column Pricing Grid */}
          <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-3 lg:gap-8 items-stretch">
            {PRICING_TIERS.map((tier) => {
              const price =
                billingMode === "monthly" ? tier.monthlyPriceLabel : tier.paygPriceLabel;
              const unit =
                billingMode === "monthly" ? tier.monthlyUnitLabel : tier.paygUnitLabel;
              const subnote =
                billingMode === "monthly" ? tier.monthlySubnote : tier.paygSubnote;
              const hoursFeature =
                billingMode === "monthly"
                  ? tier.monthlyHoursFeature
                  : tier.paygHoursFeature;

              return (
                <article
                  key={tier.id}
                  className={`relative flex flex-col justify-between rounded-2xl p-7 sm:p-8 transition-shadow ${
                    tier.popular
                      ? "border-2 border-[#2abcfe] bg-white shadow-lg ring-4 ring-[#2abcfe]/15"
                      : "border border-[#c0c7ce]/60 bg-white shadow-xs hover:shadow-md"
                  }`}
                >
                  {tier.popular && (
                    <div className="-top-3.5 left-1/2 -translate-x-1/2 absolute inline-flex items-center gap-1.5 rounded-full bg-[#003d55] px-4 py-1 text-xs font-bold uppercase tracking-wider text-white shadow-xs whitespace-nowrap">
                      <span
                        aria-hidden="true"
                        className="h-1.5 w-1.5 rounded-full bg-[#2abcfe]"
                      />
                      <span>Most Popular</span>
                    </div>
                  )}

                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <h2 className="text-2xl font-extrabold text-[#003d55]">
                        {tier.name}
                      </h2>
                      {tier.badge && (
                        <span className="rounded-full bg-[#eaf5ff] px-3 py-1 text-xs font-bold text-[#015575]">
                          {tier.badge}
                        </span>
                      )}
                    </div>

                    <p className="mt-2.5 text-sm leading-relaxed text-[#40484d]">
                      {tier.description}
                    </p>

                    <div className="mt-6 pb-6 border-b border-[#e3edf7]">
                      <div className="flex items-baseline gap-1.5">
                        <span className="text-3xl sm:text-4xl font-extrabold tracking-tight text-[#001e2d]">
                          {price}
                        </span>
                        <span className="text-sm font-semibold text-[#40484d]">
                          {unit}
                        </span>
                      </div>
                      {subnote && (
                        <p className="mt-2 text-xs font-semibold text-[#015575]">
                          {subnote}
                        </p>
                      )}
                    </div>

                    <ul className="mt-6 space-y-3.5">
                      <li className="flex items-start gap-2.5 text-sm font-semibold text-[#003d55]">
                        <CheckCircle2
                          aria-hidden="true"
                          className="mt-0.5 h-4 w-4 flex-shrink-0 text-[#015575]"
                        />
                        <span>{hoursFeature}</span>
                      </li>
                      {tier.features.map((feature) => (
                        <li
                          key={feature}
                          className="flex items-start gap-2.5 text-sm text-[#40484d]"
                        >
                          <CheckCircle2
                            aria-hidden="true"
                            className="mt-0.5 h-4 w-4 flex-shrink-0 text-[#2abcfe]"
                          />
                          <span>{feature}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="mt-8 pt-2">
                    <Link
                      href={tier.ctaHref}
                      aria-label={`Get started with ${tier.name} plan`}
                      className={`inline-flex w-full items-center justify-center rounded-xl px-5 py-3.5 text-sm font-bold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#003d55] ${
                        tier.popular
                          ? "bg-[#2abcfe] hover:bg-[#19aee8] text-[#001e2d] shadow-xs"
                          : "bg-[#015575] hover:bg-[#003d55] text-white"
                      }`}
                    >
                      {tier.ctaLabel}
                    </Link>
                  </div>
                </article>
              );
            })}
          </div>

          <p className="mt-6 text-center text-xs text-[#40484d]">
            Plan selection and session booking take place inside your StudyBuddy Africa account after registration.
          </p>
        </div>
      </section>

      {/* Payment & Escrow Trust Strip */}
      <section className="py-6">
        <div className="mx-auto max-w-[1280px] px-6">
          <div className="flex flex-col gap-5 rounded-2xl border border-[#c0c7ce]/60 bg-white px-6 py-6 shadow-xs lg:flex-row lg:items-center lg:justify-between">
            <div className="flex items-start gap-3.5 max-w-2xl">
              <div className="inline-flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-xl bg-[#eaf5ff] text-[#015575]">
                <ShieldCheck aria-hidden="true" className="h-5 w-5" />
              </div>
              <div>
                <h2 className="text-sm font-bold uppercase tracking-wider text-[#003d55]">
                  {PRICING_TRUST_STRIP.heading}
                </h2>
                <p className="mt-1 text-sm leading-relaxed text-[#40484d]">
                  {PRICING_TRUST_STRIP.description}
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              {PRICING_TRUST_STRIP.badges.map((badge) => (
                <span
                  key={badge.id}
                  className="rounded-full border border-[#c0c7ce]/50 bg-[#f5faff] px-4 py-1.5 text-xs font-bold text-[#003d55]"
                >
                  {badge.label}
                </span>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Evidence-Supported Pricing FAQ Accordion */}
      <section className="py-14 md:py-16">
        <div className="mx-auto max-w-4xl px-6">
          <div className="text-center mb-10">
            <span className="text-xs font-bold uppercase tracking-wider text-[#015575]">
              Common Questions
            </span>
            <h2 className="mt-2 text-3xl font-extrabold tracking-tight text-[#003d55] sm:text-4xl">
              Payments &amp; Platform FAQ
            </h2>
          </div>

          <div className="space-y-3">
            {PRICING_FAQS.map((item) => {
              const isOpen = openFaqId === item.id;
              const panelId = `pricing-faq-panel-${item.id}`;
              const buttonId = `pricing-faq-button-${item.id}`;
              return (
                <div
                  key={item.id}
                  className="rounded-xl border border-[#c0c7ce]/60 bg-white overflow-hidden shadow-xs"
                >
                  <button
                    id={buttonId}
                    type="button"
                    aria-expanded={isOpen}
                    aria-controls={panelId}
                    onClick={() => setOpenFaqId(isOpen ? null : item.id)}
                    className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left text-sm sm:text-base font-bold text-[#003d55] hover:bg-[#f5faff] transition-colors focus-visible:outline-2 focus-visible:outline-inset focus-visible:outline-[#015575]"
                  >
                    <span>{item.question}</span>
                    <ChevronDown
                      aria-hidden="true"
                      className={`h-4 w-4 flex-shrink-0 text-[#015575] transition-transform duration-150 ${
                        isOpen ? "rotate-180" : ""
                      }`}
                    />
                  </button>
                  {isOpen && (
                    <div
                      id={panelId}
                      role="region"
                      aria-labelledby={buttonId}
                      className="border-t border-[#e3edf7] px-5 py-4 text-sm leading-relaxed text-[#40484d]"
                    >
                      {item.answer}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </section>
    </>
  );
}
