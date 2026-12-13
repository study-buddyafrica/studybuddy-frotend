import { normalizeSubjectList } from "@/lib/subjectUtils";

export function getTutorInitials(name?: string | null): string {
  if (!name || typeof name !== "string") return "";
  const cleaned = name
    .replace(/^(dr|prof|mr|mrs|ms)\.\s+/i, "")
    .replace(/^(dr|prof|mr|mrs|ms)\s+/i, "")
    .trim();
  if (!cleaned) return "";
  const parts = cleaned.split(/\s+/).filter(Boolean);
  if (parts.length === 1) {
    return parts[0].slice(0, 2).toUpperCase();
  }
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

export interface PublicTutorSchool {
  id?: string | number;
  name?: string | null;
  city?: string | null;
  country?: string | null;
}

export interface RawApiTeacher {
  id?: string | number | null;
  full_name?: string | null;
  name?: string | null;
  bio?: string | null;
  hourly_rate?: string | number | null;
  subjects?: unknown;
  is_verified?: boolean | null;
  profile_picture?: string | null;
  grade?: unknown;
  experience?: number | null;
  school?: PublicTutorSchool | null;
}

export interface PublicTutor {
  id: string;
  fullName: string;
  initials: string;
  bio: string;
  hourlyRate: number | null;
  subjects: string[];
  grades: string[];
  isVerified: boolean;
  profilePicture: string | null;
  experience: number | null;
  locationLabel: string | null;
  schoolName: string | null;
}

export type HourlyRateRangeId = "all" | "under-1000" | "1000-2000" | "over-2000";

export interface TutorFilterState {
  search: string;
  subject: string;
  grade: string;
  rateRange: HourlyRateRangeId;
}

export const DEFAULT_TUTOR_FILTERS: TutorFilterState = {
  search: "",
  subject: "all",
  grade: "all",
  rateRange: "all",
};

export const TUTORS_HERO = {
  badge: "VERIFIED EDUCATORS",
  title: "Find Your Ideal Verified Tutor",
  description:
    "Connect with vetted African educators for personalized 1-on-1 online lessons tailored to your curriculum, pace, and learning goals.",
} as const;

export const TUTORS_RATE_OPTIONS: Array<{ id: HourlyRateRangeId; label: string }> = [
  { id: "all", label: "All Hourly Rates" },
  { id: "under-1000", label: "Under KES 1,000/hr" },
  { id: "1000-2000", label: "KES 1,000 – 2,000/hr" },
  { id: "over-2000", label: "KES 2,000+/hr" },
];

export const TUTORS_CTA = {
  heading: "Are You a Qualified Educator?",
  body: "Join StudyBuddy Africa's vetted teaching community and reach students seeking structured 1-on-1 instruction across the continent.",
  primaryLabel: "Register as a Tutor",
  primaryHref: "/signup?role=teacher",
  secondaryLabel: "Meet Our Team",
  secondaryHref: "/team",
} as const;

function normalizeStringArray(value: unknown): string[] {
  if (!Array.isArray(value)) return [];
  const seen = new Set<string>();
  const out: string[] = [];
  for (const item of value) {
    if (typeof item === "string" || typeof item === "number") {
      const trimmed = String(item).trim();
      if (trimmed && !seen.has(trimmed)) {
        seen.add(trimmed);
        out.push(trimmed);
      }
    }
  }
  return out;
}

function normalizeHourlyRate(value: string | number | null | undefined): number | null {
  if (value === null || value === undefined || value === "") return null;
  const parsed = typeof value === "number" ? value : Number(value);
  if (!Number.isFinite(parsed) || parsed <= 0) return null;
  return parsed;
}

function normalizeProfilePicture(value: string | null | undefined): string | null {
  if (typeof value !== "string") return null;
  const trimmed = value.trim();
  if (!trimmed || trimmed.includes("via.placeholder.com")) return null;
  return trimmed;
}

function buildLocationLabel(school?: PublicTutorSchool | null): string | null {
  if (!school || typeof school !== "object") return null;
  const parts = [school.city, school.country]
    .map((part) => (typeof part === "string" ? part.trim() : ""))
    .filter(Boolean);
  return parts.length > 0 ? parts.join(", ") : null;
}

export function normalizePublicTutor(raw: RawApiTeacher): PublicTutor | null {
  if (!raw || raw.id === null || raw.id === undefined) return null;
  const id = String(raw.id).trim();
  if (!id) return null;

  const rawName =
    typeof raw.full_name === "string" && raw.full_name.trim()
      ? raw.full_name.trim()
      : typeof raw.name === "string" && raw.name.trim()
        ? raw.name.trim()
        : "Verified Educator";

  const bio = typeof raw.bio === "string" ? raw.bio.trim() : "";
  const experience =
    typeof raw.experience === "number" && Number.isFinite(raw.experience) && raw.experience > 0
      ? Math.floor(raw.experience)
      : null;
  const schoolName =
    raw.school && typeof raw.school.name === "string" && raw.school.name.trim()
      ? raw.school.name.trim()
      : null;

  return {
    id,
    fullName: rawName,
    initials: getTutorInitials(rawName) || "SB",
    bio,
    hourlyRate: normalizeHourlyRate(raw.hourly_rate),
    subjects: normalizeSubjectList(raw.subjects),
    grades: normalizeStringArray(raw.grade),
    isVerified: raw.is_verified === true,
    profilePicture: normalizeProfilePicture(raw.profile_picture),
    experience,
    locationLabel: buildLocationLabel(raw.school),
    schoolName,
  };
}

export function extractAvailableSubjects(tutors: PublicTutor[]): string[] {
  const seen = new Set<string>();
  const subjects: string[] = [];
  for (const tutor of tutors) {
    for (const subject of tutor.subjects) {
      if (!seen.has(subject)) {
        seen.add(subject);
        subjects.push(subject);
      }
    }
  }
  return subjects.sort((a, b) => a.localeCompare(b));
}

export function extractAvailableGrades(tutors: PublicTutor[]): string[] {
  const seen = new Set<string>();
  const grades: string[] = [];
  for (const tutor of tutors) {
    for (const grade of tutor.grades) {
      if (!seen.has(grade)) {
        seen.add(grade);
        grades.push(grade);
      }
    }
  }
  return grades.sort((a, b) => a.localeCompare(b));
}

export function filterPublicTutors(
  tutors: PublicTutor[],
  filters: TutorFilterState,
): PublicTutor[] {
  const query = filters.search.trim().toLowerCase();
  const targetSubject = filters.subject.toLowerCase();
  const targetGrade = filters.grade.toLowerCase();

  return tutors.filter((tutor) => {
    if (query) {
      const searchable = [
        tutor.fullName,
        tutor.bio,
        tutor.locationLabel ?? "",
        tutor.schoolName ?? "",
        ...tutor.subjects,
        ...tutor.grades,
      ]
        .join(" ")
        .toLowerCase();
      if (!searchable.includes(query)) return false;
    }

    if (targetSubject !== "all") {
      const hasSubject = tutor.subjects.some(
        (s) => s.toLowerCase() === targetSubject,
      );
      if (!hasSubject) return false;
    }

    if (targetGrade !== "all") {
      const hasGrade = tutor.grades.some((g) => g.toLowerCase() === targetGrade);
      if (!hasGrade) return false;
    }

    if (filters.rateRange !== "all") {
      if (tutor.hourlyRate === null) return false;
      if (filters.rateRange === "under-1000" && !(tutor.hourlyRate < 1000)) {
        return false;
      }
      if (
        filters.rateRange === "1000-2000" &&
        !(tutor.hourlyRate >= 1000 && tutor.hourlyRate <= 2000)
      ) {
        return false;
      }
      if (filters.rateRange === "over-2000" && !(tutor.hourlyRate > 2000)) {
        return false;
      }
    }

    return true;
  });
}
