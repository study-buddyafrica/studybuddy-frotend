"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  AlertCircle,
  BookOpen,
  CheckCircle2,
  MapPin,
  RotateCcw,
  Search,
  Users,
} from "lucide-react";
import { FHOST } from "@/lib/authHelpers";
import {
  DEFAULT_TUTOR_FILTERS,
  TUTORS_CTA,
  TUTORS_RATE_OPTIONS,
  extractAvailableGrades,
  extractAvailableSubjects,
  filterPublicTutors,
  normalizePublicTutor,
  type HourlyRateRangeId,
  type PublicTutor,
  type RawApiTeacher,
  type TutorFilterState,
} from "./tutorsData";

function TutorCardAvatar({ tutor }: { tutor: PublicTutor }) {
  const [imgFailed, setImgFailed] = useState(false);

  if (tutor.profilePicture && !imgFailed) {
    return (
      <img
        src={tutor.profilePicture}
        alt={tutor.fullName}
        onError={() => setImgFailed(true)}
        className="h-16 w-16 flex-shrink-0 rounded-2xl border border-[#d2ecff] object-cover"
      />
    );
  }

  return (
    <div
      role="img"
      aria-label={tutor.fullName}
      className="flex h-16 w-16 flex-shrink-0 items-center justify-center rounded-2xl border border-[#d2ecff] bg-[#eaf5ff] text-lg font-extrabold tracking-tight text-[#003d55]"
    >
      {tutor.initials}
    </div>
  );
}

