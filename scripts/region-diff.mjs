// Conta pixels diferentes por região. Uso: node scripts/region-diff.mjs <ref.png> <atual.png>
import fs from "node:fs";
import { PNG } from "pngjs";
import pixelmatch from "pixelmatch";

const ref = PNG.sync.read(fs.readFileSync(process.argv[2]));
const act = PNG.sync.read(fs.readFileSync(process.argv[3]));
const w = Math.min(ref.width, act.width);
const h = Math.min(act.height, ref.height);
const a = new PNG({ width: w, height: h });
const b = new PNG({ width: w, height: h });
PNG.bitblt(ref, a, 0, 0, w, h, 0, 0);
PNG.bitblt(act, b, 0, 0, w, h, 0, 0);
const d = new PNG({ width: w, height: h });
pixelmatch(a.data, b.data, d.data, w, h, { threshold: 0.1 });

function count(x0, y0, x1, y1) {
  let n = 0;
  for (let y = y0; y < y1; y++)
    for (let x = x0; x < x1; x++) {
      const i = (y * w + x) * 4;
      // pixelmatch pinta o pixel diferente de vermelho (R alto, G/B baixos).
      if (d.data[i] > 200 && d.data[i + 1] < 80) n++;
    }
  const area = (x1 - x0) * (y1 - y0);
  return { n, pct: ((n / area) * 100).toFixed(2) };
}

const regions = {
  header: count(0, 0, w, 64),
  titulo: count(300, 340, 1100, 430),
  cards: count(490, 460, 1430, 730),
  fundo: count(0, 64, w, h),
};
console.log(JSON.stringify({ w, h, regions }, null, 2));
