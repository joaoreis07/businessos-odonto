import { chromium } from "@playwright/test";

const browser = await chromium.launch();
const page = await browser.newPage({
  viewport: { width: 1366, height: 768 },
  storageState: "tests/visual/.auth/admin.json",
});
await page.goto("http://127.0.0.1:3000/app/agenda", { waitUntil: "domcontentloaded" });
await page.waitForTimeout(2500);
const info = await page.evaluate(() => ({
  href: location.href,
  text: document.body.innerText.slice(0, 500),
  buttons: [...document.querySelectorAll("button")].slice(0, 8).map((el) => el.textContent?.trim().slice(0, 40)),
}));
console.log(JSON.stringify(info, null, 2));
await page.screenshot({ path: "tests/visual/output/agenda-depois-app-1366x768.png" });
await browser.close();
