// Recorta e amplia: node scripts/crop.mjs <in.png> <out.png> <x> <y> <w> <h> [escala]
import { readFileSync, writeFileSync } from "node:fs";
import { PNG } from "pngjs";

const [inFile, outFile, xs, ys, ws, hs, scaleStr = "1"] = process.argv.slice(2);
const [x0, y0, w, h, s] = [xs, ys, ws, hs, scaleStr].map(Number);
const src = PNG.sync.read(readFileSync(inFile));
const out = new PNG({ width: w * s, height: h * s });
for (let y = 0; y < h * s; y++)
  for (let x = 0; x < w * s; x++) {
    const sx = Math.min(src.width - 1, x0 + Math.floor(x / s));
    const sy = Math.min(src.height - 1, y0 + Math.floor(y / s));
    const si = (src.width * sy + sx) * 4;
    const di = (out.width * y + x) * 4;
    for (let k = 0; k < 4; k++) out.data[di + k] = src.data[si + k];
  }
writeFileSync(outFile, PNG.sync.write(out));
console.log("ok", out.width, out.height);
