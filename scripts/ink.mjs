// Cor mediana dos pixels escuros numa região. Uso: node scripts/ink.mjs <png> x y w h [limiar=210]
import fs from "node:fs";
import { PNG } from "pngjs";

const [file, x0, y0, w, h, thr = "210"] = process.argv.slice(2);
const img = PNG.sync.read(fs.readFileSync(file));
const limit = Number(thr);
const samples = [];
for (let y = +y0; y < +y0 + +h; y++)
  for (let x = +x0; x < +x0 + +w; x++) {
    const i = (y * img.width + x) * 4;
    const [r, g, b] = [img.data[i], img.data[i + 1], img.data[i + 2]];
    if (r < limit && g < limit && b < limit) samples.push([r, g, b]);
  }
if (samples.length === 0) {
  console.log("nenhum pixel escuro");
  process.exit(0);
}
const mid = (ch) => {
  const values = samples.map((p) => p[ch]).sort((a, b) => a - b);
  return values[Math.floor(values.length / 2)];
};
const rgb = [mid(0), mid(1), mid(2)];
const hex = "#" + rgb.map((v) => v.toString(16).padStart(2, "0")).join("");
console.log(`${samples.length} px | mediana ${rgb.join(",")} ${hex}`);
