export interface NavProgramItem {
  label: string;
  href: string;
}

export interface ProgramTrack {
  id: string;
  title: string;
  description: string;
  ctaLabel: string;
  href: string;
  icon: "book" | "microscope" | "video";
}

export interface RoleCard {
  id: string;
  badge: string;
  title: string;
  bullets: string[];
  ctaLabel: string;
  href: string;
  featured?: boolean;
}

export interface EducatorCard {
  id: string;
  name: string;
  rating: string;
  subtitle: string;
  tags: string[];
  imageSrc: string;
  imageAlt: string;
}

export interface VideoLessonCard {
  id: string;
  duration: string;
  category: string;
  title: string;
  imageSrc: string;
  imageAlt: string;
}

export interface HowItWorksStep {
  step: number;
  title: string;
  description: string;
}

export interface TestimonialCard {
  id: string;
  quote: string;
  author: string;
  role: string;
}

export interface FaqPreviewItem {
  id: string;
  question: string;
  answer: string;
}

export interface FooterColumn {
  heading: string;
  links: { label: string; href: string; external?: boolean }[];
}

export const LANDING_PROGRAMS_DROPDOWN: NavProgramItem[] = [
  {
    label: "Primary & Secondary",
    href: "/signup?role=student&education_level=k-12",
  },
  {
    label: "University & Higher Education",
    href: "/signup?role=student&education_level=university",
  },
  {
    label: "Video Lessons Library",
    href: "/#video-lessons",
  },
];

export const PROGRAM_TRACKS: ProgramTrack[] = [
  {
    id: "primary-secondary",
    title: "Primary & Secondary",
    description:
      "Structured 1-on-1 support tailored to CBC, 8-4-4 KCSE, and Cambridge IGCSE syllabi with exam-ready past paper drills.",
    ctaLabel: "Explore Primary & Secondary",
    href: "/signup?role=student&education_level=k-12",
    icon: "book",
  },
  {
    id: "university",
    title: "University & Higher Education",
    description:
      "Master complex STEM, Business, Economics, and Research Methodology modules with experienced lecturers and academic mentors.",
    ctaLabel: "Explore University Track",
    href: "/signup?role=student&education_level=university",
    icon: "microscope",
  },
  {
    id: "video-library",
    title: "Video Lessons Library",
    description:
      "On-demand, data-light revision videos recorded by top African educators so you can revise anytime, anywhere.",
    ctaLabel: "Browse Video Library",
    href: "/#video-lessons",
    icon: "video",
  },
];

export const ROLE_CARDS: RoleCard[] = [
  {
    id: "students",
    badge: "For Students",
    title: "Learn at your own pace",
    bullets: [
      "Ask questions freely in 1-on-1 sessions",
      "Interactive whiteboard for step-by-step math & science",
      "Access session recordings for exam revision",
    ],
    ctaLabel: "Join as Student",
    href: "/signup?role=student",
  },
  {
    id: "parents",
    badge: "For Parents",
    title: "Peace of mind & real progress",
    bullets: [
      "100% vetted, TSC & Cambridge-certified teachers",
      "Weekly progress reports & attendance tracking",
      "Safe, moderated learning environment with M-Pesa billing",
    ],
    ctaLabel: "Join as Parent",
    href: "/signup?role=parent",
    featured: true,
  },
  {
    id: "educators",
    badge: "For Educators",
    title: "Teach & earn on your schedule",
    bullets: [
      "Set your own hourly rates & availability",
      "Instant payouts via M-Pesa & bank transfer",
      "Built-in Excalidraw whiteboard & lesson tools",
    ],
    ctaLabel: "Join as Educator",
    href: "/signup?role=teacher",
  },
];

export const FEATURED_EDUCATORS: EducatorCard[] = [
  {
    id: "david-kamau",
    name: "Mr. David Kamau",
    rating: "4.9",
    subtitle: "Alliance High School • Mathematics & Physics",
    tags: ["KCSE", "CBC Grade 7–9"],
    imageSrc: "/images/landing/educator-david-kamau.jpg",
    imageAlt: "Mr. David Kamau, Mathematics and Physics educator at Alliance High School",
  },
  {
    id: "grace-wanjiku",
    name: "Ms. Grace Wanjiku",
    rating: "5.0",
    subtitle: "Brookhouse International • Chemistry & Biology",
    tags: ["Cambridge IGCSE", "A-Level"],
    imageSrc: "/images/landing/educator-grace-wanjiku.jpg",
    imageAlt: "Ms. Grace Wanjiku, Chemistry and Biology educator at Brookhouse International",
  },
  {
    id: "samuel-ochieng",
    name: "Dr. Samuel Ochieng",
    rating: "4.9",
    subtitle: "University of Nairobi • Calculus & Data Science",
    tags: ["University STEM", "Research"],
    imageSrc: "/images/landing/educator-samuel-ochieng.jpg",
    imageAlt: "Dr. Samuel Ochieng, Calculus and Data Science lecturer at University of Nairobi",
  },
];

