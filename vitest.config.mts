import { fileURLToPath } from "node:url";
import { defineConfig } from "vitest/config";

export default defineConfig({
  resolve: {
    alias: { "@": fileURLToPath(new URL("./src", import.meta.url)) },
  },
  test: {
    environment: "node",
    include: ["src/**/*.test.ts"],
    // Os testes visuais (Playwright) ficam em tests/visual e não passam pelo vitest.
    exclude: ["node_modules", "tests", ".next"],
  },
});
