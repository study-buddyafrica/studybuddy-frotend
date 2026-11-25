import React from "react";
import Link from "next/link";
import { FaCheck } from "react-icons/fa";

export const metadata = {
  title: "Pricing Plans | StudyBuddy Africa",
  description: "Transparent and flexible pricing plans for 1-on-1 tutoring sessions on StudyBuddy Africa.",
};

export default function PricingPage() {
  const plans = [
    {
      name: "Basic",
      price: "KES 3,000",
      period: "/ month",
      description: "Great for targeted support in a single subject.",
      features: [
        "2 hours of 1-on-1 tutoring per month",
        "Full access to learning library & notes",
        "Homework help & Q&A forum",
        "Standard email support",
      ],
      popular: false,
    },
    {
      name: "Standard",
      price: "KES 5,000",
      period: "/ month",
      description: "Our most popular plan for balanced weekly academic support.",
      features: [
        "5 hours of 1-on-1 tutoring per month",
        "Full access to learning library & past papers",
        "Priority tutor matching",
        "Direct parent progress reports",
        "Priority chat & email support",
      ],
      popular: true,
    },
    {
      name: "Premium",
      price: "KES 8,000",
      period: "/ month",
      description: "Comprehensive multi-subject tutoring and intensive exam prep.",
      features: [
        "10 hours of 1-on-1 tutoring per month",
        "Unlimited revision materials & video library",
        "Custom curriculum & study timetable",
        "24/7 priority support",
        "Monthly educator consultation",
      ],
      popular: false,
    },
  ];

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
      <div className="text-center max-w-2xl mx-auto mb-16">
        <h1 className="text-4xl sm:text-5xl font-bold font-lilita text-[#015575] mb-4">
          Simple, Transparent Pricing
        </h1>
        <p className="text-lg text-gray-600 font-josefin">
          Choose the plan that fits your learning journey. No hidden fees. Pay safely with Paystack.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-16">
        {plans.map((plan) => (
          <div
            key={plan.name}
            className={`rounded-2xl border p-8 flex flex-col justify-between relative transition-all ${
              plan.popular
                ? "border-[#01B0F1] shadow-xl bg-white ring-2 ring-[#01B0F1]/20 -translate-y-2"
                : "border-gray-200 bg-[#f8fcff] hover:shadow-lg"
            }`}
          >
            {plan.popular && (
              <span className="absolute -top-3.5 left-1/2 -translate-x-1/2 px-4 py-1 rounded-full bg-[#01B0F1] text-white text-xs font-bold uppercase tracking-wider shadow-sm">
                Most Popular
              </span>
            )}
            <div>
              <h2 className="text-2xl font-bold font-lilita text-[#015575] mb-2">
                {plan.name}
              </h2>
              <p className="text-sm text-gray-600 font-josefin mb-6">
                {plan.description}
              </p>
              <div className="flex items-baseline gap-1 mb-8">
                <span className="text-3xl sm:text-4xl font-bold font-lilita text-[#013349]">
                  {plan.price}
                </span>
                <span className="text-sm text-gray-500 font-josefin">{plan.period}</span>
              </div>
              <ul className="space-y-3 mb-8">
                {plan.features.map((feat) => (
                  <li key={feat} className="flex items-start gap-2.5 text-sm text-gray-700 font-josefin">
                    <FaCheck className="text-[#01B0F1] mt-1 flex-shrink-0 text-xs" />
                    <span>{feat}</span>
                  </li>
                ))}
              </ul>
            </div>
            <Link
              href="/signup"
              className={`w-full py-3 rounded-xl font-semibold text-center text-sm transition ${
                plan.popular
                  ? "bg-[#01B0F1] hover:bg-[#015575] text-white shadow-md"
                  : "bg-[#015575] hover:bg-[#01B0F1] text-white"
              }`}
            >
              Get Started with {plan.name}
            </Link>
          </div>
        ))}
      </div>
    </div>
  );
}
