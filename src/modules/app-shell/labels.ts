import type { Plan, Role } from "@prisma/client";
import { PLAN_CATALOG } from "@/modules/billing/plan-catalog";

export const ROLE_LABELS: Record<Role, string> = {
  ADMIN: "Administrador",
  MANAGER: "Gestor",
  EMPLOYEE: "Colaborador",
};

/**
 * Nomes comerciais oficiais: Grátis · Profissional · Business.
 * ENTERPRISE permanece no enum como legado — sem nome comercial promocional.
 */
export const PLAN_LABELS: Record<Plan, string> = {
  STARTER: PLAN_CATALOG.STARTER.label,
  PROFESSIONAL: PLAN_CATALOG.PROFESSIONAL.label,
  BUSINESS: PLAN_CATALOG.BUSINESS.label,
  ENTERPRISE: "ENTERPRISE",
};
