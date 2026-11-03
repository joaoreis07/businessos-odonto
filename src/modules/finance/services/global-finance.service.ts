import { Prisma } from "@prisma/client";
import { revalidatePath } from "next/cache";
import { prisma } from "@/shared/lib/prisma";
import { assertTenantId } from "@/shared/lib/tenant";
import type { z } from "zod";
import { listReceivables, registerPaymentInTransaction } from "./finance.service";
import { nextPayableCode } from "./finance-serial.service";
import type {
  createPayableSchema,
  globalFinanceDashboardSchema,
  registerPayablePaymentSchema,
  updatePayableSchema,
} from "../schemas/finance.schemas";
import {
  bucketKeyForDate,
  resolveGlobalFinancePeriod,
  type GlobalFinancePeriodPreset,
} from "../utils/global-finance-period";
import { formatDecimalMoney, periodCashBalance } from "../utils/global-finance-kpis";

const dec = (value: number | string | Prisma.Decimal) => new Prisma.Decimal(value);

type DashboardInput = z.infer<typeof globalFinanceDashboardSchema>;
type CreatePayableInput = z.infer<typeof createPayableSchema>;
type UpdatePayableInput = z.infer<typeof updatePayableSchema>;
type PayablePaymentInput = z.infer<typeof registerPayablePaymentSchema>;

async function audit(
  companyId: string,
  userId: string,
  action: string,
  entity: string,
  entityId: string,
  metadata?: Prisma.InputJsonValue,
) {
  await prisma.auditLog.create({
    data: { companyId, userId, module: "finance", action, entity, entityId, metadata },
  });
}

function payableDisplayStatus(status: string, dueDate: Date, balance: Prisma.Decimal) {
  if (status === "CANCELLED") return "CANCELLED";
  if (balance.lte(0)) return "PAID";
  return balance.gt(0) && dueDate.getTime() < Date.now() ? "OVERDUE" : status;
}

export async function listExpenseCategories(companyId: string) {
  assertTenantId(companyId);
  return prisma.expenseCategory.findMany({
    where: { companyId, deletedAt: null },
    orderBy: { name: "asc" },
    select: { id: true, name: true },
  });
}

export async function ensureDefaultExpenseCategories(companyId: string) {
  const defaults = ["Aluguel", "Laboratório", "Material", "Salários", "Marketing", "Outros"];
  for (const name of defaults) {
    await prisma.expenseCategory.upsert({
      where: { companyId_name: { companyId, name } },
      create: { companyId, name },
      update: {},
    });
  }
}

export async function createPayable(companyId: string, userId: string, input: CreatePayableInput) {
  assertTenantId(companyId);
  const total = dec(input.total);
  const competenceDate = new Date(input.competenceDate);
  const dueDate = new Date(input.dueDate);
  if (Number.isNaN(competenceDate.getTime()) || Number.isNaN(dueDate.getTime())) {
    throw new Error("Datas inválidas");
  }

  const result = await prisma.$transaction(async (tx) => {
    if (input.categoryId) {
      const category = await tx.expenseCategory.findFirst({
        where: { id: input.categoryId, companyId, deletedAt: null },
      });
      if (!category) throw new Error("Categoria não encontrada");
    }

    const payable = await tx.payable.create({
      data: {
        companyId,
        code: await nextPayableCode(tx, companyId),
        description: input.description,
        beneficiary: input.beneficiary,
        categoryId: input.categoryId ?? null,
        competenceDate,
        dueDate,
        total,
        paidAmount: 0,
        balance: total,
        preferredMethod: input.preferredMethod ?? null,
        status: "OPEN",
        notes: input.notes ?? null,
        createdById: userId,
        updatedById: userId,
      },
    });

    if (input.payImmediately && input.immediatePayment) {
      await registerPayablePaymentInTransaction(tx, companyId, userId, {
        payableId: payable.id,
        amount: input.immediatePayment.amount,
        method: input.immediatePayment.method,
        paidAt: input.immediatePayment.paidAt,
        notes: input.immediatePayment.notes ?? null,
        clientRequestId: input.immediatePayment.clientRequestId,
      });
    }

    const fresh = await tx.payable.findFirst({
      where: { id: payable.id, companyId },
      include: { category: { select: { id: true, name: true } } },
    });
    if (!fresh) throw new Error("Conta a pagar não encontrada");
    return fresh;
  });

  if (!result) throw new Error("Não foi possível criar a conta a pagar");
  await audit(companyId, userId, "payable_created", "Payable", result.id);
  revalidatePath("/app/finance");
  return mapPayableRow(result);
}

