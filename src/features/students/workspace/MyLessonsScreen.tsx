"use client";

import Link from "next/link";
import React, { useMemo, useState } from "react";
import { CalendarPlus, Clock, ShieldCheck } from "lucide-react";
import { studentApi } from "./api";
import { useStudentResource } from "./useStudentResource";
import {
  EmptyState,
  ErrorBlock,
  LoadingBlock,
  Modal,
  StatusPill,
  primaryButtonClass,
  secondaryButtonClass,
} from "./ui";
import {
  CX,
  bookingDisplayTitle,
  bookingSecondaryLabel,
  classifyBooking,
  escrowLabel,
  formatBookingWindow,
  formatKES,
  formatShortDateEAT,
  statusLabel,
  statusTone,
} from "./format";
import RequestLessonModal from "./RequestLessonModal";
import ConfirmPayModal from "./ConfirmPayModal";
import type { BookingTab } from "./format";
import type { SessionBooking, WalletData } from "./types";

const TABS: Array<{ key: BookingTab; label: string }> = [
  { key: "upcoming", label: "Upcoming" },
  { key: "completed", label: "Completed" },
  { key: "cancelled", label: "Cancelled / Declined" },
];

export default function MyLessonsScreen() {
  const bookingsState = useStudentResource<SessionBooking[]>(
    () => studentApi.getSessionBookings(),
    [],
  );
  const walletState = useStudentResource<WalletData>(() => studentApi.getWallet(), []);

  const [tab, setTab] = useState<BookingTab>("upcoming");
  const [requestOpen, setRequestOpen] = useState(false);
  const [payingBooking, setPayingBooking] = useState<SessionBooking | null>(null);
  const [cancelTarget, setCancelTarget] = useState<SessionBooking | null>(null);
  const [cancelling, setCancelling] = useState(false);
  const [actionError, setActionError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  const bookings = useMemo(() => bookingsState.data || [], [bookingsState.data]);

  const grouped = useMemo(() => {
    const buckets: Record<BookingTab, SessionBooking[]> = {
      upcoming: [],
      completed: [],
      cancelled: [],
    };
    for (const booking of bookings) {
      buckets[classifyBooking(booking)].push(booking);
    }
    buckets.upcoming.sort(
      (a, b) => new Date(a.scheduled_start).getTime() - new Date(b.scheduled_start).getTime(),
    );
    buckets.completed.sort(
      (a, b) => new Date(b.scheduled_start).getTime() - new Date(a.scheduled_start).getTime(),
    );
    buckets.cancelled.sort(
      (a, b) => new Date(b.scheduled_start).getTime() - new Date(a.scheduled_start).getTime(),
    );
    return buckets;
  }, [bookings]);

  const activeList = grouped[tab];

  const handlePaid = (booking: SessionBooking) => {
    setPayingBooking(null);
    setNotice(`Escrow locked for ${bookingDisplayTitle(booking)}. Your lesson is confirmed.`);
    bookingsState.reload();
    walletState.reload();
  };

  const handleCancelConfirmed = async () => {
    if (!cancelTarget) return;
    setCancelling(true);
    setActionError(null);
    try {
      await studentApi.cancelBooking(cancelTarget.id);
      setNotice(
        cancelTarget.status === "confirmed"
          ? "Lesson cancelled. Any held escrow was refunded to your wallet."
          : "Lesson request cancelled.",
      );
      setCancelTarget(null);
      bookingsState.reload();
      walletState.reload();
    } catch (error: any) {
      setActionError(error?.message || "Could not cancel this lesson.");
      setCancelTarget(null);
    } finally {
      setCancelling(false);
    }
  };

  const renderCard = (booking: SessionBooking) => {
    const status = String(booking.status || "").toLowerCase();
    const title = bookingDisplayTitle(booking);
    const secondary = bookingSecondaryLabel(booking);
    const proposed = booking.proposed_start ? formatBookingWindow({
      ...booking,
      scheduled_start: booking.proposed_start,
      scheduled_end: booking.proposed_end || undefined,
    }) : null;

    return (
      <article
        key={booking.id}
        className="rounded-2xl border border-slate-100 bg-white p-4 shadow-sm transition hover:border-[#01B0F1]/30 sm:p-5"
      >
        <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2">
              <h3 className="font-lilita text-lg text-[#015575]">{title}</h3>
              <StatusPill tone={statusTone(status)}>{statusLabel(status)}</StatusPill>
              {booking.escrow_status && booking.escrow_status !== "none" && (
                <StatusPill tone="bg-[#01B0F1]/10 text-[#015575] border-[#01B0F1]/30">
                  {escrowLabel(booking.escrow_status)}
                </StatusPill>
              )}
            </div>
            {secondary && (
              <p className="mt-1 font-josefin text-xs font-semibold uppercase tracking-wide text-[#01B0F1]">
                {secondary}
              </p>
            )}
            <p className="mt-1 font-josefin text-sm text-slate-600">
              {booking.teacher_name ? `${booking.teacher_name} · ` : ""}
              {formatBookingWindow(booking)}
            </p>
            {booking.notes && (
              <p className="mt-1 font-josefin text-sm text-slate-500">Topic: {booking.notes}</p>
            )}
            {proposed && status === "pending" && (
              <p className="mt-2 rounded-lg bg-amber-50 px-3 py-2 font-josefin text-xs text-amber-800">
                Tutor suggested a new time: {proposed}
              </p>
            )}
            {booking.decline_reason && status === "declined" && (
              <p className="mt-2 rounded-lg bg-red-50 px-3 py-2 font-josefin text-xs text-red-700">
                Reason: {booking.decline_reason}
              </p>
            )}
            {booking.cost !== undefined && booking.cost !== null && (
              <p className="mt-2 font-josefin text-sm font-semibold text-[#013349]">
                {formatKES(booking.total_amount ?? booking.cost)}
              </p>
            )}
            {tab === "completed" && booking.attended !== undefined && (
              <p className="mt-1 font-josefin text-xs text-slate-500">
                {booking.attended ? "Attendance recorded" : "Attendance not recorded"}
              </p>
            )}
          </div>

          <div className="flex flex-wrap gap-2 sm:flex-col sm:items-end">
            {status === "pending" && (
              <>
                <span className="inline-flex items-center gap-1.5 rounded-lg bg-amber-50 px-3 py-1.5 font-josefin text-xs font-semibold text-amber-700">
                  <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                  Waiting for tutor
                </span>
                <button type="button" onClick={() => setCancelTarget(booking)} className={secondaryButtonClass}>
                  Cancel request
                </button>
              </>
            )}
            {status === "accepted" && (
              <>
                <button type="button" onClick={() => setPayingBooking(booking)} className={primaryButtonClass}>
                  Confirm &amp; pay
                </button>
                <button type="button" onClick={() => setCancelTarget(booking)} className={secondaryButtonClass}>
                  Cancel request
                </button>
              </>
            )}
            {status === "confirmed" && (
              <>
                <span className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-50 px-3 py-1.5 font-josefin text-xs font-semibold text-emerald-700">
                  <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
                  Escrow protected
                </span>
                {booking.live_session_id && (
                  <Link
                    href="/student-dashboard/live-class"
                    className={primaryButtonClass}
                  >
                    Join live class
                  </Link>
                )}
                <button type="button" onClick={() => setCancelTarget(booking)} className={secondaryButtonClass}>
                  Cancel lesson
                </button>
              </>
            )}
            {tab === "completed" && (
              <span className="font-josefin text-xs text-slate-500">
                {booking.scheduled_end ? formatShortDateEAT(booking.scheduled_end) : "Completed"}
              </span>
            )}
          </div>
        </div>
      </article>
    );
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-3 rounded-2xl border border-slate-100 bg-white p-5 shadow-sm sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="font-lilita text-2xl text-[#015575]">My Lessons &amp; Schedule</h2>
          <p className="mt-1 font-josefin text-sm text-slate-500">
            Request lessons from verified tutors, then confirm and pay into escrow once accepted.
          </p>
        </div>
        <button type="button" onClick={() => setRequestOpen(true)} className={primaryButtonClass}>
          <CalendarPlus className="h-4 w-4" aria-hidden="true" />
          Request new lesson
        </button>
      </div>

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
        <ErrorBlock error={bookingsState.error} onRetry={bookingsState.reload} />
      )}

      <div className="flex flex-wrap gap-2" role="tablist" aria-label="Lesson status tabs">
        {TABS.map((item) => {
          const active = tab === item.key;
          return (
            <button
              key={item.key}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setTab(item.key)}
              className={CX(
                "rounded-full px-4 py-2 font-josefin text-sm font-semibold transition focus:outline-none focus:ring-2 focus:ring-[#01B0F1]/40",
                active
                  ? "bg-[#015575] text-white"
                  : "bg-white text-slate-600 ring-1 ring-slate-200 hover:text-[#015575]",
              )}
            >
              {item.label} ({grouped[item.key].length})
            </button>
          );
        })}
      </div>

      {bookingsState.loading && !bookingsState.data ? (
        <LoadingBlock label="Loading your lessons…" />
      ) : activeList.length === 0 ? (
        <EmptyState
          title={
            tab === "upcoming"
              ? "No upcoming lessons"
              : tab === "completed"
                ? "No completed lessons yet"
                : "No cancelled or declined lessons"
          }
          description={
            tab === "upcoming"
              ? "Request a lesson from a verified tutor. You'll see pending requests and confirmed sessions here."
              : tab === "completed"
                ? "Once a lesson is marked complete it will appear here."
                : "Cancelled requests and declined lesson requests are listed here."
          }
          action={
            tab === "upcoming" ? (
              <button type="button" onClick={() => setRequestOpen(true)} className={primaryButtonClass}>
                Request a lesson
              </button>
            ) : undefined
          }
        />
      ) : (
        <div className="space-y-3">{activeList.map(renderCard)}</div>
      )}

      <RequestLessonModal
        open={requestOpen}
        onClose={() => setRequestOpen(false)}
        onCreated={() => {
          bookingsState.reload();
          setTab("upcoming");
        }}
      />

      <ConfirmPayModal
        booking={payingBooking}
        wallet={walletState.data}
        onClose={() => setPayingBooking(null)}
        onPaid={handlePaid}
      />

      <Modal
        open={Boolean(cancelTarget)}
        onClose={() => setCancelTarget(null)}
        title={cancelTarget?.status === "confirmed" ? "Cancel confirmed lesson?" : "Cancel lesson request?"}
      >
        <p className="font-josefin text-sm text-slate-600">
          {cancelTarget?.status === "confirmed"
            ? "Confirmed lessons can only be cancelled more than 30 minutes before the start time, or after the scheduled end if unattended. Any held escrow will be refunded to your wallet."
            : "This cancels your pending request. No payment is involved."}
        </p>
        <div className="mt-5 flex justify-end gap-2">
          <button
            type="button"
            onClick={() => setCancelTarget(null)}
            className={secondaryButtonClass}
            disabled={cancelling}
          >
            Keep lesson
          </button>
          <button
            type="button"
            onClick={handleCancelConfirmed}
            className="inline-flex items-center justify-center rounded-xl bg-red-600 px-4 py-2.5 font-josefin text-sm font-semibold text-white transition hover:bg-red-700 disabled:opacity-50"
            disabled={cancelling}
          >
            {cancelling ? "Cancelling…" : "Yes, cancel"}
          </button>
        </div>
      </Modal>
    </div>
  );
}
