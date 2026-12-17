"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { Save, ShieldCheck, Star } from "lucide-react";
import {
  Avatar,
  ErrorBlock,
  FieldLabel,
  LoadingBlock,
  inputClass,
  primaryButtonClass,
  secondaryButtonClass,
} from "@/features/students/workspace/ui";
import { teacherApi } from "./api";
import { useTeacherResource } from "./useTeacherResource";
import { useTeacherWorkspace } from "./TeacherShell";
import {
  formatKESCompact,
  isVerifiedTeacher,
  normalizeStringList,
  splitSeventyThirty,
  teacherProfileSubjects,
  verificationLabel,
} from "./format";
import type { SubjectOption, TeacherProfileRecord } from "./types";

interface ProfileFormState {
  bio: string;
  phone: string;
  hourly_rate: string;
  experience: string;
  curriculums_taught: string;
  tsc_number: string;
  highest_qualification: string;
  institution_attended: string;
  subjectIds: string[];
}

const EMPTY_FORM: ProfileFormState = {
  bio: "",
  phone: "",
  hourly_rate: "",
  experience: "",
  curriculums_taught: "",
  tsc_number: "",
  highest_qualification: "",
  institution_attended: "",
  subjectIds: [],
};

function extractIds(value: unknown): string[] {
  if (!Array.isArray(value)) return [];
  return value
    .map((item) => {
      if (typeof item === "string" || typeof item === "number") return String(item);
      if (item && typeof item === "object") {
        const record = item as Record<string, unknown>;
        if (record.id !== undefined && record.id !== null) return String(record.id);
      }
      return "";
    })
    .filter(Boolean);
}

function formFromProfile(profile: TeacherProfileRecord | null): ProfileFormState {
  if (!profile) return EMPTY_FORM;
  return {
    bio: profile.bio || "",
    phone: profile.phone || "",
    hourly_rate:
      profile.hourly_rate !== null && profile.hourly_rate !== undefined
        ? String(profile.hourly_rate)
        : "",
    experience:
      profile.experience !== null && profile.experience !== undefined
        ? String(profile.experience)
        : "",
    curriculums_taught: normalizeStringList(profile.curriculums_taught).join(", "),
    tsc_number: profile.tsc_number || "",
    highest_qualification: profile.highest_qualification || "",
    institution_attended: profile.institution_attended || "",
    subjectIds: extractIds(profile.subjects),
  };
}

