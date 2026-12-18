"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { CheckCircle2, Clock, Info } from "lucide-react";
import { studentApi } from "./api";
import { useStudentResource } from "./useStudentResource";
import {
  FieldLabel,
  Modal,
  inputClass,
  primaryButtonClass,
  secondaryButtonClass,
} from "./ui";
import {
  bookingDisplayTitle,
  formatBookingWindow,
  formatKES,
  formatShortDateEAT,
  normalizeStringList,
} from "./format";
import type {
  CreateSessionRequestPayload,
  SessionBooking,
  SubjectOption,
  TeacherListItem,
  WalletData,
} from "./types";

interface RequestLessonModalProps {
  open: boolean;
  onClose: () => void;
  initialTeacherId?: string;
  onCreated?: (booking: SessionBooking) => void;
}

const DURATIONS = [0.5, 1, 1.5, 2, 2.5, 3, 4];

export default function RequestLessonModal({
  open,
  onClose,
  initialTeacherId,
  onCreated,
}: RequestLessonModalProps) {
  const teachersState = useStudentResource<TeacherListItem[]>(
    () => studentApi.getTeachers(),
    [],
    open,
  );
  const subjectsState = useStudentResource<SubjectOption[]>(
    () => studentApi.getSubjects(),
    [],
    open,
  );
  const walletState = useStudentResource<WalletData>(
    () => studentApi.getWallet(),
    [],
    open,
  );

  const [teacherId, setTeacherId] = useState(initialTeacherId || "");
  const [subjectId, setSubjectId] = useState("");
  const [date, setDate] = useState("");
  const [time, setTime] = useState("16:00");
  const [durationHours, setDurationHours] = useState(1);
  const [notes, setNotes] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [created, setCreated] = useState<SessionBooking | null>(null);

  useEffect(() => {
    if (open) {
      setCreated(null);
      setFormError(null);
      if (initialTeacherId) setTeacherId(initialTeacherId);
    }
  }, [open, initialTeacherId]);

  const teachers = useMemo(() => teachersState.data || [], [teachersState.data]);
  const subjects = useMemo(() => subjectsState.data || [], [subjectsState.data]);
  const selectedTeacher = useMemo(
    () => teachers.find((t) => String(t.id) === String(teacherId)) || null,
    [teachers, teacherId],
  );

  const availableSubjects = useMemo(() => {
    if (!selectedTeacher) return subjects;
    const teacherSubjectObjects = (selectedTeacher.subjects || []).filter(
      (s): s is { id: string | number; name: string } =>
        Boolean(s) && typeof s === "object" && "id" in (s as object) && "name" in (s as object),
    );
    if (teacherSubjectObjects.length > 0) {
      return teacherSubjectObjects.map((s) => ({ id: s.id, name: s.name }));
    }
    const names = normalizeStringList(selectedTeacher.subjects);
    return names.map((name) => ({ id: name, name }));
  }, [selectedTeacher, subjects]);

  const hourlyRate = Number(selectedTeacher?.hourly_rate ?? 0);
  const estimatedCost = Number.isFinite(hourlyRate) ? hourlyRate * durationHours : 0;

  const scheduledStartIso = useMemo(() => {
    if (!date || !time) return "";
    const candidate = new Date(`${date}T${time}:00+03:00`);
    if (Number.isNaN(candidate.getTime())) return "";
    return candidate.toISOString();
  }, [date, time]);

  const isFilled = Boolean(teacherId && date && time && scheduledStartIso);

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    setFormError(null);
    if (!teacherId) {
      setFormError("Select a tutor for this lesson.");
      return;
    }
    if (!scheduledStartIso) {
      setFormError("Choose a date and start time (EAT).");
      return;
    }
    if (new Date(scheduledStartIso).getTime() <= Date.now()) {
      setFormError("Choose a date and time in the future.");
      return;
    }

    const payload: CreateSessionRequestPayload = {
      teacher_id: String(teacherId),
      scheduled_start: scheduledStartIso,
      duration_hours: Number(durationHours),
      ...(subjectId ? { subject: String(subjectId) } : {}),
      ...(notes.trim() ? { notes: notes.trim() } : {}),
    };

    setSubmitting(true);
    try {
      const booking = await studentApi.createSessionRequest(payload);
      setCreated(booking);
      onCreated?.(booking);
    } catch (error: any) {
      setFormError(error?.message || "Could not send your lesson request.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={created ? "Lesson request sent" : "Request a new lesson"}
      subtitle={
        created
          ? "Your tutor will review this request before any payment is taken."
          : "No upfront payment. Your tutor reviews first, then you confirm and pay into escrow."
      }
      maxWidth="max-w-2xl"
      testId="request-lesson-modal"
    >
      {created ? (
        <div className="space-y-5">
          <div className="flex items-start gap-3 rounded-2xl border border-emerald-200 bg-emerald-50/70 p-4">
            <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-emerald-600" aria-hidden="true" />
            <div>
              <p className="font-lilita text-lg text-[#015575]">Request sent to your tutor</p>
              <p className="mt-1 font-josefin text-sm text-slate-600">
                No funds have been deducted. You&apos;ll see the request under{" "}
                <strong>Awaiting tutor review</strong> until your tutor accepts or declines it.
                Once accepted, confirm and pay to lock funds in escrow.
              </p>
            </div>
          </div>

          <dl className="grid gap-3 rounded-2xl border border-slate-100 bg-[#F5FAFF] p-4 sm:grid-cols-2">
            <div>
              <dt className="font-josefin text-[11px] uppercase tracking-wide text-slate-500">Lesson</dt>
              <dd className="font-josefin text-sm font-semibold text-[#013349]">
                {bookingDisplayTitle(created)}
              </dd>
            </div>
            <div>
              <dt className="font-josefin text-[11px] uppercase tracking-wide text-slate-500">Tutor</dt>
              <dd className="font-josefin text-sm font-semibold text-[#013349]">
                {created.teacher_name || selectedTeacher?.full_name || "Tutor"}
              </dd>
            </div>
            <div>
              <dt className="font-josefin text-[11px] uppercase tracking-wide text-slate-500">Slot</dt>
              <dd className="font-josefin text-sm font-semibold text-[#013349]">
                {formatBookingWindow(created)}
              </dd>
            </div>
            <div>
              <dt className="font-josefin text-[11px] uppercase tracking-wide text-slate-500">Estimated cost on accept</dt>
              <dd className="font-josefin text-sm font-semibold text-[#013349]">
                {formatKES(created.total_amount ?? created.cost ?? estimatedCost)}
              </dd>
            </div>
          </dl>

          <div className="flex flex-wrap gap-3">
            <Link href="/student-dashboard/lessons" onClick={onClose} className={primaryButtonClass}>
              View in My Lessons
            </Link>
            <button type="button" onClick={onClose} className={secondaryButtonClass}>
              Close
            </button>
          </div>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-5">
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <FieldLabel htmlFor="request-teacher">Tutor</FieldLabel>
              <select
                id="request-teacher"
                value={teacherId}
                onChange={(e) => {
                  setTeacherId(e.target.value);
                  setSubjectId("");
                }}
                className={inputClass}
                disabled={submitting}
              >
                <option value="">
                  {teachersState.loading ? "Loading tutors…" : "Select a verified tutor"}
                </option>
                {teachers.map((teacher) => (
                  <option key={String(teacher.id)} value={String(teacher.id)}>
                    {teacher.full_name || "Tutor"}
                    {teacher.hourly_rate ? ` — KES ${Number(teacher.hourly_rate).toLocaleString()} / hr` : ""}
                  </option>
                ))}
              </select>
              {teachersState.error != null && (
                <p className="mt-1 font-josefin text-xs text-red-600">
                  Could not load the tutor list. Please try again.
                </p>
              )}
            </div>

            <div>
              <FieldLabel htmlFor="request-subject">Subject (optional)</FieldLabel>
              <select
                id="request-subject"
                value={subjectId}
                onChange={(e) => setSubjectId(e.target.value)}
                className={inputClass}
                disabled={submitting}
              >
                <option value="">Let the tutor confirm the subject</option>
                {availableSubjects.map((subject) => (
                  <option key={String(subject.id)} value={String(subject.id)}>
                    {subject.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <FieldLabel htmlFor="request-date">Date</FieldLabel>
              <input
                id="request-date"
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className={inputClass}
                disabled={submitting}
                required
              />
            </div>

            <div>
              <FieldLabel htmlFor="request-time">Start time (EAT)</FieldLabel>
              <input
                id="request-time"
                type="time"
                value={time}
                onChange={(e) => setTime(e.target.value)}
                className={inputClass}
                disabled={submitting}
                required
              />
            </div>

            <div>
              <FieldLabel htmlFor="request-duration">Duration</FieldLabel>
              <select
                id="request-duration"
                value={durationHours}
                onChange={(e) => setDurationHours(Number(e.target.value))}
                className={inputClass}
                disabled={submitting}
              >
                {DURATIONS.map((hours) => (
                  <option key={hours} value={hours}>
                    {hours} hour{hours === 1 ? "" : "s"}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <FieldLabel htmlFor="request-notes">Lesson topic / notes (optional)</FieldLabel>
              <input
                id="request-notes"
                type="text"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="e.g. Quadratic equations, past paper practice"
                className={inputClass}
                disabled={submitting}
                maxLength={500}
              />
            </div>
          </div>

          {isFilled ? (
            <div className="space-y-3 rounded-2xl border border-[#01B0F1]/30 bg-[#01B0F1]/5 p-4">
              <p className="font-lilita text-base text-[#015575]">Request summary</p>
              <dl className="grid gap-2 font-josefin text-sm sm:grid-cols-2">
                <div className="flex justify-between gap-3 sm:block">
                  <dt className="text-slate-500">Tutor</dt>
                  <dd className="font-semibold text-[#013349]">
                    {selectedTeacher?.full_name || "Selected tutor"}
                  </dd>
                </div>
                <div className="flex justify-between gap-3 sm:block">
                  <dt className="text-slate-500">Slot</dt>
                  <dd className="font-semibold text-[#013349]">
                    {formatShortDateEAT(scheduledStartIso)} · {time} EAT · {durationHours}h
                  </dd>
                </div>
                <div className="flex justify-between gap-3 sm:block">
                  <dt className="text-slate-500">Estimated lesson cost</dt>
                  <dd className="font-semibold text-[#013349]">
                    {estimatedCost > 0 ? formatKES(estimatedCost) : "Set by tutor rate"}
                  </dd>
                </div>
                <div className="flex justify-between gap-3 sm:block">
                  <dt className="text-slate-500">Wallet available now</dt>
                  <dd className="font-semibold text-[#013349]">
                    {walletState.data
                      ? formatKES(walletState.data.available_balance ?? walletState.data.balance)
                      : "—"}
                  </dd>
                </div>
              </dl>
              <p className="flex items-start gap-2 font-josefin text-xs text-slate-600">
                <Info className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#01B0F1]" aria-hidden="true" />
                Sending this request does not deduct from your wallet. If your tutor accepts, you
                will confirm and pay the lesson cost into escrow. Cancelling or a tutor decline
                releases any escrow hold back to your wallet.
              </p>
            </div>
          ) : (
            <div className="rounded-2xl border border-dashed border-slate-200 bg-slate-50/70 p-4 font-josefin text-sm text-slate-500">
              Pick a tutor, date, and start time (EAT) to preview your request. No payment is
              taken until a tutor accepts and you confirm.
            </div>
          )}

          {formError && (
            <p role="alert" className="rounded-xl bg-red-50 px-3 py-2 font-josefin text-sm text-red-700">
              {formError}
            </p>
          )}

          <div className="flex flex-wrap items-center justify-between gap-3">
            <span className="inline-flex items-center gap-1.5 font-josefin text-xs text-slate-500">
              <Clock className="h-3.5 w-3.5" aria-hidden="true" />
              Times are in East Africa Time (EAT)
            </span>
            <div className="flex gap-2">
              <button type="button" onClick={onClose} className={secondaryButtonClass} disabled={submitting}>
                Cancel
              </button>
              <button type="submit" className={primaryButtonClass} disabled={submitting || !isFilled}>
                {submitting ? "Sending request…" : "Send lesson request"}
              </button>
            </div>
          </div>
        </form>
      )}
    </Modal>
  );
}