function resolvePayableStatus(total: Prisma.Decimal, paid: Prisma.Decimal, balance: Prisma.Decimal) {
  if (balance.lte(0)) return "PAID" as const;
  if (paid.gt(0)) return "PARTIALLY_PAID" as const;
  return "OPEN" as const;
}

export async function updatePayable(companyId: string, userId: string, input: UpdatePayableInput) {
  assertTenantId(companyId);
  const updated = await prisma.$transaction(async (tx) => {
    await tx.$executeRaw`SELECT id FROM "Payable" WHERE id = ${input.id} AND "companyId" = ${companyId} FOR UPDATE`;
    const row = await tx.payable.findFirst({
      where: { id: input.id, companyId, deletedAt: null },
    });
    if (!row) throw new Error("Conta a pagar não encontrada");
    if (row.status === "CANCELLED") throw new Error("Conta cancelada não pode ser editada");

    if (input.categoryId) {
      const category = await tx.expenseCategory.findFirst({
        where: { id: input.categoryId, companyId, deletedAt: null },
      });
      if (!category) throw new Error("Categoria não encontrada");
    }

    const competenceDate = new Date(input.competenceDate);
    const dueDate = new Date(input.dueDate);
    if (Number.isNaN(competenceDate.getTime()) || Number.isNaN(dueDate.getTime())) {
      throw new Error("Datas inválidas");
    }

    const paid = row.paidAmount;
    const fullySettled = row.balance.lte(0) && paid.gt(0);
    const nextTotal = dec(input.total);

    if (fullySettled) {
      if (!nextTotal.eq(row.total)) {
        throw new Error("Conta liquidada: o valor total não pode ser alterado.");
      }
      return tx.payable.update({
        where: { id: row.id },
        data: {
          description: input.description,
          beneficiary: input.beneficiary,
          categoryId: input.categoryId ?? null,
          notes: input.notes ?? null,
          preferredMethod: input.preferredMethod ?? null,
          updatedById: userId,
        },
        include: { category: { select: { id: true, name: true } } },
      });
    }

    if (nextTotal.lt(paid)) {
      throw new Error("O valor total não pode ser inferior ao valor já pago.");
    }

    const balance = nextTotal.minus(paid);
    const status = resolvePayableStatus(nextTotal, paid, balance);

    return tx.payable.update({
      where: { id: row.id },
      data: {
        description: input.description,
        beneficiary: input.beneficiary,
        categoryId: input.categoryId ?? null,
        competenceDate,
        dueDate,
        total: nextTotal,
        balance,
        status,
        notes: input.notes ?? null,
        preferredMethod: input.preferredMethod ?? null,
        updatedById: userId,
      },
      include: { category: { select: { id: true, name: true } } },
    });
  });

  await audit(companyId, userId, "payable_updated", "Payable", updated.id);
  revalidatePath("/app/finance");
  return mapPayableRow(updated);
}

