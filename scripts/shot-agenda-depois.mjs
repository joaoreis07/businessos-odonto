import { chromium } from "@playwright/test";

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1917, height: 1030 } });
await page.goto("http://127.0.0.1:3000/demonstracao/agenda", { waitUntil: "domcontentloaded" });
await page.getByRole("button", { name: /^Novo/ }).waitFor();
await page.evaluate(() => document.fonts.ready);
await page.screenshot({ path: "tests/visual/output/agenda-depois-1917.png" });
await page.setViewportSize({ width: 1366, height: 768 });
await page.evaluate(() => {
  const line = [...document.querySelectorAll("span")].find((el) => el.textContent?.trim() === "18:00");
  let scroller = line?.parentElement ?? null;
  while (scroller && scroller !== document.body) {
    if (/(auto|scroll)/.test(getComputedStyle(scroller).overflowY)) break;
    scroller = scroller.parentElement;
  }
  if (scroller) scroller.scrollTop = scroller.scrollHeight;
});
await page.screenshot({ path: "tests/visual/output/agenda-depois-768-1800.png" });
await browser.close();
