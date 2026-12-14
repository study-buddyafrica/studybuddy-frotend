import { describe, it, after } from "node:test";
import assert from "node:assert/strict";
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import path from "node:path";
import { pathToFileURL } from "node:url";
import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import ts from "typescript";

const repoRoot = process.cwd();
const tmpDir = mkdtempSync(path.join(repoRoot, ".tmp-banner-test-"));

after(() => {
  rmSync(tmpDir, { recursive: true, force: true });
});

async function loadBannerComponent(): Promise<React.ComponentType<any>> {
  const bannerPath = path.join(
    repoRoot,
    "src/components/dashboard/DashboardUpgradeBanner.tsx",
  );
  const source = readFileSync(bannerPath, "utf8");
  const { outputText } = ts.transpileModule(source, {
    compilerOptions: {
      module: ts.ModuleKind.ESNext,
      jsx: ts.JsxEmit.React,
      target: ts.ScriptTarget.ES2022,
    },
  });
  const outFile = path.join(tmpDir, "DashboardUpgradeBanner.mjs");
  writeFileSync(outFile, outputText, "utf8");
  const mod = await import(pathToFileURL(outFile).href);
  assert.ok(mod.default, "DashboardUpgradeBanner default export must exist");
  return mod.default;
}

describe("DashboardUpgradeBanner", async () => {
  const DashboardUpgradeBanner = await loadBannerComponent();

  it("renders the coming-soon notice, reassurance copy, and dismiss button", () => {
    const html = renderToStaticMarkup(React.createElement(DashboardUpgradeBanner));

    assert.equal(html.includes("A refreshed dashboard experience is coming soon"), true);
    assert.equal(
      html.includes("All current dashboard features, lessons, and account tools remain active."),
      true,
    );
    assert.equal(html.includes('role="status"'), true);
    assert.equal(html.includes('data-testid="dashboard-upgrade-banner"'), true);
    assert.equal(html.includes('aria-label="Dismiss dashboard update notice"'), true);
  });

  it("renders nothing when dismissed", () => {
    const html = renderToStaticMarkup(
      React.createElement(DashboardUpgradeBanner, { defaultDismissed: true }),
    );
    assert.equal(html, "");
  });

  it("wires session-local dismiss handler without persistence side effects", () => {
    const bannerSrc = readFileSync(
      path.join(repoRoot, "src/components/dashboard/DashboardUpgradeBanner.tsx"),
      "utf8",
    );
    assert.equal(bannerSrc.includes("setDismissed(true)"), true);
    assert.equal(bannerSrc.includes("localStorage"), false);
    assert.equal(bannerSrc.includes("sessionStorage"), false);
  });
});

describe("DashboardUpgradeBanner integration", () => {
  it("is rendered in Student, Teacher, and Parent dashboards inside main content", () => {
    const studentSrc = readFileSync(
      path.join(repoRoot, "src/features/students/components/StudentDashboard.tsx"),
      "utf8",
    );
    const teacherSrc = readFileSync(
      path.join(repoRoot, "src/features/teachers/components/TeacherDashboard.tsx"),
      "utf8",
    );
    const parentSrc = readFileSync(
      path.join(repoRoot, "src/features/parents/components/ParentDashboard.tsx"),
      "utf8",
    );

    for (const [label, src] of [
      ["StudentDashboard", studentSrc],
      ["TeacherDashboard", teacherSrc],
      ["ParentDashboard", parentSrc],
    ] as const) {
      assert.equal(
        src.includes("@/components/dashboard/DashboardUpgradeBanner"),
        true,
        `${label} must import DashboardUpgradeBanner`,
      );
      assert.equal(
        src.includes("<DashboardUpgradeBanner />"),
        true,
        `${label} must render <DashboardUpgradeBanner />`,
      );
    }
  });

  it("does not touch /admin/dashboard", () => {
    const adminSrc = readFileSync(
      path.join(repoRoot, "src/app/admin/dashboard/page.tsx"),
      "utf8",
    );
    assert.equal(adminSrc.includes("DashboardUpgradeBanner"), false);
  });
});
