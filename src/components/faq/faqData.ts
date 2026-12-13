export type FaqCategoryId =
  | "all"
  | "students-parents"
  | "tutors"
  | "payments-mpesa"
  | "live-classroom";

export interface FaqCategory {
  id: FaqCategoryId;
  label: string;
}

export interface FaqLink {
  label: string;
  href: string;
}

export interface FaqItem {
  id: string;
  category: Exclude<FaqCategoryId, "all">;
  question: string;
  answer: string;
  links?: FaqLink[];
}

export const FAQ_HERO = {
  badge: "HELP CENTER",
  title: "Frequently Asked Questions",
  subtitle:
    "Clear, factual answers about StudyBuddy Africa, supported curricula, published pricing, and how to reach our team.",
} as const;

export const FAQ_CATEGORIES: FaqCategory[] = [
  { id: "all", label: "All" },
  { id: "students-parents", label: "Students & Parents" },
  { id: "tutors", label: "Tutors" },
  { id: "payments-mpesa", label: "Payments & M-Pesa" },
  { id: "live-classroom", label: "Live Classroom" },
];

export const FAQ_ITEMS: FaqItem[] = [
  {
    id: "what-is-studybuddy",
    category: "students-parents",
    question: "What is StudyBuddy Africa?",
    answer:
      "StudyBuddy Africa connects learners with learning resources and educators across primary, secondary, and university levels.",
    links: [
      { label: "About StudyBuddy Africa", href: "/about-us" },
      { label: "Browse Tutors", href: "/tutors" },
    ],
  },
  {
    id: "supported-curricula",
    category: "students-parents",
    question: "What curricula does StudyBuddy Africa support?",
    answer:
      "Our published program tracks cover Kenyan CBC, KCSE / 8-4-4, Cambridge IGCSE & A-Levels, and university-level learning. Explore our program pages for current subject areas.",
    links: [
      { label: "Primary & Secondary", href: "/programs/primary-secondary" },
      { label: "University Programs", href: "/programs/university" },
    ],
  },
  {
    id: "getting-started",
    category: "students-parents",
    question: "How do students or parents get started?",
    answer:
      "You can create an account on the signup page, browse listed tutors, or review published plans on our Pricing page before getting started.",
    links: [
      { label: "Create Account", href: "/signup" },
      { label: "View Pricing", href: "/pricing" },
    ],
  },
  {
    id: "view-tutors",
    category: "tutors",
    question: "Where can I view available tutors?",
    answer:
      "You can browse public educator profiles, listed subjects, and hourly rates in the Tutors Directory.",
    links: [{ label: "Open Tutors Directory", href: "/tutors" }],
  },
  {
    id: "become-a-tutor",
    category: "tutors",
    question: "How can educators apply to join StudyBuddy Africa?",
    answer:
      "Educators interested in teaching on StudyBuddy Africa can register through the signup page or contact our team directly for current onboarding requirements.",
    links: [{ label: "Sign Up", href: "/signup" }],
  },
  {
    id: "where-is-pricing",
    category: "payments-mpesa",
    question: "Where can I see current tutoring plans and KES pricing?",
    answer:
      "All published Monthly Bundles and Pay-As-You-Go hourly options in KES are listed on our Pricing page.",
    links: [{ label: "View Pricing Page", href: "/pricing" }],
  },
  {
    id: "payment-policies",
    category: "payments-mpesa",
    question: "How do I ask about M-Pesa, Paystack payments, or billing policies?",
    answer:
      "Our Pricing page outlines the supported payment rails (M-Pesa, Visa, and Mastercard via Paystack). For current billing, cancellation, or policy questions, please contact our team directly.",
    links: [{ label: "View Pricing", href: "/pricing" }],
  },
  {
    id: "public-video-lessons",
    category: "live-classroom",
    question: "Are public video lessons available without an account?",
    answer:
      "Public unauthenticated video lesson browsing is not yet enabled. Visit the Video Lessons page for current status, or explore our published curriculum pages.",
    links: [
      { label: "Video Lessons Status", href: "/lessons" },
      { label: "Primary & Secondary", href: "/programs/primary-secondary" },
    ],
  },
  {
    id: "classroom-support",
    category: "live-classroom",
    question: "How can I check current classroom requirements or session support?",
    answer:
      "Live classroom and recorded session access require a StudyBuddy Africa account. For current device, connectivity, or session support questions, please contact our team.",
    links: [{ label: "Sign Up", href: "/signup" }],
  },
];

export const FAQ_CONTACT_PANEL = {
  heading: "Still have a question?",
  description:
    "Could not find what you were looking for? Contact our team directly for current platform and curriculum information.",
  whatsappLabel: "Chat on WhatsApp",
  whatsappHref: "https://wa.me/254790624153",
  emailLabel: "Email Our Team",
  emailHref: "mailto:info@studybuddy.africa",
} as const;

export function filterFaqItems(
  items: FaqItem[],
  searchQuery: string,
  category: FaqCategoryId,
): FaqItem[] {
  const normalizedQuery = searchQuery.trim().toLowerCase();
  return items.filter((item) => {
    const matchesCategory = category === "all" || item.category === category;
    if (!matchesCategory) {
      return false;
    }
    if (!normalizedQuery) {
      return true;
    }
    return (
      item.question.toLowerCase().includes(normalizedQuery) ||
      item.answer.toLowerCase().includes(normalizedQuery)
    );
  });
}
