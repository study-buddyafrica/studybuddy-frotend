"use client";

import React, { useEffect, useState } from "react";
import { AlertCircle, CalendarClock, CheckCircle2, Info, XCircle } from "lucide-react";
import { Modal, FieldLabel, inputClass, primaryButtonClass, secondaryButtonClass } from "@/features/students/workspace/ui";
import { teacherApi } from "./api";
import { isTeacherReviewActionAllowed } from "@/components/conferencing/classroomLayout";
import {
  bookingAmount,
  bookingDisplayTitle,
  bookingSecondaryLabel,
  formatBookingWindow,
  formatKES,
  splitSeventyThirty,
  teacherStatusLabel,
} from "./format";
import type { SessionBooking } from "./types";

interface ReviewRequestModalProps {
  booking: SessionBooking | null;
  onClose: () => void;
  onReviewed: (booking: SessionBooking, action: "accept" | "decline" | "suggest_time") => void;
}

type Panel = "none" | "decline" | "suggest";

export default function ReviewRequestModal({
  booking,
  onClose,
  onReviewed,
}: ReviewRequestModalProps) {
  const [panel, setPanel] = useState<Panel>("none");
  const [reason, setReason] = useState("");
  const [date, setDate] = useState("");
  const [startTime, setStartTime] = useState("16:00");
  const [endTime, setEndTime] = useState("17:00");
  const [submitting, setSubmitting] = useState<"accept" | "decline" | "suggest_time" | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (booking) {
      setPanel("none");
      setReason(booking.decline_reason || "");
      setError(null);
    }
  }, [booking]);

  if (!booking) return null;

  const status = String(booking.status || "").toLowerCase();
  const amount = bookingAmount(booking);
  const split = splitSeventyThirty(amount);
  const isPending = status === "pending";

  const submit = async (action: "accept" | "decline" | "suggest_time") => {
    setError(null);
    const payload: { action: typeof action; reason?: string; proposed_start?: string; proposed_end?: string } = {
      action,
    };

    if (action === "decline") {
      payload.reason = reason.trim() || undefined;
    }
    if (action === "suggest_time") {
      if (!date || !startTime || !endTime) {
        setError("Choose a date, start time, and end time (EAT).");
        return;
      }
      const startIso = new Date(`${date}T${startTime}:00+03:00`).toISOString();
      const endIso = new Date(`${date}T${endTime}:00+03:00`).toISOString();
      if (new Date(endIso).getTime() <= new Date(startIso).getTime()) {
        setError("End time must be after start time.");
        return;
      }
      payload.proposed_start = startIso;
      payload.proposed_end = endIso;
      if (reason.trim()) payload.reason = reason.trim();
    }

    setSubmitting(action);
    try {
      const updated = await teacherApi.reviewBooking(booking.id, payload);
      onReviewed(updated, action);
    } catch (err: any) {
      setError(err?.message || "Could not submit your review.");
    } finally {
      setSubmitting(null);
    }
  };

  return (
    <Modal
      open={Boolean(booking)}
      onClose={onClose}
      title="Review Student Session Request"
      subtitle="Request-only flow: the student is not charged until they confirm and pay into escrow."
      maxWidth="max-w-2xl"
      testId="review-request-modal"
    >
      <div className="space-y-4">
        <div className="rounded-2xl border border-slate-100 bg-[#F5FAFF] p-4">
          <div className="flex flex-wrap items-center gap-2">
            <span className="rounded-full bg-[#01B0F1]/15 px-2.5 py-0.5 font-josefin text-[11px] font-semibold uppercase tracking-wide text-[#015575]">
              {teacherStatusLabel(status)}
            </span>
            {booking.escrow_status && booking.escrow_status !== "none" && (
              <span className="rounded-full bg-white px-2.5 py-0.5 font-josefin text-[11px] font-semibold text-slate-600 ring-1 ring-slate-200">
                {booking.escrow_status === "held" ? "Escrow funded" : `Escrow: ${booking.escrow_status}`}
              </span>
            )}
          </div>

          <p className="mt-3 font-lilita text-lg text-[#015575]">
            {booking.student_name || "Student"}
          </p>
          <p className="font-josefin text-sm text-slate-500">
            {bookingSecondaryLabel(booking) || "Lesson request"}
          </p>

          <dl className="mt-4 space-y-3 font-josefin text-sm">
            <div className="flex items-start gap-2">
              <CalendarClock className="mt-0.5 h-4 w-4 shrink-0 text-[#01B0F1]" aria-hidden="true" />
              <div>
                <dt className="text-[11px] uppercase tracking-wide text-slate-500">Requested EAT slot</dt>
                <dd className="font-semibold text-[#013349]">{formatBookingWindow(booking)}</dd>
              </div>
            </div>
            <div>
              <dt className="text-[11px] uppercase tracking-wide text-slate-500">Subject &amp; topic</dt>
              <dd className="font-semibold text-[#013349]">{bookingDisplayTitle(booking)}</dd>
            </div>
            {booking.notes && (
              <div>
                <dt className="text-[11px] uppercase tracking-wide text-slate-500">Student note</dt>
                <dd className="whitespace-pre-line text-slate-700">{booking.notes}</dd>
              </div>
            )}
            {booking.proposed_start && status === "pending" && (
              <div className="rounded-lg bg-amber-50 px-3 py-2 text-xs text-amber-800">
                Previously suggested slot: {formatBookingWindow({
                  ...booking,
                  scheduled_start: booking.proposed_start,
                  scheduled_end: booking.proposed_end || undefined,
                })}
              </div>
            )}
          </dl>
        </div>

        <div className="rounded-2xl border border-[#01B0F1]/30 bg-[#01B0F1]/5 p-4 font-josefin text-sm">
          <p className="font-semibold text-[#015575]">Lesson fee breakdown (estimate)</p>
          <div className="mt-2 space-y-1 text-slate-700">
            <div className="flex justify-between gap-3">
              <span>Lesson cost</span>
              <span className="font-semibold">{formatKES(amount)}</span>
            </div>
            <div className="flex justify-between gap-3">
              <span>Your educator share (70%)</span>
              <span className="font-semibold">{formatKES(split.educator)}</span>
            </div>
            <div className="flex justify-between gap-3">
              <span>Platform fee (30%)</span>
              <span className="font-semibold">{formatKES(split.platform)}</span>
            </div>
          </div>

          {isPending ? (
            <p className="mt-3 flex items-start gap-2 text-xs text-slate-600">
              <Info className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#01B0F1]" aria-hidden="true" />
              <span>
                No escrow is held for this request yet. Accepting moves it to{" "}
                <strong>accepted</strong>; the student must then confirm and pay the lesson cost into
                escrow. Escrow funds release after completion subject to the ≥80% attendance rule.
              </span>
            </p>
          ) : (
            <p className="mt-3 flex items-start gap-2 text-xs text-slate-600">
              <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#01B0F1]" aria-hidden="true" />
              <span>
                This request is currently <strong>{teacherStatusLabel(status)}</strong>. Review actions
                below are only applied where the backend permits this status.
              </span>
            </p>
          )}
        </div>

        {panel === "decline" && (
          <div>
            <FieldLabel htmlFor="decline-reason">Reason for declining (optional)</FieldLabel>
            <textarea
              id="decline-reason"
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              rows={2}
              className={inputClass}
              placeholder="e.g. I am unavailable at this time"
              disabled={Boolean(submitting)}
              maxLength={500}
            />
          </div>
        )}

        {panel === "suggest" && (
          <div className="grid gap-3 sm:grid-cols-3">
            <div>
              <FieldLabel htmlFor="suggest-date">New date</FieldLabel>
              <input
                id="suggest-date"
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className={inputClass}
                disabled={Boolean(submitting)}
              />
            </div>
            <div>
              <FieldLabel htmlFor="suggest-start">Start (EAT)</FieldLabel>
              <input
                id="suggest-start"
                type="time"
                value={startTime}
                onChange={(e) => setStartTime(e.target.value)}
                className={inputClass}
                disabled={Boolean(submitting)}
              />
            </div>
            <div>
              <FieldLabel htmlFor="suggest-end">End (EAT)</FieldLabel>
              <input
                id="suggest-end"
                type="time"
                value={endTime}
                onChange={(e) => setEndTime(e.target.value)}
                className={inputClass}
                disabled={Boolean(submitting)}
              />
            </div>
            <p className="font-josefin text-xs text-slate-500 sm:col-span-3">
              The request stays pending with your proposed time; the student reviews it and decides
              whether to proceed.
            </p>
          </div>
        )}

        {error && (
          <p role="alert" className="rounded-xl bg-red-50 px-3 py-2 font-josefin text-sm text-red-700">
            {error}
          </p>
        )}

        <div className="flex flex-wrap items-center justify-end gap-2">
          <button type="button" onClick={onClose} className={secondaryButtonClass} disabled={Boolean(submitting)}>
            Close
          </button>
          {panel !== "none" ? (
            <>
              <button
                type="button"
                onClick={() => setPanel("none")}
                className={secondaryButtonClass}
                disabled={Boolean(submitting)}
              >
                Back
              </button>
              <button
                type="button"
                onClick={() => submit(panel === "suggest" ? "suggest_time" : "decline")}
                className={primaryButtonClass}
                disabled={
                  Boolean(submitting) ||
                  !isTeacherReviewActionAllowed(
                    status,
                    panel === "suggest" ? "suggest_time" : "decline",
                  )
                }
              >
                {submitting ? "Submitting…" : panel === "decline" ? "Confirm decline" : "Send new time"}
              </button>
            </>
          ) : (
            <>
              <button
                type="button"
                onClick={() => setPanel("decline")}
                className="inline-flex items-center justify-center gap-2 rounded-xl border border-red-200 bg-white px-4 py-2.5 font-josefin text-sm font-semibold text-red-600 transition hover:bg-red-50 disabled:opacity-50"
                disabled={
                  Boolean(submitting) ||
                  !isTeacherReviewActionAllowed(status, "decline")
                }
              >
                <XCircle className="h-4 w-4" aria-hidden="true" />
                Decline
              </button>
              <button
                type="button"
                onClick={() => setPanel("suggest")}
                className={secondaryButtonClass}
                disabled={
                  Boolean(submitting) ||
                  !isTeacherReviewActionAllowed(status, "suggest_time")
                }
              >
                Suggest New Time
              </button>
              <button
                type="button"
                onClick={() => submit("accept")}
                className={primaryButtonClass}
                disabled={
                  Boolean(submitting) ||
                  !isTeacherReviewActionAllowed(status, "accept")
                }
              >
                <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                {submitting === "accept" ? "Accepting…" : "Accept Booking"}
              </button>
            </>
          )}
        </div>
      </div>
    </Modal>
  );
}
