import type { IntelligencePriority } from "../dto/intelligence.dto";

export const COMPLETED_VISIT_STATUSES = ["COMPLETED"] as const;
export const ACTIVE_FUTURE_STATUSES = [
  "SCHEDULED",
  "CONFIRMED",
  "WAITING",
  "IN_PROGRESS",
] as const;
export const MISSED_STATUSES = ["NO_SHOW", "CANCELED"] as const;
export const MISSED_LOOKBACK_DAYS = 120;

export function daysSince(date: Date, now: Date): number {
  return Math.floor((now.getTime() - date.getTime()) / 86_400_000);
}

export function priorityLongAbsence(days: number, recallDays: number): IntelligencePriority {
  if (days >= recallDays * 2) return "HIGH";
  if (days >= recallDays * 1.25) return "MEDIUM";
  return "LOW";
}

export function priorityDaysOverdue(days: number): IntelligencePriority {
  if (days >= 30) return "HIGH";
  if (days >= 7) return "MEDIUM";
  return "LOW";
}

export function longAbsenceReason(days: number, recallDays: number, hasCompletedVisit: boolean): string {
  const base = hasCompletedVisit
    ? `${days} dias desde a última visita concluída.`
    : `${days} dias desde o cadastro sem visita concluída registrada.`;
  return `${base} Alerta de ausência conforme intervalo configurado (${recallDays} dias). Não indica procedimento clínico.`;
}

export function appointmentResolvedAfterMissed(
  apptStartsAt: Date,
  others: { startsAt: Date; status: string }[],
): boolean {
  return others.some(
    (row) =>
      row.startsAt.getTime() > apptStartsAt.getTime() &&
      (ACTIVE_FUTURE_STATUSES.includes(row.status as (typeof ACTIVE_FUTURE_STATUSES)[number]) ||
        row.status === "COMPLETED"),
  );
}
