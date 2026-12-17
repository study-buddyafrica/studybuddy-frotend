import { describe, it } from "node:test";
import assert from "node:assert/strict";
import {
  bookingAmount,
  classifyTeacherBooking,
  eatDateKey,
  escrowStatusLabel,
  isVerifiedTeacher,
  maskPhone,
  splitSeventyThirty,
  teacherProfileSubjects,
  teacherStatusLabel,
  verificationLabel,
} from "../features/teachers/workspace/format";

describe("teacher workspace booking classification", () => {
  const now = new Date("2026-12-17T09:00:00Z");

  it("separates pending requests from accepted/confirmed upcoming and past sessions", () => {
    assert.equal(
      classifyTeacherBooking({ id: "a", status: "pending", scheduled_start: "2026-12-18T10:00:00Z" }, now),
      "pending",
    );
    assert.equal(
      classifyTeacherBooking({ id: "b", status: "accepted", scheduled_start: "2026-12-18T10:00:00Z" }, now),
      "upcoming",
    );
    assert.equal(
      classifyTeacherBooking({ id: "c", status: "confirmed", scheduled_start: "2026-12-18T10:00:00Z" }, now),
      "upcoming",
    );
    assert.equal(
      classifyTeacherBooking({ id: "d", status: "completed", scheduled_start: "2026-12-16T10:00:00Z" }, now),
      "past",
    );
    assert.equal(
      classifyTeacherBooking({ id: "e", status: "declined", scheduled_start: "2026-12-18T10:00:00Z" }, now),
      "cancelled",
    );
    assert.equal(
      classifyTeacherBooking({ id: "f", status: "confirmed", scheduled_start: "2026-12-10T10:00:00Z" }, now),
      "past",
    );
  });

  it("labels accepted requests honestly as awaiting student payment", () => {
    assert.match(teacherStatusLabel("accepted"), /awaiting student payment/i);
    assert.match(teacherStatusLabel("confirmed"), /escrow funded/i);
    assert.match(teacherStatusLabel("pending"), /review/i);
    assert.equal(escrowStatusLabel("held", "confirmed"), "Escrow held");
    assert.equal(escrowStatusLabel("none", "accepted"), "Awaiting student payment");
    assert.equal(escrowStatusLabel("none", "pending"), "Not funded yet");
  });
});

describe("teacher workspace math and identity helpers", () => {
  it("computes 70/30 splits without double-counting", () => {
    assert.deepEqual(splitSeventyThirty(1200), { educator: 840, platform: 360 });
    assert.deepEqual(splitSeventyThirty(1500), { educator: 1050, platform: 450 });
    assert.deepEqual(splitSeventyThirty(0), { educator: 0, platform: 0 });
  });

  it("extracts the lesson amount from total_amount or cost", () => {
    assert.equal(bookingAmount({ id: "x", scheduled_start: "2026-12-18T10:00:00Z", status: "confirmed", total_amount: "1200.00" }), 1200);
    assert.equal(bookingAmount({ id: "x", scheduled_start: "2026-12-18T10:00:00Z", status: "confirmed", cost: "900.50" }), 900.5);
    assert.equal(bookingAmount({ id: "x", scheduled_start: "2026-12-18T10:00:00Z", status: "confirmed" }), 0);
  });

  it("requires both is_verified and approved verification status", () => {
    assert.equal(isVerifiedTeacher({ is_verified: true, verification_status: "approved" }), true);
    assert.equal(isVerifiedTeacher({ is_verified: true, verification_status: "ongoing" }), false);
    assert.equal(isVerifiedTeacher({ is_verified: false, verification_status: "approved" }), false);
    assert.equal(verificationLabel({ is_verified: true, verification_status: "approved" }), "Verified Educator");
    assert.match(verificationLabel({ is_verified: false, verification_status: "rejected" }), /rejected/i);
  });

  it("normalizes subject refs and masks phone numbers", () => {
    assert.deepEqual(teacherProfileSubjects({ subjects: [{ name: "Mathematics" }, "Physics"] }), ["Mathematics", "Physics"]);
    assert.equal(maskPhone("+254712345678"), "+254•••678");
    assert.equal(maskPhone(""), "");
  });

  it("derives EAT date keys in Africa/Nairobi", () => {
    assert.equal(eatDateKey("2026-12-17T21:30:00Z"), "2026-12-18");
    assert.equal(eatDateKey("2026-12-17T20:59:00Z"), "2026-12-17");
  });
});
