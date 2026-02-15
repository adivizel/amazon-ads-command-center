import { describe, it } from "node:test";
import * as assert from "node:assert";
import * as fs from "node:fs";
import * as path from "node:path";

import { fileURLToPath } from "node:url";
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT = path.resolve(__dirname, "../..");

describe("US-001: Project scaffold", () => {
  it("package.json has required dependencies", () => {
    const pkg = JSON.parse(
      fs.readFileSync(path.join(ROOT, "package.json"), "utf-8")
    );
    assert.ok(pkg.dependencies.next);
    assert.ok(pkg.dependencies.react);
    assert.ok(pkg.devDependencies.tailwindcss);
  });

  it("tailwind.config.ts has brand colors", () => {
    const cfg = fs.readFileSync(
      path.join(ROOT, "tailwind.config.ts"),
      "utf-8"
    );
    assert.ok(cfg.includes("brand"));
    assert.ok(cfg.includes("navy"));
    assert.ok(cfg.includes("gold"));
  });

  it("page.tsx imports all 10 section components", () => {
    const page = fs.readFileSync(
      path.join(ROOT, "src/app/page.tsx"),
      "utf-8"
    );
    const sections = [
      "Hero", "SocialProof", "PASSection", "Features",
      "BeforeAfter", "PricingSection", "FAQSection", "TrustBadges",
      "Guarantee", "Footer",
    ];
    for (const s of sections) {
      assert.ok(page.includes(s), `Missing section: ${s}`);
    }
  });

  it("all 10 component files exist", () => {
    const sections = [
      "Hero", "SocialProof", "PASSection", "Features",
      "BeforeAfter", "PricingSection", "FAQSection", "TrustBadges",
      "Guarantee", "Footer",
    ];
    for (const s of sections) {
      const fp = path.join(ROOT, `src/components/${s}.tsx`);
      assert.ok(fs.existsSync(fp), `Missing component file: ${s}.tsx`);
    }
  });

  it("public/images/.gitkeep exists", () => {
    assert.ok(
      fs.existsSync(path.join(ROOT, "public/images/.gitkeep"))
    );
  });

  it("globals.css has dark background and smooth scroll", () => {
    const css = fs.readFileSync(
      path.join(ROOT, "src/app/globals.css"),
      "utf-8"
    );
    assert.ok(css.includes("scroll-behavior: smooth"));
    assert.ok(css.includes("#0a0e1a"));
  });
});
