/**
 * Gera os PNGs de marca usados na landing a partir dos originais em `assets/brand/`.
 *
 * Os arquivos entregues pelo design são JPEG (sem canal alfa) com fundo preto.
 * Aplicados direto no tema escuro, aparecem como um retângulo mais claro atrás da
 * marca. Aqui o fundo preto é desfeito ("unpremultiply against black"): o alfa passa
 * a ser a luminância do pixel, então a arte fica idêntica ao original sobre preto,
 * mas com fundo transparente em qualquer superfície.
 *
 * Uso: node scripts/build-brand-assets.mjs
 */
import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import sharp from "sharp";

const ROOT = process.cwd();
const SOURCE_DIR = path.join(ROOT, "assets", "brand");
const PUBLIC_DIR = path.join(ROOT, "public", "brand");
const APP_DIR = path.join(ROOT, "src", "app");

/** Threshold abaixo do qual o pixel é considerado fundo puro. */
const BLACK_FLOOR = 10;

async function unpremultiplyAgainstBlack(file, { trim = false } = {}) {
  let pipeline = sharp(file).ensureAlpha();
  if (trim) pipeline = pipeline.trim({ threshold: 12 });

  const { data, info } = await pipeline
    .raw()
    .toBuffer({ resolveWithObject: true });

  const out = Buffer.alloc(data.length);

  for (let i = 0; i < data.length; i += 4) {
    const r = data[i];
    const g = data[i + 1];
    const b = data[i + 2];
    const peak = Math.max(r, g, b);

    if (peak <= BLACK_FLOOR) {
      out[i] = 0;
      out[i + 1] = 0;
      out[i + 2] = 0;
      out[i + 3] = 0;
      continue;
    }

    const alpha = peak / 255;
    out[i] = Math.min(255, Math.round(r / alpha));
    out[i + 1] = Math.min(255, Math.round(g / alpha));
    out[i + 2] = Math.min(255, Math.round(b / alpha));
    out[i + 3] = peak;
  }

  return sharp(out, {
    raw: { width: info.width, height: info.height, channels: 4 },
  })
    .png({ compressionLevel: 9 })
    .toBuffer();
}

async function main() {
  await mkdir(PUBLIC_DIR, { recursive: true });

  const wordmark = await unpremultiplyAgainstBlack(
    path.join(SOURCE_DIR, "businessos-odonto-logo-horizontal.png"),
    { trim: true },
  );
  await writeFile(path.join(PUBLIC_DIR, "businessos-odonto-logo.png"), wordmark);

  const seal = await unpremultiplyAgainstBlack(
    path.join(SOURCE_DIR, "businessos-odonto-logo-sphere.png"),
    { trim: true },
  );
  await writeFile(path.join(PUBLIC_DIR, "businessos-odonto-seal.png"), seal);

  // Favicon / app icon: selo em 512px sobre o navy do produto.
  const icon = await sharp(seal)
    .resize(512, 512, { fit: "contain", background: { r: 5, g: 8, b: 15, alpha: 1 } })
    .flatten({ background: { r: 5, g: 8, b: 15 } })
    .png({ compressionLevel: 9 })
    .toBuffer();
  await writeFile(path.join(APP_DIR, "icon.png"), icon);

  for (const [label, buffer] of [
    ["public/brand/businessos-odonto-logo.png", wordmark],
    ["public/brand/businessos-odonto-seal.png", seal],
    ["src/app/icon.png", icon],
  ]) {
    const meta = await sharp(buffer).metadata();
    console.log(`${label} → ${meta.width}x${meta.height} ${meta.format} alpha=${meta.hasAlpha}`);
  }
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
