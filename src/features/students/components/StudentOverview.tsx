"use client";

import React, { useCallback, useEffect, useState } from "react";
import axios from "axios";
import { CalendarDays, ChartNoAxesColumnIncreasing, Clock3, Wallet, ArrowRight, RotateCw } from "lucide-react";
import { FHOST } from "@/lib/authHelpers";
import { authStorage } from "@/lib/authStorage";

type Booking = {
  id: number | string;
  subject?: string;
  teacher_name?: string;
  scheduled_start?: string;
  scheduled_end?: string;
  session_datetime?: string;
  status?: string;
};

interface StudentOverviewProps {
  userInfo?: any;
  dashProfile?: any;
  dashWallet?: { balance: string; currency: string };
  onNavigate?: (key: string) => void;
}

const dateLabel = (value?: string) => {
  if (!value) return "Schedule not provided";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return new Intl.DateTimeFormat("en-KE", {
    weekday: "short", day: "numeric", month: "short", hour: "numeric", minute: "2-digit", timeZone: "Africa/Nairobi",
  }).format(date);
};

const StudentOverview: React.FC<StudentOverviewProps> = ({ userInfo, dashProfile, dashWallet, onNavigate }) => {
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadBookings = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const token = authStorage.getAccessToken();
      const response = await axios.get(`${FHOST}/api/student/session-bookings/`, {
        headers: token ? { Authorization: `Bearer ${token}` } : undefined,
      });
      const rows = response.data?.results ?? response.data;
      if (!Array.isArray(rows)) throw new Error("The bookings response was not a list.");
      const now = Date.now();
      setBookings(rows.filter((row: Booking) => {
        const start = row.scheduled_start || row.session_datetime;
        return start && new Date(start).getTime() >= now && !["cancelled", "canceled", "rejected"].includes(String(row.status || "").toLowerCase());
      }).sort((a: Booking, b: Booking) => new Date(a.scheduled_start || a.session_datetime || 0).getTime() - new Date(b.scheduled_start || b.session_datetime || 0).getTime()));
    } catch (cause: any) {
      setError(cause?.response?.data?.detail || cause?.message || "Could not load your upcoming lessons.");
      setBookings([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { void loadBookings(); }, [loadBookings]);

  const firstName = userInfo?.first_name || userInfo?.full_name?.split?.(" ")?.[0] || userInfo?.username || "Student";
  const grade = dashProfile?.grade_name || dashProfile?.grade || "";
  const curriculum = dashProfile?.curriculum_type || dashProfile?.curriculum || "";
  const balance = Number(dashWallet?.balance);
  const walletLabel = `${dashWallet?.currency || "KES"} ${Number.isFinite(balance) ? balance.toLocaleString("en-KE", { minimumFractionDigits: 2, maximumFractionDigits: 2 }) : "—"}`;

  const metrics = [
    { label: "UPCOMING LESSONS", value: loading ? "…" : String(bookings.length), helper: "Scheduled sessions", icon: CalendarDays },
    { label: "ATTENDANCE", value: dashProfile?.attendance_rate != null ? `${dashProfile.attendance_rate}%` : "—", helper: "View performance", icon: ChartNoAxesColumnIncreasing },
    { label: "COMPLETED HOURS", value: dashProfile?.completed_hours != null ? `${dashProfile.completed_hours} hrs` : "—", helper: "View lesson history", icon: Clock3 },
    { label: "WALLET BALANCE", value: walletLabel, helper: "Manage wallet", icon: Wallet },
  ];

  return (
    <div className="space-y-6 text-[#0B2635]">
      <section className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="text-sm font-medium text-slate-500">Student portal</p>
          <h1 className="mt-1 text-2xl font-bold tracking-tight sm:text-3xl">Welcome back, {firstName}</h1>
        </div>
        {(grade || curriculum) && <span className="rounded-full bg-sky-100 px-4 py-2 text-sm font-semibold text-[#015575]">{[curriculum, grade].filter(Boolean).join(" · ")}</span>}
      </section>

      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {metrics.map(({ label, value, helper, icon: Icon }, index) => (
          <button key={label} type="button" onClick={() => onNavigate?.(["lessons", "performance", "lessons", "mywallet"][index])} className="rounded-lg border border-slate-200 bg-white p-5 text-left shadow-sm transition hover:border-sky-300 hover:shadow-md">
            <div className="flex items-start justify-between gap-3"><div><p className="text-xs font-semibold tracking-wide text-slate-500">{label}</p><p className="mt-2 text-2xl font-bold text-[#092A3A]">{value}</p><p className="mt-1 text-xs text-slate-500">{helper}</p></div><span className="rounded-lg bg-sky-50 p-3 text-[#006082]"><Icon size={20} /></span></div>
          </button>
        ))}
      </section>

      <section className="rounded-lg border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
        <div className="mb-5 flex items-center justify-between gap-4">
          <div><h2 className="text-xl font-bold">Upcoming schedule</h2><p className="mt-1 text-sm text-slate-500">Your scheduled tutoring sessions</p></div>
          <button type="button" onClick={() => onNavigate?.("lessons")} className="inline-flex items-center gap-1 text-sm font-semibold text-[#006082] hover:underline">View all <ArrowRight size={16} /></button>
        </div>
        {loading ? <div className="space-y-3" aria-label="Loading upcoming lessons">{[0, 1, 2].map((row) => <div key={row} className="h-20 animate-pulse rounded-lg bg-slate-100" />)}</div> : error ? (
          <div role="alert" className="rounded-lg bg-rose-50 p-4 text-sm text-rose-700"><p>{error}</p><button type="button" onClick={() => void loadBookings()} className="mt-3 inline-flex items-center gap-2 font-semibold"><RotateCw size={15} />Try again</button></div>
        ) : bookings.length === 0 ? <p className="rounded-lg bg-slate-50 px-4 py-8 text-center text-sm text-slate-500">No upcoming lessons are scheduled.</p> : (
          <div className="space-y-3">{bookings.slice(0, 4).map((booking) => <article key={booking.id} className="flex flex-wrap items-center justify-between gap-4 rounded-lg border border-slate-200 bg-[#F3F9FC] p-4">
            <div className="min-w-0"><p className="truncate font-semibold">{booking.subject || "Lesson"}</p><p className="mt-1 text-sm text-slate-600">{booking.teacher_name || "Tutor"}</p><p className="mt-1 text-xs text-slate-500">{dateLabel(booking.scheduled_start || booking.session_datetime)}{booking.status ? ` · ${booking.status}` : ""}</p></div>
            <button type="button" onClick={() => onNavigate?.("lessons")} className="rounded-md bg-[#015575] px-4 py-2 text-sm font-semibold text-white hover:bg-[#006f91]">Open lesson</button>
          </article>)}</div>
        )}
      </section>

      <div className="grid gap-4 sm:grid-cols-2">
        <button type="button" onClick={() => onNavigate?.("teachers")} className="flex items-center justify-between rounded-lg bg-[#015575] p-5 text-left text-white hover:bg-[#006f91]"><span><span className="block font-bold">Find a tutor</span><span className="mt-1 block text-sm text-white/80">Browse available teachers</span></span><ArrowRight /></button>
        <button type="button" onClick={() => onNavigate?.("mywallet")} className="flex items-center justify-between rounded-lg border border-slate-200 bg-white p-5 text-left hover:border-sky-300"><span><span className="block font-bold">Wallet</span><span className="mt-1 block text-sm text-slate-500">Balance: {walletLabel}</span></span><ArrowRight className="text-[#015575]" /></button>
      </div>
    </div>
  );
};

export default StudentOverview;
