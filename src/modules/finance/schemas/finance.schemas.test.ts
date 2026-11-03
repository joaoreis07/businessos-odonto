import { describe, expect, it } from "vitest";
import {
  registerPaymentSchema,
  updateInstallmentDueDateSchema,
} from "./finance.schemas";

describe("registerPaymentSchema", () => {
  it("rejeita valor zero ou negativo", () => {
    const result = registerPaymentSchema.safeParse({
      installmentId: "clxxxxxxxxxxxxxxxxxxxxxxxxx",
      amount: 0,
      method: "PIX",
      paidAt: new Date().toISOString(),
    });
    expect(result.success).toBe(false);
  });

  it("aceita pagamento válido", () => {
    const result = registerPaymentSchema.safeParse({
      installmentId: "clxxxxxxxxxxxxxxxxxxxxxxxxx",
      amount: 250,
      method: "PIX",
      paidAt: new Date().toISOString(),
    });
    expect(result.success).toBe(true);
  });
});

describe("updateInstallmentDueDateSchema", () => {
  it("exige data ISO válida", () => {
    const ok = updateInstallmentDueDateSchema.safeParse({
      installmentId: "clxxxxxxxxxxxxxxxxxxxxxxxxx",
      dueDate: new Date("2026-10-10T12:00:00.000Z").toISOString(),
    });
    expect(ok.success).toBe(true);
  });
});
