"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import {
  CalendarDays,
  GraduationCap,
  MessageSquareText,
  PlayCircle,
  Star,
  Users,
  Wallet,
} from "lucide-react";
import { Avatar, EmptyState, ErrorBlock, LoadingBlock, StatusPill } from "@/features/students/workspace/ui";
import { useTeacherResource } from "./useTeacherResource";
import { useTeacherWorkspace } from "./TeacherShell";
import { teacherApi } from "./api";
import ReviewRequestModal from "./ReviewRequestModal";
import {
  bookingDisplayTitle,
  bookingSecondaryLabel,
  eatClock,
  eatTodayKey,
  escrowStatusLabel,
  formatBookingWindow,
  formatEATDayTime,
  formatKES,
  isSameEATDay,
  teacherStatusLabel,
  teacherStatusTone,
} from "./format";
import type { SessionBooking, WalletData } from "./types";

export default function TeacherOverviewScreen() {
  const { me, meError, reloadMe, displayName, ratingSummary } = useTeacherWorkspace();
  const bookingsState = useTeacherResource<SessionBooking[]>(() => teacherApi.getSessionBookings(), []);
  const walletState = useTeacherResource<WalletData>(() => teacherApi.getWallet(), []);
  const [reviewBooking, setReviewBooking] = useState<SessionBooking | null>(null);

  const bookings = useMemo(() => bookingsState.data || [], [bookingsState.data]);
  const todayKey = eatTodayKey();

  const todaysSessions = useMemo(
    () =>
      bookings
        .filter((b) => {
          const status = String(b.status || "").toLowerCase();
          return (
            ["confirmed", "accepted", "completed"].includes(status) &&
            isSameEATDay(b.scheduled_start, todayKey)
          );
        })
        .sort((a, b) => new Date(a.scheduled_start).getTime() - new Date(b.scheduled_start).getTime()),
    [bookings, todayKey],
  );

  const upcoming = useMemo(
    () =>
      bookings
        .filter((b) => ["confirmed", "accepted"].includes(String(b.status || "").toLowerCase()))
        .sort((a, b) => new Date(a.scheduled_start).getTime() - new Date(b.scheduled_start).getTime()),
    [bookings],
  );

  const pendingRequests = useMemo(
    () =>
      bookings
        .filter((b) => String(b.status || "").toLowerCase() === "pending")
        .sort((a, b) => new Date(a.scheduled_start).getTime() - new Date(b.scheduled_start).getTime()),
    [bookings],
  );

  const studentNames = useMemo(() => {
    const names = new Set<string>();
    bookings.forEach((b) => {
      const status = String(b.status || "").toLowerCase();
      if (b.student_name && ["confirmed", "accepted", "completed"].includes(status)) {
        names.add(b.student_name.trim());
      }
    });
    return names;
  }, [bookings]);

  const scheduledToday = todaysSessions.filter((b) =>
    ["confirmed", "accepted"].includes(String(b.status || "").toLowerCase()),
  );
  const nextSession = upcoming[0] || null;
  const wallet = walletState.data;
  const available = wallet?.available_balance ?? wallet?.balance ?? "0.00";
  const held = wallet?.held_escrow_balance ?? "0.00";
  const pendingNet = wallet?.teacher_pending_net_70 ?? "0.00";

  const firstName =
    me?.user?.first_name || displayName.split(" ")[0] || "Educator";
  const hour = Number(
    new Intl.DateTimeFormat("en-GB", {
      timeZone: "Africa/Nairobi",
      hour: "2-digit",
      hour12: false,
    }).format(new Date()),
  );
  const greeting = hour < 12 ? "Good morning" : hour < 17 ? "Good afternoon" : "Good evening";

  let heroBadge = "Educator dashboard";
  let heroTitle = `${greeting}, ${firstName}!`;
  let heroSubtitle = "Review student requests, manage your schedule, and track escrow-backed earnings.";
  let heroHref = "/teacher-dashboard/classes";
  let heroCta = "Open Classes & Schedule";

  if (nextSession) {
    const status = String(nextSession.status || "").toLowerCase();
    const title = bookingDisplayTitle(nextSession);
    heroBadge =
      status === "confirmed"
        ? "Up next · Confirmed"
        : "Accepted · awaiting student payment";
    heroTitle = `${greeting}, ${firstName}!`;
    heroSubtitle = `Next session with ${nextSession.student_name || "a student"} — ${title} — starts ${formatEATDayTime(nextSession.scheduled_start)}`;
    heroHref = status === "confirmed" && nextSession.is_allowed ? "/teacher-dashboard/live-class" : "/teacher-dashboard/classes";
    heroCta = status === "confirmed" && nextSession.is_allowed ? "Start Live Class" : "View schedule";
  }

  const statCards = [
    {
      label: "Today's Classes",
      value: bookingsState.loading && !bookingsState.data ? "—" : String(scheduledToday.length),
      hint: scheduledToday.length > 0
        ? `First at ${eatClock(scheduledToday[0].scheduled_start)} EAT`
        : "No sessions scheduled today",
      icon: CalendarDays,
      href: "/teacher-dashboard/classes",
    },
    {
      label: "Active Students",
      value: bookingsState.loading && !bookingsState.data ? "—" : String(studentNames.size),
      hint: "Distinct students in confirmed, accepted, completed lessons",
      icon: Users,
    },
    {
      label: "Available Payout",
      value: walletState.loading && !wallet ? "…" : formatKES(available),
      hint: "Wallet balance available to withdraw",
      icon: Wallet,
      href: "/teacher-dashboard/wallet",
    },
    {
      label: "Held in Escrow",
      value: walletState.loading && !wallet ? "…" : formatKES(held),
      hint: `70/30 split · ≥80% attendance release${pendingNet !== "0.00" ? ` · est. net ${formatKES(pendingNet)}` : ""}`,
      icon: GraduationCap,
      href: "/teacher-dashboard/wallet",
    },
  ];

  const handleReviewed = () => {
    setReviewBooking(null);
    bookingsState.reload();
    walletState.reload();
  };

  const renderSessionRow = (booking: SessionBooking) => {
    const status = String(booking.status || "").toLowerCase();
    const canLaunch = status === "confirmed" && Boolean(booking.is_allowed);
    const secondary = bookingSecondaryLabel(booking);
    return (
      <div
        key={booking.id}
        className="flex flex-col gap-3 rounded-xl border border-slate-100 bg-[#F5FAFF] p-4 sm:flex-row sm:items-center sm:justify-between"
      >
        <div className="flex min-w-0 items-start gap-3">
          <Avatar name={booking.student_name || "Student"} size="sm" />
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <p className="font-josefin text-sm font-semibold text-[#013349]">
                {booking.student_name || "Student"}
              </p>
              <StatusPill tone={teacherStatusTone(status)}>{teacherStatusLabel(status)}</StatusPill>
            </div>
            {secondary && (
              <p className="mt-0.5 font-josefin text-xs font-semibold uppercase tracking-wide text-[#01B0F1]">
                {secondary}
              </p>
            )}
            <p className="mt-0.5 font-josefin text-sm text-slate-600">{bookingDisplayTitle(booking)}</p>
            <p className="mt-1 font-josefin text-xs text-slate-500">
              {formatBookingWindow(booking)}
              {booking.escrow_status && booking.escrow_status !== "none"
                ? ` · ${escrowStatusLabel(booking.escrow_status, status)}`
                : ""}
            </p>
          </div>
        </div>
        <div className="flex shrink-0 gap-2">
          {canLaunch ? (
            <Link
              href="/teacher-dashboard/live-class"
              className="inline-flex items-center justify-center gap-1.5 rounded-lg bg-[#015575] px-3 py-2 font-josefin text-xs font-semibold text-white transition hover:bg-[#01B0F1]"
            >
              <PlayCircle className="h-3.5 w-3.5" aria-hidden="true" />
              Launch Room
            </Link>
          ) : (
            <Link
              href="/teacher-dashboard/classes"
              className="inline-flex items-center justify-center rounded-lg border border-slate-200 bg-white px-3 py-2 font-josefin text-xs font-semibold text-[#015575] hover:border-[#01B0F1]"
            >
              View
            </Link>
          )}
        </div>
      </div>
    );
  };

  const ratingCount = ratingSummary?.rating_count ?? 0;
  const averageRating = ratingSummary?.average_rating ?? null;

  return (
    <div className="space-y-5">
      {meError != null && (
        <ErrorBlock error={meError} onRetry={reloadMe} title="We couldn’t load your educator profile" />
      )}

      {/* Hero */}
      <section className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-[#013349] via-[#015575] to-[#016f95] p-5 text-white shadow-sm sm:p-7">
        <div
          className="pointer-events-none absolute -right-10 -top-16 h-56 w-56 rounded-full bg-[#01B0F1]/20 blur-3xl"
          aria-hidden="true"
        />
        <div className="relative flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
          <div className="min-w-0">
            <span className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-1 font-josefin text-[11px] font-semibold uppercase tracking-wide text-white/90">
              <span className="h-1.5 w-1.5 rounded-full bg-[#01B0F1]" aria-hidden="true" />
              {heroBadge}
            </span>
            <h2 className="mt-3 max-w-2xl font-lilita text-2xl leading-snug sm:text-3xl">{heroTitle}</h2>
            <p className="mt-2 max-w-2xl font-josefin text-sm text-white/80">{heroSubtitle}</p>
          </div>
          <Link
            href={heroHref}
            className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl bg-[#01B0F1] px-5 py-3 font-josefin text-sm font-semibold text-[#013349] transition hover:bg-white focus:outline-none focus:ring-2 focus:ring-white/60"
          >
            <PlayCircle className="h-4 w-4" aria-hidden="true" />
            {heroCta}
          </Link>
        </div>
      </section>

      {/* KPI cards */}
      <section aria-label="Educator summary" className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {statCards.map((card) => {
          const Icon = card.icon;
          const content = (
            <div className="flex h-full items-start justify-between gap-3 rounded-2xl border border-slate-100 bg-white p-4 shadow-sm sm:p-5">
              <div className="min-w-0">
                <p className="font-josefin text-[11px] font-semibold uppercase tracking-wide text-slate-500">
                  {card.label}
                </p>
                <p className="mt-1 font-lilita text-2xl text-[#015575]">{card.value}</p>
                <p className="mt-1 font-josefin text-xs leading-snug text-slate-500">{card.hint}</p>
              </div>
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#01B0F1]/10 text-[#015575]">
                <Icon className="h-5 w-5" aria-hidden="true" />
              </span>
            </div>
          );
          return card.href ? (
            <Link
              key={card.label}
              href={card.href}
              className="block h-full rounded-2xl focus:outline-none focus:ring-2 focus:ring-[#01B0F1]/40"
            >
              {content}
            </Link>
          ) : (
            <div key={card.label}>{content}</div>
          );
        })}
      </section>

      {bookingsState.error != null && (
        <ErrorBlock error={bookingsState.error} onRetry={bookingsState.reload} title="We couldn’t load your classes" />
      )}

      <div className="grid grid-cols-1 gap-5 xl:grid-cols-3">
        {/* Today's schedule */}
        <section className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm xl:col-span-2">
          <div className="mb-4 flex items-center justify-between gap-3">
            <div>
              <h3 className="font-lilita text-xl text-[#015575]">Today&apos;s Teaching Schedule</h3>
              <p className="font-josefin text-xs text-slate-500">All times in East Africa Time (EAT)</p>
            </div>
            <Link
              href="/teacher-dashboard/classes"
              className="font-josefin text-sm font-semibold text-[#01B0F1] hover:text-[#015575]"
            >
              View full calendar
            </Link>
          </div>

          {bookingsState.loading && !bookingsState.data ? (
            <LoadingBlock label="Loading your schedule…" />
          ) : todaysSessions.length === 0 ? (
            <EmptyState
              title="No classes scheduled for today"
              description={
                upcoming.length > 0
                  ? `Your next confirmed or accepted session is ${formatEATDayTime(upcoming[0].scheduled_start)}.`
                  : "Accepted student requests and confirmed lessons will appear here on their scheduled day."
              }
            />
          ) : (
            <div className="space-y-3">{todaysSessions.map(renderSessionRow)}</div>
          )}
        </section>

        {/* Earnings snapshot */}
        <div className="space-y-5">
          <section className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm">
            <h3 className="font-lilita text-xl text-[#015575]">Earnings &amp; Escrow Snapshot</h3>
            <div className="mt-3 rounded-xl bg-[#F5FAFF] p-3">
              <div className="flex items-center justify-between gap-3 font-josefin text-sm">
                <span className="text-slate-500">Educator revenue share</span>
                <span className="font-semibold text-[#013349]">70% Educator / 30% Platform</span>
              </div>
              <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-slate-200">
                <div className="h-full w-[70%] rounded-full bg-gradient-to-r from-[#015575] to-[#01B0F1]" />
              </div>
              <p className="mt-2 font-josefin text-xs text-slate-500">
                Escrow funds release after session completion when attendance reaches ≥80%.
              </p>
            </div>
            <dl className="mt-4 space-y-2 font-josefin text-sm">
              <div className="flex justify-between gap-3">
                <dt className="text-slate-500">Available balance</dt>
                <dd className="font-semibold text-[#013349]">
                  {walletState.loading && !wallet ? "…" : formatKES(available)}
                </dd>
              </div>
              <div className="flex justify-between gap-3">
                <dt className="text-slate-500">Escrow pending</dt>
                <dd className="font-semibold text-[#013349]">
                  {walletState.loading && !wallet ? "…" : formatKES(held)}
                </dd>
              </div>
            </dl>
            <Link
              href="/teacher-dashboard/wallet"
              className="mt-4 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#01B0F1] px-4 py-2.5 font-josefin text-sm font-semibold text-[#013349] transition hover:bg-[#015575] hover:text-white"
            >
              <Wallet className="h-4 w-4" aria-hidden="true" />
              View Wallet &amp; Escrow
            </Link>
          </section>

          <section className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm">
            <h3 className="flex items-center gap-2 font-lilita text-lg text-[#015575]">
              <Star className="h-4 w-4 text-amber-400" aria-hidden="true" />
              Recent Student Ratings
            </h3>
            {ratingCount > 0 && averageRating !== null ? (
              <>
                <p className="mt-2 font-lilita text-2xl text-[#015575]">
                  {Number(averageRating).toFixed(2)}{" "}
                  <span className="font-josefin text-sm font-normal text-slate-500">
                    / 5.0 · {ratingCount} rating{ratingCount === 1 ? "" : "s"}
                  </span>
                </p>
                <p className="mt-2 flex items-start gap-2 font-josefin text-xs text-slate-500">
                  <MessageSquareText className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#01B0F1]" aria-hidden="true" />
                  Written review comments are not stored by the backend yet, so only numeric ratings
                  are shown.
                </p>
              </>
            ) : (
              <p className="mt-2 font-josefin text-sm text-slate-500">
                No student ratings yet. Numeric ratings appear here after students rate completed
                lessons.
              </p>
            )}
          </section>
        </div>
      </div>

      {/* Booking requests */}
      <section className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm">
        <div className="mb-4 flex items-center justify-between gap-3">
          <div>
            <h3 className="font-lilita text-xl text-[#015575]">Student Booking Requests</h3>
            <p className="font-josefin text-xs text-slate-500">
              Requests awaiting your review. Accepting does not charge the student — they confirm and
              pay into escrow next.
            </p>
          </div>
          <StatusPill tone="bg-amber-50 text-amber-700 border-amber-200">
            {pendingRequests.length} pending
          </StatusPill>
        </div>

        {bookingsState.loading && !bookingsState.data ? (
          <LoadingBlock label="Loading booking requests…" />
        ) : pendingRequests.length === 0 ? (
          <p className="font-josefin text-sm text-slate-500">No student booking requests are waiting.</p>
        ) : (
          <div className="grid gap-3 lg:grid-cols-2">
            {pendingRequests.slice(0, 4).map((booking) => (
              <div
                key={booking.id}
                className="flex flex-col gap-3 rounded-xl border border-slate-100 bg-[#F5FAFF] p-4 sm:flex-row sm:items-center sm:justify-between"
              >
                <div className="min-w-0">
                  <p className="font-josefin text-sm font-semibold text-[#013349]">
                    {booking.student_name || "Student"}
                  </p>
                  <p className="font-josefin text-xs text-slate-600">
                    {bookingDisplayTitle(booking)}
                    {bookingSecondaryLabel(booking) ? ` · ${bookingSecondaryLabel(booking)}` : ""}
                  </p>
                  <p className="mt-1 font-josefin text-xs text-slate-500">
                    {formatBookingWindow(booking)} · {formatKES(booking.total_amount ?? booking.cost)}
                  </p>
                </div>
                <div className="flex shrink-0 gap-2">
                  <button
                    type="button"
                    onClick={() => setReviewBooking(booking)}
                    className="inline-flex items-center justify-center rounded-lg bg-[#015575] px-3 py-2 font-josefin text-xs font-semibold text-white transition hover:bg-[#01B0F1]"
                  >
                    Review &amp; respond
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      <ReviewRequestModal
        booking={reviewBooking}
        onClose={() => setReviewBooking(null)}
        onReviewed={handleReviewed}
      />
    </div>
  );
}
