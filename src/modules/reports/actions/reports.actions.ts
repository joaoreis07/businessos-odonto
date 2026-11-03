"use server";

import { ZodError } from "zod";
import { hasPermission } from "@/shared/lib/rbac";
import { requirePermission, rethrowIfNextControlFlow } from "@/shared/lib/session";
import { getFeatureFlags } from "@/shared/services/feature-flags.service";
import type { ReportsDashboardDTO } from "../dto/reports.dto";
import { reportsDashboardSchema, reportsExportSchema } from "../schemas/reports.schemas";
import { buildReportsCsv } from "../services/reports-export.service";
import {
  getReportsDashboard,
  type ReportsAccess,
} from "../services/reports.service";

export type ReportsActionResult<T = undefined> =
  | { success: true; data: T; message?: string }
  | { success: false; error: string };

function zodMessage(error: ZodError): string {
  return error.issues[0]?.message ?? "Dados inválidos";
}

async function buildAccess(companyId: string, role: Parameters<typeof hasPermission>[0]): Promise<ReportsAccess> {
  const flags = await getFeatureFlags(companyId);
  return {
    patients: flags.patients && hasPermission(role, "patients:view"),
    agenda: flags.agenda && hasPermission(role, "agenda:view"),
    budgets: flags.budgets && hasPermission(role, "budgets:view"),
    treatments: flags.treatments && hasPermission(role, "treatment_plans:view"),
  };
}

export async function getReportsDashboardAction(
  input: unknown = {},
): Promise<ReportsActionResult<ReportsDashboardDTO>> {
  try {
    const user = await requirePermission("reports:view");
    const query = reportsDashboardSchema.parse(input ?? {});
    const access = await buildAccess(user.companyId, user.role);
    const data = await getReportsDashboard(user.companyId, access, query);
    return { success: true, data };
  } catch (error) {
    rethrowIfNextControlFlow(error);
    if (error instanceof ZodError) {
      return { success: false, error: zodMessage(error) };
    }
    return {
      success: false,
      error: error instanceof Error ? error.message : "Não foi possível carregar os relatórios.",
    };
  }
}

export async function exportReportsCsvAction(
  input: unknown,
): Promise<ReportsActionResult<{ filename: string; content: string }>> {
  try {
    const user = await requirePermission("reports:view");
    const query = reportsExportSchema.parse(input);
    const access = await buildAccess(user.companyId, user.role);
    const data = await getReportsDashboard(user.companyId, access, query);
    const content = buildReportsCsv(query.category, data);
    const filename = `relatorio-${query.category}-${data.period.from.slice(0, 10)}.csv`;
    return { success: true, data: { filename, content } };
  } catch (error) {
    rethrowIfNextControlFlow(error);
    if (error instanceof ZodError) {
      return { success: false, error: zodMessage(error) };
    }
    return {
      success: false,
      error: error instanceof Error ? error.message : "Não foi possível exportar o relatório.",
    };
  }
}
