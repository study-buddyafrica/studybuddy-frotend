import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import path from "node:path";
import {
  LESSONS_PAGE_CONTENT,
  PRIMARY_SECONDARY_PAGE_CONTENT,
  UNIVERSITY_PAGE_CONTENT,
} from "@/components/programs/programsData";

const ROOT = process.cwd();
const ALLOWED_ROUTES = [
  "/tutors",
  "/pricing",
  "/signup",
  "/signup?role=student",
  "/signup?role=parent",
  "/programs/university",
  "/programs/primary-secondary",
  "/lessons",
];

describe("SBA-DEL-2026-007 Programs Batch (/lessons, /programs/university, /programs/primary-secondary)", () => {
  it("places all three routes outside (public) layout and uses LandingHeader/LandingFooter", () => {
    const routes = [
      {
        file: "src/app/lessons/page.tsx",
        href: "/lessons",
      },
      {
        file: "src/app/programs/university/page.tsx",
        href: "/programs/university",
      },
      {
        file: "src/app/programs/primary-secondary/page.tsx",
        href: "/programs/primary-secondary",
      },
    ];

    for (const route of routes) {
      const fullPath = path.join(ROOT, route.file);
      assert.equal(existsSync(fullPath), true, `${route.file} must exist`);
      const source = readFileSync(fullPath, "utf8");
      assert.match(source, /<LandingHeader activeHref="/);
      assert.ok(source.includes(`activeHref="${route.href}"`));
      assert.ok(source.includes("<LandingFooter />"));
      assert.doesNotMatch(source, /Navbar|\(public\)/);
    }
  });

  it("/lessons renders a truthful empty/coming-soon catalog state with zero fake videos or playback", () => {
    const lessonsSource = readFileSync(
      path.join(ROOT, "src/app/lessons/page.tsx"),
      "utf8",
    );
    const dataSource = readFileSync(
      path.join(ROOT, "src/components/programs/programsData.ts"),
      "utf8",
    );

    assert.match(
      LESSONS_PAGE_CONTENT.emptyCatalog.title,
      /Coming Soon/i,
    );
    assert.doesNotMatch(lessonsSource, /<video|react-player|onPlay|08:45|06:20|11:10/i);
    assert.doesNotMatch(
      dataSource,
      /lh3\.googleusercontent\.com|Mastering Quadratic Equations|Cell Structure & Active Transport/i,
    );
  });

  it("uses only verified CTA destinations across all three routes", () => {
    const ctas = [
      LESSONS_PAGE_CONTENT.hero.primaryCta.href,
      LESSONS_PAGE_CONTENT.hero.secondaryCta.href,
      ...LESSONS_PAGE_CONTENT.emptyCatalog.actions.map((a) => a.href),
      LESSONS_PAGE_CONTENT.bottomCta.primaryCta.href,
      LESSONS_PAGE_CONTENT.bottomCta.secondaryCta.href,
      UNIVERSITY_PAGE_CONTENT.hero.primaryCta.href,
      UNIVERSITY_PAGE_CONTENT.hero.secondaryCta.href,
      UNIVERSITY_PAGE_CONTENT.pricingStrip.primaryCta.href,
      UNIVERSITY_PAGE_CONTENT.pricingStrip.secondaryCta.href,
      UNIVERSITY_PAGE_CONTENT.bottomCta.primaryCta.href,
      UNIVERSITY_PAGE_CONTENT.bottomCta.secondaryCta.href,
      PRIMARY_SECONDARY_PAGE_CONTENT.hero.primaryCta.href,
      PRIMARY_SECONDARY_PAGE_CONTENT.hero.secondaryCta.href,
      PRIMARY_SECONDARY_PAGE_CONTENT.bottomCta.primaryCta.href,
      PRIMARY_SECONDARY_PAGE_CONTENT.bottomCta.secondaryCta.href,
    ];

    for (const href of ctas) {
      assert.ok(
        ALLOWED_ROUTES.includes(href),
        `Unexpected CTA destination: ${href}`,
      );
    }
  });

  it("keeps University and Primary/Secondary tracks free of fabricated outcomes or generated person images", () => {
    assert.equal(UNIVERSITY_PAGE_CONTENT.faculties.length, 4);
    assert.equal(PRIMARY_SECONDARY_PAGE_CONTENT.tracks.length, 3);
    assert.ok(PRIMARY_SECONDARY_PAGE_CONTENT.subjects.length >= 8);

    const files = [
      "src/app/programs/university/page.tsx",
      "src/app/programs/primary-secondary/page.tsx",
      "src/components/programs/programsData.ts",
    ];
    for (const file of files) {
      const src = readFileSync(path.join(ROOT, file), "utf8");
      assert.doesNotMatch(src, /lh3\.googleusercontent\.com|24\/7|free trial|33%/i);
    }
  });
});
