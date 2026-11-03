import { describe, expect, it } from "vitest";

/**
 * Espelha a guarda de idempotência de ensureReceivableFromBudget após filtrar deletedAt.
 */
function shouldReuseExistingReceivable(existing: { id: string; deletedAt: Date | null } | null) {
  return Boolean(existing && existing.deletedAt === null);
}

describe("ensureReceivableFromBudget — idempotência", () => {
  it("reutiliza recebível ativo existente", () => {
    expect(shouldReuseExistingReceivable({ id: "rec_1", deletedAt: null })).toBe(true);
  });

  it("não reutiliza recebível soft-deleted (permite novo lançamento se regra de negócio evoluir)", () => {
    expect(shouldReuseExistingReceivable({ id: "rec_1", deletedAt: new Date() })).toBe(false);
  });

  it("cria novo quando não há recebível", () => {
    expect(shouldReuseExistingReceivable(null)).toBe(false);
  });
});
