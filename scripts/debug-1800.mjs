import { chromium } from "@playwright/test";

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1366, height: 768 } });
await page.goto("http://127.0.0.1:3000/demonstracao/agenda", { waitUntil: "domcontentloaded" });
await page.getByRole("button", { name: /^Novo/ }).waitFor();
const data = await page.evaluate(() => {
  const spans = [...document.querySelectorAll("span, div")].filter((el) => el.textContent?.trim() === "18:00");
  const line = spans[0];
  const sample = spans.slice(0, 3).map((el) => ({ tag: el.tagName, className: String(el.className).slice(0, 60), h: Math.round(el.getBoundingClientRect().height) }));
  let scroller = line?.parentElement ?? null;
  const chain = [];
  let node = line?.parentElement ?? null;
  while (node && node !== document.body) {
    const style = getComputedStyle(node);
    chain.push({ tag: node.tagName, className: String(node.className).slice(0, 80), overflowY: style.overflowY, sh: node.scrollHeight, ch: node.clientHeight });
    if (/(auto|scroll)/.test(style.overflowY)) scroller = node;
    node = node.parentElement;
  }
  if (scroller) scroller.scrollTop = scroller.scrollHeight;
  const r = line?.getBoundingClientRect();
  const s = scroller?.getBoundingClientRect();
  return {
    count: spans.length,
    sample,
    chain,
    scrollTop: scroller?.scrollTop,
    scrollHeight: scroller?.scrollHeight,
    clientHeight: scroller?.clientHeight,
    line: r ? { y: Math.round(r.y), bottom: Math.round(r.bottom) } : null,
    scroller: s ? { y: Math.round(s.y), bottom: Math.round(s.bottom) } : null,
  };
});
console.log(JSON.stringify(data, null, 2));
await browser.close();
