import type { Role } from "@prisma/client";
import { hasPermission } from "@/shared/lib/rbac";
import type { DashboardAccess } from "../dto/dashboard.dto";
import type { IntelligenceAccess } from "@/modules/intelligence/services/intelligence.service";

export function buildDashboardAccess(
  role: Role,
  flags: { agenda: boolean; patients: boolean; finance: boolean },
): DashboardAccess {
  const canViewPatients = Boolean(flags.patients) && hasPermission(role, "patients:view");
  const canViewAgenda = Boolean(flags.agenda) && hasPermission(role, "agenda:view");
  const canViewFinance = Boolean(flags.finance) && hasPermission(role, "finance:view");
  const canViewBudgets = hasPermission(role, "budgets:view");
  const intelligence =
    canViewPatients || canViewAgenda || canViewBudgets || canViewFinance;

  return {
    agenda: canViewAgenda,
    patients: canViewPatients,
    finance: canViewFinance,
    treatments: hasPermission(role, "treatment_plans:view"),
    intelligence,
    canManageAgenda: hasPermission(role, "agenda:manage"),
    canManagePatients: hasPermission(role, "patients:manage"),
    canManageFinance: hasPermission(role, "finance:manage"),
  };
}

export function toIntelligenceAccess(role: Role): IntelligenceAccess {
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
