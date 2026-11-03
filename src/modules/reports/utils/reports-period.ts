export type ReportsPeriodPreset = "MONTH" | "30" | "90" | "180";

const TZ = "America/Sao_Paulo";

/** Chave YYYY-MM-DD no fuso America/Sao_Paulo. */
export function saoPauloDayKey(date: Date): string {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: TZ,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(date);
}

export function saoPauloMonthKey(date: Date): string {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: TZ,
    year: "numeric",
    month: "2-digit",
  }).format(date);
}

export type ReportsPeriod = {
  from: Date;
  to: Date;
  preset: ReportsPeriodPreset | "CUSTOM";
  /** Limites civis exibidos (YYYY-MM-DD, America/Sao_Paulo). */
  fromDateSp: string;
  toDateSp: string;
};

type CivilParts = {
  year: number;
  month: number;
  day: number;
  hour: number;
  minute: number;
  second: number;
  ms: number;
};

function spPartsFromUtc(instant: Date): CivilParts {
  const f = new Intl.DateTimeFormat("en-US", {
    timeZone: TZ,
    year: "numeric",
    month: "numeric",
    day: "numeric",
    hour: "numeric",
    minute: "numeric",
    second: "numeric",
    hourCycle: "h23",
  });
  const map = Object.fromEntries(f.formatToParts(instant).map((p) => [p.type, p.value]));
  return {
    year: Number(map.year),
    month: Number(map.month),
    day: Number(map.day),
    hour: Number(map.hour),
    minute: Number(map.minute),
    second: Number(map.second),
    ms: instant.getUTCMilliseconds(),
  };
}

/** Converte instante civil em America/Sao_Paulo para Date UTC. */
export function zonedDateTimeToUtc(parts: CivilParts, timeZone = TZ): Date {
  let utc = Date.UTC(
    parts.year,
    parts.month - 1,
    parts.day,
    parts.hour,
    parts.minute,
    parts.second,
    parts.ms,
  );
  for (let i = 0; i < 4; i += 1) {
    const p = spPartsFromUtc(new Date(utc));
    const desired = Date.UTC(
      parts.year,
      parts.month - 1,
      parts.day,
      parts.hour,
      parts.minute,
      parts.second,
      parts.ms,
    );
    const actual = Date.UTC(p.year, p.month - 1, p.day, p.hour, p.minute, p.second, p.ms);
    const diff = desired - actual;
    if (diff === 0) break;
    utc += diff;
  }
  return new Date(utc);
}

function parseCivilDateSp(value: string): { year: number; month: number; day: number } | null {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value.trim());
  if (!m) return null;
  const year = Number(m[1]);
  const month = Number(m[2]);
  const day = Number(m[3]);
  if (month < 1 || month > 12 || day < 1 || day > 31) return null;
  return { year, month, day };
}

function startOfSpDay(civil: { year: number; month: number; day: number }): Date {
  return zonedDateTimeToUtc({
    year: civil.year,
    month: civil.month,
    day: civil.day,
    hour: 0,
    minute: 0,
    second: 0,
    ms: 0,
  });
}

function endOfSpDay(civil: { year: number; month: number; day: number }): Date {
  return zonedDateTimeToUtc({
    year: civil.year,
    month: civil.month,
    day: civil.day,
    hour: 23,
    minute: 59,
    second: 59,
    ms: 999,
  });
}

function daysInSpMonth(year: number, month: number): number {
  const next =
    month === 12
      ? zonedDateTimeToUtc({ year: year + 1, month: 1, day: 1, hour: 0, minute: 0, second: 0, ms: 0 })
      : zonedDateTimeToUtc({ year, month: month + 1, day: 1, hour: 0, minute: 0, second: 0, ms: 0 });
  const start = zonedDateTimeToUtc({ year, month, day: 1, hour: 0, minute: 0, second: 0, ms: 0 });
  return Math.round((next.getTime() - start.getTime()) / 86_400_000);
}

