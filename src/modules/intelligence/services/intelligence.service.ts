import { revalidatePath } from "next/cache";
import type { IntelligenceCategory, IntelligenceOpportunityStatus, Prisma } from "@prisma/client";
import { prisma } from "@/shared/lib/prisma";
import { assertTenantId } from "@/shared/lib/tenant";
import type {
  IntelligenceCategoryCountsDTO,
  IntelligenceListResultDTO,
  IntelligenceOpportunityDTO,
  IntelligencePriority,
} from "../dto/intelligence.dto";
import { collectIntelligenceOpportunities } from "./intelligence-engine.service";

export { collectIntelligenceOpportunities };

export type IntelligenceAccess = {
  canViewPatients: boolean;
  canViewAgenda: boolean;
  canViewBudgets: boolean;
  canViewFinance: boolean;
  canReceiveFinance: boolean;
  canManageAgenda: boolean;
  canManagePatients: boolean;
};

const DEFAULT_RECALL_DAYS = 180;

async function getRecallDays(companyId: string): Promise<number> {
  const settings = await prisma.companySettings.findFirst({
    where: { companyId },
    select: { patientRecallDays: true },
  });
  return settings?.patientRecallDays ?? DEFAULT_RECALL_DAYS;
}

function mergeDisposition(
  item: IntelligenceOpportunityDTO,
  disposition: {
    id: string;
    status: IntelligenceOpportunityStatus;
  } | null,
): IntelligenceOpportunityDTO | null {
  if (!disposition) return item;
  if (disposition.status === "RESOLVED" || disposition.status === "DISMISSED") {
    return null;
  }
  return {
    ...item,
    status: disposition.status,
    dispositionId: disposition.id,
  };
}

function applyFilters(
  items: IntelligenceOpportunityDTO[],
  query: {
    search?: string;
    category?: IntelligenceCategory;
    priority?: IntelligencePriority;
    status?: IntelligenceOpportunityStatus;
    professionalId?: string;
    periodDays?: number;
  },
): IntelligenceOpportunityDTO[] {
  const now = Date.now();
  let result = items;
  if (query.category) result = result.filter((item) => item.category === query.category);
  if (query.priority) result = result.filter((item) => item.priority === query.priority);
  if (query.status) result = result.filter((item) => item.status === query.status);
  if (query.professionalId) {
    result = result.filter((item) => item.professionalId === query.professionalId);
  }
  if (query.periodDays) {
    const min = now - query.periodDays * 86_400_000;
    result = result.filter((item) => new Date(item.contextDate ?? item.identifiedAt).getTime() >= min);
  }
  if (query.search) {
    const q = query.search.toLowerCase();
    result = result.filter(
      (item) =>
        item.patientName.toLowerCase().includes(q) ||
        item.reason.toLowerCase().includes(q) ||
        (item.contextLabel?.toLowerCase().includes(q) ?? false),
    );
  }
  return result.sort((a, b) => {
    const priorityOrder = { HIGH: 0, MEDIUM: 1, LOW: 2 };
    const byPriority = priorityOrder[a.priority] - priorityOrder[b.priority];
    if (byPriority !== 0) return byPriority;
    return (b.contextDate ?? b.identifiedAt).localeCompare(a.contextDate ?? a.identifiedAt);
  });
}

function countByCategory(items: IntelligenceOpportunityDTO[]): IntelligenceCategoryCountsDTO {
  const base: IntelligenceCategoryCountsDTO = {
    LONG_ABSENCE: 0,
    COMMERCIAL_OPPORTUNITY: 0,
    BUDGET_NO_RESPONSE: 0,
    NO_NEXT_APPOINTMENT: 0,
    MISSED_OR_CANCELED: 0,
    FINANCE_OVERDUE: 0,
    NEEDS_CONTACT: 0,
  };
  for (const item of items) base[item.category] += 1;
  return base;
}

