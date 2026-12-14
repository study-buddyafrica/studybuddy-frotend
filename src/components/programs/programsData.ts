export interface ProgramTrackCard {
  id: string;
  badge: string;
  title: string;
  description: string;
  highlights: string[];
}

export interface ProgramFeatureItem {
  id: string;
  title: string;
  description: string;
}

export interface ProgramCtaLink {
  label: string;
  href: string;
}

export const LESSONS_PAGE_CONTENT = {
  hero: {
    badge: "VIDEO LIBRARY • COMING SOON",
    title: "Video Lessons Library",
    subtitle:
      "Short, focused recorded lessons designed for low-bandwidth learning across Africa are being prepared for public browsing. Today, you can book live 1-on-1 sessions with verified educators.",
    primaryCta: {
      label: "Browse Verified Tutors",
      href: "/tutors",
    } satisfies ProgramCtaLink,
    secondaryCta: {
      label: "Start Learning Free",
      href: "/signup?role=student",
    } satisfies ProgramCtaLink,
  },
  previewCard: {
    eyebrow: "PLATFORM CAPABILITY",
    title: "Built for Low-Bandwidth Live & Recorded Learning",
    description:
      "Enrolled learners access live 1-on-1 classrooms with an interactive Excalidraw whiteboard and archived session recordings for exam revision.",
    capabilities: [
      {
        id: "low-bandwidth",
        title: "Low-Bandwidth Mobile Optimization",
        description:
          "Engineered to run smoothly on 3G connections and everyday smartphones without heavy data usage.",
      },
      {
        id: "recorded-sessions",
        title: "Session Archives for Revision",
        description:
          "Live sessions are archived for enrolled learners so students can revisit difficult topics before exams.",
      },
      {
        id: "whiteboard",
        title: "Synchronized Excalidraw Whiteboard",
        description:
          "Real-time collaborative diagrams and step-by-step problem solving during every 1-on-1 class.",
      },
    ] satisfies ProgramFeatureItem[],
  },
  emptyCatalog: {
    badge: "PUBLIC CATALOG UNAVAILABLE",
    title: "On-Demand Public Video Catalog Coming Soon",
    description:
      "Public unauthenticated video lesson browsing and playback are not yet enabled. Lesson and course video endpoints currently require a verified StudyBuddy Africa account.",
    actions: [
      { label: "Explore K–12 Programs", href: "/programs/primary-secondary" },
      { label: "Explore University Programs", href: "/programs/university" },
      { label: "Find a Live Tutor", href: "/tutors" },
    ] satisfies ProgramCtaLink[],
  },
  bottomCta: {
    heading: "Need Help With a Topic Today?",
    body: "Connect directly with a verified StudyBuddy Africa educator for live 1-on-1 instruction tailored to your curriculum.",
    primaryCta: {
      label: "Browse Tutors",
      href: "/tutors",
    } satisfies ProgramCtaLink,
    secondaryCta: {
      label: "View Pricing",
      href: "/pricing",
    } satisfies ProgramCtaLink,
  },
} as const;

export const UNIVERSITY_PAGE_CONTENT = {
  hero: {
    badge: "UNIVERSITY & HIGHER EDUCATION",
    title: "University & Higher Education Tutoring",
    subtitle:
      "Focused 1-on-1 academic support for university learners across Africa—built for quantitative modules, technical coursework, and structured exam preparation.",
    primaryCta: {
      label: "Find a University Tutor",
      href: "/tutors",
    } satisfies ProgramCtaLink,
    secondaryCta: {
      label: "Start Learning Free",
      href: "/signup?role=student",
    } satisfies ProgramCtaLink,
  },
  facultiesHeading: "Academic Study Areas",
  facultiesSubtitle:
    "Match with verified educators for 1-on-1 support across core higher-education disciplines.",
  faculties: [
    {
      id: "engineering-cs",
      badge: "STEM & COMPUTING",
      title: "Engineering & Computer Science",
      description:
        "Work through calculus, linear algebra, programming fundamentals, algorithms, and applied physics with step-by-step guidance.",
      highlights: [
        "Calculus & Engineering Mathematics",
        "Python, Data Structures & Computing",
        "Applied Physics & Problem Sets",
      ],
    },
    {
      id: "health-sciences",
      badge: "LIFE SCIENCES",
      title: "Health & Biological Sciences",
      description:
        "Strengthen foundational understanding in organic chemistry, biochemistry, cell biology, and quantitative lab analysis.",
      highlights: [
        "Organic & Analytical Chemistry",
        "Cell Biology & Physiology",
        "Biostatistics & Exam Review",
      ],
    },
    {
      id: "business-finance",
      badge: "COMMERCE",
      title: "Business, Finance & Accounting",
      description:
        "Build confidence in financial accounting, micro and macroeconomics, corporate finance, and quantitative business methods.",
      highlights: [
        "Financial & Management Accounting",
        "Economics & Quantitative Methods",
        "Corporate Finance Fundamentals",
      ],
    },
    {
      id: "humanities-research",
      badge: "RESEARCH & WRITING",
      title: "Humanities & Academic Research",
      description:
        "Refine academic writing, literature analysis, research methodology, and structured argumentation with dedicated feedback.",
      highlights: [
        "Academic Writing & Essay Structure",
        "Research Design & Methodology",
        "Social Sciences & Literature",
      ],
    },
  ] satisfies ProgramTrackCard[],
  toolsHeading: "Live Classroom Tools Built for Complex Coursework",
  toolsSubtitle:
    "Every 1-on-1 university session runs in StudyBuddy Africa's lightweight browser classroom.",
  tools: [
    {
      id: "excalidraw",
      title: "Excalidraw Synchronized Whiteboard",
      description:
        "Draw equations, circuit diagrams, graphs, and system architectures live alongside your tutor.",
    },
    {
      id: "low-bandwidth",
      title: "Low-Bandwidth Mobile Optimization",
      description:
        "Designed to stay responsive on 3G connections and everyday smartphones without heavy data overhead.",
    },
    {
      id: "recordings",
      title: "Recorded Sessions for Revision",
      description:
        "Revisit archived live sessions when preparing for midterms, finals, or project defenses.",
    },
  ] satisfies ProgramFeatureItem[],
  pricingStrip: {
    badge: "TRANSPARENT KES PRICING",
    heading: "Flexible Monthly Bundles or Pay-As-You-Go",
    description:
      "Start with Monthly Bundles from KES 3,000/month or book Pay-As-You-Go hours from KES 1,250–1,650/hr, paid via M-Pesa or Visa/Mastercard through Paystack.",
    primaryCta: {
      label: "Compare Pricing Plans",
      href: "/pricing",
    } satisfies ProgramCtaLink,
    secondaryCta: {
      label: "Browse Tutors",
      href: "/tutors",
    } satisfies ProgramCtaLink,
  },
  bottomCta: {
    heading: "Ready to Elevate Your University Coursework?",
    body: "Create a free student account or browse verified educators to schedule your next 1-on-1 session.",
    primaryCta: {
      label: "Start Learning Free",
      href: "/signup?role=student",
    } satisfies ProgramCtaLink,
    secondaryCta: {
      label: "View Pricing",
      href: "/pricing",
    } satisfies ProgramCtaLink,
  },
} as const;

