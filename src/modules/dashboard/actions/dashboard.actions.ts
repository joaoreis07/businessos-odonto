"use server";

import { prisma } from "@/shared/lib/prisma";
import { requirePermission, rethrowIfNextControlFlow } from "@/shared/lib/session";
import { getFeatureFlags } from "@/shared/services/feature-flags.service";
import type { OperationalDashboardDTO } from "../dto/dashboard.dto";
import {
  buildDashboardAccess,
  getOperationalDashboard,
} from "../services/dashboard.service";

export type DashboardActionResult<T = undefined> =
  | { success: true; data: T }
  | { success: false; error: string };

export async function getOperationalDashboardAction(): Promise<
  DashboardActionResult<OperationalDashboardDTO>
> {
  try {
    const user = await requirePermission("dashboard:view");
    const flags = await getFeatureFlags(user.companyId);
    const access = buildDashboardAccess(user.role, {
      agenda: Boolean(flags.agenda),
      patients: Boolean(flags.patients),
      finance: Boolean(flags.finance),
    });
    const company = await prisma.company.findFirst({
      where: { id: user.companyId, deletedAt: null },
      select: { name: true },
    });
    const data = await getOperationalDashboard(user.companyId, access, {
      clinicName: company?.name ?? "Clínica",
      userDisplayName: user.name,
      role: user.role,
      flags: {
        agenda: Boolean(flags.agenda),
        patients: Boolean(flags.patients),
        finance: Boolean(flags.finance),
      },
    });
    return { success: true, data };
  } catch (error) {
    rethrowIfNextControlFlow(error);
    return {
      success: false,
      error: error instanceof Error ? error.message : "Não foi possível carregar o painel",
    };
  }
}
