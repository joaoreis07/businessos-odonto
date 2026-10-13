// Lê a cor de pixels. Uso: node scripts/pixel.mjs <png> x,y [x,y ...]
import fs from "node:fs";
import { PNG } from "pngjs";

const img = PNG.sync.read(fs.readFileSync(process.argv[2]));
for (const pair of process.argv.slice(3)) {
  const [x, y] = pair.split(",").map(Number);
  const i = (y * img.width + x) * 4;
  const [r, g, b] = [img.data[i], img.data[i + 1], img.data[i + 2]];
  const hex = "#" + [r, g, b].map((v) => v.toString(16).padStart(2, "0")).join("");
  console.log(`${x},${y}: ${r},${g},${b} ${hex}`);
}
