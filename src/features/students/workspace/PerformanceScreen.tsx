"use client";

import React from "react";
import { BookOpenCheck, Clock, Star, TrendingUp } from "lucide-react";
import { studentApi } from "./api";
import { useStudentResource } from "./useStudentResource";
import { useStudentWorkspace } from "./StudentShell";
import { EmptyState, ErrorBlock, LoadingBlock, StatusPill } from "./ui";
import { formatBookingWindow, formatShortDateEAT } from "./format";
import type {
  CompletedLessonsResponse,
  StudentPerformance,
} from "./types";

export default function PerformanceScreen() {
  const { me, meLoading, meError, reloadMe } = useStudentWorkspace();
  const studentId = me?.profile?.id || "";

  const performanceState = useStudentResource<StudentPerformance>(
    () => studentApi.getPerformance(studentId),
    [studentId],
    Boolean(studentId),
  );
  const completedState = useStudentResource<CompletedLessonsResponse>(
    () => studentApi.getCompletedLessons(studentId),
    [studentId],
    Boolean(studentId),
  );

  const performance = performanceState.data;
  const completedLessons = completedState.data?.completed_lessons ?? [];
  const subjectPerformance = performance?.subject_performance ?? [];
  const maxSubjectCount = Math.max(1, ...subjectPerformance.map((s) => s.completed_lessons || 0));
  const avgRating = Number(performance?.avg_teacher_rating ?? 0);

  if (meError != null) {
    return <ErrorBlock error={meError} onRetry={reloadMe} title="We couldn’t load your student profile" />;
  }
  if (meLoading && !me) {
    return <LoadingBlock label="Loading your performance…" />;
  }

  const kpis = [
    {
      label: "Lessons Completed",
      value: performanceState.loading && !performance ? "—" : String(performance?.lessons_completed ?? 0),
      icon: BookOpenCheck,
    },
    {
      label: "Total Study Time",
      value:
        performanceState.loading && !performance
          ? "—"
          : `${performance?.total_study_time_hours ?? 0} hrs`,
      icon: Clock,
    },
    {
      label: "Avg Tutor Rating Given",
      value:
        performanceState.loading && !performance
          ? "—"
          : avgRating > 0
            ? avgRating.toFixed(2)
            : "No ratings yet",
      icon: Star,
    },
    {
      label: "Subjects Studied",
      value:
        performanceState.loading && !performance
          ? "—"
          : String(subjectPerformance.length),
      icon: TrendingUp,
    },
  ];

  return (
    <div className="space-y-5">
      <section className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm">
        <h2 className="font-lilita text-2xl text-[#015575]">Performance &amp; Attendance</h2>
        <p className="mt-1 font-josefin text-sm text-slate-500">
          Live data from your completed lessons and the ratings you give tutors.
        </p>
      </section>

      {(performanceState.error != null || completedState.error != null) && (
        <ErrorBlock
          error={performanceState.error ?? completedState.error}
          onRetry={() => {
            performanceState.reload();
            completedState.reload();
          }}
          title="We couldn’t load performance data"
        />
      )}

      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {kpis.map((kpi) => {
          const Icon = kpi.icon;
          return (
            <div key={kpi.label} className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="font-josefin text-[11px] font-semibold uppercase tracking-wide text-slate-500">
                    {kpi.label}
                  </p>
                  <p className="mt-1 font-lilita text-2xl text-[#015575]">{kpi.value}</p>
                </div>
                <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#01B0F1]/10 text-[#015575]">
                  <Icon className="h-5 w-5" aria-hidden="true" />
                </span>
              </div>
            </div>
          );
        })}
      </section>

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
        <section className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm">
          <h3 className="font-lilita text-xl text-[#015575]">Subject Mastery</h3>
          <p className="font-josefin text-xs text-slate-500">
            Completed lessons grouped by subject
          </p>
          {performanceState.loading && !performance ? (
            <div className="mt-4">
              <LoadingBlock label="Loading subject breakdown…" />
            </div>
          ) : subjectPerformance.length === 0 ? (
            <p className="mt-4 font-josefin text-sm text-slate-500">
              No completed lessons yet. Subject mastery appears once you complete a session.
            </p>
          ) : (
            <ul className="mt-4 space-y-4">
              {subjectPerformance.map((row) => (
                <li key={row.subject}>
                  <div className="mb-1 flex items-center justify-between font-josefin text-sm">
                    <span className="font-semibold text-[#013349]">{row.subject}</span>
                    <span className="text-slate-500">
                      {row.completed_lessons} completed
                    </span>
                  </div>
                  <div className="h-2 w-full overflow-hidden rounded-full bg-slate-100">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-[#015575] to-[#01B0F1]"
                      style={{
                        width: `${Math.max(8, (row.completed_lessons / maxSubjectCount) * 100)}%`,
                      }}
                    />
                  </div>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm">
          <h3 className="font-lilita text-xl text-[#015575]">Attendance</h3>
          <p className="font-josefin text-xs text-slate-500">
            Per-session attendance percentage
          </p>
          <div className="mt-4 rounded-xl border border-dashed border-amber-200 bg-amber-50/60 p-4 font-josefin text-sm text-amber-900">
            Attendance percentage is not recorded as a persistent metric yet. Live classroom
            attendance is tracked ephemerally during a session and released through the
            completion flow; an 80% attendance threshold decides escrow release. A historical
            attendance rate will appear here once the backend persists it.
          </div>
        </section>
      </div>

      <section className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm">
        <h3 className="font-lilita text-xl text-[#015575]">Completed Lessons</h3>
        <p className="font-josefin text-xs text-slate-500">
          From GET /lessons/api/completed-lessons/&lt;student_id&gt;/
        </p>

        {completedState.loading && !completedState.data ? (
          <div className="mt-4">
            <LoadingBlock label="Loading completed lessons…" />
          </div>
        ) : completedLessons.length === 0 ? (
          <div className="mt-4">
            <EmptyState
              title="No completed lessons yet"
              description="Completed sessions with their tutor, subject, and duration will be listed here."
            />
          </div>
        ) : (
          <div className="mt-4 overflow-x-auto">
            <table className="w-full min-w-[640px] text-left font-josefin text-sm">
              <thead>
                <tr className="border-b border-slate-100 text-[11px] uppercase tracking-wide text-slate-400">
                  <th className="py-2 pr-3 font-semibold">Course / Subject</th>
                  <th className="py-2 pr-3 font-semibold">Tutor</th>
                  <th className="py-2 pr-3 font-semibold">Scheduled</th>
                  <th className="py-2 pr-3 font-semibold">Duration</th>
                  <th className="py-2 font-semibold">Status</th>
                </tr>
              </thead>
              <tbody>
                {completedLessons.map((lesson) => (
                  <tr key={lesson.id} className="border-b border-slate-50 last:border-0">
                    <td className="py-2.5 pr-3">
                      <p className="font-semibold text-[#013349]">{lesson.course || "Lesson"}</p>
                      {lesson.subject && (
                        <p className="text-xs text-slate-500">{lesson.subject}</p>
                      )}
                    </td>
                    <td className="py-2.5 pr-3 text-slate-600">{lesson.teacher || "—"}</td>
                    <td className="py-2.5 pr-3 text-slate-500">
                      {lesson.scheduled_start
                        ? formatBookingWindow({
                            id: lesson.id,
                            status: lesson.status || "completed",
                            scheduled_start: lesson.scheduled_start,
                            scheduled_end: lesson.scheduled_end,
                          })
                        : formatShortDateEAT(lesson.scheduled_start)}
                    </td>
                    <td className="py-2.5 pr-3 text-slate-600">
                      {lesson.duration_hours !== undefined ? `${lesson.duration_hours} hrs` : "—"}
                    </td>
                    <td className="py-2.5">
                      <StatusPill tone="bg-emerald-50 text-emerald-700 border-emerald-200">
                        {lesson.status || "completed"}
                      </StatusPill>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
