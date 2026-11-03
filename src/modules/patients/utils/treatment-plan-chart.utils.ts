import type { ClinicalEvolutionDTO } from "@/modules/clinical-records/dto/clinical-record.dto";
import type { TreatmentPlanDTO, TreatmentPlanItemDTO } from "@/modules/treatment-plans/dto/treatment-plan.dto";
import type { TreatmentPlanStatus } from "@prisma/client";

const APPROVED_BUDGET_STATUSES = new Set(["APPROVED", "PARTIALLY_APPROVED"]);

export function planHasApprovedBudget(plan: TreatmentPlanDTO): boolean {
  return plan.budgets.some((budget) => APPROVED_BUDGET_STATUSES.has(budget.status));
}

export function filterApprovedPlansForAccordion(plans: TreatmentPlanDTO[]): TreatmentPlanDTO[] {
  return plans.filter(planHasApprovedBudget);
}

export function planItemValue(item: TreatmentPlanItemDTO): number {
  const unit = Number(item.unitPrice ?? 0);
  const qty = Number(item.quantity ?? 1);
  return unit * qty;
}

export function planTotalValue(plan: TreatmentPlanDTO): number {
  return plan.items
    .filter((item) => item.status !== "CANCELLED")
    .reduce((sum, item) => sum + planItemValue(item), 0);
}

/** Rótulo visual alinhado à referência (tela_18); não altera status persistido. */
export function planStatusChartLabel(status: TreatmentPlanStatus): string {
  if (status === "COMPLETED") return "Concluído";
  if (status === "CANCELLED") return "Cancelado";
  return "Em aberto";
}

export type ClinicalProcedureFilter = "all" | "executed";

export function filterEvolutionsByProcedureList(
  evolutions: ClinicalEvolutionDTO[],
  filter: ClinicalProcedureFilter,
): ClinicalEvolutionDTO[] {
  if (filter === "all") return evolutions;
  return evolutions.filter(
    (row) => Boolean(row.procedure?.id) || Boolean(row.treatmentPlanItem?.id),
  );
}
