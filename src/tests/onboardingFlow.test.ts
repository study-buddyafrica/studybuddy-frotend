import { describe, it } from "node:test";
import assert from "node:assert/strict";

const {
  calculateTeacherPayout,
  clampOnboardingStep,
  getOnboardingPath,
  getPostAuthRedirect,
  stepNumberFromOnboardingStep,
} = await import("../utils/onboardingRoutes.ts");
const { normalizeCurriculumType, onboardingPayloads } = await import("../services/onboardingService.ts");

describe("onboardingRoutes step-1 non-reentry & role clamping", () => {
  it("clamps student and teacher minimum onboarding step to 2", () => {
    assert.equal(clampOnboardingStep("student", 1), 2);
    assert.equal(clampOnboardingStep("student", "1"), 2);
    assert.equal(clampOnboardingStep("student", 0), 2);
    assert.equal(clampOnboardingStep("student", null), 2);
    assert.equal(clampOnboardingStep("teacher", 1), 2);
    assert.equal(clampOnboardingStep("teacher", 3), 3);
    assert.equal(clampOnboardingStep("teacher", 4), 4);
    assert.equal(clampOnboardingStep("teacher", 9), 4);
  });

  it("preserves parent onboarding step bounds [1..4] without broadening scope", () => {
    assert.equal(clampOnboardingStep("parent", 1), 1);
    assert.equal(clampOnboardingStep("parent", 2), 2);
    assert.equal(clampOnboardingStep("parent", 4), 4);
  });

  it("getOnboardingPath never emits ?step=1 for student or teacher", () => {
    assert.equal(getOnboardingPath("student", 1), "/onboarding/student?step=2");
    assert.equal(getOnboardingPath("teacher", 1), "/onboarding/teacher?step=2");
    assert.equal(getOnboardingPath("student", 3), "/onboarding/student?step=3");
    assert.equal(getOnboardingPath("teacher", 4), "/onboarding/teacher?step=4");
  });

  it("getPostAuthRedirect sends pending_otp to /verify-code and step_2_profile to ?step=2", () => {
    assert.equal(
      getPostAuthRedirect({ role: "student", onboarding_step: "pending_otp" }),
      "/verify-code",
    );
    assert.equal(
      getPostAuthRedirect({ role: "teacher", onboarding_step: "step_2_profile" }),
      "/onboarding/teacher?step=2",
    );
    assert.equal(
      getPostAuthRedirect({ role: "student", onboarding_step: "step_3_academic_kyc" }),
      "/onboarding/student?step=3",
    );
    assert.equal(
      getPostAuthRedirect({ role: "teacher", onboarding_step: "completed" }),
      "/teacher-dashboard",
    );
    assert.equal(
      stepNumberFromOnboardingStep("step_4_launch"),
      4,
    );
  });
});

describe("onboarding curriculum & teacher 30/70 payout calculations", () => {
  it("normalizes CBC, 8-4-4, IGCSE, and university/other curricula", () => {
    assert.equal(normalizeCurriculumType("cbc"), "CBC");
    assert.equal(normalizeCurriculumType("844"), "8_4_4");
    assert.equal(normalizeCurriculumType("cambridge"), "IGCSE");
    assert.equal(normalizeCurriculumType("university"), "OTHER");
  });

  it("computes exact 30% platform fee and 70% teacher net payout", () => {
    const res = calculateTeacherPayout(1200);
    assert.equal(res.gross, 1200);
    assert.equal(res.platformFeeKes, 360);
    assert.equal(res.teacherNetKes, 840);

    const starter = calculateTeacherPayout(800);
    assert.equal(starter.platformFeeKes, 240);
    assert.equal(starter.teacherNetKes, 560);
  });

  it("builds studentStep2 payload with university and k12 education_level_code without unsupported fields", () => {
    const k12 = onboardingPayloads.studentStep2({
      curriculum_type: "cbc",
      education_level_code: "k12",
      school_name: "  Alliance High  ",
    });
    assert.equal(k12.curriculum_type, "CBC");
    assert.equal(k12.education_level_code, "k12");
    assert.equal(k12.school_name, "Alliance High");
    assert.equal("auto_enroll_study_group" in k12, false);
    assert.equal("parent_email" in k12, false);

    const uni = onboardingPayloads.studentStep2({
      curriculum_type: "OTHER",
      education_level_code: "university",
      school_name: "University of Nairobi",
    });
    assert.equal(uni.curriculum_type, "OTHER");
    assert.equal(uni.education_level_code, "university");
  });
});