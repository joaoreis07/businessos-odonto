// Mede o total do pixelmatch (limiar 0,1) e reparte por zona.
// A máscara de texto é a mesma de scripts/compare-text.mjs. Não substitui o spec s01-diff.
// Uso: node scripts/s01-zones.mjs <ref.png> <atual.png>
import fs from "node:fs";
import { PNG } from "pngjs";
import pixelmatch from "pixelmatch";
import { compareTextDiff } from "./compare-text.mjs";

const [refPath, actPath] = process.argv.slice(2);
const split = compareTextDiff(refPath, actPath, 0.1);

const ref = PNG.sync.read(fs.readFileSync(refPath));
const act = PNG.sync.read(fs.readFileSync(actPath));
const w = Math.min(ref.width, act.width);
const h = Math.min(ref.height, act.height);
const a = new PNG({ width: w, height: h });
const b = new PNG({ width: w, height: h });
PNG.bitblt(ref, a, 0, 0, w, h, 0, 0);
PNG.bitblt(act, b, 0, 0, w, h, 0, 0);
const diff = new PNG({ width: w, height: h });
pixelmatch(a.data, b.data, diff.data, w, h, { threshold: 0.1, includeAA: false });

const zones = {
  titulo: (x, y) => x >= 300 && x < 1100 && y >= 330 && y < 430,
  descricoes: (x, y) => x >= 496 && x < 1424 && y >= 630 && y < 730,
  iconesCards: (x, y) => x >= 496 && x < 1424 && y >= 480 && y < 580,
  iconesHeader: (x, y) => x >= 1320 && x < 1560 && y < 64,
  avatar: (x, y) => x >= 1560 && x < 1720 && y < 64,
};
const counts = Object.fromEntries(Object.keys(zones).map((name) => [name, 0]));
let total = 0;
let outros = 0;
for (let y = 0; y < h; y++) {
  for (let x = 0; x < w; x++) {
    const i = (y * w + x) * 4;
    if (!(diff.data[i] > 200 && diff.data[i + 1] < 80)) continue;
    total++;
    const zone = Object.entries(zones).find(([, test]) => test(x, y));
    if (zone) counts[zone[0]]++;
    else outros++;
  }
}

console.log(`total pixelmatch: ${total} (${((total / (w * h)) * 100).toFixed(3)}%)`);
console.log(
  `máscara compare-text: total ${split.textDiff + split.nonTextDiff} | texto ${split.textDiff} | não-texto ${split.nonTextDiff} (${split.nonTextPct.toFixed(3)}%)`,
);
for (const [name, n] of Object.entries(counts)) console.log(`zona ${name}: ${n}`);
console.log(`zona outros: ${outros}`);