export async function listIntelligenceOpportunities(input: {
  companyId: string;
  access: IntelligenceAccess;
  search?: string;
  category?: IntelligenceCategory;
  priority?: IntelligencePriority;
  status?: IntelligenceOpportunityStatus;
  professionalId?: string;
  periodDays?: number;
  page?: number;
  pageSize?: number;
}): Promise<IntelligenceListResultDTO> {
  assertTenantId(input.companyId);
  const page = input.page ?? 1;
  const pageSize = input.pageSize ?? 20;
  const recallDays = await getRecallDays(input.companyId);

  const raw = await collectIntelligenceOpportunities({
    companyId: input.companyId,
    recallDays,
    access: input.access,
  });

  const keys = raw.map((item) => item.dedupeKey);
  const dispositions = keys.length
    ? await prisma.intelligenceOpportunityDisposition.findMany({
        where: { companyId: input.companyId, dedupeKey: { in: keys } },
        select: { id: true, dedupeKey: true, status: true },
      })
    : [];
  const dispositionByKey = new Map(dispositions.map((row) => [row.dedupeKey, row]));

  const merged = raw
    .map((item) => mergeDisposition(item, dispositionByKey.get(item.dedupeKey) ?? null))
    .filter((item): item is IntelligenceOpportunityDTO => item != null);

  const filtered = applyFilters(merged, input);
  const total = filtered.length;
  const start = (page - 1) * pageSize;

  const professionals = await prisma.professional.findMany({
    where: { companyId: input.companyId, deletedAt: null, active: true },
    select: { id: true, name: true },
    orderBy: { name: "asc" },
  });

  return {
    items: filtered.slice(start, start + pageSize),
    total,
    page,
    pageSize,
    totalPages: Math.max(1, Math.ceil(total / pageSize)),
    countsByCategory: countByCategory(merged),
    recallDays,
    professionals,
  };
}

export async function upsertIntelligenceDisposition(input: {
  companyId: string;
  userId: string;
  access: IntelligenceAccess;
  dedupeKey: string;
  category: IntelligenceCategory;
  patientId?: string;
  status: IntelligenceOpportunityStatus;
  note?: string;
  ip?: string | null;
  userAgent?: string | null;
}) {
  assertTenantId(input.companyId);
  const recallDays = await getRecallDays(input.companyId);
  const active = await collectIntelligenceOpportunities({
    companyId: input.companyId,
    recallDays,
    access: input.access,
  });
  const match = active.find((row) => row.dedupeKey === input.dedupeKey);
  if (!match) {
    throw new Error("Oportunidade não encontrada ou já encerrada");
  }
  if (input.category !== match.category) {
    throw new Error("Categoria inválida para esta oportunidade");
  }
  const patientId = match.patientId;
  if (input.patientId && input.patientId !== match.patientId) {
    throw new Error("Paciente inválido para esta oportunidade");
  }
  if (patientId) {
    const patient = await prisma.patient.findFirst({
      where: { id: patientId, companyId: input.companyId, deletedAt: null },
      select: { id: true },
    });
    if (!patient) throw new Error("Paciente não encontrado");
  }
  const row = await prisma.intelligenceOpportunityDisposition.upsert({
    where: {
      companyId_dedupeKey: { companyId: input.companyId, dedupeKey: input.dedupeKey },
    },
    create: {
      companyId: input.companyId,
      dedupeKey: input.dedupeKey,
      category: input.category,
      status: input.status,
      patientId: patientId ?? null,
      note: input.note,
      createdById: input.userId,
      updatedById: input.userId,
    },
    update: {
      status: input.status,
      note: input.note,
      patientId: patientId ?? null,
      updatedById: input.userId,
    },
  });

  await prisma.auditLog.create({
    data: {
      companyId: input.companyId,
      userId: input.userId,
      module: "intelligence",
      action: "disposition_update",
      entity: "IntelligenceOpportunityDisposition",
      entityId: row.id,
      metadata: {
        dedupeKey: input.dedupeKey,
        category: input.category,
        status: input.status,
      } satisfies Prisma.InputJsonValue,
      ip: input.ip ?? null,
      userAgent: input.userAgent ?? null,
    },
  });

  try {
    revalidatePath("/app/intelligence");
  } catch {
    // ignore outside Next
  }

  return row;
}
