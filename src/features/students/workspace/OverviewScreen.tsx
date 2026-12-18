"use client";

import React, { useMemo } from "react";
import Link from "next/link";
import {
  BookOpen,
  CalendarDays,
  Clock,
  GraduationCap,
  MessageSquareText,
  PlayCircle,
  Wallet,
} from "lucide-react";
import { studentApi } from "./api";
import { useStudentResource } from "./useStudentResource";
import { useStudentWorkspace } from "./StudentShell";
import { EmptyState, ErrorBlock, LoadingBlock, StatusPill } from "./ui";
import {
  bookingDisplayTitle,
  bookingSecondaryLabel,
  classifyBooking,
  formatBookingWindow,
  formatEATDayTime,
  formatKES,
  statusLabel,
  statusTone,
} from "./format";
import type { SessionBooking, StudentPerformance, WalletData } from "./types";

export default function OverviewScreen() {
  const { me, meError, reloadMe, displayName } = useStudentWorkspace();
  const bookingsState = useStudentResource<SessionBooking[]>(
    () => studentApi.getSessionBookings(),
    [],
  );
  const walletState = useStudentResource<WalletData>(() => studentApi.getWallet(), []);
  const studentId = me?.profile?.id || "";
  const performanceState = useStudentResource<StudentPerformance>(
    () => studentApi.getPerformance(studentId),
    [studentId],
    Boolean(studentId),
  );

  const bookings = useMemo(() => bookingsState.data || [], [bookingsState.data]);
  const upcoming = useMemo(() => {
    return bookings
      .filter((b) => classifyBooking(b) === "upcoming")
      .sort(
        (a, b) => new Date(a.scheduled_start).getTime() - new Date(b.scheduled_start).getTime(),
      );
  }, [bookings]);

  const completedCount = bookings.filter((b) => classifyBooking(b) === "completed").length;
  const nextBooking = upcoming[0];

  const wallet = walletState.data;
  const performance = performanceState.data;

  const firstName =
    me?.user?.first_name ||
    displayName.split(" ")[0] ||
    "Student";

  let heroBadge = "Student dashboard";
  let heroTitle = `Welcome back, ${firstName}!`;
  let heroSubtitle = "Ready for your next lesson? Find a verified tutor and request a session.";
  let heroHref = "/student-dashboard/tutors";
  let heroCta = "Find a tutor";

  if (nextBooking) {
    const status = String(nextBooking.status || "").toLowerCase();
    const title = bookingDisplayTitle(nextBooking);
    const when = formatEATDayTime(nextBooking.scheduled_start);
    heroBadge =
      status === "confirmed"
        ? "Confirmed session"
        : status === "accepted"
          ? "Tutor accepted · payment pending"
          : "Awaiting tutor review";
    heroTitle =
      status === "confirmed"
        ? `Welcome back, ${firstName}! Your ${title} session is set for ${when}`
        : status === "accepted"
          ? `Good news, ${firstName}! Your tutor accepted ${title}`
          : `${firstName}, your ${title} request is with your tutor`;
    heroSubtitle = [nextBooking.teacher_name, formatBookingWindow(nextBooking)]
      .filter(Boolean)
      .join(" · ");
    heroHref = "/student-dashboard/lessons";
    heroCta =
      status === "accepted"
        ? "Review & confirm payment"
        : status === "confirmed"
          ? "View my lessons"
          : "View request";
  }

  const statCards = [
    {
      label: "Upcoming Lessons",
      value: bookingsState.loading && !bookingsState.data ? "—" : String(upcoming.length),
      hint: nextBooking ? `Next: ${formatEATDayTime(nextBooking.scheduled_start)}` : "Nothing scheduled yet",
      icon: CalendarDays,
    },
    {
      label: "Completed Lessons",
      value: performanceState.loading && !performance ? "—" : String(performance?.lessons_completed ?? completedCount),
      hint: "All-time completed sessions",
      icon: GraduationCap,
    },
    {
      label: "Study Time",
      value: performanceState.loading && !performance ? "—" : `${performance?.total_study_time_hours ?? 0} hrs`,
      hint: "Scheduled hours on completed lessons",
      icon: Clock,
    },
    {
      label: "Wallet Available",
      value: wallet
        ? formatKES(wallet.available_balance ?? wallet.balance)
        : walletState.loading
          ? "…"
          : "—",
      hint: wallet && wallet.held_escrow_balance && Number(wallet.held_escrow_balance) > 0
        ? `${formatKES(wallet.held_escrow_balance)} held in escrow`
        : "Top up via Paystack checkout",
      icon: Wallet,
      href: "/student-dashboard/wallet",
    },
  ];

  const subjectPerformance = performance?.subject_performance ?? [];
  const maxSubjectCount = Math.max(1, ...subjectPerformance.map((s) => s.completed_lessons || 0));

  return (
    <div className="space-y-5">
      {meError != null && (
        <ErrorBlock
          error={meError}
          onRetry={reloadMe}
          title="We couldn’t load your student profile"
        />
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
            <h2 className="mt-3 max-w-2xl font-lilita text-2xl leading-snug sm:text-3xl">
              {heroTitle}
            </h2>
            <p className="mt-2 font-josefin text-sm text-white/80">{heroSubtitle}</p>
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
      <section aria-label="Student summary" className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {statCards.map((card) => {
          const Icon = card.icon;
          const content = (
            <div className="flex h-full items-start justify-between gap-3 rounded-2xl border border-slate-100 bg-white p-4 shadow-sm sm:p-5">
              <div className="min-w-0">
                <p className="font-josefin text-[11px] font-semibold uppercase tracking-wide text-slate-500">
                  {card.label}
                </p>
                <p className="mt-1 font-lilita text-2xl text-[#015575]">{card.value}</p>
                <p className="mt-1 truncate font-josefin text-xs text-slate-500">{card.hint}</p>
              </div>
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#01B0F1]/10 text-[#015575]">
                <Icon className="h-5 w-5" aria-hidden="true" />
              </span>
            </div>
          );
          return card.href ? (
            <Link key={card.label} href={card.href} className="block h-full focus:outline-none focus:ring-2 focus:ring-[#01B0F1]/40 rounded-2xl">
              {content}
            </Link>
          ) : (
            <div key={card.label}>{content}</div>
          );
        })}
      </section>

      {bookingsState.error != null && (
        <ErrorBlock error={bookingsState.error} onRetry={bookingsState.reload} title="We couldn’t load your lessons" />
      )}

      <div className="grid grid-cols-1 gap-5 xl:grid-cols-3">
        {/* Upcoming schedule */}
        <section className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm xl:col-span-2">
          <div className="mb-4 flex items-center justify-between gap-3">
            <div>
              <h3 className="font-lilita text-xl text-[#015575]">Upcoming Schedule</h3>
              <p className="font-josefin text-xs text-slate-500">
                Your pending requests and confirmed lessons
              </p>
            </div>
            <Link
              href="/student-dashboard/lessons"
              className="font-josefin text-sm font-semibold text-[#01B0F1] hover:text-[#015575]"
            >
              View all
            </Link>
          </div>

          {bookingsState.loading && !bookingsState.data ? (
            <LoadingBlock label="Loading your schedule…" />
          ) : upcoming.length === 0 ? (
            <EmptyState
              title="No upcoming lessons"
              description="Request a lesson from a verified tutor and it will show up here while you wait for review."
            />
          ) : (
            <div className="space-y-3">
              {upcoming.slice(0, 4).map((booking) => {
                const status = String(booking.status || "").toLowerCase();
                return (
                  <div
                    key={booking.id}
                    className="flex flex-col gap-3 rounded-xl border border-slate-100 bg-[#F5FAFF] p-4 sm:flex-row sm:items-center sm:justify-between"
                  >
                    <div className="min-w-0">
                      <p className="font-josefin text-sm font-semibold text-[#013349]">
                        {bookingDisplayTitle(booking)}
                      </p>
                      <div className="mt-1 flex flex-wrap items-center gap-2">
                        {bookingSecondaryLabel(booking) && (
                          <span className="rounded-full bg-[#01B0F1]/10 px-2 py-0.5 font-josefin text-[11px] font-semibold text-[#015575]">
                            {bookingSecondaryLabel(booking)}
                          </span>
                        )}
                        <StatusPill tone={statusTone(status)}>{statusLabel(status)}</StatusPill>
                      </div>
                      <p className="mt-1 font-josefin text-xs text-slate-500">
                        {booking.teacher_name ? `${booking.teacher_name} · ` : ""}
                        {formatBookingWindow(booking)}
                      </p>
                    </div>
                    <Link
                      href="/student-dashboard/lessons"
                      className="inline-flex shrink-0 items-center justify-center rounded-lg bg-[#015575] px-3 py-2 font-josefin text-xs font-semibold text-white transition hover:bg-[#01B0F1]"
                    >
                      {status === "accepted" ? "Confirm & pay" : "View"}
                    </Link>
                  </div>
                );
              })}
            </div>
          )}
        </section>

        {/* Learning progress */}
        <section className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm">
          <h3 className="font-lilita text-xl text-[#015575]">Learning Progress</h3>
          <p className="font-josefin text-xs text-slate-500">
            Completed lessons per subject
          </p>

          {performanceState.error != null ? (
            <div className="mt-4">
              <ErrorBlock error={performanceState.error} onRetry={performanceState.reload} title="Couldn’t load progress" />
            </div>
          ) : performanceState.loading && !performance ? (
            <LoadingBlock label="Loading progress…" />
          ) : subjectPerformance.length === 0 ? (
            <p className="mt-4 font-josefin text-sm text-slate-500">
              No completed lessons yet. Subject progress appears after your first completed session.
            </p>
          ) : (
            <ul className="mt-4 space-y-4">
              {subjectPerformance.map((row) => (
                <li key={row.subject}>
                  <div className="mb-1 flex items-center justify-between font-josefin text-sm">
                    <span className="font-semibold text-[#013349]">{row.subject}</span>
                    <span className="text-slate-500">
                      {row.completed_lessons} lesson{row.completed_lessons === 1 ? "" : "s"}
                    </span>
                  </div>
                  <div className="h-2 w-full overflow-hidden rounded-full bg-slate-100">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-[#015575] to-[#01B0F1]"
                      style={{ width: `${Math.max(8, (row.completed_lessons / maxSubjectCount) * 100)}%` }}
                    />
                  </div>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
        {/* Recent tutor feedback — unavailable backend */}
        <section className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm">
          <h3 className="flex items-center gap-2 font-lilita text-xl text-[#015575]">
            <MessageSquareText className="h-5 w-5 text-[#01B0F1]" aria-hidden="true" />
            Recent Tutor Feedback
          </h3>
          <p className="mt-3 font-josefin text-sm text-slate-500">
            Written post-lesson tutor feedback isn&apos;t available yet. Once the feedback API
            ships, tutor notes will appear here.
          </p>
        </section>

        {/* Video library placeholder — deferred */}
        <section className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm">
          <h3 className="flex items-center gap-2 font-lilita text-xl text-[#015575]">
            <BookOpen className="h-5 w-5 text-[#01B0F1]" aria-hidden="true" />
            Video Lessons
          </h3>
          <p className="mt-3 font-josefin text-sm text-slate-500">
            The student video library screen is scheduled for a later delivery slice. Uploaded
            lesson videos remain accessible through the existing video endpoints.
          </p>
          <Link
            href="/student-dashboard/videos"
            className="mt-3 inline-block font-josefin text-sm font-semibold text-[#01B0F1] hover:text-[#015575]"
          >
            Open Video Library
          </Link>
        </section>
      </div>
    </div>
  );
}