export const VIDEO_LESSONS: VideoLessonCard[] = [
  {
    id: "quadratic-equations",
    duration: "08:45",
    category: "KCSE MATHEMATICS",
    title: "Mastering Quadratic Equations & Graphs",
    imageSrc: "/images/landing/video-quadratic-equations.jpg",
    imageAlt: "Preview of KCSE Mathematics video lesson on Mastering Quadratic Equations & Graphs",
  },
  {
    id: "cell-structure",
    duration: "06:20",
    category: "CAMBRIDGE IGCSE BIOLOGY",
    title: "Cell Structure & Active Transport Explained",
    imageSrc: "/images/landing/video-cell-structure.jpg",
    imageAlt: "Preview of Cambridge IGCSE Biology video lesson on Cell Structure & Active Transport Explained",
  },
  {
    id: "python-data-structures",
    duration: "11:10",
    category: "UNIVERSITY STEM",
    title: "Introduction to Data Structures in Python",
    imageSrc: "/images/landing/video-python-data-structures.jpg",
    imageAlt: "Preview of University STEM video lesson on Introduction to Data Structures in Python",
  },
];

export const HOW_IT_WORKS_STEPS: HowItWorksStep[] = [
  {
    step: 1,
    title: "Choose Subject & Level",
    description:
      "Select your curriculum (CBC, KCSE, IGCSE, or University) and browse verified educators matched to your learning goals.",
  },
  {
    step: 2,
    title: "Book & Pay via M-Pesa/Paystack",
    description:
      "Pick a convenient time slot and pay securely in seconds using M-Pesa, Airtel Money, or card via Paystack.",
  },
  {
    step: 3,
    title: "Learn in Live Classroom with Excalidraw Whiteboard",
    description:
      "Join your 1-on-1 HD video session with an interactive Excalidraw whiteboard, screen sharing, and instant lesson notes.",
  },
];

export const TESTIMONIALS: TestimonialCard[] = [
  {
    id: "beatrice",
    quote:
      "My daughter's KCSE Mathematics grade jumped from a C+ to an A- in two terms. The 1-on-1 attention made all the difference.",
    author: "Beatrice N.",
    role: "Parent, Nairobi",
  },
  {
    id: "peter-mutua",
    quote:
      "The Excalidraw whiteboard lets me draw physics diagrams live with my students, even when their internet connection is modest.",
    author: "Mr. Peter Mutua",
    role: "TSC Physics Educator",
  },
  {
    id: "amina-k",
    quote:
      "Paying with M-Pesa is seamless and I love receiving weekly progress summaries after every Cambridge IGCSE session.",
    author: "Amina K.",
    role: "Parent, Mombasa",
  },
];

export const FAQ_PREVIEW_ITEMS: FaqPreviewItem[] = [
  {
    id: "faq-vetted",
    question: "How are StudyBuddy Africa tutors vetted?",
    answer:
      "An online e-learning platform connecting learners across Africa with verified educators for curriculum-aligned 1-on-1 sessions, live classroom collaboration, and practice. Visit our full FAQ page for additional onboarding details.",
  },
  {
    id: "faq-payments",
    question: "What payment methods are supported?",
    answer:
      "Payments are processed securely via Paystack using Mobile Money (M-Pesa) or Visa/Mastercard. Tutors are paid upon successful completion of sessions.",
  },
  {
    id: "faq-bandwidth",
    question: "Does the live classroom work on low internet bandwidth?",
    answer:
      "Yes. Our live interactive classroom is fully mobile-responsive and engineered for low-data bandwidth connections across Africa.",
  },
  {
    id: "faq-parent-progress",
    question: "Can parents monitor their child's progress?",
    answer:
      "Yes, parents have dedicated portal accounts to view upcoming lessons, attendance records, tutor feedback, and billing history.",
  },
];

export const LANDING_FOOTER_COLUMNS: FooterColumn[] = [
  {
    heading: "Explore",
    links: [
      { label: "Home", href: "/" },
      { label: "Find a Tutor", href: "/tutors" },
      { label: "Video Lessons", href: "/#video-lessons" },
      { label: "Pricing", href: "/pricing" },
    ],
  },
  {
    heading: "Programs",
    links: [
      { label: "Primary & Secondary", href: "/signup?role=student&education_level=k-12" },
      { label: "CBC & KCSE", href: "/signup?role=student&education_level=k-12" },
      { label: "Cambridge IGCSE", href: "/signup?role=student&education_level=k-12" },
      { label: "University & Higher Ed", href: "/signup?role=student&education_level=university" },
    ],
  },
  {
    heading: "Company",
    links: [
      { label: "About Us", href: "/about-us" },
      { label: "Become a Tutor", href: "/signup?role=teacher" },
      { label: "FAQ", href: "/faq" },
    ],
  },
  {
    heading: "Legal",
    links: [
      { label: "Privacy", href: "/privacy-policy" },
      { label: "Terms", href: "/terms-and-conditions" },
      { label: "Cookies", href: "/cookies-policy" },
      { label: "Children Safety Guidelines", href: "/children-safety-guidelines" },
    ],
  },
];