export async function getPayableDetail(companyId: string, payableId: string) {
  assertTenantId(companyId);
  const row = await prisma.payable.findFirst({
    where: { id: payableId, companyId, deletedAt: null },
    include: {
      category: { select: { id: true, name: true } },
      payments: {
        where: { deletedAt: null },
        orderBy: { paidAt: "asc" },
        include: { registeredBy: { select: { name: true } } },
      },
    },
  });
  if (!row) throw new Error("Conta a pagar não encontrada");

  let remaining = row.total;
  const paymentHistory = row.payments.map((payment) => {
    remaining = remaining.minus(payment.amount);
    return {
      id: payment.id,
      amount: payment.amount.toFixed(2),
      method: payment.method,
      paidAt: payment.paidAt.toISOString(),
      notes: payment.notes,
      registeredByName: payment.registeredBy?.name ?? null,
      remainingBalance: remaining.toFixed(2),
    };
  });

  const base = mapPayableRow(row);
  return {
    ...base,
    canEditAmount: !(row.balance.lte(0) && row.paidAmount.gt(0)),
    canEditDates: row.paidAmount.lte(0),
    paymentHistory,
    obligationStatus: payableDisplayStatus(row.status, row.dueDate, row.balance),
  };
}

export async function registerPayablePayment(
  companyId: string,
  userId: string,
  input: PayablePaymentInput,
) {
  assertTenantId(companyId);
  const payment = await prisma.$transaction((tx) =>
    registerPayablePaymentInTransaction(tx, companyId, userId, input),
  );
  await audit(companyId, userId, "payable_payment_registered", "PayablePayment", payment.id);
  revalidatePath("/app/finance");
  return payment;
}

export async function registerPayablePaymentInTransaction(
  tx: Prisma.TransactionClient,
  companyId: string,
  userId: string,
  input: PayablePaymentInput,
) {
  if (input.clientRequestId) {
    const dup = await tx.payablePayment.findFirst({
      where: { companyId, clientRequestId: input.clientRequestId, deletedAt: null },
    });
    if (dup) {
      if (dup.payableId !== input.payableId) {
        throw new Error("Identificador de idempotência já utilizado em outra conta.");
      }
      return dup;
    }
  }

  await tx.$executeRaw`SELECT id FROM "Payable" WHERE id = ${input.payableId} AND "companyId" = ${companyId} FOR UPDATE`;
  const payable = await tx.payable.findFirst({
    where: { id: input.payableId, companyId, deletedAt: null },
  });
  if (!payable || payable.status === "CANCELLED") throw new Error("Conta a pagar não encontrada");

  const amount = dec(input.amount);
  if (amount.lte(0)) throw new Error("Valor inválido");
  if (amount.gt(payable.balance)) throw new Error("O pagamento excede o saldo da conta");

  const balance = payable.balance.minus(amount);
  const paid = payable.paidAmount.plus(amount);
  const status = balance.isZero() ? "PAID" : "PARTIALLY_PAID";

  const payment = await tx.payablePayment.create({
    data: {
      companyId,
      payableId: payable.id,
      amount,
      method: input.method,
      paidAt: new Date(input.paidAt),
      notes: input.notes ?? null,
      registeredById: userId,
      clientRequestId: input.clientRequestId ?? null,
    },
  });

  await tx.payable.update({
    where: { id: payable.id },
    data: { paidAmount: paid, balance, status, updatedById: userId },
  });

  return payment;
}

function mapPayableRow(
  row: Prisma.PayableGetPayload<{ include: { category: { select: { id: true; name: true } } } }>,
) {
  return {
    id: row.id,
    code: row.code,
    description: row.description,
    beneficiary: row.beneficiary,
    categoryId: row.category?.id ?? null,
    categoryName: row.category?.name ?? null,
    competenceDate: row.competenceDate.toISOString(),
    dueDate: row.dueDate.toISOString(),
    total: row.total.toFixed(2),
    paidAmount: row.paidAmount.toFixed(2),
    balance: row.balance.toFixed(2),
    preferredMethod: row.preferredMethod,
    status: payableDisplayStatus(row.status, row.dueDate, row.balance),
    notes: row.notes,
    updatedAt: row.updatedAt.toISOString(),
  };
}

