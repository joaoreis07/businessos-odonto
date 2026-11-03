import { Prisma } from "@prisma/client";

export type AgendaTx = Prisma.TransactionClient;

async function advisoryXactLock(tx: AgendaTx, namespace: string, key: string): Promise<void> {
  await tx.$executeRaw(
    Prisma.sql`SELECT pg_advisory_xact_lock(hashtext(${namespace}), hashtext(${key}))`,
  );
}

export async function lockProfessionalAgenda(
  tx: AgendaTx,
  companyId: string,
  professionalId: string,
): Promise<void> {
  await advisoryXactLock(tx, `agenda:${companyId}`, professionalId);
}

export async function lockWaitingListEntry(tx: AgendaTx, entryId: string): Promise<void> {
  await advisoryXactLock(tx, "waiting-list", entryId);
}

export async function lockProfessionalAgendaPair(
  tx: AgendaTx,
  companyId: string,
  firstProfessionalId: string,
  secondProfessionalId: string,
): Promise<void> {
  const ids = [firstProfessionalId, secondProfessionalId].sort();
  await lockProfessionalAgenda(tx, companyId, ids[0]!);
  if (ids[1] !== ids[0]) {
    await lockProfessionalAgenda(tx, companyId, ids[1]!);
  }
}
