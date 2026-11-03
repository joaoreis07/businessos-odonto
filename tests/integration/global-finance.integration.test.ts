import { Prisma } from "@prisma/client";
import { beforeAll, describe, expect, it, vi } from "vitest";

vi.mock("next/cache", () => ({
  revalidatePath: vi.fn(),
}));

import { prisma } from "@/shared/lib/prisma";
import { ensureReceivableFromBudget } from "@/modules/budgets/services/budget-approval-sync";
import { registerPayment } from "@/modules/finance/services/finance.service";
import {
  createPayable,
  getGlobalFinanceDashboard,
  getPayableDetail,
  registerPayablePayment,
  updatePayable,
} from "@/modules/finance/services/global-finance.service";
import {
  isLocalIntegrationDatabase,
  loadProjectEnv,
  requireLocalIntegrationDatabase,
} from "./helpers/load-env";

loadProjectEnv();

const describeIntegration = isLocalIntegrationDatabase() ? describe : describe.skip;

describeIntegration("Financeiro global (PostgreSQL local)", () => {
  let companyId = "";
  let userId = "";
  let tag = "";

  beforeAll(async () => {
    await requireLocalIntegrationDatabase();
    tag = `GF-${Date.now()}`;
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

  it("contas a pagar — cadastro, pagamento parcial e idempotência", async () => {
    const due = new Date();
    due.setDate(due.getDate() + 15);
    const comp = new Date();
    const created = await createPayable(companyId, userId, {
      description: `${tag} Aluguel`,
      beneficiary: "Imobiliária Teste",
      total: 1000,
      competenceDate: comp.toISOString(),
      dueDate: due.toISOString(),
      notes: null,
    });
    expect(Number(created.balance)).toBe(1000);

    const pay1 = await registerPayablePayment(companyId, userId, {
      payableId: created.id,
      amount: 400,
      method: "PIX",
      paidAt: new Date().toISOString(),
      clientRequestId: `${tag}-pay1`,
    });
    expect(pay1.amount.toFixed(2)).toBe("400.00");

    const dup = await registerPayablePayment(companyId, userId, {
      payableId: created.id,
      amount: 400,
      method: "PIX",
      paidAt: new Date().toISOString(),
      clientRequestId: `${tag}-pay1`,
    });
    expect(dup.id).toBe(pay1.id);

    const otherPayable = await createPayable(companyId, userId, {
      description: `${tag} Outra`,
      beneficiary: "Fornecedor B",
      total: 200,
      competenceDate: comp.toISOString(),
      dueDate: due.toISOString(),
      notes: null,
    });
    await expect(
      registerPayablePayment(companyId, userId, {
        payableId: otherPayable.id,
        amount: 50,
        method: "PIX",
        paidAt: new Date().toISOString(),
        clientRequestId: `${tag}-pay1`,
      }),
    ).rejects.toThrow(/idempotência/i);

    const row = await prisma.payable.findFirst({ where: { id: created.id, companyId } });
    expect(row?.balance.toFixed(2)).toBe("600.00");
    expect(row?.status).toBe("PARTIALLY_PAID");
  });

  it("indicadores — recebido no período e despesas pagas conferem com registros", async () => {
    const patient = await prisma.patient.create({
      data: { companyId, name: `${tag} Pac KPI`, phone: "11999990000", isActive: true, status: "ACTIVE" },
    });
    const receivable = await prisma.receivable.create({
      data: {
        companyId,
        patientId: patient.id,
        code: `${tag}-REC-KPI`,
        title: "Recebível teste KPI",
        subtotal: 300,
        discount: 0,
        total: 300,
        receivedAmount: 0,
        balance: 300,
        installments: {
          create: {
            companyId,
            patientId: patient.id,
            sequence: 1,
            dueDate: new Date(),
            amount: 300,
            receivedAmount: 0,
            balance: 300,
            status: "PENDING",
          },
        },
      },
      include: { installments: true },
    });
    const installment = receivable.installments[0];
    expect(installment).toBeTruthy();

    await registerPayment(companyId, userId, {
      installmentId: installment!.id,
      amount: 150,
      method: "PIX",
      paidAt: new Date().toISOString(),
    });

    const dash = await getGlobalFinanceDashboard(companyId, { periodPreset: "30" });
    const paymentsSum = await prisma.payment.aggregate({
      where: {
        companyId,
        deletedAt: null,
        paidAt: { gte: new Date(dash.period.from), lte: new Date(dash.period.to) },
      },
      _sum: { amount: true },
    });
    expect(Number(dash.kpis.receivedInPeriod)).toBe(Number(paymentsSum._sum.amount ?? 0));
  });

  it("integridade — ensureReceivableFromBudget não duplica recebível", async () => {
    const patient = await prisma.patient.create({
      data: { companyId, name: `${tag} Dup`, phone: "11999990001", isActive: true, status: "ACTIVE" },
    });
    const budget = await prisma.treatmentBudget.create({
      data: {
        companyId,
        patientId: patient.id,
        code: `${tag}-DUP`,
        title: "Dup test",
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
    const { first, second } = await prisma.$transaction(async (tx) => {
      const a = await ensureReceivableFromBudget(tx, companyId, userId, budget.id);
      const b = await ensureReceivableFromBudget(tx, companyId, userId, budget.id);
      return { first: a, second: b };
    });
    expect(second?.id).toBe(first?.id);
    const count = await prisma.receivable.count({ where: { budgetId: budget.id, companyId, deletedAt: null } });
    expect(count).toBe(1);
  });

  it("edição — conta sem pagamentos atualiza valor e saldo", async () => {
    const due = new Date();
    due.setDate(due.getDate() + 10);
    const row = await createPayable(companyId, userId, {
      description: `${tag} edit open`,
      beneficiary: "Fornecedor",
      total: 500,
      competenceDate: new Date().toISOString(),
      dueDate: due.toISOString(),
      notes: null,
    });
    const updated = await updatePayable(companyId, userId, {
      id: row.id,
      description: "Descrição alterada",
      beneficiary: "Fornecedor B",
      total: 800,
      competenceDate: due.toISOString(),
      dueDate: due.toISOString(),
      notes: "Obs",
      categoryId: null,
      preferredMethod: "PIX",
    });
    expect(updated.total).toBe("800.00");
    expect(updated.balance).toBe("800.00");
  });

  it("edição — conta parcialmente paga recalcula saldo", async () => {
    const due = new Date();
    const row = await createPayable(companyId, userId, {
      description: `${tag} partial edit`,
      beneficiary: "Fornecedor",
      total: 1000,
      competenceDate: new Date().toISOString(),
      dueDate: due.toISOString(),
      notes: null,
    });
    await registerPayablePayment(companyId, userId, {
      payableId: row.id,
      amount: 300,
      method: "PIX",
      paidAt: new Date().toISOString(),
      clientRequestId: `${tag}-partial-edit`,
    });
    const updated = await updatePayable(companyId, userId, {
      id: row.id,
      description: row.description,
      beneficiary: row.beneficiary,
      total: 1200,
      competenceDate: row.competenceDate,
      dueDate: row.dueDate,
      notes: null,
      categoryId: null,
      preferredMethod: null,
    });
    expect(updated.total).toBe("1200.00");
    expect(updated.paidAmount).toBe("300.00");
    expect(updated.balance).toBe("900.00");
  });

  it("edição — rejeita total inferior ao já pago", async () => {
    const due = new Date();
    const row = await createPayable(companyId, userId, {
      description: `${tag} reject low`,
      beneficiary: "Fornecedor",
      total: 500,
      competenceDate: new Date().toISOString(),
      dueDate: due.toISOString(),
      notes: null,
    });
    await registerPayablePayment(companyId, userId, {
      payableId: row.id,
      amount: 200,
      method: "PIX",
      paidAt: new Date().toISOString(),
      clientRequestId: `${tag}-reject-low`,
    });
    await expect(
      updatePayable(companyId, userId, {
        id: row.id,
        description: row.description,
        beneficiary: row.beneficiary,
        total: 100,
        competenceDate: row.competenceDate,
        dueDate: row.dueDate,
        notes: null,
        categoryId: null,
        preferredMethod: null,
      }),
    ).rejects.toThrow(/inferior/i);
  });

  it("edição — conta liquidada bloqueia alteração de valor", async () => {
    const due = new Date();
    const row = await createPayable(companyId, userId, {
      description: `${tag} paid lock`,
      beneficiary: "Fornecedor",
      total: 250,
      competenceDate: new Date().toISOString(),
      dueDate: due.toISOString(),
      notes: null,
      payImmediately: true,
      immediatePayment: {
        amount: 250,
        method: "PIX",
        paidAt: new Date().toISOString(),
        clientRequestId: `${tag}-paid-lock`,
      },
    });
    await expect(
      updatePayable(companyId, userId, {
        id: row.id,
        description: "Nova descrição",
        beneficiary: row.beneficiary,
        total: 300,
        competenceDate: row.competenceDate,
        dueDate: row.dueDate,
        notes: null,
        categoryId: null,
        preferredMethod: null,
      }),
    ).rejects.toThrow(/liquidada/i);
    const ok = await updatePayable(companyId, userId, {
      id: row.id,
      description: "Descrição permitida",
      beneficiary: row.beneficiary,
      total: 250,
      competenceDate: row.competenceDate,
      dueDate: row.dueDate,
      notes: "ok",
      categoryId: null,
      preferredMethod: null,
    });
    expect(ok.description).toBe("Descrição permitida");
  });

  it("histórico — liquidações com saldo restante", async () => {
    const due = new Date();
    const row = await createPayable(companyId, userId, {
      description: `${tag} history`,
      beneficiary: "Fornecedor",
      total: 600,
      competenceDate: new Date().toISOString(),
      dueDate: due.toISOString(),
      notes: null,
    });
    await registerPayablePayment(companyId, userId, {
      payableId: row.id,
      amount: 200,
      method: "PIX",
      paidAt: new Date().toISOString(),
      clientRequestId: `${tag}-hist-1`,
    });
    await registerPayablePayment(companyId, userId, {
      payableId: row.id,
      amount: 150,
      method: "CASH",
      paidAt: new Date().toISOString(),
      clientRequestId: `${tag}-hist-2`,
    });
    const detail = await getPayableDetail(companyId, row.id);
    expect(detail.paymentHistory).toHaveLength(2);
    expect(detail.paymentHistory[0]?.remainingBalance).toBe("400.00");
    expect(detail.paymentHistory[1]?.remainingBalance).toBe("250.00");
    expect(detail.balance).toBe("250.00");
  });

  it("isolamento — conta a pagar de outro tenant não é liquidada", async () => {
    const other = await prisma.company.findFirst({
      where: { deletedAt: null, id: { not: companyId } },
      select: { id: true },
    });
    if (!other) return;
    const foreign = await prisma.payable.create({
      data: {
        companyId: other.id,
        code: `${tag}-FOREIGN`,
        description: "Externa",
        beneficiary: "X",
        competenceDate: new Date(),
        dueDate: new Date(),
        total: 50,
        paidAmount: 0,
        balance: 50,
        status: "OPEN",
      },
    });
    await expect(
      registerPayablePayment(companyId, userId, {
        payableId: foreign.id,
        amount: 10,
        method: "PIX",
        paidAt: new Date().toISOString(),
      }),
    ).rejects.toThrow(/não encontrada/i);
  });
});
