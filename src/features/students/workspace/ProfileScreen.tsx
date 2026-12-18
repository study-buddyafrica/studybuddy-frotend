"use client";

import React, { useEffect, useState } from "react";
import { Save, ShieldOff, UserRound } from "lucide-react";
import { studentApi } from "./api";
import { useStudentResource } from "./useStudentResource";
import { useStudentWorkspace } from "./StudentShell";
import {
  Avatar,
  ErrorBlock,
  FieldLabel,
  LoadingBlock,
  inputClass,
  primaryButtonClass,
} from "./ui";
import { normalizeStringList } from "./format";
import type { StudentProfileRecord } from "./types";

interface ProfileFormState {
  curriculum_type: string;
  target_subjects: string;
  primary_learning_goal: string;
  parent_phone_number: string;
  gender: string;
  birth_date: string;
  contact_name: string;
  guardian_contact: string;
}

const EMPTY_FORM: ProfileFormState = {
  curriculum_type: "",
  target_subjects: "",
  primary_learning_goal: "",
  parent_phone_number: "",
  gender: "",
  birth_date: "",
  contact_name: "",
  guardian_contact: "",
};

function formFromProfile(profile: StudentProfileRecord | null): ProfileFormState {
  if (!profile) return EMPTY_FORM;
  return {
    curriculum_type: profile.curriculum_type || "",
    target_subjects: normalizeStringList(profile.target_subjects).join(", "),
    primary_learning_goal: profile.primary_learning_goal || "",
    parent_phone_number: profile.parent_phone_number || "",
    gender: profile.gender || "",
    birth_date: profile.birth_date ? String(profile.birth_date).slice(0, 10) : "",
    contact_name: profile.contact_name || "",
    guardian_contact: profile.guardian_contact || "",
  };
}

