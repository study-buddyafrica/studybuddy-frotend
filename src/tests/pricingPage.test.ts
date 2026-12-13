import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import path from "node:path";

const {
  PRICING_FAQS,
  PRICING_FINAL_CTA,
  PRICING_HERO,
  PRICING_TIERS,
  PRICING_TRUST_STRIP,
} = await import("../components/pricing/pricingData.ts");

const repoRoot = process.cwd();

describe("SBA-DEL-2026-007 /pricing page contract & isolation", () => {
  it("enforces exact Monthly and Pay-As-You-Go KES rates and hours", () => {
    assert.equal(PRICING_HERO.title, "Simple, Transparent Pricing");
    assert.equal(PRICING_TIERS.length, 3);

    const byId = Object.fromEntries(PRICING_TIERS.map((tier) => [tier.id, tier]));

    assert.equal(byId.basic.monthlyPriceLabel, "KES 3,000");
    assert.equal(byId.basic.monthlyUnitLabel, "/month");
    assert.equal(byId.basic.paygPriceLabel, "KES 1,650");
    assert.equal(byId.basic.paygUnitLabel, "/hour");
    assert.equal(byId.basic.hoursCount, 2);

    assert.equal(byId.standard.monthlyPriceLabel, "KES 5,000");
    assert.equal(byId.standard.monthlyUnitLabel, "/month");
    assert.equal(byId.standard.paygPriceLabel, "KES 1,450");
    assert.equal(byId.standard.paygUnitLabel, "/hour");
    assert.equal(byId.standard.hoursCount, 5);
    assert.equal(byId.standard.popular, true);

    assert.equal(byId.premium.monthlyPriceLabel, "KES 8,000");
    assert.equal(byId.premium.monthlyUnitLabel, "/month");
    assert.equal(byId.premium.paygPriceLabel, "KES 1,250");
    assert.equal(byId.premium.paygUnitLabel, "/hour");
    assert.equal(byId.premium.hoursCount, 10);
  });

  it("never publishes the false 33% savings claim or unverified policy promises", () => {
    const dataSrc = readFileSync(
      path.join(repoRoot, "src/components/pricing/pricingData.ts"),
      "utf8",
    );
    const clientSrc = readFileSync(
      path.join(repoRoot, "src/components/pricing/PricingExperienceClient.tsx"),
      "utf8",
    );
    const pageSrc = readFileSync(
      path.join(repoRoot, "src/app/pricing/page.tsx"),
      "utf8",
    );
    const combined = `${dataSrc}\n${clientSrc}\n${pageSrc}`;

    assert.equal(combined.includes("33%"), false);
    assert.equal(combined.includes("?plan="), false);
    assert.equal(combined.includes("rollover"), false);
    assert.equal(combined.includes("instant credit"), false);
    assert.equal(combined.includes("full refund"), false);

    // Standard savings note uses mathematically accurate 31%
    const standard = PRICING_TIERS.find((tier) => tier.id === "standard");
    assert.ok(standard?.monthlySubnote?.includes("31%"));
  });

  it("routes all plan CTAs strictly to generic /signup and keeps verified trust/FAQ copy", () => {
    for (const tier of PRICING_TIERS) {
      assert.equal(tier.ctaHref, "/signup");
    }
    assert.equal(PRICING_FINAL_CTA.primaryHref, "/signup");
    assert.equal(PRICING_FINAL_CTA.secondaryHref, "/tutors");

    const badgeLabels = PRICING_TRUST_STRIP.badges.map((b) => b.label);
    assert.deepEqual(badgeLabels, ["M-Pesa", "Visa", "Mastercard", "Paystack Escrow"]);
    assert.equal(PRICING_FAQS.length, 4);
    assert.ok(
      PRICING_FAQS.some((item) => item.answer.includes("80% session attendance")),
    );
  });

  it("isolates /pricing outside (public)/layout.tsx and avoids backend/provider calls", () => {
    assert.equal(
      existsSync(path.join(repoRoot, "src/app/(public)/pricing/page.tsx")),
      false,
    );
    assert.equal(existsSync(path.join(repoRoot, "src/app/pricing/page.tsx")), true);

    const pageSrc = readFileSync(path.join(repoRoot, "src/app/pricing/page.tsx"), "utf8");
    const clientSrc = readFileSync(
      path.join(repoRoot, "src/components/pricing/PricingExperienceClient.tsx"),
      "utf8",
    );

    assert.equal(pageSrc.includes("Plus_Jakarta_Sans"), true);
    assert.equal(pageSrc.includes("@/components/landing/LandingHeader"), true);
    assert.equal(pageSrc.includes("@/components/landing/LandingFooter"), true);
    assert.equal(pageSrc.includes("@/components/Navbar"), false);
    assert.equal(pageSrc.includes("@/components/Footer"), false);
    assert.equal(clientSrc.includes("fetch("), false);
    assert.equal(clientSrc.includes("axios"), false);
    assert.equal(clientSrc.includes("PaystackPop"), false);
  });
});
