import { Prisma } from "@prisma/client";
import { beforeAll, describe, expect, it, vi } from "vitest";

vi.mock("next/cache", () => ({
  revalidatePath: vi.fn(),
}));

import { prisma } from "@/shared/lib/prisma";
import { ensureReceivableFromBudget } from "@/modules/budgets/services/budget-approval-sync";
import { createPayable } from "@/modules/finance/services/global-finance.service";
import { allocateFinanceDocumentCode } from "@/modules/finance/services/finance-serial.service";
import {
  isLocalIntegrationDatabase,
  loadProjectEnv,
  requireLocalIntegrationDatabase,
} from "./helpers/load-env";

loadProjectEnv();

const describeIntegration = isLocalIntegrationDatabase() ? describe : describe.skip;

describeIntegration("Códigos de recebível — concorrência (PostgreSQL local)", () => {
  let companyId = "";
  let userId = "";
  let tag = "";

  beforeAll(async () => {
    await requireLocalIntegrationDatabase();
    tag = `RCC-${Date.now()}`;
    const admin = await prisma.user.findFirst({
      where: { email: "admin@odonto.demo", deletedAt: null },
      select: {
        id: true,
        memberships: { where: { deletedAt: null }, take: 1, select: { companyId: true } },
      },
    });
    if (!admin?.memberships[0]) throw new Error("Seed admin ausente.");
    userId = admin.id;
    companyId = admin.memberships[0].companyId;
  });

  async function createApprovedBudget(suffix: string) {
    const patient = await prisma.patient.create({
      data: {
        companyId,
        name: `${tag} ${suffix}`,
        phone: "11999990000",
        isActive: true,
        status: "ACTIVE",
      },
    });
    return prisma.treatmentBudget.create({
      data: {
        companyId,
        patientId: patient.id,
        code: `${tag}-${suffix}`,
        title: `Orçamento ${suffix}`,
        status: "APPROVED",
        items: {
          create: {
            companyId,
            description: "Item",
            quantity: 1,
            unitPrice: new Prisma.Decimal(100),
            discount: 0,
            total: new Prisma.Decimal(100),
            status: "APPROVED",
          },
        },
      },
    });
  }

  it("criações concorrentes geram códigos REC únicos por tenant", async () => {
    const budgets = await Promise.all(
      Array.from({ length: 8 }, (_, index) => createApprovedBudget(String(index))),
    );

    const outcomes = await Promise.all(
      budgets.map((budget) =>
        prisma.$transaction((tx) => ensureReceivableFromBudget(tx, companyId, userId, budget.id)),
      ),
    );

    const codes = outcomes.map((row) => row?.code).filter(Boolean) as string[];
    expect(codes).toHaveLength(budgets.length);
    expect(new Set(codes).size).toBe(codes.length);
    for (const code of codes) {
      expect(code).toMatch(/^REC-\d{4}-\d{4}$/);
    }
  });

  it("criações concorrentes geram códigos PAG únicos por tenant", async () => {
    const due = new Date();
    due.setDate(due.getDate() + 7);
    const isoDue = due.toISOString();
    const isoComp = new Date().toISOString();

    const rows = await Promise.all(
      Array.from({ length: 6 }, (_, index) =>
        createPayable(companyId, userId, {
          description: `${tag} PAG ${index}`,
          beneficiary: "Fornecedor",
          total: 100 + index,
          competenceDate: isoComp,
          dueDate: isoDue,
          notes: null,
        }),
      ),
    );

    const codes = rows.map((row) => row.code);
    expect(new Set(codes).size).toBe(codes.length);
    for (const code of codes) {
      expect(code).toMatch(/^PAG-\d{4}-\d{4}$/);
    }
  });

  it("rollback de transação reverte incremento do contador serial", async () => {
    const year = new Date().getFullYear();
    const before = await prisma.financeSerialCounter.findUnique({
      where: { companyId_kind_year: { companyId, kind: "RECEIVABLE", year } },
    });
    const beforeValue = before?.value ?? 0;

    await expect(
      prisma.$transaction(async (tx) => {
        await allocateFinanceDocumentCode(tx, companyId, "RECEIVABLE", year);
        throw new Error("rollback-intencional");
      }),
    ).rejects.toThrow(/rollback-intencional/);

    const after = await prisma.financeSerialCounter.findUnique({
      where: { companyId_kind_year: { companyId, kind: "RECEIVABLE", year } },
    });
    expect(after?.value ?? 0).toBe(beforeValue);
  });
});
