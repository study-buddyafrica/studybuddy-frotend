import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import path from "node:path";

const {
  FAQ_CATEGORIES,
  FAQ_CONTACT_PANEL,
  FAQ_ITEMS,
  filterFaqItems,
} = await import("../components/faq/faqData.ts");

const repoRoot = process.cwd();

describe("SBA-DEL-2026-007 /faq page contract & isolation", () => {
  it("isolates /faq outside (public)/layout.tsx and uses page-local shell", () => {
    assert.equal(
      existsSync(path.join(repoRoot, "src/app/(public)/faq/page.tsx")),
      false,
    );
    assert.equal(existsSync(path.join(repoRoot, "src/app/faq/page.tsx")), true);

    const pageSrc = readFileSync(path.join(repoRoot, "src/app/faq/page.tsx"), "utf8");
    const clientSrc = readFileSync(
      path.join(repoRoot, "src/components/faq/FaqClient.tsx"),
      "utf8",
    );

    assert.equal(pageSrc.includes("Plus_Jakarta_Sans"), true);
    assert.equal(pageSrc.includes("@/components/landing/LandingHeader"), true);
    assert.equal(pageSrc.includes("@/components/landing/LandingFooter"), true);
    assert.equal(pageSrc.includes("@/components/Navbar"), false);
    assert.equal(pageSrc.includes("@/components/Footer"), false);
    assert.equal(clientSrc.includes("aria-expanded={isOpen}"), true);
    assert.equal(clientSrc.includes("aria-controls={panelId}"), true);
    assert.equal(clientSrc.includes("aria-pressed={isSelected}"), true);
    assert.equal(clientSrc.includes("fetch("), false);
    assert.equal(clientSrc.includes("axios"), false);
  });

  it("filters displayed questions/answers accurately and composes with category filters", () => {
    assert.ok(FAQ_ITEMS.length >= 6);
    for (const cat of FAQ_CATEGORIES) {
      if (cat.id !== "all") {
        assert.ok(
          FAQ_ITEMS.some((item) => item.category === cat.id),
          `Expected at least one FAQ item for category ${cat.id}`,
        );
      }
    }

    const mpesaAll = filterFaqItems(FAQ_ITEMS, "Paystack", "all");
    assert.ok(mpesaAll.length >= 1);

    const mpesaInTutors = filterFaqItems(FAQ_ITEMS, "Paystack", "tutors");
    assert.equal(mpesaInTutors.length, 0);

    const tutorsOnly = filterFaqItems(FAQ_ITEMS, "", "tutors");
    assert.ok(tutorsOnly.every((item) => item.category === "tutors"));
  });

  it("omits unverified claims, 24/7 promises, response-time promises, and invented query params", () => {
    const dataSrc = readFileSync(
      path.join(repoRoot, "src/components/faq/faqData.ts"),
      "utf8",
    );
    const clientSrc = readFileSync(
      path.join(repoRoot, "src/components/faq/FaqClient.tsx"),
      "utf8",
    );
    const pageSrc = readFileSync(path.join(repoRoot, "src/app/faq/page.tsx"), "utf8");
    const combined = `${dataSrc}\n${clientSrc}\n${pageSrc}`;

    assert.equal(combined.includes("24/7"), false);
    assert.equal(combined.includes("tel:"), false);
    assert.equal(combined.includes("?role="), false);
    assert.equal(combined.includes("?plan="), false);
    assert.equal(/\bleading\b(?!-)/.test(combined), false);
    assert.equal(combined.includes("rollover"), false);
    assert.equal(combined.includes("within 24 hours"), false);
  });

  it("uses only verified contact endpoints and existing public routes", () => {
    assert.equal(FAQ_CONTACT_PANEL.whatsappHref, "https://wa.me/254790624153");
    assert.equal(FAQ_CONTACT_PANEL.emailHref, "mailto:info@studybuddy.africa");

    const allowedHrefs = new Set([
      "/about-us",
      "/tutors",
      "/programs/primary-secondary",
      "/programs/university",
      "/lessons",
      "/pricing",
      "/signup",
    ]);

    for (const item of FAQ_ITEMS) {
      for (const link of item.links ?? []) {
        assert.ok(
          allowedHrefs.has(link.href),
          `Unexpected FAQ link href: ${link.href}`,
        );
      }
    }
  });
});
