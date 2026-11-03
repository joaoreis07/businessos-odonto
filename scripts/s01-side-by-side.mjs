import fs from "node:fs";
import { PNG } from "pngjs";

const left = PNG.sync.read(fs.readFileSync("docs/referencia/telas/tela_1.png"));
const right = PNG.sync.read(fs.readFileSync("tests/visual/output/s01-diff-actual.png"));
const w = Math.min(left.width, right.width);
const h = Math.min(left.height, right.height, 1030);
const out = new PNG({ width: w * 2 + 8, height: h });
out.data.fill(255);
function blit(src, dx) {
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const s = (y * src.width + x) * 4;
      const d = (y * out.width + (x + dx)) * 4;
      out.data[d] = src.data[s];
      out.data[d + 1] = src.data[s + 1];
      out.data[d + 2] = src.data[s + 2];
      out.data[d + 3] = 255;
    }
  }
}
blit(left, 0);
blit(right, w + 8);
fs.writeFileSync("tests/visual/output/s01-compare.png", PNG.sync.write(out));
console.log(`s01-compare ${out.width}x${out.height}`);
