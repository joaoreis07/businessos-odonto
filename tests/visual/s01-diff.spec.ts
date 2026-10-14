import { execFileSync } from "node:child_process";
import path from "node:path";
import { test, expect } from "@playwright/test";

const OUT = path.join("tests", "visual", "output", "s01-diff-actual.png");
const REF = path.join("docs", "referencia", "telas", "tela_1.png");

// Tolerância da S01: rasterização da fonte não entra na meta. Meta da área não textual: < 0,2%.
test("S01 separa diferença de texto e de não-texto", async ({ page }) => {
  await page.clock.setFixedTime(new Date("2026-10-13T09:00:00-03:00"));
  await page.goto("/demonstracao");
  await expect(page.getByRole("heading", { level: 1 })).toContainText("Bom dia!");
  await expect(page.locator("header img")).toBeVisible();
  await page.evaluate(() => document.fonts.ready);
  await page.evaluate(() => {
    document.querySelectorAll("nextjs-portal").forEach((el) => el.remove());
  });
  await page.screenshot({ path: OUT, fullPage: false });

  const raw = execFileSync(process.execPath, ["scripts/compare-text.mjs", REF, OUT], { encoding: "utf8" });
  const match = raw.match(/RESULT nonTextPct=([0-9.]+) textPct=([0-9.]+)/);
  if (!match) throw new Error(raw);
  const nonTextPct = Number(match[1]);
  const textPct = Number(match[2]);
  console.log(`não-texto ${nonTextPct.toFixed(3)}% | texto ${textPct.toFixed(3)}%`);
  expect(nonTextPct).toBeLessThan(0.2);
});
