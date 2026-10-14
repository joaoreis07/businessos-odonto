// Caixa do primeiro grupo de pixels que passam no teste.
// Uso: node scripts/bbox.mjs <png> <red|light> [y0] [y1]
import fs from "node:fs";
import { PNG } from "pngjs";

const [file, mode, y0s = "0", y1s = "64", x0s = "0", x1s = "99999"] = process.argv.slice(2);
const img = PNG.sync.read(fs.readFileSync(file));
const y0 = Number(y0s);
const y1 = Number(y1s);
const x0 = Number(x0s);
const x1 = Number(x1s);
const hit = (r, g, b) =>
  mode === "red" ? r > 220 && g < 150 && b < 140 : r > 190 && g > 180 && b > 170 && r < 245 && Math.abs(r - b) < 20;
let minX = 1e9;
let maxX = -1;
let minY = 1e9;
let maxY = -1;
let n = 0;
for (let y = y0; y < y1; y++)
  for (let x = x0; x < Math.min(x1, img.width); x++) {
    const i = (y * img.width + x) * 4;
    if (!hit(img.data[i], img.data[i + 1], img.data[i + 2])) continue;
    n++;
    if (x < minX) minX = x;
    if (x > maxX) maxX = x;
    if (y < minY) minY = y;
    if (y > maxY) maxY = y;
  }
console.log(n ? `${mode} n=${n} x ${minX}-${maxX} y ${minY}-${maxY}` : "vazio");
