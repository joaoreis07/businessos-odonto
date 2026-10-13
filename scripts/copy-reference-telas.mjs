import fs from "node:fs";
import path from "node:path";

const srcDir = "C:\\Users\\jgrei\\OneDrive\\Imagens\\VISUAL DESEJADO";
const dstDir = path.join(process.cwd(), "docs", "referencia", "telas");

fs.mkdirSync(dstDir, { recursive: true });

let copied = 0;
for (let i = 1; i <= 26; i += 1) {
  const from = path.join(srcDir, `tela ${i}.png`);
  const to = path.join(dstDir, `tela_${i}.png`);
  if (!fs.existsSync(from)) {
    console.warn("missing", from);
    continue;
  }
  fs.copyFileSync(from, to);
  copied += 1;
}

console.log(`copied ${copied} files to ${dstDir}`);
