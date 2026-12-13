export interface AboutMetricCard {
  id: string;
  value: string;
  label: string;
  icon: "users" | "shield" | "book" | "smile";
}

export interface AboutPillarCard {
  id: string;
  title: string;
  description: string;
  icon: "eye" | "rocket";
}

export interface AboutFeatureCard {
  id: string;
  title: string;
  description: string;
}

export const ABOUT_HERO = {
  badge: "OUR STORY",
  title: "Democratizing Quality Education Across Africa",
  description:
    "StudyBuddy Africa was built on a simple conviction: a student's postal code or bandwidth should never limit their academic potential. We connect ambitious learners across the continent with vetted, passionate educators through resilient, low-bandwidth live classrooms.",
} as const;

export const ABOUT_METRICS: AboutMetricCard[] = [
  {
    id: "learners",
    value: "50,000+",
    label: "Learners",
    icon: "users",
  },
  {
    id: "educators",
    value: "500+",
    label: "Verified Educators",
    icon: "shield",
  },
  {
    id: "curricula",
    value: "4 Curricula",
    label: "Supported: CBC, KCSE, Cambridge, University",
    icon: "book",
  },
  {
    id: "satisfaction",
    value: "98%",
    label: "Parent Satisfaction",
    icon: "smile",
  },
];

export const ABOUT_PILLARS: AboutPillarCard[] = [
  {
    id: "vision",
    title: "Our Vision",
    description:
      "To become Africa's most trusted digital learning ecosystem, where every learner—from bustling urban centers to remote rural communities—has seamless, affordable access to world-class instruction and personalized mentorship.",
    icon: "eye",
  },
  {
    id: "mission",
    title: "Our Mission",
    description:
      "To empower students and parents by pairing rigorously vetted educators with lightweight, interactive classroom technology—delivering measurable academic growth without the barriers of high data costs or opaque pricing.",
    icon: "rocket",
  },
];

export const ABOUT_WHY_CHOOSE = {
  heading: "Why Choose StudyBuddy Africa",
  subtitle: "Purpose-built for the realities of African classrooms, parents, and learners.",
  features: [
    {
      id: "verified-teachers",
      title: "Verified Teachers",
      description:
        "Every educator undergoes strict credential verification, subject-matter testing, and live demo evaluations before teaching.",
    },
    {
      id: "excalidraw-whiteboard",
      title: "Excalidraw Synchronized Whiteboard",
      description:
        "Real-time collaborative sketching and problem-solving that keeps tutors and students aligned step by step.",
    },
    {
      id: "mpesa-paystack",
      title: "M-Pesa / Paystack Transparency",
      description:
        "Clear, upfront per-session and bundle pricing with instant mobile money and card receipts—zero hidden fees.",
    },
    {
      id: "low-bandwidth",
      title: "Low-Bandwidth Mobile Optimization",
      description:
        "Engineered to run smoothly on 3G connections and everyday smartphones, keeping data consumption minimal.",
    },
    {
      id: "recorded-lessons",
      title: "Recorded Video Lessons",
      description:
        "Every live session is automatically archived so learners can revisit complex topics anytime before exams.",
    },
    {
      id: "parent-oversight",
      title: "Parent Oversight Portals",
      description:
        "Dedicated dashboards give parents visibility into attendance, tutor feedback, and weekly learning milestones.",
    },
  ] satisfies AboutFeatureCard[],
} as const;

export const ABOUT_CTA = {
  heading: "Join the Movement",
  body: "Whether you are a student aiming for top grades, a parent seeking reliable support, or an educator ready to inspire, there is a place for you at StudyBuddy Africa.",
  primaryLabel: "Start Learning Free",
  primaryHref: "/signup",
  secondaryLabel: "Meet Our Team",
  secondaryHref: "/team",
} as const;
