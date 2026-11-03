import { describe, expect, it } from "vitest";

/** Espelha a guarda de updateInstallmentDueDate em finance.service.ts */
function canChangeInstallmentDueDate(receivedAmount: number, status: string) {
  if (status === "CANCELLED") return false;
  return receivedAmount <= 0;
}

describe("updateInstallmentDueDate — política de vencimento", () => {
  it("permite alteração em parcela em aberto sem pagamento", () => {
    expect(canChangeInstallmentDueDate(0, "OPEN")).toBe(true);
  });

  it("bloqueia parcela com pagamento registrado", () => {
    expect(canChangeInstallmentDueDate(0.01, "PARTIALLY_PAID")).toBe(false);
    expect(canChangeInstallmentDueDate(100, "PAID")).toBe(false);
  });

  it("bloqueia parcela cancelada", () => {
    expect(canChangeInstallmentDueDate(0, "CANCELLED")).toBe(false);
  });
});
