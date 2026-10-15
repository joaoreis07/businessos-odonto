import { chromium } from "@playwright/test";

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1917, height: 1030 } });
await page.clock.setFixedTime(new Date("2026-10-13T09:00:00-03:00"));
await page.goto("http://127.0.0.1:3000/demonstracao", { waitUntil: "networkidle" });
await page.getByRole("heading", { level: 1 }).waitFor();
await page.evaluate(() => document.fonts.ready);
await page.evaluate(() => {
  document.querySelectorAll("nextjs-portal").forEach((el) => el.remove());
});
await page.screenshot({ path: process.argv[2] });
await browser.close();
