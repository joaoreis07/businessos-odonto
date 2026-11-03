import { describe, expect, it } from "vitest";
import { previewInstallments } from "./installment-preview";

describe("previewInstallments", () => {
  it("distribui centavos restantes na última parcela", () => {
    const rows = previewInstallments(100, 3, 0, "2026-01-10");
    const sum = rows.reduce((acc, row) => acc + row.amount, 0);
    expect(sum).toBeCloseTo(100, 2);
    expect(rows[2]?.amount).toBeCloseTo(33.34, 2);
    expect(rows[0]?.amount).toBeCloseTo(33.33, 2);
  });

  it("respeita entrada antes de parcelar o restante", () => {
    const rows = previewInstallments(250, 2, 50, "2026-10-02");
    expect(rows).toHaveLength(2);
    const sum = 50 + rows.reduce((acc, row) => acc + row.amount, 0);
    expect(sum).toBeCloseTo(250, 2);
  });
});
