import { chromium } from "@playwright/test";

const tag = process.argv[2] ?? "after";
const browser = await chromium.launch();
const context = await browser.newContext({
  viewport: { width: 1917, height: 1030 },
  storageState: "tests/visual/.auth/admin.json",
});
const page = await context.newPage();

async function shot(url, file) {
  await page.goto(url, { waitUntil: "domcontentloaded" });
  await page.waitForTimeout(600);
  const main = await page.locator("main").first().getAttribute("class");
  console.log(tag, page.url(), main);
  await page.screenshot({ path: `tests/visual/output/pad-${tag}-${file}.png` });
}

await shot("http://127.0.0.1:3000/app", "app");
await shot("http://127.0.0.1:3000/demonstracao", "demo");
await shot("http://127.0.0.1:3000/app/patients", "patients");
await browser.close();
