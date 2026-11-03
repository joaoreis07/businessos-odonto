import { chromium } from "@playwright/test";

const cases = [
  { label: "1366x768 100%", width: 1366, height: 768, deviceScaleFactor: 1 },
  { label: "1920x1080 100%", width: 1920, height: 1080, deviceScaleFactor: 1 },
  { label: "CSS 1093x614", width: 1093, height: 614, deviceScaleFactor: 1.25 },
  { label: "CSS 1536x864", width: 1536, height: 864, deviceScaleFactor: 1.25 },
];

const browser = await chromium.launch();
for (const item of cases) {
  const page = await browser.newPage({
    viewport: { width: item.width, height: item.height },
    deviceScaleFactor: item.deviceScaleFactor,
    storageState: "tests/visual/.auth/admin.json",
  });
  await page.goto("http://127.0.0.1:3000/app/agenda", { waitUntil: "domcontentloaded" });
  await page.getByRole("button", { name: /^Novo/ }).first().waitFor({ timeout: 40000 });
  const data = await page.evaluate(() => {
    const box = (el) => {
      if (!el) return null;
      const r = el.getBoundingClientRect();
      return { x: Math.round(r.x), y: Math.round(r.y), right: Math.round(r.right), bottom: Math.round(r.bottom) };
    };
    const header = document.querySelector("header");
    const novo = [...document.querySelectorAll("button")].find((el) => /^Novo/.test(el.innerText ?? ""));
    const gear = document.querySelector("[aria-label='Configurações da agenda']");
    const line = [...document.querySelectorAll("span, div")].find((el) => (el.childNodes.length <= 1) && el.textContent?.trim() === "18:00");
    let scroller = line?.parentElement ?? null;
    while (scroller && scroller !== document.body) {
      const style = getComputedStyle(scroller);
      if (/(auto|scroll)/.test(style.overflowY)) break;
      scroller = scroller.parentElement;
    }
    if (scroller) scroller.scrollTop = scroller.scrollHeight;
    const lineBox = box(line);
    const scrollerBox = box(scroller);
    const asideItem = document.querySelector("aside h2, aside button, aside span, aside p");
    return {
      vw: innerWidth,
      mainClass: document.querySelector("main")?.className ?? "",
      header: box(header),
      novo: box(novo),
      asideX: box(asideItem)?.x ?? null,
      gear: box(gear),
      lineBox,
      scrollerBox,
      reachable: Boolean(lineBox && scrollerBox && lineBox.bottom <= scrollerBox.bottom + 2 && lineBox.top >= scrollerBox.top - 2),
    };
  });
  const gap = data.novo && data.header ? data.novo.y - data.header.bottom : null;
  console.log(JSON.stringify({
    label: item.label,
    novoAbaixoDoHeader: gap,
    sidebarX: data.asideX,
    gearRight: data.gear?.right ?? null,
    vw: data.vw,
    gearDentro: data.gear ? data.gear.right <= data.vw : null,
    linha18: data.reachable,
    line: data.lineBox,
    scroller: data.scrollerBox,
    mainClass: data.mainClass,
  }));
  if (item.width === 1366) {
    await page.screenshot({ path: "tests/visual/output/agenda-depois-app-1366x768.png" });
  }
  await page.close();
}
await browser.close();
