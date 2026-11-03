"use server";

import { headers } from "next/headers";
import { ZodError } from "zod";
import { IntelligenceOpportunityStatus } from "@prisma/client";
import { completeReturnAlert } from "@/modules/agenda/services/agenda.service";
import { hasPermission } from "@/shared/lib/rbac";
import { requirePermission, rethrowIfNextControlFlow } from "@/shared/lib/session";
import type { IntelligenceListResultDTO } from "../dto/intelligence.dto";
import {
  intelligenceCompleteReturnSchema,
  intelligenceDispositionSchema,
  intelligenceListQuerySchema,
} from "../schemas/intelligence.schemas";
import {
  listIntelligenceOpportunities,
  upsertIntelligenceDisposition,
  type IntelligenceAccess,
} from "../services/intelligence.service";

export type IntelligenceActionResult<T = undefined> =
  | { success: true; data: T; message?: string }
  | { success: false; error: string };

async function requestMeta() {
  const headerStore = await headers();
  return {
    ip:
      headerStore.get("x-forwarded-for")?.split(",")[0]?.trim() ??
      headerStore.get("x-real-ip") ??
      null,
    userAgent: headerStore.get("user-agent"),
  };
}

function buildAccess(role: Parameters<typeof hasPermission>[0]): IntelligenceAccess {
  return {
    canViewPatients: hasPermission(role, "patients:view"),
    canViewAgenda: hasPermission(role, "agenda:view"),
    canViewBudgets: hasPermission(role, "budgets:view"),
    canViewFinance: hasPermission(role, "finance:view"),
    canReceiveFinance: hasPermission(role, "finance:receive"),
    canManageAgenda: hasPermission(role, "agenda:manage"),
    canManagePatients: hasPermission(role, "patients:manage"),
  };
}

function zodMessage(error: ZodError): string {
  return error.issues[0]?.message ?? "Dados inválidos";
}

export async function listIntelligenceOpportunitiesAction(
  input: unknown = {},
): Promise<IntelligenceActionResult<IntelligenceListResultDTO>> {
  try {
    const user = await requirePermission("dashboard:view");
    const query = intelligenceListQuerySchema.parse(input ?? {});
    const data = await listIntelligenceOpportunities({
      companyId: user.companyId,
      access: buildAccess(user.role),
      ...query,
    });
    return { success: true, data };
  } catch (error) {
    if (error instanceof ZodError) return { success: false, error: zodMessage(error) };
    return {
      success: false,
      error: error instanceof Error ? error.message : "Não foi possível carregar a central",
    };
  }
}

export async function updateIntelligenceDispositionAction(
  input: unknown,
): Promise<IntelligenceActionResult> {
  try {
    const user = await requirePermission("patients:manage");
    const parsed = intelligenceDispositionSchema.parse(input);
    const meta = await requestMeta();
    await upsertIntelligenceDisposition({
      companyId: user.companyId,
      userId: user.id,
      access: buildAccess(user.role),
      dedupeKey: parsed.dedupeKey,
      category: parsed.category,
      patientId: parsed.patientId,
      status: parsed.status,
      note: parsed.note,
      ip: meta.ip,
      userAgent: meta.userAgent,
    });
    const labels: Record<IntelligenceOpportunityStatus, string> = {
      PENDING: "Pendente",
      IN_PROGRESS: "Em acompanhamento",
      RESOLVED: "Resolvido",
      DISMISSED: "Dispensado",
    };
    return { success: true, data: undefined, message: `Status: ${labels[parsed.status]}` };
  } catch (error) {
    rethrowIfNextControlFlow(error);
    if (error instanceof ZodError) return { success: false, error: zodMessage(error) };
    return {
      success: false,
      error: error instanceof Error ? error.message : "Não foi possível atualizar o alerta",
    };
  }
}

export async function completeReturnFromIntelligenceAction(
  input: unknown,
): Promise<IntelligenceActionResult> {
  try {
    const user = await requirePermission("agenda:manage");
    const { returnAlertId } = intelligenceCompleteReturnSchema.parse(input);
    await completeReturnAlert(user.companyId, returnAlertId);
    return { success: true, data: undefined, message: "Alerta de retorno concluído" };
  } catch (error) {
    if (error instanceof ZodError) return { success: false, error: zodMessage(error) };
    return {
      success: false,
      error: error instanceof Error ? error.message : "Não foi possível concluir o alerta",
    };
  }
}
