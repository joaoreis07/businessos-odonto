import { z } from "zod";

const money = z.coerce.number().positive().max(9_999_999);

export const generateFromBudgetSchema = z.object({
  budgetId: z.string().cuid(),
  installmentCount: z.coerce.number().int().min(1).max(120),
  firstDueDate: z.string().datetime(),
  paymentMethod: z.enum(["PIX", "CASH", "CARD_CREDIT", "CARD_DEBIT", "BOLETO", "TRANSFER", "OTHER"]),
  entryAmount: z.coerce.number().min(0).default(0),
  notes: z.string().trim().max(5000).nullable().optional(),
});

export const registerPaymentSchema = z.object({
  installmentId: z.string().cuid(),
  amount: money,
  method: z.enum(["PIX", "CASH", "CARD_CREDIT", "CARD_DEBIT", "BOLETO", "TRANSFER", "OTHER"]),
  paidAt: z.string().datetime(),
  notes: z.string().trim().max(2000).nullable().optional(),
});

export const financeIdSchema = z.object({ id: z.string().cuid(), expectedUpdatedAt: z.string().datetime().optional() });
export const paymentIdSchema = z.object({ paymentId: z.string().cuid() });
export const patientReceiptsSchema = z.object({ patientId: z.string().cuid() });
export const financeDashboardSchema = z.object({
  patientId: z.string().cuid().optional(),
  receivableId: z.string().cuid().optional(),
}).optional();

export const updateInstallmentDueDateSchema = z.object({
  installmentId: z.string().cuid(),
  dueDate: z.string().datetime(),
});

const paymentMethodEnum = z.enum([
  "PIX",
  "CASH",
  "CARD_CREDIT",
  "CARD_DEBIT",
  "BOLETO",
  "TRANSFER",
  "OTHER",
]);

export const globalFinanceDashboardSchema = z
  .object({
    periodPreset: z.enum(["MONTH", "30", "90", "180"]).optional(),
    patientId: z.string().cuid().optional(),
    query: z.string().trim().max(200).optional(),
    receivableStatus: z.string().trim().max(32).optional(),
    payableStatus: z.string().trim().max(32).optional(),
    filterDueFrom: z.string().datetime().optional(),
    filterDueTo: z.string().datetime().optional(),
  })
  .optional();

export const createPayableSchema = z.object({
  description: z.string().trim().min(1).max(500),
  beneficiary: z.string().trim().min(1).max(200),
  categoryId: z.string().cuid().nullable().optional(),
  total: money,
  competenceDate: z.string().datetime(),
  dueDate: z.string().datetime(),
  preferredMethod: paymentMethodEnum.nullable().optional(),
  notes: z.string().trim().max(5000).nullable().optional(),
  payImmediately: z.boolean().optional(),
  immediatePayment: z
    .object({
      amount: money,
      method: paymentMethodEnum,
      paidAt: z.string().datetime(),
      notes: z.string().trim().max(2000).nullable().optional(),
      clientRequestId: z.string().trim().min(8).max(64).optional(),
    })
    .optional(),
});

export const updatePayableSchema = z.object({
  id: z.string().cuid(),
  description: z.string().trim().min(1).max(500),
  beneficiary: z.string().trim().min(1).max(200),
  categoryId: z.string().cuid().nullable().optional(),
  total: money,
  competenceDate: z.string().datetime(),
  dueDate: z.string().datetime(),
  preferredMethod: paymentMethodEnum.nullable().optional(),
  notes: z.string().trim().max(5000).nullable().optional(),
});

export const registerPayablePaymentSchema = z.object({
  payableId: z.string().cuid(),
  amount: money,
  method: paymentMethodEnum,
  paidAt: z.string().datetime(),
  notes: z.string().trim().max(2000).nullable().optional(),
  clientRequestId: z.string().trim().min(8).max(64).optional(),
});

export const payableIdSchema = z.object({
  payableId: z.string().cuid(),
});
