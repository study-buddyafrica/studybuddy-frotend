import { formatEATDateTime } from "@/utils/dateUtils";
import type { SessionBooking, StudentProfileRecord } from "./types";

export const CX = (...parts: Array<string | false | null | undefined>): string =>
  parts.filter(Boolean).join(" ");

export const formatKES = (value: unknown): string => {
  const numeric = Number(value ?? 0);
  if (!Number.isFinite(numeric)) return "KES 0.00";
  return `KES ${numeric.toLocaleString("en-KE", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
};

export const formatKESCompact = (value: unknown): string => {
  const numeric = Number(value ?? 0);
  if (!Number.isFinite(numeric)) return "KES 0";
  const hasFraction = Math.abs(numeric % 1) > 0.005;
  return `KES ${numeric.toLocaleString("en-KE", {
    minimumFractionDigits: hasFraction ? 2 : 0,
    maximumFractionDigits: 2,
  })}`;
};

export const bookingDisplayTitle = (booking: SessionBooking): string => {
  const title = booking.subject_name || booking.course_title || booking.notes;
  return title && String(title).trim() ? String(title).trim() : "Lesson";
};

export const bookingSecondaryLabel = (booking: SessionBooking): string => {
  const parts = [booking.course_title, booking.education_level_name].filter(
    (part): part is string => Boolean(part && String(part).trim()),
  );
  return parts.join(" · ");
};

export type BookingTab = "upcoming" | "completed" | "cancelled";

export const classifyBooking = (booking: SessionBooking): BookingTab => {
  const status = String(booking.status || "").toLowerCase();
  if (status === "completed") return "completed";
  if (status === "cancelled" || status === "declined") return "cancelled";
  if (status === "pending" || status === "accepted" || status === "confirmed") {
    return "upcoming";
  }
  return "cancelled";
};

export const statusLabel = (status: string | undefined | null): string => {
  switch (String(status || "").toLowerCase()) {
    case "pending":
      return "Awaiting tutor review";
    case "accepted":
      return "Tutor accepted · confirm & pay";
    case "confirmed":
      return "Confirmed · escrow protected";
    case "declined":
      return "Declined by tutor";
    case "cancelled":
      return "Cancelled";
    case "completed":
      return "Completed";
    default:
      return status ? String(status) : "Unknown";
  }
};

export const statusTone = (status: string | undefined | null): string => {
  switch (String(status || "").toLowerCase()) {
    case "confirmed":
    case "completed":
      return "bg-emerald-50 text-emerald-700 border-emerald-200";
    case "accepted":
      return "bg-[#01B0F1]/10 text-[#015575] border-[#01B0F1]/30";
    case "pending":
      return "bg-amber-50 text-amber-700 border-amber-200";
    case "declined":
      return "bg-red-50 text-red-700 border-red-200";
    case "cancelled":
      return "bg-slate-100 text-slate-600 border-slate-200";
    default:
      return "bg-slate-100 text-slate-600 border-slate-200";
  }
};

export const escrowLabel = (escrowStatus: string | undefined | null): string => {
  switch (String(escrowStatus || "").toLowerCase()) {
    case "held":
      return "Escrow held";
    case "released":
      return "Escrow released";
    case "failed":
    case "refunded":
      return "Escrow refunded";
    case "none":
      return "No escrow hold yet";
    default:
      return escrowStatus ? String(escrowStatus) : "No escrow hold yet";
  }
};

const EAT_ZONE = "Africa/Nairobi";

const formatEATClock = (date: Date): string =>
  new Intl.DateTimeFormat("en-KE", {
    timeZone: EAT_ZONE,
    hour: "2-digit",
    minute: "2-digit",
    hour12: true,
  })
    .format(date)
    .replace(/\s+/g, " ");

const formatEATDay = (date: Date): string =>
  new Intl.DateTimeFormat("en-KE", {
    timeZone: EAT_ZONE,
    weekday: "short",
    day: "numeric",
    month: "short",
  }).format(date);

export const formatBookingWindow = (booking: SessionBooking): string => {
  const startDate = new Date(booking.scheduled_start);
  if (Number.isNaN(startDate.getTime())) return "—";
  const dayLabel = formatEATDay(startDate);
  if (!booking.scheduled_end) {
    return `${dayLabel}, ${formatEATClock(startDate)} EAT`;
  }
  const endDate = new Date(booking.scheduled_end);
  if (Number.isNaN(endDate.getTime())) {
    return `${dayLabel}, ${formatEATClock(startDate)} EAT`;
  }
  const sameDay =
    new Intl.DateTimeFormat("en-CA", { timeZone: EAT_ZONE }).format(startDate) ===
    new Intl.DateTimeFormat("en-CA", { timeZone: EAT_ZONE }).format(endDate);
  const endLabel = sameDay
    ? formatEATClock(endDate)
    : `${formatEATDay(endDate)}, ${formatEATClock(endDate)}`;
  return `${dayLabel}, ${formatEATClock(startDate)} – ${endLabel} EAT`;
};

export const formatEATDayTime = (isoString: string | null | undefined): string => {
  if (!isoString) return "—";
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) return "—";
  return `${formatEATDay(date)}, ${formatEATClock(date)} EAT`;
};

export const formatShortDateEAT = (iso: string | null | undefined): string => {
  if (!iso) return "—";
  return formatEATDateTime(iso, {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
};

export const normalizeStringList = (value: unknown): string[] => {
  if (!Array.isArray(value)) return [];
  return value
    .map((item) => {
      if (typeof item === "string") return item.trim();
      if (item && typeof item === "object") {
        const record = item as Record<string, unknown>;
        const candidate = record.name ?? record.subject ?? record.label;
        return typeof candidate === "string" ? candidate.trim() : "";
      }
      return "";
    })
    .filter(Boolean);
};

export const teacherSubjects = (
  subjects: Array<{ id: string | number; name: string } | string> | undefined,
): string[] => normalizeStringList(subjects);

export const pickInitials = (name: string | null | undefined): string => {
  const parts = String(name || "")
    .trim()
    .split(/\s+/)
    .filter(Boolean);
  if (parts.length === 0) return "SB";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
};

export const profileCompletionSummary = (
  profile: StudentProfileRecord | null | undefined,
): string => {
  if (!profile) return "";
  const pieces: string[] = [];
  if (profile.education_level_name) pieces.push(profile.education_level_name);
  if (profile.grade) pieces.push(profile.grade);
  return pieces.join(" · ");
};

export const errorMessageFrom = (error: unknown): string => {
  if (!error) return "Something went wrong.";
  const anyError = error as { message?: string; status?: number; code?: string };
  if (anyError.status === 401) {
    return "Your session has expired. Please sign in again.";
  }
  if (anyError.status === 403) {
    return "You do not have permission to view this data.";
  }
  if (anyError.status === 404) {
    return "This resource was not found.";
  }
  if (typeof anyError.status === "number" && anyError.status >= 500) {
    return "The server could not complete the request right now. Please try again.";
  }
  return anyError.message || "Something went wrong.";
};