export default function ProfileScreen() {
  const { me, displayName } = useStudentWorkspace();
  const profileState = useStudentResource<StudentProfileRecord>(
    () => studentApi.getStudentProfile(),
    [],
  );
  const [form, setForm] = useState<ProfileFormState>(EMPTY_FORM);
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);
  const [savedNotice, setSavedNotice] = useState<string | null>(null);

  useEffect(() => {
    if (profileState.data) {
      setForm(formFromProfile(profileState.data));
    }
  }, [profileState.data]);

  const update = (key: keyof ProfileFormState, value: string) => {
    setForm((prev) => ({ ...prev, [key]: value }));
  };

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    setSaveError(null);
    setSavedNotice(null);
    setSaving(true);
    try {
      const subjects = form.target_subjects
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean);
      const payload: Partial<StudentProfileRecord> = {
        curriculum_type: form.curriculum_type || null,
        target_subjects: subjects,
        primary_learning_goal: form.primary_learning_goal.trim() || null,
        parent_phone_number: form.parent_phone_number.trim() || null,
        gender: form.gender.trim() || null,
        birth_date: form.birth_date || null,
        contact_name: form.contact_name.trim() || null,
        guardian_contact: form.guardian_contact.trim() || null,
      };
      const updated = await studentApi.updateStudentProfile(payload);
      profileState.setData(updated);
      setSavedNotice("Your profile details were saved.");
    } catch (error: any) {
      setSaveError(error?.message || "Could not save your profile.");
    } finally {
      setSaving(false);
    }
  };

  if (profileState.loading && !profileState.data && profileState.error == null) {
    return <LoadingBlock label="Loading your profile…" />;
  }

  const profile = profileState.data;
  const readOnlyAcademic = [
    profile?.education_level_name ? ["Education level", profile.education_level_name] : null,
    profile?.grade ? ["Grade", profile.grade] : null,
    profile?.school ? ["School", profile.school] : null,
  ].filter((row): row is [string, string] => Array.isArray(row));

  return (
    <div className="space-y-5">
      {profileState.error != null && (
        <ErrorBlock error={profileState.error} onRetry={profileState.reload} title="We couldn’t load your profile" />
      )}

      <section className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm sm:p-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-4">
            <Avatar
              src={profile?.profile_picture || me?.profile?.profile_picture}
              name={displayName}
              size="lg"
            />
            <div>
              <h2 className="font-lilita text-2xl text-[#015575]">{displayName}</h2>
              <p className="font-josefin text-sm text-slate-500">
                {me?.user?.email || "Student account"}
              </p>
            </div>
          </div>
          <span className="inline-flex items-center gap-2 self-start rounded-full bg-[#01B0F1]/10 px-3 py-1 font-josefin text-xs font-semibold text-[#015575]">
            <UserRound className="h-3.5 w-3.5" aria-hidden="true" />
            Student profile
          </span>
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
          <h3 className="font-lilita text-xl text-[#015575]">Personal &amp; Academic Details</h3>
          <p className="font-josefin text-xs text-slate-500">
            Only fields supported by the student profile API are editable here.
          </p>

          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            <div>
              <FieldLabel htmlFor="profile-curriculum">Curriculum</FieldLabel>
              <select
                id="profile-curriculum"
                value={form.curriculum_type}
                onChange={(e) => update("curriculum_type", e.target.value)}
                className={inputClass}
                disabled={saving}
              >
                <option value="">Not set</option>
                <option value="CBC">CBC</option>
                <option value="8_4_4">8-4-4</option>
                <option value="IGCSE">IGCSE / Cambridge</option>
                <option value="OTHER">Other</option>
              </select>
            </div>

            <div>
              <FieldLabel htmlFor="profile-gender">Gender</FieldLabel>
              <input
                id="profile-gender"
                type="text"
                value={form.gender}
                onChange={(e) => update("gender", e.target.value)}
                className={inputClass}
                disabled={saving}
                placeholder="e.g. Female"
                maxLength={50}
              />
            </div>

            <div>
              <FieldLabel htmlFor="profile-birth-date">Date of birth</FieldLabel>
              <input
                id="profile-birth-date"
                type="date"
                value={form.birth_date}
                onChange={(e) => update("birth_date", e.target.value)}
                className={inputClass}
                disabled={saving}
              />
            </div>

            <div>
              <FieldLabel htmlFor="profile-parent-phone">Parent / guardian phone</FieldLabel>
              <input
                id="profile-parent-phone"
                type="tel"
                value={form.parent_phone_number}
                onChange={(e) => update("parent_phone_number", e.target.value)}
                className={inputClass}
                disabled={saving}
                placeholder="+254…"
                maxLength={50}
              />
            </div>

            <div className="sm:col-span-2">
              <FieldLabel htmlFor="profile-subjects">Target subjects (comma separated)</FieldLabel>
              <input
                id="profile-subjects"
                type="text"
                value={form.target_subjects}
                onChange={(e) => update("target_subjects", e.target.value)}
                className={inputClass}
                disabled={saving}
                placeholder="Mathematics, Physics"
              />
            </div>

            <div className="sm:col-span-2">
              <FieldLabel htmlFor="profile-goal">Primary learning goal</FieldLabel>
              <textarea
                id="profile-goal"
                value={form.primary_learning_goal}
                onChange={(e) => update("primary_learning_goal", e.target.value)}
                className={inputClass}
                rows={3}
                disabled={saving}
                maxLength={255}
                placeholder="e.g. Improve KCSE Mathematics from C+ to B+"
              />
            </div>

            <div>
              <FieldLabel htmlFor="profile-contact-name">Emergency contact name</FieldLabel>
              <input
                id="profile-contact-name"
                type="text"
                value={form.contact_name}
                onChange={(e) => update("contact_name", e.target.value)}
                className={inputClass}
                disabled={saving}
                maxLength={255}
              />
            </div>

            <div>
              <FieldLabel htmlFor="profile-guardian-contact">Guardian contact</FieldLabel>
              <input
                id="profile-guardian-contact"
                type="tel"
                value={form.guardian_contact}
                onChange={(e) => update("guardian_contact", e.target.value)}
                className={inputClass}
                disabled={saving}
                placeholder="+254…"
                maxLength={20}
              />
            </div>
          </div>

          <div className="mt-5 flex justify-end">
            <button type="submit" className={primaryButtonClass} disabled={saving}>
              <Save className="h-4 w-4" aria-hidden="true" />
              {saving ? "Saving…" : "Save changes"}
            </button>
          </div>
        </section>

        <div className="space-y-5">
          <section className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm">
            <h3 className="font-lilita text-lg text-[#015575]">School &amp; Level</h3>
            {readOnlyAcademic.length === 0 ? (
              <p className="mt-2 font-josefin text-sm text-slate-500">
                No school, grade, or education level is on file yet.
              </p>
            ) : (
              <dl className="mt-3 space-y-2 font-josefin text-sm">
                {readOnlyAcademic.map(([label, value]) => (
                  <div key={label} className="flex justify-between gap-3">
                    <dt className="text-slate-500">{label}</dt>
                    <dd className="font-semibold text-[#013349]">{value}</dd>
                  </div>
                ))}
              </dl>
            )}
            <p className="mt-3 font-josefin text-xs text-slate-400">
              School, grade, and education level are managed during onboarding.
            </p>
          </section>

          <section className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm">
            <h3 className="flex items-center gap-2 font-lilita text-lg text-[#015575]">
              <ShieldOff className="h-4 w-4 text-[#01B0F1]" aria-hidden="true" />
              Deferred settings
            </h3>
            <ul className="mt-2 space-y-2 font-josefin text-xs text-slate-500">
              <li>• Parent link code and linked-parent management</li>
              <li>• Notification preferences</li>
              <li>• Google account linking status</li>
            </ul>
            <p className="mt-2 font-josefin text-xs text-slate-400">
              These settings have no backend endpoints yet and are intentionally not mocked.
            </p>
          </section>
        </div>
      </form>
    </div>
  );
}