export default function TeacherProfileScreen() {
  const { me, displayName, profile, ratingSummary } = useTeacherWorkspace();
  const profileState = useTeacherResource<TeacherProfileRecord>(() => teacherApi.getTeacherProfile(), []);
  const subjectsState = useTeacherResource<SubjectOption[]>(() => teacherApi.getSubjects(), []);

  const [form, setForm] = useState<ProfileFormState>(EMPTY_FORM);
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);
  const [savedNotice, setSavedNotice] = useState<string | null>(null);

  useEffect(() => {
    if (profileState.data) {
      setForm(formFromProfile(profileState.data));
    }
  }, [profileState.data]);

  const update = <K extends keyof ProfileFormState>(key: K, value: ProfileFormState[K]) => {
    setForm((prev) => ({ ...prev, [key]: value }));
  };

  const subjectOptions = useMemo(() => subjectsState.data || [], [subjectsState.data]);

  const toggleSubject = (id: string) => {
    setForm((prev) => ({
      ...prev,
      subjectIds: prev.subjectIds.includes(id)
        ? prev.subjectIds.filter((s) => s !== id)
        : [...prev.subjectIds, id],
    }));
  };

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    setSaveError(null);
    setSavedNotice(null);
    setSaving(true);
    try {
      const payload: Partial<TeacherProfileRecord> = {
        bio: form.bio.trim(),
        phone: form.phone.trim(),
        experience: Number.isFinite(Number(form.experience)) ? Number(form.experience) : undefined,
        curriculums_taught: form.curriculums_taught
          .split(",")
          .map((s) => s.trim())
          .filter(Boolean),
        tsc_number: form.tsc_number.trim() || null,
        highest_qualification: form.highest_qualification.trim() || null,
        institution_attended: form.institution_attended.trim() || null,
        subjects: form.subjectIds,
      };
      if (form.hourly_rate.trim() !== "") {
        payload.hourly_rate = form.hourly_rate.trim();
      }
      const updated = await teacherApi.updateTeacherProfile(payload);
      profileState.setData(updated);
      setSavedNotice("Your profile changes were saved.");
    } catch (error: any) {
      setSaveError(error?.message || "Could not save your profile.");
    } finally {
      setSaving(false);
    }
  };

  const handleRate = Number(form.hourly_rate);
  const estimatedNet = Number.isFinite(handleRate)
    ? splitSeventyThirty(handleRate).educator
    : 0;

  if (profileState.loading && !profileState.data && profileState.error == null) {
    return <LoadingBlock label="Loading your teacher profile…" />;
  }

  const mergedProfile = profile || {
    id: "",
    is_verified: false,
    verification_status: "",
  };
  const verified = isVerifiedTeacher(mergedProfile);
  const ratingCount = ratingSummary?.rating_count ?? 0;
  const averageRating = ratingSummary?.average_rating ?? null;
  const subjectNames = teacherProfileSubjects(mergedProfile);

  return (
    <div className="space-y-5">
      {profileState.error != null && (
        <ErrorBlock error={profileState.error} onRetry={profileState.reload} title="We couldn’t load your teacher profile" />
      )}

      <section className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm sm:p-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-4">
            <Avatar
              src={profile?.profile_picture || profileState.data?.profile_picture}
              name={displayName}
              size="lg"
            />
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="font-lilita text-2xl text-[#015575]">{displayName}</h2>
                <span
                  className={`rounded-full px-2.5 py-0.5 font-josefin text-[11px] font-semibold ${
                    verified
                      ? "bg-[#01B0F1]/15 text-[#015575]"
                      : "bg-amber-50 text-amber-700"
                  }`}
                >
                  {verificationLabel(mergedProfile)}
                </span>
              </div>
              <p className="mt-0.5 font-josefin text-sm text-slate-500">
                {[me?.user?.email, profile?.school?.name].filter(Boolean).join(" · ") ||
                  profile?.institution_attended ||
                  "Educator account"}
              </p>
              <div className="mt-1 flex flex-wrap items-center gap-3 font-josefin text-xs text-slate-500">
                {ratingCount > 0 && averageRating !== null ? (
                  <span className="inline-flex items-center gap-1 font-semibold text-[#013349]">
                    <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" aria-hidden="true" />
                    {Number(averageRating).toFixed(2)} ({ratingCount} rating{ratingCount === 1 ? "" : "s"})
                  </span>
                ) : (
                  <span>No ratings yet</span>
                )}
                {profile?.tsc_number && <span>TSC number on file</span>}
                {subjectNames.length > 0 && <span>{subjectNames.slice(0, 4).join(" · ")}</span>}
              </div>
            </div>
          </div>
          <Link href="/tutors" className={secondaryButtonClass}>
            Preview Public Profile
          </Link>
        </div>
      </section>

      {savedNotice && (
        <div role="status" className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 font-josefin text-sm text-emerald-800">
          {savedNotice}
        </div>
      )}
      {saveError && (
        <div role="alert" className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 font-josefin text-sm text-red-700">
          {saveError}
        </div>
      )}

      <form onSubmit={handleSubmit} className="grid grid-cols-1 gap-5 lg:grid-cols-3">
        <section className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm sm:p-6 lg:col-span-2">
          <h3 className="font-lilita text-xl text-[#015575]">Teaching Profile &amp; Hourly Rate</h3>
          <p className="font-josefin text-xs text-slate-500">
            Only fields supported by the teacher profile API are editable here.
          </p>

          <div className="mt-4 space-y-4">
            <div>
              <FieldLabel htmlFor="teacher-bio">Educator Bio</FieldLabel>
              <textarea
                id="teacher-bio"
                value={form.bio}
                onChange={(e) => update("bio", e.target.value)}
                rows={4}
                className={inputClass}
                disabled={saving}
                minLength={10}
                maxLength={1000}
                placeholder="Describe your teaching experience and approach"
              />
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <FieldLabel htmlFor="teacher-phone">Phone number</FieldLabel>
                <input
                  id="teacher-phone"
                  type="tel"
                  value={form.phone}
                  onChange={(e) => update("phone", e.target.value)}
                  className={inputClass}
                  disabled={saving}
                  placeholder="+2547…"
                />
              </div>
              <div>
                <FieldLabel htmlFor="teacher-rate">Hourly rate (KES)</FieldLabel>
                <input
                  id="teacher-rate"
                  type="number"
                  min={0}
                  step="0.01"
                  value={form.hourly_rate}
                  onChange={(e) => update("hourly_rate", e.target.value)}
                  className={inputClass}
                  disabled={saving}
                />
                {estimatedNet > 0 && (
                  <p className="mt-1 font-josefin text-xs text-slate-500">
                    You earn {formatKESCompact(estimatedNet)} / hr (70%) before the 30% platform fee.
                  </p>
                )}
              </div>
              <div>
                <FieldLabel htmlFor="teacher-experience">Years of experience</FieldLabel>
                <input
                  id="teacher-experience"
                  type="number"
                  min={0}
                  step={1}
                  value={form.experience}
                  onChange={(e) => update("experience", e.target.value)}
                  className={inputClass}
                  disabled={saving}
                />
              </div>
              <div>
                <FieldLabel htmlFor="teacher-tsc">TSC number</FieldLabel>
                <input
                  id="teacher-tsc"
                  type="text"
                  value={form.tsc_number}
                  onChange={(e) => update("tsc_number", e.target.value)}
                  className={inputClass}
                  disabled={saving}
                  maxLength={50}
                />
              </div>
              <div>
                <FieldLabel htmlFor="teacher-qualification">Highest qualification</FieldLabel>
                <input
                  id="teacher-qualification"
                  type="text"
                  value={form.highest_qualification}
                  onChange={(e) => update("highest_qualification", e.target.value)}
                  className={inputClass}
                  disabled={saving}
                  maxLength={100}
                />
              </div>
              <div>
                <FieldLabel htmlFor="teacher-institution">Institution attended</FieldLabel>
                <input
                  id="teacher-institution"
                  type="text"
                  value={form.institution_attended}
                  onChange={(e) => update("institution_attended", e.target.value)}
                  className={inputClass}
                  disabled={saving}
                  maxLength={255}
                />
              </div>
              <div className="sm:col-span-2">
                <FieldLabel htmlFor="teacher-curriculums">Curricula taught (comma separated)</FieldLabel>
                <input
                  id="teacher-curriculums"
                  type="text"
                  value={form.curriculums_taught}
                  onChange={(e) => update("curriculums_taught", e.target.value)}
                  className={inputClass}
                  disabled={saving}
                  placeholder="CBC, 8-4-4, IGCSE"
                />
              </div>
            </div>

            <div>
              <FieldLabel htmlFor="teacher-subjects">Subjects taught</FieldLabel>
              {subjectsState.loading && !subjectsState.data ? (
                <p className="font-josefin text-sm text-slate-500">Loading subjects…</p>
              ) : subjectsState.error != null ? (
                <p className="font-josefin text-sm text-red-600">
                  Could not load the subject list; existing subjects are preserved unless you change them.
                </p>
              ) : (
                <div id="teacher-subjects" className="flex flex-wrap gap-2">
                  {subjectOptions.map((subject) => {
                    const id = String(subject.id);
                    const active = form.subjectIds.includes(id);
                    return (
                      <button
                        key={id}
                        type="button"
                        onClick={() => toggleSubject(id)}
                        aria-pressed={active}
                        disabled={saving}
                        className={`rounded-full border px-3 py-1 font-josefin text-xs font-semibold transition ${
                          active
                            ? "border-[#015575] bg-[#015575] text-white"
                            : "border-slate-200 bg-white text-slate-600 hover:border-[#01B0F1]"
                        }`}
                      >
                        {subject.name}
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          </div>

          <div className="mt-5 flex justify-end">
            <button type="submit" className={primaryButtonClass} disabled={saving}>
              <Save className="h-4 w-4" aria-hidden="true" />
              {saving ? "Saving…" : "Save Profile"}
            </button>
          </div>
        </section>

        <div className="space-y-5">
          <section className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm">
            <h3 className="flex items-center gap-2 font-lilita text-lg text-[#015575]">
              <ShieldCheck className="h-4 w-4 text-[#01B0F1]" aria-hidden="true" />
              TSC Certificate &amp; National ID KYC
            </h3>
            <p className="mt-1 font-josefin text-xs text-slate-500">
              Verification status: <strong>{verificationLabel(mergedProfile)}</strong>
            </p>
            <ul className="mt-3 space-y-2 font-josefin text-sm">
              <li className="flex items-center justify-between gap-2 rounded-xl bg-[#F5FAFF] px-3 py-2">
                <span className="text-slate-600">TSC certificate</span>
                <span className="font-semibold text-[#013349]">
                  {profile?.has_teacher_license_certificate ? "Uploaded" : "Not uploaded"}
                </span>
              </li>
              <li className="flex items-center justify-between gap-2 rounded-xl bg-[#F5FAFF] px-3 py-2">
                <span className="text-slate-600">National ID</span>
                <span className="font-semibold text-[#013349]">
                  {profile?.has_national_identity_card ? "Uploaded" : "Not uploaded"}
                </span>
              </li>
              <li className="flex items-center justify-between gap-2 rounded-xl bg-[#F5FAFF] px-3 py-2">
                <span className="text-slate-600">Academic certificate</span>
                <span className="font-semibold text-[#013349]">
                  {profile?.has_academic_certificate ? "Uploaded" : "Not uploaded"}
                </span>
              </li>
            </ul>
            <Link href="/onboarding/teacher?step=2" className={`${secondaryButtonClass} mt-3 w-full`}>
              Manage KYC documents in onboarding
            </Link>
          </section>

          <section className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm">
            <h3 className="font-lilita text-lg text-[#015575]">Payout Details</h3>
            <p className="mt-2 rounded-xl bg-[#F5FAFF] p-3 font-josefin text-sm text-slate-600">
              {profile?.paystack_recipient_code
                ? "Paystack payout recipient is configured on your account."
                : "No Paystack payout recipient is configured yet. Payout requests stay pending until a recipient is set by the platform."}
            </p>
            <p className="mt-2 font-josefin text-xs text-slate-500">
              M-Pesa payout numbers are captured per withdrawal request on the Wallet page. A saved
              M-Pesa payout account editor is not exposed by the backend yet.
            </p>
          </section>

          <section className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm">
            <h3 className="font-lilita text-lg text-[#015575]">Deferred account settings</h3>
            <ul className="mt-2 space-y-1 font-josefin text-xs text-slate-500">
              <li>• Two-factor authentication and password change</li>
              <li>• Profile photo upload from this screen (use onboarding)</li>
              <li>• School and education-level editing</li>
            </ul>
            <p className="mt-2 font-josefin text-xs text-slate-400">
              These settings have no dedicated API flow wired here and are not mocked.
            </p>
          </section>
        </div>
      </form>
    </div>
  );
}
