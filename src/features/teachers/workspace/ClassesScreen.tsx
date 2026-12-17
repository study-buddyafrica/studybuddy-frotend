"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import {
  CalendarPlus,
  ChevronLeft,
  ChevronRight,
  Clock,
  PlayCircle,
  Plus,
} from "lucide-react";
import {
  Avatar,
  EmptyState,
  ErrorBlock,
  FieldLabel,
  LoadingBlock,
  Modal,
  StatusPill,
  inputClass,
  primaryButtonClass,
  secondaryButtonClass,
} from "@/features/students/workspace/ui";
import { teacherApi } from "./api";
import { useTeacherResource } from "./useTeacherResource";
import ReviewRequestModal from "./ReviewRequestModal";
import {
  CX,
  bookingAmount,
  bookingDisplayTitle,
  bookingSecondaryLabel,
  classifyTeacherBooking,
  eatClock,
  eatDateKey,
  escrowStatusLabel,
  formatBookingWindow,
  formatKES,
  teacherStatusLabel,
  teacherStatusTone,
} from "./format";
import type { AvailabilitySlot, SessionBooking } from "./types";

type TabKey = "upcoming" | "availability" | "past";
const TABS: Array<{ key: TabKey; label: string }> = [
  { key: "upcoming", label: "Upcoming Classes" },
  { key: "availability", label: "Weekly Availability" },
  { key: "past", label: "Past Sessions" },
];

const GRID_HOURS = [8, 10, 12, 14, 16, 18, 20, 22];

function eatDateLabel(value: string | Date): string {
  return new Intl.DateTimeFormat("en-KE", {
    day: "numeric",
    month: "short",
    timeZone: "Africa/Nairobi",
  }).format(typeof value === "string" ? new Date(value) : value);
}

function startOfWeekEAT(baseDate: Date = new Date()): Date {
  const key = eatDateKey(baseDate); // YYYY-MM-DD in EAT
  const [y, m, d] = key.split("-").map(Number);
  const utcMidnight = new Date(Date.UTC(y, m - 1, d));
  const dayOfWeek = utcMidnight.getUTCDay(); // 0=Sun
  const offsetToMonday = (dayOfWeek + 6) % 7;
  return new Date(utcMidnight.getTime() - offsetToMonday * 24 * 60 * 60 * 1000);
}

function addDays(date: Date, days: number): Date {
  return new Date(date.getTime() + days * 24 * 60 * 60 * 1000);
}

