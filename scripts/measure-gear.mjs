import { chromium } from "@playwright/test";

const browser = await chromium.launch();
for (const [width, height] of [
  [1366, 768],
  [1920, 1080],
]) {
  const page = await browser.newPage({ viewport: { width, height } });
  await page.goto("http://127.0.0.1:3000/demonstracao/agenda", { waitUntil: "domcontentloaded" });
  await page.getByRole("button", { name: /^Novo/ }).waitFor();
  const data = await page.evaluate(() => {
    const box = (el) => {
      if (!el) return null;
      const r = el.getBoundingClientRect();
      return { x: Math.round(r.x), right: Math.round(r.right), y: Math.round(r.y) };
    };
    return {
      vw: innerWidth,
      gear: box(document.querySelector("[aria-label='Configurações da agenda']")),
      filter: box(document.querySelector("[aria-label='Filtros da agenda']")),
    };
  });
  console.log(JSON.stringify({ width, height, ...data }));
  await page.close();
}
await browser.close();