export default function TutorsDirectoryClient() {
  const [tutors, setTutors] = useState<PublicTutor[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [filters, setFilters] = useState<TutorFilterState>(DEFAULT_TUTOR_FILTERS);

  const fetchTutors = useCallback(async (signal?: AbortSignal) => {
    setLoading(true);
    setError(null);
    try {
      const response = await fetch(`${FHOST}/api/teachers/list?limit=100`, {
        method: "GET",
        headers: { "Content-Type": "application/json" },
        signal,
      });

      if (!response.ok) {
        throw new Error(`Request failed with status ${response.status}`);
      }

      const payload = (await response.json()) as
        | { results?: RawApiTeacher[] }
        | RawApiTeacher[];
      const rawList = Array.isArray(payload)
        ? payload
        : Array.isArray(payload?.results)
          ? payload.results
          : [];

      const normalized = rawList
        .map(normalizePublicTutor)
        .filter((item): item is PublicTutor => item !== null);

      setTutors(normalized);
    } catch (err) {
      if (err instanceof DOMException && err.name === "AbortError") {
        return;
      }
      setError(
        "We could not load the verified tutors directory right now. Please try again shortly.",
      );
      setTutors([]);
    } finally {
      if (!signal?.aborted) {
        setLoading(false);
      }
    }
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    void fetchTutors(controller.signal);
    return () => controller.abort();
  }, [fetchTutors]);

  const availableSubjects = useMemo(
    () => extractAvailableSubjects(tutors),
    [tutors],
  );
  const availableGrades = useMemo(
    () => extractAvailableGrades(tutors),
    [tutors],
  );

  const filteredTutors = useMemo(
    () => filterPublicTutors(tutors, filters),
    [tutors, filters],
  );

  const hasActiveFilters =
    filters.search.trim().length > 0 ||
    filters.subject !== "all" ||
    filters.grade !== "all" ||
    filters.rateRange !== "all";

  const handleReset = () => {
    setFilters(DEFAULT_TUTOR_FILTERS);
  };

  const chipSubjects = availableSubjects.slice(0, 6);

  return (
    <section aria-label="Tutors directory" className="bg-[#f5faff] pb-16 md:pb-20">
      <div className="mx-auto max-w-[1280px] px-6">
        {/* Overlapping Search & Filter Panel */}
        <div className="-mt-12 rounded-2xl border border-[#c0c7ce]/50 bg-white p-5 sm:p-6 shadow-lg">
          <div className="grid grid-cols-1 gap-4 md:grid-cols-12">
            <div className="md:col-span-5">
              <label
                htmlFor="tutor-search"
                className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-[#00658c]"
              >
                Search Tutors
              </label>
              <div className="relative">
                <Search
                  aria-hidden="true"
                  className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#40484d]"
                />
                <input
                  id="tutor-search"
                  type="search"
                  value={filters.search}
                  onChange={(e) =>
                    setFilters((prev) => ({ ...prev, search: e.target.value }))
                  }
                  placeholder="Search by name, subject, or location..."
                  className="w-full rounded-xl border border-[#c0c7ce] bg-[#f5faff] py-2.5 pl-10 pr-4 text-sm text-[#001e2d] placeholder:text-[#40484d]/70 focus:border-[#015575] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#2abcfe]/40"
                />
              </div>
            </div>

            <div className="md:col-span-3">
              <label
                htmlFor="tutor-subject-filter"
                className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-[#00658c]"
              >
                Subject
              </label>
              <select
                id="tutor-subject-filter"
                value={filters.subject}
                onChange={(e) =>
                  setFilters((prev) => ({ ...prev, subject: e.target.value }))
                }
                className="w-full rounded-xl border border-[#c0c7ce] bg-[#f5faff] px-3.5 py-2.5 text-sm text-[#001e2d] focus:border-[#015575] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#2abcfe]/40"
              >
                <option value="all">All Subjects</option>
                {availableSubjects.map((subject) => (
                  <option key={subject} value={subject}>
                    {subject}
                  </option>
                ))}
              </select>
            </div>

            <div className="md:col-span-2">
              <label
                htmlFor="tutor-rate-filter"
                className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-[#00658c]"
              >
                Hourly Rate
              </label>
              <select
                id="tutor-rate-filter"
                value={filters.rateRange}
                onChange={(e) =>
                  setFilters((prev) => ({
                    ...prev,
                    rateRange: e.target.value as HourlyRateRangeId,
                  }))
                }
                className="w-full rounded-xl border border-[#c0c7ce] bg-[#f5faff] px-3.5 py-2.5 text-sm text-[#001e2d] focus:border-[#015575] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#2abcfe]/40"
              >
                {TUTORS_RATE_OPTIONS.map((opt) => (
                  <option key={opt.id} value={opt.id}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </div>

            <div className="flex items-end md:col-span-2">
              <button
                type="button"
                onClick={handleReset}
                disabled={!hasActiveFilters}
                className="inline-flex w-full items-center justify-center gap-2 rounded-xl border border-[#c0c7ce] bg-white px-4 py-2.5 text-sm font-semibold text-[#003d55] transition-colors hover:bg-[#eaf5ff] disabled:cursor-not-allowed disabled:opacity-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#015575]"
              >
                <RotateCcw aria-hidden="true" className="h-4 w-4" />
                <span>Reset</span>
              </button>
            </div>
          </div>

          {/* Quick Filter Chips & Live Count */}
          <div className="mt-5 flex flex-col gap-3 border-t border-[#c0c7ce]/40 pt-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Quick subject filters">
              <button
                type="button"
                onClick={() => setFilters((prev) => ({ ...prev, subject: "all" }))}
                aria-pressed={filters.subject === "all"}
                className={`rounded-full px-3.5 py-1.5 text-xs font-bold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#015575] ${
                  filters.subject === "all"
                    ? "bg-[#015575] text-white"
                    : "bg-[#eaf5ff] text-[#003d55] hover:bg-[#d2ecff]"
                }`}
              >
                All
              </button>
              {chipSubjects.map((subject) => {
                const active = filters.subject.toLowerCase() === subject.toLowerCase();
                return (
                  <button
                    key={subject}
                    type="button"
                    onClick={() =>
                      setFilters((prev) => ({
                        ...prev,
                        subject: active ? "all" : subject,
                      }))
                    }
                    aria-pressed={active}
                    className={`rounded-full px-3.5 py-1.5 text-xs font-bold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#015575] ${
                      active
                        ? "bg-[#015575] text-white"
                        : "bg-[#eaf5ff] text-[#003d55] hover:bg-[#d2ecff]"
                    }`}
                  >
                    {subject}
                  </button>
                );
              })}
              {availableGrades.length > 0 && (
                <select
                  aria-label="Filter by grade level"
                  value={filters.grade}
                  onChange={(e) =>
                    setFilters((prev) => ({ ...prev, grade: e.target.value }))
                  }
                  className="rounded-full border border-[#c0c7ce] bg-white px-3 py-1.5 text-xs font-semibold text-[#003d55] focus:border-[#015575] focus:outline-none"
                >
                  <option value="all">All Grades</option>
                  {availableGrades.map((grade) => (
                    <option key={grade} value={grade}>
                      {grade}
                    </option>
                  ))}
                </select>
              )}
            </div>

            <p
              aria-live="polite"
              className="text-xs font-semibold text-[#40484d] flex-shrink-0"
            >
              {loading
                ? "Loading verified tutors..."
                : `Showing ${filteredTutors.length} of ${tutors.length} verified ${
                    tutors.length === 1 ? "tutor" : "tutors"
                  }`}
            </p>
          </div>
        </div>

        {/* Directory Results */}
        <div className="mt-10">
          {loading ? (
            <div
              role="status"
              aria-busy="true"
              aria-label="Loading verified tutors"
              className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3"
            >
              {[1, 2, 3, 4, 5, 6].map((idx) => (
                <div
                  key={idx}
                  className="animate-pulse rounded-2xl border border-[#c0c7ce]/40 bg-white p-6 shadow-xs"
                >
                  <div className="flex items-center gap-4">
                    <div className="h-16 w-16 rounded-2xl bg-[#eaf5ff]" />
                    <div className="flex-1 space-y-2">
                      <div className="h-4 w-3/4 rounded bg-[#eaf5ff]" />
                      <div className="h-3 w-1/2 rounded bg-[#eaf5ff]" />
                    </div>
                  </div>
                  <div className="mt-5 space-y-2">
                    <div className="h-3 w-full rounded bg-[#eaf5ff]" />
                    <div className="h-3 w-5/6 rounded bg-[#eaf5ff]" />
                  </div>
                  <div className="mt-6 h-10 w-full rounded-xl bg-[#eaf5ff]" />
                </div>
              ))}
            </div>
          ) : error ? (
            <div
              role="alert"
              className="mx-auto max-w-xl rounded-2xl border border-[#c0c7ce]/50 bg-white p-8 text-center shadow-xs"
            >
              <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-[#eaf5ff] text-[#015575]">
                <AlertCircle aria-hidden="true" className="h-6 w-6" />
              </div>
              <h2 className="mt-4 text-lg font-bold text-[#001e2d]">
                Unable to Load Tutors
              </h2>
              <p className="mt-2 text-sm text-[#40484d]">{error}</p>
              <button
                type="button"
                onClick={() => void fetchTutors()}
                className="mt-5 inline-flex items-center justify-center rounded-lg bg-[#015575] px-5 py-2.5 text-sm font-bold text-white transition-colors hover:bg-[#003d55] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#015575]"
              >
                Try Again
              </button>
            </div>
          ) : filteredTutors.length === 0 ? (
            <div className="mx-auto max-w-xl rounded-2xl border border-[#c0c7ce]/50 bg-white p-8 text-center shadow-xs">
              <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-[#eaf5ff] text-[#015575]">
                <Users aria-hidden="true" className="h-6 w-6" />
              </div>
              <h2 className="mt-4 text-lg font-bold text-[#001e2d]">
                {hasActiveFilters
                  ? "No Matching Verified Tutors"
                  : "No Verified Tutors Available Yet"}
              </h2>
              <p className="mt-2 text-sm text-[#40484d]">
                {hasActiveFilters
                  ? "Try adjusting your search query, subject, or hourly rate filter."
                  : "Our vetted educators are onboarding now. Check back soon or register as a tutor to join the directory."}
              </p>
              {hasActiveFilters ? (
                <button
                  type="button"
                  onClick={handleReset}
                  className="mt-5 inline-flex items-center justify-center rounded-lg bg-[#015575] px-5 py-2.5 text-sm font-bold text-white transition-colors hover:bg-[#003d55] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#015575]"
                >
                  Reset Filters
                </button>
              ) : (
                <Link
                  href={TUTORS_CTA.primaryHref}
                  className="mt-5 inline-flex items-center justify-center rounded-lg bg-[#2abcfe] px-5 py-2.5 text-sm font-bold text-[#001e2d] transition-colors hover:bg-[#19aee8] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#015575]"
                >
                  {TUTORS_CTA.primaryLabel}
                </Link>
              )}
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
              {filteredTutors.map((tutor) => (
                <article
                  key={tutor.id}
                  className="flex flex-col rounded-2xl border border-[#c0c7ce]/40 bg-white p-6 shadow-xs transition-shadow hover:shadow-md"
                >
                  <div className="flex items-start gap-4">
                    <TutorCardAvatar tutor={tutor} />
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <h2 className="truncate text-lg font-bold tracking-tight text-[#001e2d]">
                          {tutor.fullName}
                        </h2>
                      </div>
                      {tutor.isVerified && (
                        <span className="mt-1 inline-flex items-center gap-1 rounded-full bg-[#d2ecff] px-2.5 py-0.5 text-xs font-bold text-[#003d55]">
                          <CheckCircle2 aria-hidden="true" className="h-3.5 w-3.5 text-[#015575]" />
                          <span>Verified</span>
                        </span>
                      )}
                      {(tutor.experience !== null || tutor.locationLabel) && (
                        <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs font-medium text-[#40484d]">
                          {tutor.experience !== null && (
                            <span>{tutor.experience} yrs exp</span>
                          )}
                          {tutor.locationLabel && (
                            <span className="inline-flex items-center gap-1">
                              <MapPin aria-hidden="true" className="h-3.5 w-3.5 text-[#015575]" />
                              <span>{tutor.locationLabel}</span>
                            </span>
                          )}
                        </div>
                      )}
                    </div>
                  </div>

                  {tutor.bio && (
                    <p className="mt-4 line-clamp-3 text-sm leading-relaxed text-[#40484d]">
                      {tutor.bio}
                    </p>
                  )}

                  {tutor.subjects.length > 0 && (
                    <div className="mt-4 flex flex-wrap gap-1.5">
                      {tutor.subjects.slice(0, 4).map((subject) => (
                        <span
                          key={subject}
                          className="inline-flex items-center gap-1 rounded-full border border-[#d2ecff] bg-[#f5faff] px-2.5 py-1 text-xs font-semibold text-[#003d55]"
                        >
                          <BookOpen aria-hidden="true" className="h-3 w-3 text-[#015575]" />
                          <span>{subject}</span>
                        </span>
                      ))}
                      {tutor.subjects.length > 4 && (
                        <span className="rounded-full bg-[#eaf5ff] px-2.5 py-1 text-xs font-semibold text-[#00658c]">
                          +{tutor.subjects.length - 4} more
                        </span>
                      )}
                    </div>
                  )}

                  {tutor.grades.length > 0 && (
                    <div className="mt-3 flex flex-wrap gap-1.5">
                      {tutor.grades.slice(0, 3).map((grade) => (
                        <span
                          key={grade}
                          className="rounded-md bg-[#eaf5ff]/70 px-2 py-0.5 text-[11px] font-semibold text-[#00658c]"
                        >
                          {grade}
                        </span>
                      ))}
                    </div>
                  )}

                  <div className="mt-auto flex items-center justify-between gap-4 border-t border-[#c0c7ce]/40 pt-4">
                    <div>
                      {tutor.hourlyRate !== null ? (
                        <p className="text-sm font-extrabold text-[#001e2d]">
                          KES {tutor.hourlyRate.toLocaleString()}
                          <span className="text-xs font-medium text-[#40484d]">/hr</span>
                        </p>
                      ) : (
                        <p className="text-xs font-semibold text-[#40484d]">
                          1-on-1 Online
                        </p>
                      )}
                    </div>

                    <Link
                      href={`/signup?role=student&tutor=${encodeURIComponent(tutor.id)}`}
                      className="inline-flex items-center justify-center rounded-lg bg-[#015575] px-4 py-2 text-xs font-bold text-white transition-colors hover:bg-[#003d55] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#015575]"
                    >
                      Book Session
                    </Link>
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