export async function listPayables(
  companyId: string,
  filters?: { status?: string; query?: string; from?: Date; to?: Date },
) {
  assertTenantId(companyId);
  const rows = await prisma.payable.findMany({
    where: {
      companyId,
      deletedAt: null,
      ...(filters?.from || filters?.to
        ? {
            dueDate: {
              ...(filters.from ? { gte: filters.from } : {}),
              ...(filters.to ? { lte: filters.to } : {}),
            },
          }
        : {}),
      ...(filters?.query
        ? {
            OR: [
              { description: { contains: filters.query, mode: "insensitive" } },
              { beneficiary: { contains: filters.query, mode: "insensitive" } },
              { code: { contains: filters.query, mode: "insensitive" } },
            ],
          }
        : {}),
    },
    include: {
      category: { select: { id: true, name: true } },
      payments: { where: { deletedAt: null }, orderBy: { paidAt: "desc" } },
    },
    orderBy: { dueDate: "asc" },
  });

  return rows
    .map((row) => ({
      ...mapPayableRow(row),
      payments: row.payments.map((p) => ({
        id: p.id,
        amount: p.amount.toFixed(2),
        method: p.method,
        paidAt: p.paidAt.toISOString(),
      })),
    }))
    .filter((row) => (filters?.status && filters.status !== "ALL" ? row.status === filters.status : true));
}

