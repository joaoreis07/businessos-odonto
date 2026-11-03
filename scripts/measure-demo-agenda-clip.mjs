import { chromium } from "@playwright/test";

const cases = [
  { label: "1366x768 100%", width: 1366, height: 768, deviceScaleFactor: 1 },
  { label: "1366x768 dpr 1.25", width: 1366, height: 768, deviceScaleFactor: 1.25 },
  { label: "1920x1080 100%", width: 1920, height: 1080, deviceScaleFactor: 1 },
  { label: "1920x1080 dpr 1.25", width: 1920, height: 1080, deviceScaleFactor: 1.25 },
  { label: "CSS 1093x614 dpr 1.25", width: 1093, height: 614, deviceScaleFactor: 1.25 },
  { label: "CSS 1536x864 dpr 1.25", width: 1536, height: 864, deviceScaleFactor: 1.25 },
];

const browser = await chromium.launch();
for (const item of cases) {
  const page = await browser.newPage({
    viewport: { width: item.width, height: item.height },
    deviceScaleFactor: item.deviceScaleFactor,
  });
  await page.goto("http://127.0.0.1:3000/demonstracao/agenda", { waitUntil: "domcontentloaded" });
  await page.getByRole("button", { name: /^Novo/ }).first().waitFor();
  const data = await page.evaluate(() => {
    const box = (el) => {
      if (!el) return null;
      const r = el.getBoundingClientRect();
      return { x: Math.round(r.x), y: Math.round(r.y), r: Math.round(r.right), b: Math.round(r.bottom), w: Math.round(r.width) };
    };
    const byText = (re) => [...document.querySelectorAll("button, h3, span, a")].find((el) => re.test(el.textContent ?? ""));
    const header = document.querySelector("header");
    const root = document.querySelector("main > div");
    return {
      vw: innerWidth,
      vh: innerHeight,
      header: box(header),
      root: box(root),
      novo: box(byText(/^Novo/)),
      exemplo: box(byText(/Exemplo: 2 profissionais/)),
      semana: box(document.querySelector("select[aria-label=Visualização]")),
      printer: box(document.querySelector("[aria-label='Imprimir agenda']")),
      profissionais: box(byText(/^Profissionais$/)),
      dom: box([...document.querySelectorAll("span")].find((el) => el.textContent?.trim() === "dom")),
      alertas: box(byText(/Alertas de retorno/)),
      sabado: box([...document.querySelectorAll("button, span")].find((el) => /sábado/i.test(el.textContent ?? "") && el.getBoundingClientRect().height < 80)),
      line16: box([...document.querySelectorAll("span, div")].find((el) => el.textContent?.trim() === "16:00")),
    };
  });
  const hb = data.header?.b ?? 0;
  const overlap = data.novo ? hb - data.novo.y : null;
  console.log(JSON.stringify({
    label: item.label,
    headerCoversToolbarPx: overlap,
    exemploRight: data.exemplo?.r,
    printerRight: data.printer?.r,
    sabado: data.sabado,
    profissionaisX: data.profissionais?.x,
    domX: data.dom?.x,
    alertasY: data.alertas?.y,
    line16: data.line16,
    root: data.root,
    vw: data.vw,
    vh: data.vh,
    header: data.header,
    novo: data.novo,
  }));
  await page.close();
}
await browser.close();
