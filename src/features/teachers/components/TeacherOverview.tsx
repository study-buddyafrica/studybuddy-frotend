"use client";

import React, { useCallback, useEffect, useState } from "react";
import axios from "axios";
import { CalendarDays, Users, Wallet, LockKeyhole, Video, ArrowRight, RotateCw, Clock3 } from "lucide-react";
import { FHOST } from "@/lib/authHelpers";
import { authStorage } from "@/lib/authStorage";
import { formatEATDateTime } from "@/utils/dateUtils";

type Booking = Record<string, any>;
type Lead = Record<string, any>;

interface TeacherOverviewProps {
  userInfo?: any;
  dashProfile?: any;
  dashWallet?: { balance?: string; currency?: string; held_in_escrow?: string } | null;
  onNavigate?: (key: string) => void;
}

const unwrapList = (payload: any): any[] => {
  const list = payload?.results ?? payload?.bookings ?? payload?.leads ?? payload;
  return Array.isArray(list) ? list : [];
};

const getStart = (booking: Booking) => booking.scheduled_start || booking.scheduled_date || booking.session_datetime || booking.started_at;
const getStudent = (booking: Booking) => booking.student_name || booking.student?.full_name || booking.student?.name || booking.student?.username || "Student";
const getSubject = (booking: Booking) => booking.subject?.name || booking.subject || booking.course_title || booking.course?.title || "Class";
const getLeadStudent = (lead: Lead) => lead.student_name || lead.student?.full_name || lead.student_profile?.full_name || lead.student_profile?.name || lead.student_profile || "Student lead";
const getLeadCourse = (lead: Lead) => lead.course_title || lead.course?.title || lead.course?.name || (typeof lead.course === "string" ? lead.course : "Course details unavailable");
const formatMoney = (value: unknown, currency: string) => {
  if (value == null || value === "") return "—";
  const amount = Number(value);
  return Number.isFinite(amount) ? `${currency} ${amount.toLocaleString("en-KE", { maximumFractionDigits: 0 })}` : "—";
};

