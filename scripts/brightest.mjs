// Pixel mais claro/mais saturado numa região. Uso: node scripts/brightest.mjs <png> x y w h
import fs from "node:fs";
import { PNG } from "pngjs";

const [file, x0, y0, w, h] = process.argv.slice(2);
const img = PNG.sync.read(fs.readFileSync(file));
let best = null;
let bestScore = -1;
let reddest = null;
let redScore = -1;
for (let y = +y0; y < +y0 + +h; y++)
  for (let x = +x0; x < +x0 + +w; x++) {
    const i = (y * img.width + x) * 4;
    const [r, g, b] = [img.data[i], img.data[i + 1], img.data[i + 2]];
    const lum = r + g + b;
    if (lum > bestScore) { bestScore = lum; best = [r, g, b]; }
    const red = r - (g + b) / 2;
    if (red > redScore) { redScore = red; reddest = [r, g, b]; }
  }
const hex = (c) => "#" + c.map((v) => v.toString(16).padStart(2, "0")).join("");
console.log("mais claro:", hex(best), "| mais vermelho:", hex(reddest));
