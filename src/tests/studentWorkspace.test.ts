import { describe, it } from "node:test";
import assert from "node:assert/strict";
import {
  bookingDisplayTitle,
  classifyBooking,
  errorMessageFrom,
  escrowLabel,
  formatKES,
  formatKESCompact,
  normalizeStringList,
  pickInitials,
  statusLabel,
  teacherSubjects,
} from "../features/students/workspace/format";

describe("student workspace booking classification", () => {
  it("treats declined requests as cancelled, never upcoming", () => {
    assert.equal(classifyBooking({ id: "a", scheduled_start: "2026-12-20T10:00:00Z", status: "declined" }), "cancelled");
    assert.equal(classifyBooking({ id: "b", scheduled_start: "2026-12-20T10:00:00Z", status: "pending" }), "upcoming");
    assert.equal(classifyBooking({ id: "c", scheduled_start: "2026-12-20T10:00:00Z", status: "accepted" }), "upcoming");
    assert.equal(classifyBooking({ id: "d", scheduled_start: "2026-12-20T10:00:00Z", status: "confirmed" }), "upcoming");
    assert.equal(classifyBooking({ id: "e", scheduled_start: "2026-12-20T10:00:00Z", status: "cancelled" }), "cancelled");
    assert.equal(classifyBooking({ id: "f", scheduled_start: "2026-12-20T10:00:00Z", status: "completed" }), "completed");
  });

  it("prefers display names over raw identifiers and falls back honestly", () => {
    const base = { id: "1", scheduled_start: "2026-12-20T10:00:00Z", status: "pending" };
    assert.equal(bookingDisplayTitle({ ...base, subject_name: "Mathematics" }), "Mathematics");
    assert.equal(
      bookingDisplayTitle({ ...base, subject_name: "", course_title: "Calculus I" }),
      "Calculus I",
    );
    assert.equal(bookingDisplayTitle({ ...base, notes: "Quadratic equations" }), "Quadratic equations");
    assert.equal(bookingDisplayTitle(base), "Lesson");
  });

  it("labels every PR #91 booking status for students", () => {
    assert.match(statusLabel("pending"), /review/i);
    assert.match(statusLabel("accepted"), /confirm/i);
    assert.match(statusLabel("confirmed"), /escrow/i);
    assert.match(statusLabel("declined"), /declined/i);
    assert.match(statusLabel("cancelled"), /cancelled/i);
    assert.match(statusLabel("completed"), /completed/i);
    assert.equal(escrowLabel("held"), "Escrow held");
    assert.equal(escrowLabel("none"), "No escrow hold yet");
  });
});

describe("student workspace formatting helpers", () => {
  it("formats KES amounts without inventing values", () => {
    assert.equal(formatKES("1200.00"), "KES 1,200.00");
    assert.equal(formatKES(null), "KES 0.00");
    assert.equal(formatKESCompact("4200.00"), "KES 4,200");
    assert.equal(formatKESCompact("840.50"), "KES 840.50");
  });

  it("normalizes polymorphic subject arrays", () => {
    assert.deepEqual(normalizeStringList(["Mathematics", { name: "Physics" }, null, { label: "Chemistry" }]), [
      "Mathematics",
      "Physics",
      "Chemistry",
    ]);
    assert.deepEqual(teacherSubjects([{ id: 1, name: "Biology" }]), ["Biology"]);
    assert.deepEqual(teacherSubjects(["English"]), ["English"]);
    assert.deepEqual(normalizeStringList(undefined), []);
  });

  it("derives initials safely", () => {
    assert.equal(pickInitials("Grace Wanjiku"), "GW");
    assert.equal(pickInitials("Amina"), "AM");
    assert.equal(pickInitials(""), "SB");
  });

  it("surfaces auth and server errors instead of mapping them to empty success", () => {
    assert.match(errorMessageFrom({ status: 401 }), /session has expired/i);
    assert.match(errorMessageFrom({ status: 403 }), /permission/i);
    assert.match(errorMessageFrom({ status: 500 }), /server/i);
    assert.equal(errorMessageFrom({ message: "Insufficient funds" }), "Insufficient funds");
  });
});