const TeacherOverview: React.FC<TeacherOverviewProps> = ({ userInfo, dashProfile, dashWallet, onNavigate }) => {
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [leads, setLeads] = useState<Lead[]>([]);
  const [bookingsLoading, setBookingsLoading] = useState(true);
  const [leadsLoading, setLeadsLoading] = useState(true);
  const [bookingsError, setBookingsError] = useState("");
  const [leadsError, setLeadsError] = useState("");

  const loadBookings = useCallback(async () => {
    setBookingsLoading(true);
    setBookingsError("");
    try {
      const token = authStorage.getAccessToken();
      if (!token) throw new Error("Your session has expired. Sign in again to view classes.");
      const response = await axios.get(`${FHOST}/api/booked-sessions/`, { headers: { Authorization: `Bearer ${token}` } });
      setBookings(unwrapList(response.data));
    } catch (error: any) {
      setBookings([]);
      setBookingsError(error?.response?.data?.detail || error?.message || "Could not load your class schedule.");
    } finally {
      setBookingsLoading(false);
    }
  }, []);

  const loadLeads = useCallback(async () => {
    setLeadsLoading(true);
    setLeadsError("");
    try {
      const token = authStorage.getAccessToken();
      if (!token) throw new Error("Your session has expired. Sign in again to view student leads.");
      const response = await axios.get(`${FHOST}/api/student-leads/`, { headers: { Authorization: `Bearer ${token}` }, params: { limit: 10 } });
      setLeads(unwrapList(response.data).filter((lead: Lead) => lead.is_a_lead !== false));
    } catch (error: any) {
      setLeads([]);
      setLeadsError(error?.response?.data?.detail || error?.message || "Could not load student leads.");
    } finally {
      setLeadsLoading(false);
    }
  }, []);

  useEffect(() => { void loadBookings(); void loadLeads(); }, [loadBookings, loadLeads]);

  const firstName = userInfo?.first_name || userInfo?.full_name?.split?.(" ")?.[0] || userInfo?.username || "Teacher";
  const now = Date.now();
  const upcoming = bookings.filter((booking) => {
    const status = String(booking.status || "").toLowerCase();
    const start = getStart(booking);
    return booking.attended !== true && !["cancelled", "canceled", "rejected", "completed", "ended"].includes(status) && (!start || new Date(start).getTime() >= now);
  }).sort((a, b) => new Date(getStart(a) || 0).getTime() - new Date(getStart(b) || 0).getTime());
  const eatDate = new Intl.DateTimeFormat("en-CA", { timeZone: "Africa/Nairobi", year: "numeric", month: "2-digit", day: "2-digit" }).format(new Date());
  const todaySessions = upcoming.filter((booking) => {
    const start = getStart(booking);
    if (!start) return false;
    return new Intl.DateTimeFormat("en-CA", { timeZone: "Africa/Nairobi", year: "numeric", month: "2-digit", day: "2-digit" }).format(new Date(start)) === eatDate;
  });
  const studentIds = new Set(upcoming.map((booking) => booking.student_id || booking.student?.id || booking.student_profile || (typeof booking.student === "string" ? booking.student : null)).filter(Boolean).map(String));
  const currency = dashWallet?.currency || "KES";
  const rawBalance = dashWallet?.balance;
  const balance = formatMoney(rawBalance, currency);
  const escrow = formatMoney(dashWallet?.held_in_escrow, currency);
  const subjects = dashProfile?.subjects || dashProfile?.curriculums_taught || userInfo?.subjects || [];
  const subjectNames = (Array.isArray(subjects) ? subjects : [subjects]).map((subject: any) => typeof subject === "string" ? subject : subject?.name || subject?.subject).filter(Boolean);

  return (
    <div className="space-y-6 text-[#0B2635]">
      <section className="flex flex-wrap items-center justify-between gap-3">
        <div><p className="text-sm text-slate-500">Educator portal</p><h1 className="mt-1 text-2xl font-bold sm:text-3xl">Welcome, {firstName}</h1></div>
      </section>

      <section className="flex flex-wrap items-center justify-between gap-5 rounded-lg bg-[#00506B] p-6 text-white shadow-sm sm:p-8">
        <div><p className="mb-2 inline-flex items-center gap-2 rounded-full bg-white/15 px-3 py-1 text-xs"><span className="h-2 w-2 rounded-full bg-sky-300" />{upcoming[0] ? "Next session on your schedule" : "Your teaching overview"}</p><h2 className="text-2xl font-bold sm:text-3xl">Good day, {firstName}!</h2><p className="mt-2 text-sm text-sky-100">{upcoming[0] ? `Next class with ${getStudent(upcoming[0])} · ${getSubject(upcoming[0])} · ${getStart(upcoming[0]) ? formatEATDateTime(getStart(upcoming[0])) : "Time not provided"}` : "Your upcoming classes will appear here when scheduled."}</p></div>
        <button type="button" onClick={() => onNavigate?.("live")} className="inline-flex items-center gap-2 rounded-md bg-[#19B7EF] px-5 py-3 text-sm font-bold text-[#062B3A] hover:bg-sky-300"><Video size={18} />Open Live Class Host</button>
      </section>

      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {[
          { label: "TODAY'S CLASSES", value: bookingsLoading || bookingsError ? "—" : String(todaySessions.length), helper: bookingsError ? "Schedule unavailable" : "Scheduled sessions", icon: CalendarDays },
          { label: "ACTIVE STUDENTS", value: bookingsLoading || bookingsError ? "—" : String(studentIds.size), helper: "Based on booked sessions", icon: Users },
          { label: "AVAILABLE PAYOUT", value: balance, helper: "Current wallet balance", icon: Wallet },
          { label: "HELD IN ESCROW", value: escrow, helper: escrow === "—" ? "Not available from wallet data" : "Reported wallet amount", icon: LockKeyhole },
        ].map(({ label, value, helper, icon: Icon }) => <article key={label} className="rounded-lg border border-slate-200 bg-white p-5 shadow-sm"><div className="flex items-start justify-between gap-3"><div><p className="text-xs font-semibold tracking-wide text-slate-500">{label}</p><p className="mt-3 text-2xl font-bold">{value}</p><p className="mt-1 text-xs text-slate-500">{helper}</p></div><span className="rounded-lg bg-sky-50 p-3 text-[#006082]"><Icon size={20} /></span></div></article>)}
      </section>

      <div className="grid gap-5 xl:grid-cols-[1.45fr_.8fr]">
        <section className="rounded-lg border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
          <div className="mb-5 flex items-center justify-between gap-3"><div><h2 className="text-lg font-bold">Today&apos;s Teaching Schedule</h2><p className="mt-1 text-sm text-slate-500">Times shown in East Africa Time (EAT)</p></div><button type="button" onClick={() => onNavigate?.("schedule")} className="inline-flex items-center gap-1 text-sm font-semibold text-[#006082]">View full schedule <ArrowRight size={16} /></button></div>
          {bookingsLoading ? <div className="space-y-3">{[0, 1, 2].map((key) => <div key={key} className="h-20 animate-pulse rounded-lg bg-slate-100" />)}</div> : bookingsError ? <div role="alert" className="rounded-lg bg-rose-50 p-4 text-sm text-rose-700">{bookingsError}<button type="button" onClick={() => void loadBookings()} className="ml-2 inline-flex items-center gap-1 font-semibold underline"><RotateCw size={14} />Retry</button></div> : todaySessions.length === 0 ? <p className="rounded-lg bg-slate-50 p-8 text-center text-sm text-slate-500">No classes are scheduled for today.</p> : <div className="space-y-3">{todaySessions.slice(0, 4).map((booking) => <article key={booking.id} className="flex flex-wrap items-center justify-between gap-4 rounded-lg border border-slate-200 bg-sky-50 p-4"><div className="min-w-0"><div className="flex flex-wrap items-center gap-2"><p className="font-semibold">{getStudent(booking)}</p>{booking.status && <span className="rounded-full bg-white px-2 py-1 text-[11px] text-[#015575]">{booking.status}</span>}</div><p className="mt-1 truncate text-sm text-slate-600">{getSubject(booking)}</p><p className="mt-1 flex items-center gap-1 text-xs text-slate-500"><Clock3 size={13} />{getStart(booking) ? formatEATDateTime(getStart(booking)) : "Time not provided"}</p></div><button type="button" onClick={() => onNavigate?.("live")} className="rounded-md bg-[#006082] px-4 py-2 text-sm font-semibold text-white hover:bg-[#007398]">Launch room</button></article>)}</div>}
        </section>

        <section className="rounded-lg border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
          <div className="mb-4 flex items-center justify-between gap-3"><div><h2 className="text-lg font-bold">Student Leads</h2><p className="mt-1 text-sm text-slate-500">Active leads from your account</p></div><button type="button" onClick={() => onNavigate?.("leads")} className="text-sm font-semibold text-[#006082]">View all <ArrowRight className="inline" size={16} /></button></div>
          {leadsLoading ? <div className="space-y-3">{[0, 1].map((key) => <div key={key} className="h-16 animate-pulse rounded-lg bg-slate-100" />)}</div> : leadsError ? <div role="alert" className="rounded-lg bg-rose-50 p-4 text-sm text-rose-700">{leadsError}<button type="button" onClick={() => void loadLeads()} className="ml-2 font-semibold underline">Retry</button></div> : leads.length === 0 ? <p className="rounded-lg bg-slate-50 p-6 text-center text-sm text-slate-500">No active student leads.</p> : <div className="space-y-3">{leads.slice(0, 3).map((lead) => <article key={lead.id} className="rounded-lg bg-sky-50 p-4"><p className="font-semibold">{getLeadStudent(lead)}</p><p className="mt-1 text-sm text-slate-600">{getLeadCourse(lead)}</p></article>)}</div>}
        </section>
      </div>

      <div className="grid gap-4 sm:grid-cols-2"><button type="button" onClick={() => onNavigate?.("schedule")} className="flex items-center justify-between rounded-lg bg-[#006082] p-5 text-left text-white hover:bg-[#007398]"><span><strong className="block">Manage classes &amp; availability</strong><span className="mt-1 block text-sm text-white/80">Update your teaching schedule</span></span><ArrowRight /></button><button type="button" onClick={() => onNavigate?.("wallet")} className="flex items-center justify-between rounded-lg border border-slate-200 bg-white p-5 text-left hover:border-sky-300"><span><strong className="block">Wallet &amp; escrow</strong><span className="mt-1 block text-sm text-slate-500">Balance: {balance}</span></span><ArrowRight className="text-[#015575]" /></button></div>

      {subjectNames.length > 0 && <p className="text-xs text-slate-500">Teaching: {subjectNames.join(" · ")}</p>}
    </div>
  );
};

export default TeacherOverview;
