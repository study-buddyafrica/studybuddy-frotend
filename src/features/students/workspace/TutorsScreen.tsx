"use client";

import React, { useMemo, useState } from "react";
import { Search, Star, UserCheck } from "lucide-react";
import { studentApi } from "./api";
import { useStudentResource } from "./useStudentResource";
import { Avatar, EmptyState, ErrorBlock, LoadingBlock, StatusPill } from "./ui";
import { CX, formatKESCompact, normalizeStringList, teacherSubjects } from "./format";
import RequestLessonModal from "./RequestLessonModal";
import type { TeacherListItem } from "./types";

export default function TutorsScreen() {
  const teachersState = useStudentResource<TeacherListItem[]>(
    () => studentApi.getTeachers(),
    [],
  );
  const [query, setQuery] = useState("");
  const [maxRate, setMaxRate] = useState("");
  const [subjectFilter, setSubjectFilter] = useState("");
  const [selectedTeacherId, setSelectedTeacherId] = useState<string | undefined>(undefined);
  const [modalOpen, setModalOpen] = useState(false);

  const teachers = useMemo(() => teachersState.data || [], [teachersState.data]);

  const subjectOptions = useMemo(() => {
    const set = new Set<string>();
    teachers.forEach((teacher) => {
      teacherSubjects(teacher.subjects).forEach((name) => set.add(name));
    });
    return Array.from(set).sort((a, b) => a.localeCompare(b));
  }, [teachers]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    const max = maxRate ? Number(maxRate) : null;
    return teachers.filter((teacher) => {
      const subjects = teacherSubjects(teacher.subjects);
      if (q) {
        const haystack = [teacher.full_name || "", teacher.bio || "", ...subjects]
          .join(" ")
          .toLowerCase();
        if (!haystack.includes(q)) return false;
      }
      if (subjectFilter && !subjects.some((s) => s.toLowerCase() === subjectFilter.toLowerCase())) {
        return false;
      }
      if (max !== null && Number.isFinite(max)) {
        const rate = Number(teacher.hourly_rate ?? NaN);
        if (!Number.isFinite(rate) || rate > max) return false;
      }
      return true;
    });
  }, [teachers, query, subjectFilter, maxRate]);

  const openRequest = (teacherId: string) => {
    setSelectedTeacherId(teacherId);
    setModalOpen(true);
  };

  return (
    <div className="space-y-5">
      <section className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <h2 className="font-lilita text-2xl text-[#015575]">Tutor Directory</h2>
            <p className="mt-1 font-josefin text-sm text-slate-500">
              Browse verified tutors and request a 1-on-1 session. Requests are free until your
              tutor accepts and you confirm payment into escrow.
            </p>
          </div>
        </div>

        <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <div className="relative sm:col-span-2 lg:col-span-2">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" aria-hidden="true" />
            <label htmlFor="tutor-search" className="sr-only">
              Search tutors
            </label>
            <input
              id="tutor-search"
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search by name, subject, or bio"
              className="w-full rounded-xl border border-slate-200 bg-white py-2.5 pl-9 pr-3 font-josefin text-sm text-slate-800 outline-none transition focus:border-[#01B0F1] focus:ring-2 focus:ring-[#01B0F1]/25"
            />
          </div>
          <div>
            <label htmlFor="tutor-subject" className="sr-only">
              Filter by subject
            </label>
            <select
              id="tutor-subject"
              value={subjectFilter}
              onChange={(e) => setSubjectFilter(e.target.value)}
              className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 font-josefin text-sm text-slate-800 outline-none focus:border-[#01B0F1] focus:ring-2 focus:ring-[#01B0F1]/25"
            >
              <option value="">All subjects</option>
              {subjectOptions.map((subject) => (
                <option key={subject} value={subject}>
                  {subject}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label htmlFor="tutor-max-rate" className="sr-only">
              Maximum hourly rate
            </label>
            <input
              id="tutor-max-rate"
              type="number"
              min={0}
              step={50}
              value={maxRate}
              onChange={(e) => setMaxRate(e.target.value)}
              placeholder="Max KES / hr"
              className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 font-josefin text-sm text-slate-800 outline-none focus:border-[#01B0F1] focus:ring-2 focus:ring-[#01B0F1]/25"
            />
          </div>
        </div>
      </section>

      {teachersState.error != null && (
        <ErrorBlock error={teachersState.error} onRetry={teachersState.reload} title="We couldn’t load tutors" />
      )}

      {teachersState.loading && !teachersState.data ? (
        <LoadingBlock label="Loading verified tutors…" />
      ) : filtered.length === 0 ? (
        <EmptyState
          title={teachers.length === 0 ? "No verified tutors yet" : "No tutors match your filters"}
          description={
            teachers.length === 0
              ? "Verified tutors appear here once their profiles are approved."
              : "Try clearing the search, subject, or rate filters."
          }
        />
      ) : (
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
          {filtered.map((teacher) => {
            const subjects = teacherSubjects(teacher.subjects);
            const curriculums = normalizeStringList(teacher.curriculums_taught);
            const rating =
              teacher.average_rating !== null && teacher.average_rating !== undefined
                ? Number(teacher.average_rating)
                : null;
            const ratingCount = teacher.rating_count ?? 0;
            return (
              <article
                key={String(teacher.id)}
                className="flex flex-col gap-4 rounded-2xl border border-slate-100 bg-white p-5 shadow-sm transition hover:border-[#01B0F1]/30"
              >
                <div className="flex items-start gap-3">
                  <Avatar src={teacher.profile_picture} name={teacher.full_name} size="lg" />
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="font-lilita text-lg text-[#015575]">
                        {teacher.full_name || "Tutor"}
                      </h3>
                      {teacher.is_verified && (
                        <StatusPill tone="bg-emerald-50 text-emerald-700 border-emerald-200">
                          <UserCheck className="mr-1 h-3 w-3" aria-hidden="true" />
                          Verified
                        </StatusPill>
                      )}
                    </div>
                    <p className="mt-0.5 font-josefin text-sm text-slate-500">
                      {teacher.school?.name || teacher.grade?.[0] || "StudyBuddy tutor"}
                      {teacher.experience ? ` · ${teacher.experience} yrs experience` : ""}
                    </p>
                    <div className="mt-1 flex flex-wrap items-center gap-2">
                      {rating !== null && rating > 0 ? (
                        <span className="inline-flex items-center gap-1 font-josefin text-xs font-semibold text-[#013349]">
                          <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" aria-hidden="true" />
                          {rating.toFixed(2)} ({ratingCount} rating{ratingCount === 1 ? "" : "s"})
                        </span>
                      ) : (
                        <span className="font-josefin text-xs text-slate-400">No ratings yet</span>
                      )}
                    </div>
                  </div>
                  {teacher.hourly_rate !== null && teacher.hourly_rate !== undefined && (
                    <div className="shrink-0 text-right">
                      <p className="font-lilita text-lg text-[#015575]">
                        {formatKESCompact(teacher.hourly_rate)}
                      </p>
                      <p className="font-josefin text-[11px] uppercase tracking-wide text-slate-400">
                        per hour
                      </p>
                    </div>
                  )}
                </div>

                {teacher.bio && (
                  <p className="font-josefin text-sm leading-relaxed text-slate-600">
                    {teacher.bio}
                  </p>
                )}

                {(subjects.length > 0 || curriculums.length > 0) && (
                  <div className="flex flex-wrap gap-2">
                    {subjects.slice(0, 5).map((subject) => (
                      <span
                        key={subject}
                        className="rounded-full bg-[#01B0F1]/10 px-2.5 py-0.5 font-josefin text-[11px] font-semibold text-[#015575]"
                      >
                        {subject}
                      </span>
                    ))}
                    {curriculums.slice(0, 3).map((curriculum) => (
                      <span
                        key={curriculum}
                        className={CX(
                          "rounded-full bg-slate-100 px-2.5 py-0.5 font-josefin text-[11px] font-semibold text-slate-600",
                        )}
                      >
                        {curriculum}
                      </span>
                    ))}
                  </div>
                )}

                <div className="mt-auto flex justify-end">
                  <button
                    type="button"
                    onClick={() => openRequest(String(teacher.id))}
                    className="inline-flex items-center justify-center rounded-xl bg-[#015575] px-4 py-2.5 font-josefin text-sm font-semibold text-white transition hover:bg-[#01B0F1] focus:outline-none focus:ring-2 focus:ring-[#01B0F1]/40"
                  >
                    Request lesson
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      )}

      <RequestLessonModal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        initialTeacherId={selectedTeacherId}
      />
    </div>
  );
}
