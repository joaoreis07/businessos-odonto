import type { AppointmentStatus } from "@prisma/client";

export type AppointmentDayKpis = {
  total: number;
  confirmed: number;
  completed: number;
  noShow: number;
  canceled: number;
};

export function aggregateAppointmentDayKpis(
  rows: ReadonlyArray<{ status: AppointmentStatus }>,
): AppointmentDayKpis {
  const kpis: AppointmentDayKpis = {
    total: 0,
    confirmed: 0,
    completed: 0,
    noShow: 0,
    canceled: 0,
  };
  for (const row of rows) {
    kpis.total += 1;
    if (row.status === "CONFIRMED") kpis.confirmed += 1;
    if (row.status === "COMPLETED") kpis.completed += 1;
    if (row.status === "NO_SHOW") kpis.noShow += 1;
    if (row.status === "CANCELED") kpis.canceled += 1;
  }
  return kpis;
}

export function buildDaySummary(kpis: AppointmentDayKpis): string {
  const parts: string[] = [];
  parts.push(`${kpis.total} agendamento${kpis.total === 1 ? "" : "s"} hoje`);
  if (kpis.confirmed > 0) {
    parts.push(`${kpis.confirmed} confirmada${kpis.confirmed === 1 ? "" : "s"}`);
  }
  if (kpis.completed > 0) {
    parts.push(`${kpis.completed} concluída${kpis.completed === 1 ? "" : "s"}`);
  }
  return parts.join(" · ");
}
