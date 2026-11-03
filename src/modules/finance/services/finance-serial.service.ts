import type { Prisma } from "@prisma/client";

export type FinanceSerialKind = "RECEIVABLE" | "PAYABLE";

const PREFIX: Record<FinanceSerialKind, string> = {
  RECEIVABLE: "REC",
  PAYABLE: "PAG",
};

/**
 * Aloca o próximo código sequencial dentro de uma transação Prisma.
 * Usa UPDATE atômico no contador por (companyId, kind, year).
 */
export async function allocateFinanceDocumentCode(
  tx: Prisma.TransactionClient,
  companyId: string,
  kind: FinanceSerialKind,
  year = new Date().getFullYear(),
): Promise<string> {
  await tx.$executeRaw`
    INSERT INTO "FinanceSerialCounter" ("id", "companyId", "kind", "year", "value", "updatedAt")
    VALUES (gen_random_uuid()::text, ${companyId}, ${kind}, ${year}, 0, NOW())
    ON CONFLICT ("companyId", "kind", "year") DO NOTHING
  `;

  const rows = await tx.$queryRaw<{ value: number }[]>`
    UPDATE "FinanceSerialCounter"
    SET "value" = "value" + 1, "updatedAt" = NOW()
    WHERE "companyId" = ${companyId} AND "kind" = ${kind} AND "year" = ${year}
    RETURNING "value"
  `;

  const seq = rows[0]?.value;
  if (!seq || seq < 1) {
    throw new Error("Não foi possível gerar o código do documento financeiro.");
  }

  return `${PREFIX[kind]}-${year}-${String(seq).padStart(4, "0")}`;
}

/** @deprecated nome legado — use allocateFinanceDocumentCode */
export async function nextReceivableCode(tx: Prisma.TransactionClient, companyId: string) {
  return allocateFinanceDocumentCode(tx, companyId, "RECEIVABLE");
}

export async function nextPayableCode(tx: Prisma.TransactionClient, companyId: string) {
  return allocateFinanceDocumentCode(tx, companyId, "PAYABLE");
}
