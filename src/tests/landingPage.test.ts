import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import path from "node:path";

const {
  FAQ_PREVIEW_ITEMS,
  FEATURED_EDUCATORS,
  HOW_IT_WORKS_STEPS,
  LANDING_FOOTER_COLUMNS,
  LANDING_PROGRAMS_DROPDOWN,
  PROGRAM_TRACKS,
  ROLE_CARDS,
  TESTIMONIALS,
  VIDEO_LESSONS,
} = await import("../components/landing/landingData.ts");

const repoRoot = process.cwd();

describe("Public landing page (/) contract & assets", () => {
  it("maps all 7 exported raster assets to existing files under public/images/landing/", () => {
    const heroPath = path.join(repoRoot, "public/images/landing/hero-live-session.jpg");
    assert.equal(existsSync(heroPath), true, "hero-live-session.jpg must exist");

    const educatorPaths = FEATURED_EDUCATORS.map((e) => path.join(repoRoot, "public", e.imageSrc));
    const videoPaths = VIDEO_LESSONS.map((v) => path.join(repoRoot, "public", v.imageSrc));
    assert.equal(educatorPaths.length, 3);
    assert.equal(videoPaths.length, 3);

    for (const filePath of [...educatorPaths, ...videoPaths]) {
      assert.equal(existsSync(filePath), true, `Missing asset: ${filePath}`);
    }
  });

  it("uses only verified existing destinations without unbuilt /programs/* or /lessons routes", () => {
    const allHrefs = [
      ...LANDING_PROGRAMS_DROPDOWN.map((i) => i.href),
      ...PROGRAM_TRACKS.map((i) => i.href),
      ...ROLE_CARDS.map((i) => i.href),
      ...LANDING_FOOTER_COLUMNS.flatMap((c) => c.links.map((l) => l.href)),
    ];

    for (const href of allHrefs) {
      assert.equal(href.startsWith("/programs/"), false, `Unexpected unbuilt route: ${href}`);
      assert.notEqual(href, "/lessons", "Unexpected unbuilt /lessons route");
    }
  });

  it("preserves Q3/Q4 conservative defaults: exact FAQ answers, Amina K., and 2026 copyright", () => {
    const faqSource = readFileSync(path.join(repoRoot, "src/app/(public)/faq/page.tsx"), "utf8");
    assert.equal(FAQ_PREVIEW_ITEMS.length, 4);
    for (const item of FAQ_PREVIEW_ITEMS.slice(1)) {
      assert.equal(
        faqSource.includes(item.answer),
        true,
        `FAQ answer for ${item.id} must match src/app/(public)/faq/page.tsx`,
      );
    }

    const amina = TESTIMONIALS.find((t) => t.id === "amina-k");
    assert.equal(amina?.author, "Amina K.");
    assert.equal(HOW_IT_WORKS_STEPS.length, 3);

    const footerSrc = readFileSync(
      path.join(repoRoot, "src/components/landing/LandingFooter.tsx"),
      "utf8",
    );
    assert.equal(footerSrc.includes("2026 StudyBuddy Africa"), true);
  });

  it("scopes Plus Jakarta Sans and landing header/footer to / without altering shared Navbar/Footer", () => {
    const pageSrc = readFileSync(path.join(repoRoot, "src/app/page.tsx"), "utf8");
    assert.equal(pageSrc.includes("Plus_Jakarta_Sans"), true);
    assert.equal(pageSrc.includes("@/components/landing/LandingHeader"), true);
    assert.equal(pageSrc.includes("@/components/landing/LandingFooter"), true);
    assert.equal(pageSrc.includes("@/components/Navbar"), false);
    assert.equal(pageSrc.includes("@/components/Footer"), false);
    assert.equal(pageSrc.includes("/images/landing/hero-live-session.jpg"), true);
  });
});