function utcDateKey(date: Date): string {
  const y = date.getUTCFullYear();
  const m = String(date.getUTCMonth() + 1).padStart(2, "0");
  const d = String(date.getUTCDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

function eatHourMinute(iso: string): { hour: number; minute: number } {
  const parts = new Intl.DateTimeFormat("en-GB", {
    timeZone: "Africa/Nairobi",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  }).formatToParts(new Date(iso));
  const hour = Number(parts.find((p) => p.type === "hour")?.value || 0);
  const minute = Number(parts.find((p) => p.type === "minute")?.value || 0);
  return { hour: hour === 24 ? 0 : hour, minute };
}

export default function TeacherClassesScreen() {
  const bookingsState = useTeacherResource<SessionBooking[]>(() => teacherApi.getSessionBookings(), []);
  const availabilityState = useTeacherResource<AvailabilitySlot[]>(() => teacherApi.getAvailability(), []);

  const [tab, setTab] = useState<TabKey>("upcoming");
  const [weekStart, setWeekStart] = useState<Date>(() => startOfWeekEAT());
  const [reviewBooking, setReviewBooking] = useState<SessionBooking | null>(null);
  const [actionBusyId, setActionBusyId] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [availabilityOpen, setAvailabilityOpen] = useState(false);
  const [availDate, setAvailDate] = useState("");
  const [availStart, setAvailStart] = useState("16:00");
  const [availEnd, setAvailEnd] = useState("18:00");
  const [availSaving, setAvailSaving] = useState(false);
  const [availError, setAvailError] = useState<string | null>(null);

  const bookings = useMemo(() => bookingsState.data || [], [bookingsState.data]);
  const availability = useMemo(() => availabilityState.data || [], [availabilityState.data]);

  const todayKey = eatDateKey(new Date());
  const buckets = useMemo(() => {
    const result = { upcoming: [] as SessionBooking[], pending: [] as SessionBooking[], past: [] as SessionBooking[], cancelled: [] as SessionBooking[] };
    for (const booking of bookings) {
      const bucket = classifyTeacherBooking(booking);
      result[bucket].push(booking);
    }
    result.upcoming.sort((a, b) => new Date(a.scheduled_start).getTime() - new Date(b.scheduled_start).getTime());
    result.pending.sort((a, b) => new Date(a.scheduled_start).getTime() - new Date(b.scheduled_start).getTime());
    result.past.sort((a, b) => new Date(b.scheduled_start).getTime() - new Date(a.scheduled_start).getTime());
    result.cancelled.sort((a, b) => new Date(b.scheduled_start).getTime() - new Date(a.scheduled_start).getTime());
    return result;
  }, [bookings]);

  const weekDays = useMemo(
    () => Array.from({ length: 7 }, (_, i) => addDays(weekStart, i)),
    [weekStart],
  );
  const weekRangeLabel = `${eatDateLabel(weekDays[0].toISOString())} – ${eatDateLabel(weekDays[6].toISOString())}`;

  const nextBooking = useMemo(() => {
    const candidates = bookings
      .filter((b) => ["confirmed", "accepted"].includes(String(b.status || "").toLowerCase()))
      .sort((a, b) => new Date(a.scheduled_start).getTime() - new Date(b.scheduled_start).getTime());
    return candidates.find((b) => new Date(b.scheduled_start).getTime() >= Date.now() - 30 * 60 * 1000) || null;
  }, [bookings]);

  const handleReviewed = (updated: SessionBooking, action: "accept" | "decline" | "suggest_time") => {
    setReviewBooking(null);
    setNotice(
      action === "accept"
        ? "Request accepted. The student still needs to confirm and pay into escrow before the lesson is confirmed."
        : action === "decline"
          ? "Request declined. The student has been released from this request."
          : "New time suggested. The request remains pending for the student to review.",
    );
    bookingsState.reload();
    if (updated?.id) {
      // no-op: reload covers state
    }
  };

  const handleQuickAccept = async (booking: SessionBooking) => {
    setActionError(null);
    setActionBusyId(booking.id);
    try {
      await teacherApi.reviewBooking(booking.id, { action: "accept" });
      setNotice("Request accepted. The student must confirm and pay into escrow next.");
      bookingsState.reload();
    } catch (error: any) {
      setActionError(error?.message || "Could not accept this request.");
    } finally {
      setActionBusyId(null);
    }
  };

  const handleQuickDecline = async (booking: SessionBooking) => {
    setActionError(null);
    setActionBusyId(booking.id);
    try {
      await teacherApi.reviewBooking(booking.id, { action: "decline" });
      setNotice("Request declined.");
      bookingsState.reload();
    } catch (error: any) {
      setActionError(error?.message || "Could not decline this request.");
    } finally {
      setActionBusyId(null);
    }
  };

  const handleCreateAvailability = async (event: React.FormEvent) => {
    event.preventDefault();
    setAvailError(null);
    if (!availDate || !availStart || !availEnd) {
      setAvailError("Choose a date, start time, and end time.");
      return;
    }
    const startIso = new Date(`${availDate}T${availStart}:00+03:00`).toISOString();
    const endIso = new Date(`${availDate}T${availEnd}:00+03:00`).toISOString();
    if (new Date(endIso).getTime() <= new Date(startIso).getTime()) {
      setAvailError("End time must be after start time.");
      return;
    }
    setAvailSaving(true);
    try {
      await teacherApi.createAvailability({ date: startIso, end_date: endIso });
      setAvailabilityOpen(false);
      setAvailDate("");
      setNotice("Availability slot added.");
      availabilityState.reload();
    } catch (error: any) {
      setAvailError(error?.message || "Could not save the availability slot.");
    } finally {
      setAvailSaving(false);
    }
  };

  const renderBookingCard = (booking: SessionBooking, options?: { allowReview?: boolean }) => {
    const status = String(booking.status || "").toLowerCase();
    const canLaunch = status === "confirmed" && Boolean(booking.is_allowed);
    const busy = actionBusyId === booking.id;
    return (
      <article
        key={booking.id}
        className="rounded-2xl border border-slate-100 bg-white p-4 shadow-sm sm:p-5"
      >
        <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
          <div className="flex min-w-0 items-start gap-3">
            <Avatar name={booking.student_name || "Student"} />
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <h3 className="font-lilita text-lg text-[#015575]">
                  {bookingDisplayTitle(booking)}
                </h3>
                <StatusPill tone={teacherStatusTone(status)}>{teacherStatusLabel(status)}</StatusPill>
                {booking.escrow_status && booking.escrow_status !== "none" && (
                  <StatusPill tone="bg-[#01B0F1]/10 text-[#015575] border-[#01B0F1]/30">
                    {escrowStatusLabel(booking.escrow_status, status)}
                  </StatusPill>
                )}
              </div>
              <p className="mt-0.5 font-josefin text-sm font-semibold text-[#013349]">
                {booking.student_name || "Student"}
                {bookingSecondaryLabel(booking) ? ` · ${bookingSecondaryLabel(booking)}` : ""}
              </p>
              <p className="mt-1 font-josefin text-sm text-slate-600">{formatBookingWindow(booking)}</p>
              {booking.notes && (
                <p className="mt-1 font-josefin text-sm text-slate-500">Topic: {booking.notes}</p>
              )}
              {booking.decline_reason && status === "declined" && (
                <p className="mt-2 rounded-lg bg-red-50 px-3 py-2 font-josefin text-xs text-red-700">
                  Reason: {booking.decline_reason}
                </p>
              )}
              {booking.proposed_start && status === "pending" && (
                <p className="mt-2 rounded-lg bg-amber-50 px-3 py-2 font-josefin text-xs text-amber-800">
                  Suggested slot:{" "}
                  {formatBookingWindow({
                    ...booking,
                    scheduled_start: booking.proposed_start,
                    scheduled_end: booking.proposed_end || undefined,
                  })}
                </p>
              )}
              {bookingAmount(booking) > 0 && (
                <p className="mt-2 font-josefin text-sm font-semibold text-[#013349]">
                  {formatKES(bookingAmount(booking))}
                </p>
              )}
            </div>
          </div>

          <div className="flex flex-wrap gap-2 sm:flex-col sm:items-end">
            {canLaunch && (
              <Link
                href="/teacher-dashboard/live-class"
                className="inline-flex items-center justify-center gap-1.5 rounded-lg bg-[#015575] px-3 py-2 font-josefin text-xs font-semibold text-white transition hover:bg-[#01B0F1]"
              >
                <PlayCircle className="h-3.5 w-3.5" aria-hidden="true" />
                Launch Room
              </Link>
            )}
            {options?.allowReview && status === "pending" && (
              <>
                <button
                  type="button"
                  onClick={() => handleQuickAccept(booking)}
                  className="inline-flex items-center justify-center rounded-lg bg-[#015575] px-3 py-2 font-josefin text-xs font-semibold text-white transition hover:bg-[#01B0F1] disabled:opacity-50"
                  disabled={busy}
                >
                  {busy ? "Saving…" : "Accept"}
                </button>
                <button
                  type="button"
                  onClick={() => handleQuickDecline(booking)}
                  className="inline-flex items-center justify-center rounded-lg border border-slate-200 bg-white px-3 py-2 font-josefin text-xs font-semibold text-slate-700 transition hover:border-red-200 hover:text-red-600 disabled:opacity-50"
                  disabled={busy}
                >
                  Decline
                </button>
                <button
                  type="button"
                  onClick={() => setReviewBooking(booking)}
                  className="font-josefin text-xs font-semibold text-[#01B0F1] hover:text-[#015575]"
                  disabled={busy}
                >
                  Suggest time / details
                </button>
              </>
            )}
            {status === "accepted" && (
              <span className="font-josefin text-xs text-amber-700">
                Awaiting student confirm &amp; pay
              </span>
            )}
            {status === "confirmed" && !booking.is_allowed && (
              <span className="font-josefin text-xs text-amber-700">
                Confirmed record is not launchable yet
              </span>
            )}
          </div>
        </div>
      </article>
    );
  };

  return (
    <div className="space-y-5">
      {/* Top bar */}
      <section className="rounded-2xl border border-slate-100 bg-white p-4 shadow-sm sm:p-5">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex flex-wrap gap-2" role="tablist" aria-label="Classes views">
            {TABS.map((item) => (
              <button
                key={item.key}
                type="button"
                role="tab"
                aria-selected={tab === item.key}
                onClick={() => setTab(item.key)}
                className={CX(
                  "rounded-full px-4 py-2 font-josefin text-sm font-semibold transition focus:outline-none focus:ring-2 focus:ring-[#01B0F1]/40",
                  tab === item.key
                    ? "bg-[#015575] text-white"
                    : "bg-[#F5FAFF] text-slate-600 hover:text-[#015575]",
                )}
              >
                {item.label}
              </button>
            ))}
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <div className="inline-flex items-center gap-1 rounded-xl border border-slate-200 px-2 py-1">
              <button
                type="button"
                aria-label="Previous week"
                onClick={() => setWeekStart((d) => addDays(d, -7))}
                className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>
              <span className="px-2 font-josefin text-xs font-semibold text-[#013349] sm:text-sm">
                {weekRangeLabel}
              </span>
              <button
                type="button"
                aria-label="Next week"
                onClick={() => setWeekStart((d) => addDays(d, 7))}
                className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100"
              >
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>
            <button type="button" onClick={() => setAvailabilityOpen(true)} className={primaryButtonClass}>
              <CalendarPlus className="h-4 w-4" aria-hidden="true" />
              Set Availability Slot
            </button>
          </div>
        </div>
      </section>

      {notice && (
        <div role="status" className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 font-josefin text-sm text-emerald-800">
          {notice}
        </div>
      )}
      {actionError && (
        <div role="alert" className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 font-josefin text-sm text-red-700">
          {actionError}
        </div>
      )}
      {bookingsState.error != null && (
        <ErrorBlock error={bookingsState.error} onRetry={bookingsState.reload} title="We couldn’t load your classes" />
      )}
      {availabilityState.error != null && tab === "availability" && (
        <ErrorBlock error={availabilityState.error} onRetry={availabilityState.reload} title="We couldn’t load availability" />
      )}

      <div className="grid grid-cols-1 gap-5 xl:grid-cols-3">
        <div className="space-y-5 xl:col-span-2">
          {/* Weekly Schedule grid */}
          <section className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm">
            <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="flex items-center gap-2 font-lilita text-xl text-[#015575]">
                  <Clock className="h-5 w-5 text-[#01B0F1]" aria-hidden="true" />
                  Weekly Schedule (EAT · UTC+3)
                </h2>
              </div>
              <div className="flex flex-wrap items-center gap-3 font-josefin text-xs text-slate-500">
                <span className="inline-flex items-center gap-1.5">
                  <span className="h-2 w-2 rounded-full bg-[#015575]" aria-hidden="true" />
                  Booked 1-on-1
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="h-2 w-2 rounded-full bg-[#01B0F1]" aria-hidden="true" />
                  Open for booking
                </span>
              </div>
            </div>

            <div className="overflow-x-auto">
              <div className="min-w-[720px]">
                <div className="grid grid-cols-8 border-b border-slate-100">
                  <div className="px-2 py-2 font-josefin text-[11px] font-semibold uppercase tracking-wide text-slate-400">
                    Time
                  </div>
                  {weekDays.map((day) => {
                    const key = utcDateKey(day);
                    return (
                      <div
                        key={key}
                        className={CX(
                          "px-2 py-2 text-center font-josefin text-xs font-semibold",
                          key === todayKey ? "text-[#015575]" : "text-slate-500",
                        )}
                      >
                        <div>
                          {new Intl.DateTimeFormat("en-KE", { weekday: "short", timeZone: "UTC" }).format(day)}
                        </div>
                        <div className="font-lilita text-lg text-[#013349]">
                          {day.getUTCDate()}
                        </div>
                      </div>
                    );
                  })}
                </div>

                {GRID_HOURS.map((hour) => (
                  <div key={hour} className="grid grid-cols-8 border-b border-slate-50 last:border-0">
                    <div className="px-2 py-3 font-josefin text-[11px] text-slate-400">
                      {hour === 12 ? "12:00 PM" : hour > 12 ? `${hour - 12}:00 PM` : `${hour}:00 AM`}
                    </div>
                    {weekDays.map((day) => {
                      const key = utcDateKey(day);
                      const dayBookings = bookings.filter((b) => {
                        const status = String(b.status || "").toLowerCase();
                        if (!["confirmed", "accepted"].includes(status)) return false;
                        if (eatDateKey(b.scheduled_start) !== key) return false;
                        const { hour: h } = eatHourMinute(b.scheduled_start);
                        return h >= hour && h < hour + 2;
                      });
                      const daySlots = availability.filter((slot) => {
                        if (slot.is_blocked) return false;
                        if (eatDateKey(slot.date) !== key) return false;
                        const { hour: h } = eatHourMinute(slot.date);
                        return h >= hour && h < hour + 2;
                      }).length;
                      return (
                        <div key={`${key}-${hour}`} className="min-h-[64px] border-l border-slate-50 p-1">
                          <div className="space-y-1">
                            {dayBookings.slice(0, 2).map((booking) => (
                              <div
                                key={booking.id}
                                className="rounded-lg bg-[#015575] px-2 py-1 font-josefin text-[10px] leading-tight text-white"
                                title={`${booking.student_name || "Student"} · ${formatBookingWindow(booking)}`}
                              >
                                <p className="truncate font-semibold">
                                  {(booking.student_name || "Student").split(" ")[0]} · {bookingDisplayTitle(booking)}
                                </p>
                                <p className="truncate text-white/80">{eatClock(booking.scheduled_start)}</p>
                              </div>
                            ))}
                            {daySlots > 0 && (
                              <div className="rounded-lg border border-[#01B0F1]/40 bg-[#01B0F1]/10 px-2 py-1 font-josefin text-[10px] leading-tight text-[#015575]">
                                {daySlots} open slot{daySlots === 1 ? "" : "s"}
                              </div>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                ))}
              </div>
            </div>
            <p className="mt-3 font-josefin text-xs text-slate-400">
              Grid shows confirmed/accepted lessons and open availability slots in EAT. Pending
              requests stay in the review queue until you respond.
            </p>
          </section>

          {/* Tab content */}
          {tab === "upcoming" && (
            <section className="space-y-3">
              {bookingsState.loading && !bookingsState.data ? (
                <LoadingBlock label="Loading upcoming classes…" />
              ) : buckets.upcoming.length === 0 ? (
                <EmptyState
                  title="No upcoming classes"
                  description="Accepted requests and confirmed sessions appear here once scheduled."
                />
              ) : (
                buckets.upcoming.map((booking) => renderBookingCard(booking))
              )}
            </section>
          )}

          {tab === "past" && (
            <section className="space-y-3">
              {bookingsState.loading && !bookingsState.data ? (
                <LoadingBlock label="Loading past sessions…" />
              ) : buckets.past.length + buckets.cancelled.length === 0 ? (
                <EmptyState
                  title="No past sessions"
                  description="Completed lessons and declined/cancelled requests are listed here."
                />
              ) : (
                [...buckets.past, ...buckets.cancelled].map((booking) => renderBookingCard(booking))
              )}
            </section>
          )}

          {tab === "availability" && (
            <section className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm">
              <div className="mb-3 flex items-center justify-between gap-3">
                <div>
                  <h3 className="font-lilita text-xl text-[#015575]">Availability Slots</h3>
                  <p className="font-josefin text-xs text-slate-500">
                    Single date-range slots from GET /api/availability/. Weekly recurring rules are
                    not supported by the backend yet.
                  </p>
                </div>
                <button type="button" onClick={() => setAvailabilityOpen(true)} className={secondaryButtonClass}>
                  <Plus className="h-4 w-4" aria-hidden="true" />
                  Add slot
                </button>
              </div>
              {availabilityState.loading && !availabilityState.data ? (
                <LoadingBlock label="Loading availability…" />
              ) : availability.length === 0 ? (
                <EmptyState
                  title="No availability slots yet"
                  description="Add a date and time range so students can request lessons in those slots."
                />
              ) : (
                <ul className="divide-y divide-slate-100">
                  {availability.map((slot) => (
                    <li key={slot.id} className="flex flex-wrap items-center justify-between gap-3 py-3">
                      <div>
                        <p className="font-josefin text-sm font-semibold text-[#013349]">
                          {eatDateLabel(slot.date)}
                        </p>
                        <p className="font-josefin text-xs text-slate-500">
                          {eatClock(slot.date)}
                          {slot.end_date ? ` – ${eatClock(slot.end_date)} EAT` : ""}
                        </p>
                      </div>
                      <StatusPill
                        tone={
                          slot.is_blocked
                            ? "bg-slate-100 text-slate-600 border-slate-200"
                            : "bg-emerald-50 text-emerald-700 border-emerald-200"
                        }
                      >
                        {slot.is_blocked ? "Blocked" : "Open"}
                      </StatusPill>
                    </li>
                  ))}
                </ul>
              )}
            </section>
          )}
        </div>

        {/* Right rail */}
        <div className="space-y-5">
          <section className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm">
            <div className="mb-3 flex items-center justify-between gap-2">
              <h3 className="font-lilita text-lg text-[#015575]">Up Next</h3>
              {nextBooking && (
                <StatusPill tone={teacherStatusTone(nextBooking.status)}>
                  {teacherStatusLabel(nextBooking.status)}
                </StatusPill>
              )}
            </div>
            {bookingsState.loading && !bookingsState.data ? (
              <LoadingBlock label="Loading…" />
            ) : nextBooking ? (
              <div className="space-y-3">
                <div className="flex items-center gap-3">
                  <Avatar name={nextBooking.student_name || "Student"} />
                  <div className="min-w-0">
                    <p className="font-josefin text-sm font-semibold text-[#013349]">
                      {nextBooking.student_name || "Student"}
                    </p>
                    <p className="font-josefin text-xs text-slate-500">
                      {bookingSecondaryLabel(nextBooking) || "Lesson"}
                    </p>
                  </div>
                </div>
                <dl className="space-y-2 rounded-xl bg-[#F5FAFF] p-3 font-josefin text-sm">
                  <div>
                    <dt className="text-[11px] uppercase tracking-wide text-slate-500">Topic</dt>
                    <dd className="font-semibold text-[#013349]">{bookingDisplayTitle(nextBooking)}</dd>
                  </div>
                  <div>
                    <dt className="text-[11px] uppercase tracking-wide text-slate-500">Time</dt>
                    <dd className="font-semibold text-[#013349]">{formatBookingWindow(nextBooking)}</dd>
                  </div>
                </dl>
                {String(nextBooking.status || "").toLowerCase() === "confirmed" && nextBooking.is_allowed ? (
                  <Link href="/teacher-dashboard/live-class" className={CX(primaryButtonClass, "w-full")}>
                    <PlayCircle className="h-4 w-4" aria-hidden="true" />
                    Launch Live Classroom
                  </Link>
                ) : (
                  <p className="rounded-xl bg-amber-50 px-3 py-2 font-josefin text-xs text-amber-800">
                    {String(nextBooking.status || "").toLowerCase() === "accepted"
                      ? "Waiting for the student to confirm and pay into escrow before the live room can launch."
                      : "This session is not launchable yet."}
                  </p>
                )}
              </div>
            ) : (
              <p className="font-josefin text-sm text-slate-500">No upcoming accepted or confirmed sessions.</p>
            )}
          </section>

          <section className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm">
            <h3 className="font-lilita text-lg text-[#015575]">
              Pending Student Booking Requests ({buckets.pending.length})
            </h3>
            {bookingsState.loading && !bookingsState.data ? (
              <LoadingBlock label="Loading requests…" />
            ) : buckets.pending.length === 0 ? (
              <p className="mt-2 font-josefin text-sm text-slate-500">No pending requests.</p>
            ) : (
              <div className="mt-3 space-y-3">
                {buckets.pending.map((booking) => (
                  <div key={booking.id} className="rounded-xl border border-slate-100 bg-[#F5FAFF] p-3">
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <p className="font-josefin text-sm font-semibold text-[#013349]">
                          {booking.student_name || "Student"}
                        </p>
                        <p className="font-josefin text-xs text-slate-500">
                          {[bookingDisplayTitle(booking), bookingSecondaryLabel(booking)].filter(Boolean).join(" · ")}
                        </p>
                      </div>
                      <span className="shrink-0 rounded-lg bg-white px-2 py-1 font-josefin text-[11px] font-semibold text-[#015575] ring-1 ring-slate-200">
                        {formatKES(bookingAmount(booking))}
                      </span>
                    </div>
                    <p className="mt-1 font-josefin text-xs text-slate-500">
                      {formatBookingWindow(booking)}
                    </p>
                    <div className="mt-3 flex gap-2">
                      <button
                        type="button"
                        onClick={() => handleQuickAccept(booking)}
                        disabled={actionBusyId === booking.id}
                        className="flex-1 rounded-lg bg-[#015575] px-3 py-1.5 font-josefin text-xs font-semibold text-white hover:bg-[#01B0F1] disabled:opacity-50"
                      >
                        Accept
                      </button>
                      <button
                        type="button"
                        onClick={() => setReviewBooking(booking)}
                        className="flex-1 rounded-lg border border-slate-200 bg-white px-3 py-1.5 font-josefin text-xs font-semibold text-slate-700 hover:border-[#01B0F1]"
                      >
                        Review
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>
        </div>
      </div>

      <ReviewRequestModal
        booking={reviewBooking}
        onClose={() => setReviewBooking(null)}
        onReviewed={handleReviewed}
      />

      <Modal
        open={availabilityOpen}
        onClose={() => setAvailabilityOpen(false)}
        title="Set availability slot"
        subtitle="Students can request lessons inside open EAT slots. Recurring weekly rules are not supported yet."
      >
        <form onSubmit={handleCreateAvailability} className="space-y-4">
          <div className="grid gap-3 sm:grid-cols-3">
            <div>
              <FieldLabel htmlFor="avail-date">Date</FieldLabel>
              <input
                id="avail-date"
                type="date"
                value={availDate}
                onChange={(e) => setAvailDate(e.target.value)}
                className={inputClass}
                disabled={availSaving}
                required
              />
            </div>
            <div>
              <FieldLabel htmlFor="avail-start">Start (EAT)</FieldLabel>
              <input
                id="avail-start"
                type="time"
                value={availStart}
                onChange={(e) => setAvailStart(e.target.value)}
                className={inputClass}
                disabled={availSaving}
                required
              />
            </div>
            <div>
              <FieldLabel htmlFor="avail-end">End (EAT)</FieldLabel>
              <input
                id="avail-end"
                type="time"
                value={availEnd}
                onChange={(e) => setAvailEnd(e.target.value)}
                className={inputClass}
                disabled={availSaving}
                required
              />
            </div>
          </div>
          {availError && (
            <p role="alert" className="rounded-xl bg-red-50 px-3 py-2 font-josefin text-sm text-red-700">
              {availError}
            </p>
          )}
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setAvailabilityOpen(false)}
              className={secondaryButtonClass}
              disabled={availSaving}
            >
              Cancel
            </button>
            <button type="submit" className={primaryButtonClass} disabled={availSaving}>
              {availSaving ? "Saving…" : "Save availability slot"}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
