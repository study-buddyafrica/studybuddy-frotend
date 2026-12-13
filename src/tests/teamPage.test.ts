import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import path from "node:path";

const {
  TEAM_CTA,
  TEAM_HERO,
  TEAM_MEMBERS,
  TEAM_PRINCIPLES,
} = await import("../components/team/teamData.ts");

const repoRoot = process.cwd();

describe("Public Our Team page (/team) contract & isolation", () => {
  it("uses only the four evidence-backed team members and three principles", () => {
    assert.equal(TEAM_HERO.badge, "OUR TEAM");
    assert.equal(TEAM_HERO.title, "The Educators & Builders Behind StudyBuddy Africa");
    assert.equal(TEAM_MEMBERS.length, 4);
    assert.deepEqual(
      TEAM_MEMBERS.map((m) => m.name),
      ["Faith Ondieki", "Eli Keli Muthoka", "Benson Mwanake", "Dan Mike Atei"],
    );
    assert.equal(TEAM_PRINCIPLES.length, 3);
  });

  it("uses only verified existing CTA routes", () => {
    assert.equal(TEAM_CTA.primaryHref, "/signup?role=teacher");
    assert.equal(TEAM_CTA.secondaryHref, "/about-us");
    assert.equal(existsSync(path.join(repoRoot, "src/app/about-us/page.tsx")), true);
    assert.equal(existsSync(path.join(repoRoot, "src/app/(auth)/signup/page.tsx")), true);
  });

  it("isolates /team outside MainLayout and scopes Plus Jakarta Sans", () => {
    const pageSrc = readFileSync(path.join(repoRoot, "src/app/team/page.tsx"), "utf8");
    assert.equal(pageSrc.includes("use client"), false);
    assert.equal(pageSrc.includes("Plus_Jakarta_Sans"), true);
    assert.equal(pageSrc.includes("@/components/landing/LandingHeader"), true);
    assert.equal(pageSrc.includes("@/components/landing/LandingFooter"), true);
    assert.equal(pageSrc.includes("activeHref=\"/team\""), true);
    assert.equal(pageSrc.includes("MainLayout"), false);
    assert.equal(pageSrc.includes("@/components/Navbar"), false);
    assert.equal(pageSrc.includes("@/components/Footer"), false);
    assert.equal(pageSrc.includes("MeetTheTeamPage"), false);
  });

  it("contains zero mock, inactive, legacy names, synthetic URLs, or personal emails", () => {
    const dataSrc = readFileSync(path.join(repoRoot, "src/components/team/teamData.ts"), "utf8");
    const pageSrc = readFileSync(path.join(repoRoot, "src/app/team/page.tsx"), "utf8");
    const combined = `${dataSrc}\n${pageSrc}`;

    const forbiddenTokens = [
      "Samuel Ochieng",
      "Grace Wanjiku",
      "Victor",
      "Wilson",
      "James Kano",
      "Godfrey",
      "Davies",
      "lh3.googleusercontent.com",
      "linkedin.com",
    ];

    for (const token of forbiddenTokens) {
      assert.equal(
        combined.includes(token),
        false,
        `Unexpected forbidden token found in /team sources: ${token}`,
      );
    }

    assert.equal(
      /[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/i.test(combined),
      false,
      "Personal or placeholder email addresses must not appear in /team sources",
    );
  });
});
