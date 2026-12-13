import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import path from "node:path";

const {
  ABOUT_CTA,
  ABOUT_HERO,
  ABOUT_METRICS,
  ABOUT_PILLARS,
  ABOUT_WHY_CHOOSE,
} = await import("../components/about/aboutData.ts");

const repoRoot = process.cwd();

describe("Public About Us page (/about-us) contract & isolation", () => {
  it("preserves exact Figma 191:914 copy counts and metrics", () => {
    assert.equal(ABOUT_HERO.badge, "OUR STORY");
    assert.equal(ABOUT_HERO.title, "Democratizing Quality Education Across Africa");
    assert.equal(ABOUT_METRICS.length, 4);
    assert.deepEqual(
      ABOUT_METRICS.map((m) => m.value),
      ["50,000+", "500+", "4 Curricula", "98%"],
    );
    assert.equal(ABOUT_PILLARS.length, 2);
    assert.deepEqual(
      ABOUT_PILLARS.map((p) => p.title),
      ["Our Vision", "Our Mission"],
    );
    assert.equal(ABOUT_WHY_CHOOSE.features.length, 6);
  });

  it("uses only verified existing CTA routes without unbuilt destinations", () => {
    assert.equal(ABOUT_CTA.primaryHref, "/signup");
    assert.equal(ABOUT_CTA.secondaryHref, "/team");
    assert.equal(existsSync(path.join(repoRoot, "src/app/team/page.tsx")), true);
  });

  it("isolates /about-us outside (public)/layout.tsx and scopes Plus Jakarta Sans", () => {
    assert.equal(
      existsSync(path.join(repoRoot, "src/app/(public)/about-us/page.tsx")),
      false,
      "src/app/(public)/about-us/page.tsx must be moved to src/app/about-us/page.tsx",
    );
    const pageSrc = readFileSync(path.join(repoRoot, "src/app/about-us/page.tsx"), "utf8");
    assert.equal(pageSrc.includes("Plus_Jakarta_Sans"), true);
    assert.equal(pageSrc.includes("@/components/landing/LandingHeader"), true);
    assert.equal(pageSrc.includes("@/components/landing/LandingFooter"), true);
    assert.equal(pageSrc.includes("activeHref=\"/about-us\""), true);
    assert.equal(pageSrc.includes("@/components/Navbar"), false);
    assert.equal(pageSrc.includes("@/components/Footer"), false);
  });

  it("supports activeHref and pathname detection in LandingHeader without altering / default", () => {
    const headerSrc = readFileSync(
      path.join(repoRoot, "src/components/landing/LandingHeader.tsx"),
      "utf8",
    );
    assert.equal(headerSrc.includes("usePathname"), true);
    assert.equal(headerSrc.includes("activeHref"), true);
    assert.equal(headerSrc.includes("aria-current"), true);
  });
});