export async function getGlobalFinanceDashboard(companyId: string, input?: DashboardInput) {
  assertTenantId(companyId);
  const preset = (input?.periodPreset ?? "MONTH") as GlobalFinancePeriodPreset;
  const period = resolveGlobalFinancePeriod(preset);
  const now = new Date();

  const [
    receivedAgg,
    openInstallmentsAgg,
    overdueInstallmentsAgg,
    paidOutAgg,
    pendingPayablesAgg,
    overduePayablesAgg,
    inPayments,
    outPayments,
    categoryPaid,
    methodIn,
  ] = await Promise.all([
    prisma.payment.aggregate({
      where: {
        companyId,
        deletedAt: null,
        paidAt: { gte: period.from, lte: period.to },
      },
      _sum: { amount: true },
    }),
    prisma.installment.aggregate({
      where: {
        companyId,
        deletedAt: null,
        status: { notIn: ["CANCELLED", "PAID"] },
        balance: { gt: 0 },
        receivable: { deletedAt: null },
      },
      _sum: { balance: true },
    }),
    prisma.installment.aggregate({
      where: {
        companyId,
        deletedAt: null,
        balance: { gt: 0 },
        dueDate: { lt: now },
        status: { notIn: ["CANCELLED", "PAID"] },
        receivable: { deletedAt: null },
      },
      _sum: { balance: true },
    }),
    prisma.payablePayment.aggregate({
      where: {
        companyId,
        deletedAt: null,
        paidAt: { gte: period.from, lte: period.to },
      },
      _sum: { amount: true },
    }),
    prisma.payable.aggregate({
      where: {
        companyId,
        deletedAt: null,
        balance: { gt: 0 },
        status: { notIn: ["CANCELLED", "PAID"] },
      },
      _sum: { balance: true },
    }),
    prisma.payable.aggregate({
      where: {
        companyId,
        deletedAt: null,
        balance: { gt: 0 },
        dueDate: { lt: now },
        status: { notIn: ["CANCELLED", "PAID"] },
      },
      _sum: { balance: true },
    }),
    prisma.payment.findMany({
      where: { companyId, deletedAt: null, paidAt: { gte: period.from, lte: period.to } },
      select: { amount: true, paidAt: true },
    }),
    prisma.payablePayment.findMany({
      where: { companyId, deletedAt: null, paidAt: { gte: period.from, lte: period.to } },
      select: { amount: true, paidAt: true },
    }),
    prisma.payablePayment.groupBy({
      by: ["payableId"],
      where: { companyId, deletedAt: null, paidAt: { gte: period.from, lte: period.to } },
      _sum: { amount: true },
    }),
    prisma.payment.groupBy({
      by: ["method"],
      where: { companyId, deletedAt: null, paidAt: { gte: period.from, lte: period.to } },
      _sum: { amount: true },
    }),
  ]);

  const receivedInPeriod = receivedAgg._sum.amount ?? dec(0);
  const toReceive = openInstallmentsAgg._sum.balance ?? dec(0);
  const expensesPaidInPeriod = paidOutAgg._sum.amount ?? dec(0);
  const payablesPending = pendingPayablesAgg._sum.balance ?? dec(0);
  const overdueReceivables = overdueInstallmentsAgg._sum.balance ?? dec(0);
  const overduePayables = overduePayablesAgg._sum.balance ?? dec(0);
  const periodBalance = periodCashBalance(receivedInPeriod, expensesPaidInPeriod);

  const bucketMode = preset === "MONTH" || preset === "30" ? "day" : "month";
  const buckets = new Map<string, { inflow: Prisma.Decimal; outflow: Prisma.Decimal }>();
  const touch = (key: string) => {
    if (!buckets.has(key)) buckets.set(key, { inflow: dec(0), outflow: dec(0) });
    return buckets.get(key)!;
  };
  for (const row of inPayments) {
    touch(bucketKeyForDate(row.paidAt, bucketMode)).inflow = touch(
      bucketKeyForDate(row.paidAt, bucketMode),
    ).inflow.plus(row.amount);
  }
  for (const row of outPayments) {
    touch(bucketKeyForDate(row.paidAt, bucketMode)).outflow = touch(
      bucketKeyForDate(row.paidAt, bucketMode),
    ).outflow.plus(row.amount);
  }

  const cashFlowSeries = [...buckets.entries()]
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([key, values]) => ({
      key,
      inflow: formatDecimalMoney(values.inflow),
      outflow: formatDecimalMoney(values.outflow),
      balance: formatDecimalMoney(values.inflow.minus(values.outflow)),
    }));

  const payableIds = categoryPaid.map((row) => row.payableId);
  const payablesForCategory = payableIds.length
    ? await prisma.payable.findMany({
        where: { companyId, id: { in: payableIds } },
        select: { id: true, category: { select: { name: true } } },
      })
    : [];
  const categoryTotals = new Map<string, Prisma.Decimal>();
  for (const group of categoryPaid) {
    const payable = payablesForCategory.find((p) => p.id === group.payableId);
    const label = payable?.category?.name ?? "Sem categoria";
    categoryTotals.set(label, (categoryTotals.get(label) ?? dec(0)).plus(group._sum.amount ?? dec(0)));
  }
  const expenseByCategory = [...categoryTotals.entries()].map(([name, amount]) => ({
    name,
    amount: formatDecimalMoney(amount),
  }));

  const receivables = await listReceivables(companyId, {
    patientId: input?.patientId,
    query: input?.query,
    status: input?.receivableStatus,
  });

  const payables = await listPayables(companyId, {
    query: input?.query,
    status: input?.payableStatus,
    from: input?.filterDueFrom ? new Date(input.filterDueFrom) : undefined,
    to: input?.filterDueTo ? new Date(input.filterDueTo) : undefined,
  });

  const delinquencyRate =
    toReceive.gt(0) ? overdueReceivables.div(toReceive).mul(100).toFixed(1) : "0.0";

  return {
    period: { preset, from: period.from.toISOString(), to: period.to.toISOString() },
    kpis: {
      receivedInPeriod: formatDecimalMoney(receivedInPeriod),
      toReceive: formatDecimalMoney(toReceive),
      expensesPaidInPeriod: formatDecimalMoney(expensesPaidInPeriod),
      payablesPending: formatDecimalMoney(payablesPending),
      periodBalance: formatDecimalMoney(periodBalance),
      overdueReceivables: formatDecimalMoney(overdueReceivables),
      overduePayables: formatDecimalMoney(overduePayables),
      delinquencyRate,
    },
    charts: {
      cashFlowSeries,
      expenseByCategory,
      inflowByMethod: methodIn.map((row) => ({
        method: row.method,
        amount: formatDecimalMoney(row._sum.amount ?? dec(0)),
      })),
    },
    receivables,
    payables,
  };
}

export { registerPaymentInTransaction };
