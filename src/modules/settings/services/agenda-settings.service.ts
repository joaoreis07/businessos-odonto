import { prisma } from "@/shared/lib/prisma";
import { assertTenantId } from "@/shared/lib/tenant";
import { CLINIC_END_HOUR, CLINIC_START_HOUR } from "@/modules/agenda/utils/agenda.utils";

export type AgendaHoursConfig = {
  startHour: number;
  endHour: number;
  workingDays: number[];
};

export function parseWorkingDays(raw: string): number[] {
  const parts = raw
    .split(",")
    .map((s) => Number.parseInt(s.trim(), 10))
    .filter((n) => n >= 1 && n <= 7);
  return parts.length > 0 ? [...new Set(parts)].sort((a, b) => a - b) : [1, 2, 3, 4, 5];
}

export function formatWorkingDays(days: number[]): string {
  return [...new Set(days.filter((d) => d >= 1 && d <= 7))].sort((a, b) => a - b).join(",");
}

export async function getAgendaHoursForCompany(companyId: string): Promise<AgendaHoursConfig> {
  assertTenantId(companyId);
  const settings = await prisma.companySettings.findUnique({
    where: { companyId },
    select: { agendaStartHour: true, agendaEndHour: true, workingDays: true },
  });
  const startHour = settings?.agendaStartHour ?? CLINIC_START_HOUR;
  const endHour = settings?.agendaEndHour ?? CLINIC_END_HOUR;
  return {
    startHour,
    endHour,
    workingDays: parseWorkingDays(settings?.workingDays ?? "1,2,3,4,5"),
  };
}

/** 1=seg … 7=dom (ISO weekday Monday=1). */
export function isoWeekdaySaoPaulo(date: Date): number {
  const day = new Intl.DateTimeFormat("en-US", {
    timeZone: "America/Sao_Paulo",
    weekday: "short",
  }).format(date);
  const map: Record<string, number> = { Mon: 1, Tue: 2, Wed: 3, Thu: 4, Fri: 5, Sat: 6, Sun: 7 };
  return map[day] ?? 1;
}

export function assertWorkingDay(date: Date, workingDays: number[]): void {
  const wd = isoWeekdaySaoPaulo(date);
  if (!workingDays.includes(wd)) {
    throw new Error("A clínica não atende neste dia da semana");
  }
}
