import {
  enumerateSaoPauloDays,
  resolveReportsPeriod,
  saoPauloDayKey,
  zonedDateTimeToUtc,
} from "@/modules/reports/utils/reports-period";

/** Intervalo civil do dia atual (America/Sao_Paulo). */
export function resolveDashboardToday(now = new Date()) {
  const key = saoPauloDayKey(now);
  return resolveReportsPeriod({ fromDate: key, toDate: key }, now);
}

/** Mês civil corrente (America/Sao_Paulo). */
export function resolveDashboardMonth(now = new Date()) {
  return resolveReportsPeriod({ periodPreset: "MONTH" }, now);
}

/** Últimos N dias civis incluindo hoje (America/Sao_Paulo). */
export function resolveDashboardLastDays(dayCount: number, now = new Date()) {
  const todayKey = saoPauloDayKey(now);
  const [y, m, d] = todayKey.split("-").map(Number);
  const anchor = zonedDateTimeToUtc({
    year: y,
    month: m,
    day: d,
    hour: 12,
    minute: 0,
    second: 0,
    ms: 0,
  });
  anchor.setUTCDate(anchor.getUTCDate() - (dayCount - 1));
  const fromKey = saoPauloDayKey(anchor);
  return resolveReportsPeriod({ fromDate: fromKey, toDate: todayKey }, now);
}

export function formatDashboardDateSp(now = new Date()): string {
  const formatted = new Intl.DateTimeFormat("pt-BR", {
    timeZone: "America/Sao_Paulo",
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(now);
  return formatted.charAt(0).toUpperCase() + formatted.slice(1);
}

export function saoPauloGreeting(now = new Date()): string {
  const hour = Number(
    new Intl.DateTimeFormat("en-US", {
      timeZone: "America/Sao_Paulo",
      hour: "numeric",
      hour12: false,
    }).format(now),
  );
  if (hour < 12) return "Bom dia";
  if (hour < 18) return "Boa tarde";
  return "Boa noite";
}

export function fillDailyCounts(
  fromUtc: Date,
  toUtc: Date,
  map: Map<string, number>,
): { date: string; count: number }[] {
  return enumerateSaoPauloDays(fromUtc, toUtc).map((date) => ({
    date,
    count: map.get(date) ?? 0,
  }));
}
