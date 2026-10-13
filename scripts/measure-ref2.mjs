// Medições adicionais: node scripts/measure-ref2.mjs <png> <x> <y0> <y1>  → transições de cor numa coluna
import { readFileSync } from "node:fs";
import { PNG } from "pngjs";

const [file, xs, y0s, y1s] = process.argv.slice(2);
const { width, data } = PNG.sync.read(readFileSync(file));
const x = Number(xs);
const hex = (i) => "#" + [data[i], data[i + 1], data[i + 2]].map((v) => v.toString(16).padStart(2, "0")).join("");
let prev = "";
for (let y = Number(y0s); y <= Number(y1s); y++) {
  const c = hex((width * y + x) * 4);
  if (c !== prev) console.log(`y=${y} ${c}`);
  prev = c;
}
