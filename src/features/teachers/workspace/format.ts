import {
  bookingDisplayTitle,
  bookingSecondaryLabel,
  CX,
  errorMessageFrom,
  formatBookingWindow,
  formatEATDayTime,
  formatKES,
  formatKESCompact,
  formatShortDateEAT,
  normalizeStringList,
  pickInitials,
} from "@/features/students/workspace/format";
import type { SessionBooking } from "./types";

export {
  bookingDisplayTitle,
  bookingSecondaryLabel,
  CX,
  errorMessageFrom,
  formatBookingWindow,
  formatEATDayTime,
  formatKES,
  formatKESCompact,
  formatShortDateEAT,
  normalizeStringList,
  pickInitials,
};

export const EAT_ZONE = "Africa/Nairobi";

export const isVerifiedTeacher = (profile: {
  is_verified?: boolean;
  verification_status?: string;
} | null | undefined): boolean => {
  if (!profile) return false;
  const status = String(profile.verification_status || "").toLowerCase();
  return Boolean(profile.is_verified && status === "approved");
};

export const verificationLabel = (profile: {
  is_verified?: boolean;
  verification_status?: string;
} | null | undefined): string => {
  if (!profile) return "Teacher";
  if (isVerifiedTeacher(profile)) return "Verified Educator";
  const status = String(profile.verification_status || "ongoing").toLowerCase();
  if (status === "rejected") return "Verification rejected";
  if (status === "approved") return "Approved · profile not yet verified";
  return "Verification pending";
};

/** Date key in Africa/Nairobi (YYYY-MM-DD) so EAT day comparisons never shift. */
export const eatDateKey = (value: string | Date | null | undefined): string => {
  if (!value) return "";
  const date = value instanceof Date ? value : new Date(value);
  if (Number.isNaN(date.getTime())) return "";
  return new Intl.DateTimeFormat("en-CA", { timeZone: EAT_ZONE }).format(date);
};

export const eatTodayKey = (now: Date = new Date()): string => eatDateKey(now);

export const eatClock = (value: string | Date | null | undefined): string => {
  if (!value) return "—";
  const date = value instanceof Date ? value : new Date(value);
  if (Number.isNaN(date.getTime())) return "—";
  return new Intl.DateTimeFormat("en-KE", {
    timeZone: EAT_ZONE,
    hour: "2-digit",
    minute: "2-digit",
    hour12: true,
  })
    .format(date)
    .replace(/\s+/g, " ");
};

export const isSameEATDay = (iso: string | null | undefined, dayKey: string): boolean =>
  Boolean(iso && dayKey && eatDateKey(iso) === dayKey);

export type TeacherBookingBucket = "upcoming" | "past" | "cancelled" | "pending";

export const classifyTeacherBooking = (booking: SessionBooking, now: Date = new Date()): TeacherBookingBucket => {
  const status = String(booking.status || "").toLowerCase();
  if (status === "pending") return "pending";
  if (status === "cancelled" || status === "declined") return "cancelled";
  if (status === "completed") return "past";
  const start = new Date(booking.scheduled_start).getTime();
  if (Number.isFinite(start) && start < now.getTime() - 6 * 60 * 60 * 1000) return "past";
  return "upcoming";
};

export const teacherStatusLabel = (status: string | undefined | null): string => {
  switch (String(status || "").toLowerCase()) {
    case "pending":
      return "Awaiting your review";
    case "accepted":
      return "Accepted · awaiting student payment";
    case "confirmed":
      return "Confirmed · escrow funded";
    case "declined":
      return "Declined";
    case "cancelled":
      return "Cancelled";
    case "completed":
      return "Completed";
    default:
      return status ? String(status) : "Unknown";
  }
};

export const teacherStatusTone = (status: string | undefined | null): string => {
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
    default:
      return "bg-slate-100 text-slate-600 border-slate-200";
  }
};

export const escrowStatusLabel = (escrowStatus: string | undefined | null, status?: string | null): string => {
  const escrow = String(escrowStatus || "").toLowerCase();
  if (escrow === "held") return "Escrow held";
  if (escrow === "released") return "Escrow released";
  if (escrow === "failed" || escrow === "refunded") return "Escrow refunded";
  if (String(status || "").toLowerCase() === "accepted") return "Awaiting student payment";
  if (String(status || "").toLowerCase() === "pending") return "Not funded yet";
  return "No escrow hold";
};

export const bookingAmount = (booking: SessionBooking): number => {
  const raw = booking.total_amount ?? booking.cost ?? 0;
  const value = Number(raw);
  return Number.isFinite(value) ? value : 0;
};

export const splitSeventyThirty = (gross: number): { educator: number; platform: number } => {
  if (!Number.isFinite(gross) || gross <= 0) return { educator: 0, platform: 0 };
  const educator = Math.round(gross * 0.7 * 100) / 100;
  const platform = Math.round((gross - educator) * 100) / 100;
  return { educator, platform };
};

export const maskPhone = (phone: string | null | undefined): string => {
  const digits = String(phone || "").replace(/[^\d+]/g, "");
  if (!digits) return "";
  if (digits.length <= 6) return digits;
  return `${digits.slice(0, 4)}•••${digits.slice(-3)}`;
};

export const teacherProfileSubjects = (profile: {
  subjects?: Array<{ name?: string } | string>;
} | null | undefined): string[] => {
  const raw = profile?.subjects;
  if (!Array.isArray(raw)) return [];
  return raw
    .map((item) => {
      if (typeof item === "string") return item.trim();
      if (item && typeof item === "object" && typeof item.name === "string") return item.name.trim();
      return "";
    })
    .filter(Boolean);
};
