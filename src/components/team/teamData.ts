export interface TeamMember {
  id: string;
  name: string;
  initials: string;
  role: string;
  department: string;
  description: string;
}

export interface TeamPrinciple {
  id: string;
  title: string;
  description: string;
  icon: "graduation" | "users" | "signal";
}

export const TEAM_HERO = {
  badge: "OUR TEAM",
  title: "The Educators & Builders Behind StudyBuddy Africa",
  description:
    "A dedicated team of African technologists, curriculum specialists, and education advocates building accessible 1-on-1 learning.",
} as const;

export const TEAM_MEMBERS: TeamMember[] = [
  {
    id: "faith-ondieki",
    name: "Faith Ondieki",
    initials: "FO",
    role: "Founder & Product Lead",
    department: "Leadership & Operations",
    description:
      "Leads product direction, operations, and educator partnerships across StudyBuddy Africa.",
  },
  {
    id: "eli-keli-muthoka",
    name: "Eli Keli Muthoka",
    initials: "EK",
    role: "Systems Engineer & Tech Lead",
    department: "Engineering & Architecture",
    description:
      "Architects StudyBuddy Africa's platform infrastructure, live classroom systems, and payment workflows.",
  },
  {
    id: "benson-mwanake",
    name: "Benson Mwanake",
    initials: "BM",
    role: "Frontend Developer",
    department: "Engineering",
    description:
      "Builds responsive learner, parent, and educator interfaces across the StudyBuddy Africa web platform.",
  },
  {
    id: "dan-mike-atei",
    name: "Dan Mike Atei",
    initials: "DA",
    role: "Marketing Lead",
    department: "Marketing & Growth",
    description:
      "Leads StudyBuddy Africa's campaign strategy, community outreach, and learner engagement initiatives.",
  },
];

export const TEAM_PRINCIPLES_SECTION = {
  badge: "OUR PRINCIPLES",
  heading: "What Guides Every Session",
} as const;

export const TEAM_PRINCIPLES: TeamPrinciple[] = [
  {
    id: "learner-first-quality",
    title: "Learner-First Quality",
    description:
      "Every lesson is tailored to the student's pace, learning style, and curriculum goals—never one-size-fits-all.",
    icon: "graduation",
  },
  {
    id: "educator-empowerment",
    title: "Educator Empowerment",
    description:
      "We equip top African teachers with fair compensation, digital whiteboards, and ongoing pedagogical support.",
    icon: "users",
  },
  {
    id: "built-for-african-bandwidth",
    title: "Built for African Bandwidth",
    description:
      "Engineered for low-data 3G/4G connections and everyday smartphones so geography never limits access.",
    icon: "signal",
  },
];

export const TEAM_CTA = {
  heading: "Join Us or Partner With StudyBuddy Africa",
  body: "Whether you're an educator looking to teach online or an organization championing African youth education, we'd love to connect.",
  primaryLabel: "Become a Tutor",
  primaryHref: "/signup?role=teacher",
  secondaryLabel: "Our Story & Mission",
  secondaryHref: "/about-us",
} as const;
