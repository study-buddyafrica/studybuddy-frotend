export type BillingMode = "monthly" | "payg";

export interface PricingTier {
  id: "basic" | "standard" | "premium";
  name: string;
  badge?: string;
  popular?: boolean;
  description: string;
  monthlyPriceLabel: string;
  monthlyUnitLabel: string;
  monthlySubnote?: string;
  paygPriceLabel: string;
  paygUnitLabel: string;
  paygSubnote?: string;
  hoursCount: number;
  monthlyHoursFeature: string;
  paygHoursFeature: string;
  features: string[];
  ctaLabel: string;
  ctaHref: "/signup";
}

export interface PricingFaqItem {
  id: string;
  question: string;
  answer: string;
}

export const PRICING_HERO = {
  badge: "Transparent Pricing",
  title: "Simple, Transparent Pricing",
  subtitle:
    "Compare monthly tutoring bundles and pay-as-you-go sessions in KES. Pay safely via Paystack with escrow protection.",
} as const;

export const PRICING_TIERS: PricingTier[] = [
  {
    id: "basic",
    name: "Basic",
    description: "Great for targeted support in a single subject.",
    monthlyPriceLabel: "KES 3,000",
    monthlyUnitLabel: "/month",
    monthlySubnote: "2 tutoring hours included",
    paygPriceLabel: "KES 1,650",
    paygUnitLabel: "/hour",
    paygSubnote: "2-hour starter pace",
    hoursCount: 2,
    monthlyHoursFeature: "2 hours of 1-on-1 tutoring per month",
    paygHoursFeature: "2 hours of 1-on-1 tutoring (pay per hour)",
    features: [
      "Full access to learning library & notes",
      "Homework help & Q&A forum",
      "Standard email support",
    ],
    ctaLabel: "Get Started",
    ctaHref: "/signup",
  },
  {
    id: "standard",
    name: "Standard",
    badge: "Best Value",
    popular: true,
    description: "Our most popular plan for balanced weekly academic support.",
    monthlyPriceLabel: "KES 5,000",
    monthlyUnitLabel: "/month",
    monthlySubnote: "KES 1,000/hour • Save 31% per hour vs Pay-As-You-Go",
    paygPriceLabel: "KES 1,450",
    paygUnitLabel: "/hour",
    paygSubnote: "5-hour weekly pace",
    hoursCount: 5,
    monthlyHoursFeature: "5 hours of 1-on-1 tutoring per month",
    paygHoursFeature: "5 hours of 1-on-1 tutoring (pay per hour)",
    features: [
      "Full access to learning library & past papers",
      "Priority tutor matching",
      "Direct parent progress reports",
      "Priority chat & email support",
    ],
    ctaLabel: "Get Started",
    ctaHref: "/signup",
  },
  {
    id: "premium",
    name: "Premium",
    description: "Comprehensive multi-subject tutoring and intensive exam prep.",
    monthlyPriceLabel: "KES 8,000",
    monthlyUnitLabel: "/month",
    monthlySubnote: "KES 800/hour • 10 tutoring hours included",
    paygPriceLabel: "KES 1,250",
    paygUnitLabel: "/hour",
    paygSubnote: "10-hour intensive pace",
    hoursCount: 10,
    monthlyHoursFeature: "10 hours of 1-on-1 tutoring per month",
    paygHoursFeature: "10 hours of 1-on-1 tutoring (pay per hour)",
    features: [
      "Unlimited revision materials & video library",
      "Custom curriculum & study timetable",
      "24/7 priority support",
      "Monthly educator consultation",
    ],
    ctaLabel: "Get Started",
    ctaHref: "/signup",
  },
];

export const PRICING_TRUST_STRIP = {
  heading: "Trusted Kenyan & International Payment Rails",
  description:
    "Payments are processed securely via Paystack using M-Pesa, Visa, and Mastercard, with escrow protection until session completion.",
  badges: [
    { id: "mpesa", label: "M-Pesa" },
    { id: "visa", label: "Visa" },
    { id: "mastercard", label: "Mastercard" },
    { id: "paystack-escrow", label: "Paystack Escrow" },
  ],
} as const;

export const PRICING_FAQS: PricingFaqItem[] = [
  {
    id: "payment-methods",
    question: "What payment methods are accepted?",
    answer:
      "We accept M-Pesa, Visa, Mastercard, and Airtel Money through our secure Paystack integration.",
  },
  {
    id: "escrow-protection",
    question: "How does Paystack escrow protection work?",
    answer:
      "Payments are processed securely via Paystack and held in escrow until the tutoring session is completed, with settlement gated on at least 80% session attendance.",
  },
  {
    id: "supported-curricula",
    question: "What curricula and subjects are supported?",
    answer:
      "StudyBuddy Africa supports Kenyan CBC, 8-4-4 / KCSE, Cambridge IGCSE, and university-level coursework across STEM, humanities, and languages.",
  },
  {
    id: "parent-visibility",
    question: "Can parents track student progress and billing?",
    answer:
      "Yes. Parents have dedicated portal accounts to view upcoming lessons, attendance records, tutor feedback, and billing history.",
  },
];

export const PRICING_FINAL_CTA = {
  heading: "Ready to start learning with a verified tutor?",
  body: "Create a free StudyBuddy Africa account to complete onboarding and explore verified CBC, KCSE, IGCSE, and university tutors.",
  primaryLabel: "Create Free Account",
  primaryHref: "/signup",
  secondaryLabel: "Browse Verified Tutors",
  secondaryHref: "/tutors",
} as const;
