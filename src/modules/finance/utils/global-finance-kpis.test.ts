import { Prisma } from "@prisma/client";
import { describe, expect, it } from "vitest";
import { periodCashBalance } from "./global-finance-kpis";

describe("periodCashBalance", () => {
  it("subtrai saídas efetivas das entradas efetivas", () => {
    const received = new Prisma.Decimal("1500.50");
    const paid = new Prisma.Decimal("400.25");
    expect(periodCashBalance(received, paid).toFixed(2)).toBe("1100.25");
  });
});
