import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import path from "node:path";

const {
  DEFAULT_TUTOR_FILTERS,
  TUTORS_CTA,
  extractAvailableGrades,
  extractAvailableSubjects,
  filterPublicTutors,
  normalizePublicTutor,
} = await import("../components/tutors/tutorsData.ts");

const repoRoot = process.cwd();

describe("Public Tutors Directory (/tutors) contract & isolation", () => {
  it("normalizes TeacherProfileListSerializer payloads without inventing missing fields", () => {
    const normalized = normalizePublicTutor({
      id: "t-101",
      full_name: "  Faith Njeri  ",
      bio: "  Structured KCSE Mathematics specialist. ",
      hourly_rate: "1500.00",
      subjects: [
        { id: 1, name: "Mathematics" },
        { id: 2, name: "Physics" },
      ],
      is_verified: true,
      profile_picture: "https://via.placeholder.com/150",
      grade: ["Form 3", "Form 4"],
      experience: 0,
      school: null,
    });

    assert.ok(normalized);
    assert.equal(normalized.fullName, "Faith Njeri");
    assert.equal(normalized.initials, "FN");
    assert.equal(normalized.hourlyRate, 1500);
    assert.deepEqual(normalized.subjects, ["Mathematics", "Physics"]);
    assert.deepEqual(normalized.grades, ["Form 3", "Form 4"]);
    assert.equal(normalized.isVerified, true);
    assert.equal(normalized.profilePicture, null);
    assert.equal(normalized.experience, null);
    assert.equal(normalized.locationLabel, null);
  });

  it("filters tutors accurately by search, subject, grade, and hourly rate", () => {
    const tutors = [
      normalizePublicTutor({
        id: "1",
        full_name: "Alice Muthoni",
        bio: "Biology and Chemistry tutor",
        hourly_rate: "900.00",
        subjects: [{ id: 1, name: "Biology" }],
        is_verified: true,
        grade: ["Grade 8"],
        experience: 4,
        school: { id: 1, name: "Westlands Academy", city: "Nairobi", country: "Kenya" },
      })!,
      normalizePublicTutor({
        id: "2",
        full_name: "Brian Otieno",
        bio: "Python and Computer Studies",
        hourly_rate: "2500.00",
        subjects: [{ id: 2, name: "Computer Studies" }],
        is_verified: true,
        grade: ["Form 4"],
        experience: 6,
        school: { id: 2, name: "Kisumu High", city: "Kisumu", country: "Kenya" },
      })!,
    ];

    assert.deepEqual(extractAvailableSubjects(tutors), ["Biology", "Computer Studies"]);
    assert.deepEqual(extractAvailableGrades(tutors), ["Form 4", "Grade 8"]);

    assert.equal(
      filterPublicTutors(tutors, { ...DEFAULT_TUTOR_FILTERS, search: "kisumu" }).length,
      1,
    );
    assert.equal(
      filterPublicTutors(tutors, { ...DEFAULT_TUTOR_FILTERS, subject: "Biology" }).length,
      1,
    );
    assert.equal(
      filterPublicTutors(tutors, { ...DEFAULT_TUTOR_FILTERS, rateRange: "over-2000" }).length,
      1,
    );
    assert.equal(
      filterPublicTutors(tutors, { ...DEFAULT_TUTOR_FILTERS, rateRange: "1000-2000" }).length,
      0,
    );
  });

  it("isolates /tutors outside (public)/layout.tsx and preserves verified CTA routes", () => {
    assert.equal(
      existsSync(path.join(repoRoot, "src/app/(public)/tutors/page.tsx")),
      false,
    );
    assert.equal(existsSync(path.join(repoRoot, "src/app/tutors/page.tsx")), true);
    assert.equal(TUTORS_CTA.primaryHref, "/signup?role=teacher");
    assert.equal(TUTORS_CTA.secondaryHref, "/team");
    assert.equal(existsSync(path.join(repoRoot, "src/app/(auth)/signup/page.tsx")), true);
    assert.equal(existsSync(path.join(repoRoot, "src/app/team/page.tsx")), true);

    const pageSrc = readFileSync(path.join(repoRoot, "src/app/tutors/page.tsx"), "utf8");
    assert.equal(pageSrc.includes("Plus_Jakarta_Sans"), true);
    assert.equal(pageSrc.includes("@/components/landing/LandingHeader"), true);
    assert.equal(pageSrc.includes("@/components/landing/LandingFooter"), true);
    assert.equal(pageSrc.includes("@/components/Navbar"), false);
    assert.equal(pageSrc.includes("@/components/Footer"), false);
  });

  it("contains zero hardcoded mock tutors, rejected Stitch portraits, or fabricated metrics", () => {
    const dataSrc = readFileSync(
      path.join(repoRoot, "src/components/tutors/tutorsData.ts"),
      "utf8",
    );
    const clientSrc = readFileSync(
      path.join(repoRoot, "src/components/tutors/TutorsDirectoryClient.tsx"),
      "utf8",
    );
    const combined = `${dataSrc}\n${clientSrc}`;

    const forbiddenTokens = [
      "Kwamboka Abigael",
      "Peace Omondi",
      "Kamau Mwangi",
      "Wanjiku Kamau",
      "Chidi Okafor",
      "Amina Hassan",
      "David Mutua",
      "Grace Mensah",
      "Samuel Kariuki",
      "lh3.googleusercontent.com",
      "tutor-wanjiku-kamau",
    ];

    for (const token of forbiddenTokens) {
      assert.equal(
        combined.includes(token),
        false,
        `Unexpected forbidden token found in /tutors sources: ${token}`,
      );
    }
  });
});