export const PRIMARY_SECONDARY_PAGE_CONTENT = {
  hero: {
    badge: "PRIMARY & SECONDARY (K–12)",
    title: "Primary & Secondary Tutoring Built for Africa",
    subtitle:
      "Curriculum-aligned 1-on-1 support across Kenyan CBC, KCSE (8-4-4), and Cambridge IGCSE & A-Levels—pairing vetted educators with dedicated parent oversight.",
    primaryCta: {
      label: "Find a K–12 Tutor",
      href: "/tutors",
    } satisfies ProgramCtaLink,
    secondaryCta: {
      label: "Join as Parent",
      href: "/signup?role=parent",
    } satisfies ProgramCtaLink,
  },
  tracksHeading: "Supported K–12 Curricula",
  tracksSubtitle:
    "Structured 1-on-1 tutoring tailored to your child's school system and exam milestones.",
  tracks: [
    {
      id: "cbc",
      badge: "KENYAN CBC",
      title: "Competency-Based Curriculum",
      description:
        "Support for primary and junior secondary learners building foundational numeracy, literacy, science, and practical competencies.",
      highlights: [
        "Primary & Junior Secondary Grades",
        "Guided Homework & Concept Mastery",
        "Interactive Whiteboard Practice",
      ],
    },
    {
      id: "kcse",
      badge: "KCSE / 8-4-4",
      title: "Kenyan Secondary & KCSE Prep",
      description:
        "Targeted subject reinforcement and past-paper problem solving to help secondary learners prepare confidently for national exams.",
      highlights: [
        "Form 1–4 Core Subjects",
        "Step-by-Step Past Paper Walkthroughs",
        "Recorded Sessions for Exam Revision",
      ],
    },
    {
      id: "cambridge",
      badge: "CAMBRIDGE",
      title: "Cambridge IGCSE & A-Levels",
      description:
        "Focused international curriculum tutoring covering core sciences, mathematics, languages, and humanities.",
      highlights: [
        "IGCSE & A-Level Subject Support",
        "Structured Concept & Exam Technique",
        "Flexible 1-on-1 Scheduling",
      ],
    },
  ] satisfies ProgramTrackCard[],
  subjectsHeading: "Core K–12 Subjects",
  subjectsSubtitle:
    "Browse verified educators across essential primary and secondary school subjects.",
  subjects: [
    "Mathematics",
    "English",
    "Kiswahili",
    "Physics",
    "Chemistry",
    "Biology",
    "Computer Science",
    "Business Studies",
    "Geography",
    "History",
  ],
  parentStrip: {
    eyebrow: "PARENT PEACE OF MIND",
    heading: "Visibility & Safety at Every Step",
    items: [
      {
        id: "vetted-educators",
        title: "Vetted Educators",
        description:
          "Teachers undergo credential verification and subject-matter review before teaching on StudyBuddy Africa.",
      },
      {
        id: "parent-portal",
        title: "Dedicated Parent Portal",
        description:
          "Parents can view upcoming lessons, attendance records, tutor feedback, and billing history in one place.",
      },
      {
        id: "mpesa-billing",
        title: "Transparent M-Pesa & Card Billing",
        description:
          "Clear Monthly Bundles and Pay-As-You-Go rates processed securely via Paystack with zero hidden fees.",
      },
      {
        id: "low-data-classroom",
        title: "Mobile & Low-Bandwidth Ready",
        description:
          "Live classrooms with an interactive Excalidraw whiteboard work smoothly on 3G connections and everyday devices.",
      },
    ] satisfies ProgramFeatureItem[],
  },
  bottomCta: {
    heading: "Support Your Child's Learning Journey",
    body: "Create a parent or student account to connect with verified K–12 educators or review our transparent KES plans.",
    primaryCta: {
      label: "Join as Parent",
      href: "/signup?role=parent",
    } satisfies ProgramCtaLink,
    secondaryCta: {
      label: "View Pricing",
      href: "/pricing",
    } satisfies ProgramCtaLink,
  },
} as const;
