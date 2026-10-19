import { readdirSync, readFileSync, statSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";

const root = path.resolve(__dirname, "../../..");

function filesUnder(dir: string): string[] {
  const found: string[] = [];
  for (const entry of readdirSync(dir)) {
    const full = path.join(dir, entry);
    if (statSync(full).isDirectory()) {
      found.push(...filesUnder(full));
      continue;
    }
    if (/\.(ts|tsx)$/.test(entry)) found.push(full);
  }
  return found;
}

describe("fronteira da demonstração", () => {
  it("só rotas /demonstracao importam src/modules/demo", () => {
    const appFiles = filesUnder(path.join(root, "src/app")).filter(
      (file) => !file.includes(`${path.sep}demonstracao${path.sep}`),
    );
    const moduleFiles = filesUnder(path.join(root, "src/modules")).filter(
      (file) => !file.includes(`${path.sep}demo${path.sep}`),
    );
    const offenders = [...appFiles, ...moduleFiles].filter((file) =>
      /@\/modules\/demo|modules\/demo/.test(readFileSync(file, "utf8")),
    );
    expect(offenders).toEqual([]);
  });
});
