import {
  enumerateSaoPauloDays,
  saoPauloMonthKey,
  zonedDateTimeToUtc,
} from "./reports-period";

export { saoPauloDayKey, saoPauloMonthKey } from "./reports-period";

/** Taxa de comparecimento: concluídos / (concluídos + faltas). Cancelamentos ficam fora. */
export function attendanceRatePercent(completed: number, noShow: number): number | null {
  const denom = completed + noShow;
  if (denom <= 0) return null;
  return Math.round((completed / denom) * 1000) / 10;
}

/** Cohorte de orçamentos enviados no período. */
export function budgetApprovalRatePercent(sentInCohort: number, approvedInCohort: number): number | null {
  if (sentInCohort <= 0) return null;
  return Math.round((approvedInCohort / sentInCohort) * 1000) / 10;
}

export function retentionRatePercent(returning: number, attended: number): number | null {
  if (attended <= 0 || returning <= 0) return null;
  return Math.round((returning / attended) * 1000) / 10;
}

const WEEKDAY_MAP: Record<string, number> = {
  Sun: 0,
  Mon: 1,
  Tue: 2,
  Wed: 3,
  Thu: 4,
  Fri: 5,
  Sat: 6,
};

export function saoPauloHeatmapSlot(date: Date): { dayOfWeek: number; hour: number } {
  const weekday = new Intl.DateTimeFormat("en-US", {
    timeZone: "America/Sao_Paulo",
    weekday: "short",
  }).format(date);
  const hourPart = new Intl.DateTimeFormat("en-US", {
    timeZone: "America/Sao_Paulo",
    hour: "numeric",
    hourCycle: "h23",
  }).format(date);
  return {
    dayOfWeek: WEEKDAY_MAP[weekday] ?? 0,
    hour: Number.parseInt(hourPart, 10) || 0,
  };
}

export function buildHeatmapGrid(
  slots: { dayOfWeek: number; hour: number }[],
  hourMin = 7,
  hourMax = 20,
): { dayOfWeek: number; hour: number; count: number }[] {
  const grid = new Map<string, number>();
  for (let d = 0; d <= 6; d += 1) {
    for (let h = hourMin; h <= hourMax; h += 1) {
      grid.set(`${d}-${h}`, 0);
    }
  }
  for (const slot of slots) {
    if (slot.hour < hourMin || slot.hour > hourMax) continue;
    const key = `${slot.dayOfWeek}-${slot.hour}`;
    grid.set(key, (grid.get(key) ?? 0) + 1);
  }
  return Array.from(grid.entries()).map(([key, count]) => {
    const [d, h] = key.split("-").map(Number);
    return { dayOfWeek: d, hour: h, count };
  });
}

export function fillDailySeries(
  fromUtc: Date,
  toUtc: Date,
  countsByDay: Map<string, number>,
): { date: string; label: string; value: number }[] {
  const labelFmt = new Intl.DateTimeFormat("pt-BR", {
    timeZone: "America/Sao_Paulo",
    day: "2-digit",
    month: "short",
  });
  return enumerateSaoPauloDays(fromUtc, toUtc).map((key) => {
    const [y, m, d] = key.split("-").map(Number);
    const labelInstant = zonedDateTimeToUtc({
      year: y,
      month: m,
      day: d,
      hour: 12,
      minute: 0,
      second: 0,
      ms: 0,
    });
    return {
      date: key,
      label: labelFmt.format(labelInstant).replace(".", ""),
      value: countsByDay.get(key) ?? 0,
    };
  });
}

export function fillMonthlySeries(
  fromUtc: Date,
  toUtc: Date,
  countsByMonth: Map<string, number>,
): { date: string; label: string; value: number }[] {
  const labelFmt = new Intl.DateTimeFormat("pt-BR", {
    timeZone: "America/Sao_Paulo",
    month: "short",
    year: "2-digit",
  });
  const keys = new Set<string>();
  for (const day of enumerateSaoPauloDays(fromUtc, toUtc)) {
    const [y, m] = day.split("-");
    keys.add(`${y}-${m}`);
  }
  return Array.from(keys)
    .sort()
    .map((key) => {
      const [y, m] = key.split("-").map(Number);
      const instant = zonedDateTimeToUtc({
        year: y,
        month: m,
        day: 15,
        hour: 12,
        minute: 0,
        second: 0,
        ms: 0,
      });
      return {
        date: key,
        label: labelFmt.format(instant).replace(".", ""),
        value: countsByMonth.get(key) ?? 0,
      };
    });
}

export function csvEscape(value: string | number | null | undefined): string {
  const raw = value == null ? "" : String(value);
  if (/[",\n\r]/.test(raw)) {
    return `"${raw.replace(/"/g, '""')}"`;
  }
  return raw;
}

export function csvWithBom(rows: (string | number | null | undefined)[][]): string {
  const lines = rows.map((row) => row.map(csvEscape).join(",")).join("\r\n");
  return `\uFEFF${lines}`;
}
