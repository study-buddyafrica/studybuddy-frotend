import React from "react";
import {
  FaUser,
  FaEnvelope,
  FaGraduationCap,
  FaSchool,
  FaBullseye,
} from "react-icons/fa";
import { Pencil } from "lucide-react";

/**
 * Read-only student profile overview (SBA-SPEC-2026-007 §3.1.C).
 * Hydrated from GET /api/v1/onboarding/status/ via dashProfile.
 */
const StudentViewProfile = ({ userInfo, dashProfile, onEditProfile }: any) => {
  const profile = dashProfile || userInfo?.profile || {};
  const fullName =
    [userInfo?.first_name, userInfo?.last_name].filter(Boolean).join(" ") ||
    userInfo?.full_name ||
    userInfo?.username ||
    "Student";

  const subjects = profile.target_subjects || profile.subjects || [];

  const Row = ({ label, value, icon: Icon }: any) => (
    <div>
      <p className="mb-1 font-josefin text-xs font-medium uppercase tracking-wide text-slate-500">
        {label}
      </p>
      <p className="flex items-center gap-2 font-josefin text-[#015575]">
        {Icon && <Icon className="shrink-0 text-[#01B0F1]" />}
        <span>{value || "—"}</span>
      </p>
    </div>
  );

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-lg border border-slate-200 bg-white p-6 shadow-sm md:p-8">
        <div className="flex min-w-0 items-center gap-4">
          <div className="flex h-24 w-24 items-center justify-center rounded-full bg-[#01B0F1]/15">
            <FaUser className="text-3xl text-[#015575]" />
          </div>
          <div className="min-w-0">
            <h2 className="font-lilita text-2xl text-[#0B2635]">{fullName}</h2>
            <p className="mt-1 font-josefin text-sm text-slate-600">
              {[profile.curriculum_type, profile.grade_name, profile.school_name].filter(Boolean).join(" · ") || "Student profile"}
            </p>
            {userInfo?.email && <p className="mt-1 flex items-center gap-2 font-josefin text-sm text-slate-500">
              <FaEnvelope className="text-[#01B0F1]" />
              {userInfo.email}
            </p>}
          </div>
        </div>
        {onEditProfile && <button type="button" onClick={onEditProfile} className="inline-flex items-center gap-2 rounded-md bg-[#006082] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#007398]"><Pencil size={16} />Edit profile</button>}
      </div>

      <div className="grid gap-6 lg:grid-cols-[1.4fr_.8fr]">
        <section className="rounded-lg border border-slate-200 bg-white p-6 shadow-sm md:p-8">
          <h3 className="font-lilita text-xl text-[#0B2635]">Personal &amp; Academic Details</h3>
          <p className="mb-6 mt-1 text-sm text-slate-500">Your student details and learning preferences</p>
          <div className="grid gap-6 rounded-lg bg-slate-50 p-5 sm:grid-cols-2">
          <Row label="Full name" value={fullName} icon={FaUser} />
          <Row
            label="Registered email"
            value={userInfo?.email}
            icon={FaEnvelope}
          />
          <Row
            label="Education system"
            value={profile.curriculum_type}
            icon={FaGraduationCap}
          />
          <Row
            label="Current grade / class"
            value={profile.grade_name}
            icon={FaGraduationCap}
          />
          <Row
            label="School / institution"
            value={profile.school_name}
            icon={FaSchool}
          />
          <Row
            label="Target exam year"
            value={profile.target_exam_year}
            icon={FaBullseye}
          />
          <div className="sm:col-span-2">
            <Row
              label="Primary study goal"
              value={profile.primary_learning_goal}
              icon={FaBullseye}
            />
          </div>
          {profile.study_pace && (
            <div className="sm:col-span-2">
              <Row label="Study pace" value={profile.study_pace} />
            </div>
          )}
          <div className="sm:col-span-2">
            <p className="mb-2 font-josefin text-xs font-medium uppercase tracking-wide text-slate-500">
              Focus subjects
            </p>
            <div className="flex flex-wrap gap-2">
              {subjects.length === 0 ? (
                <span className="font-josefin text-sm text-slate-500">
                  None listed
                </span>
              ) : (
                subjects.map((s: any) => (
                  <span
                    key={typeof s === "string" ? s : s.id || s.name}
                    className="rounded-full bg-[#01B0F1]/10 px-3 py-1 font-josefin text-xs font-semibold text-[#015575]"
                  >
                    {typeof s === "string" ? s : s.name || s.subject}
                  </span>
                ))
              )}
            </div>
          </div>
          </div>
        </section>
        <aside className="space-y-6">
          <section className="rounded-lg border border-slate-200 bg-white p-6 shadow-sm">
            <h3 className="font-lilita text-lg text-[#0B2635]">Profile information</h3>
            <p className="mt-2 text-sm leading-6 text-slate-600">This information comes from your saved student profile. Use Edit profile to update fields supported by your account.</p>
          </section>
        </aside>
      </div>
    </div>
  );
};

export default StudentViewProfile;