function addSpDays(civil: { year: number; month: number; day: number }, days: number): {
  year: number;
  month: number;
  day: number;
} {
  const noon = zonedDateTimeToUtc({
    year: civil.year,
    month: civil.month,
    day: civil.day,
    hour: 12,
    minute: 0,
    second: 0,
    ms: 0,
  });
  noon.setUTCDate(noon.getUTCDate() + days);
  const key = saoPauloDayKey(noon);
  const [y, m, d] = key.split("-").map(Number);
  return { year: y, month: m, day: d };
}

export function enumerateSaoPauloDays(fromUtc: Date, toUtc: Date): string[] {
  const startKey = saoPauloDayKey(fromUtc);
  const endKey = saoPauloDayKey(toUtc);
  const [sy, sm, sd] = startKey.split("-").map(Number);
  let cursor = { year: sy, month: sm, day: sd };
  const keys: string[] = [];
  for (let guard = 0; guard < 400; guard += 1) {
    const key = `${cursor.year}-${String(cursor.month).padStart(2, "0")}-${String(cursor.day).padStart(2, "0")}`;
    keys.push(key);
    if (key === endKey) break;
    cursor = addSpDays(cursor, 1);
  }
  return keys;
}

export function resolveReportsPeriod(
  input: {
    periodPreset?: ReportsPeriodPreset;
    from?: string;
    to?: string;
    fromDate?: string;
    toDate?: string;
  },
  now = new Date(),
): ReportsPeriod {
  const civilFrom = input.fromDate ? parseCivilDateSp(input.fromDate) : null;
  const civilTo = input.toDate ? parseCivilDateSp(input.toDate) : null;
  if (civilFrom && civilTo) {
    const from = startOfSpDay(civilFrom);
    const to = endOfSpDay(civilTo);
    if (from.getTime() <= to.getTime()) {
      return {
        from,
        to,
        preset: "CUSTOM",
        fromDateSp: saoPauloDayKey(from),
        toDateSp: saoPauloDayKey(to),
      };
    }
  }

  if (input.from && input.to) {
    const parsedFrom = parseCivilDateSp(input.from.slice(0, 10));
    const parsedTo = parseCivilDateSp(input.to.slice(0, 10));
    if (parsedFrom && parsedTo) {
      const from = startOfSpDay(parsedFrom);
      const to = endOfSpDay(parsedTo);
      if (from.getTime() <= to.getTime()) {
        return {
          from,
          to,
          preset: "CUSTOM",
          fromDateSp: saoPauloDayKey(from),
          toDateSp: saoPauloDayKey(to),
        };
      }
    }
  }

  const spNow = spPartsFromUtc(now);
  const preset = input.periodPreset ?? "MONTH";

  if (preset === "MONTH") {
    const lastDay = daysInSpMonth(spNow.year, spNow.month);
    const from = startOfSpDay({ year: spNow.year, month: spNow.month, day: 1 });
    const to = endOfSpDay({ year: spNow.year, month: spNow.month, day: lastDay });
    return {
      from,
      to,
      preset,
      fromDateSp: saoPauloDayKey(from),
      toDateSp: saoPauloDayKey(to),
    };
  }

  const days = preset === "30" ? 30 : preset === "90" ? 90 : 180;
  const endCivil = { year: spNow.year, month: spNow.month, day: spNow.day };
  const startCivil = addSpDays(endCivil, -(days - 1));
  const from = startOfSpDay(startCivil);
  const to = endOfSpDay(endCivil);
  return {
    from,
    to,
    preset,
    fromDateSp: saoPauloDayKey(from),
    toDateSp: saoPauloDayKey(to),
  };
}

/** Período anterior imediatamente antes de [from, to], mesma duração inclusiva. */
export function previousReportsPeriod(from: Date, to: Date): { from: Date; to: Date } {
  const durationMs = to.getTime() - from.getTime() + 1;
  const prevTo = new Date(from.getTime() - 1);
  const prevFrom = new Date(prevTo.getTime() - durationMs + 1);
  return { from: prevFrom, to: prevTo };
}

export function bucketKeyForDate(date: Date, mode: "day" | "month"): string {
  if (mode === "month") {
    return new Intl.DateTimeFormat("en-CA", {
      timeZone: TZ,
      year: "numeric",
      month: "2-digit",
    }).format(date);
  }
  return saoPauloDayKey(date);
}
