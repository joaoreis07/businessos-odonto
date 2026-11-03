import { describe, expect, it } from "vitest";
import {
  resolveReportsPeriod,
  saoPauloDayKey,
  zonedDateTimeToUtc,
} from "./reports-period";

describe("resolveReportsPeriod (America/Sao_Paulo)", () => {
  it("período personalizado inclusivo em datas civis", () => {
    const period = resolveReportsPeriod({
      fromDate: "2026-06-01",
      toDate: "2026-06-03",
    });
    expect(period.preset).toBe("CUSTOM");
    expect(period.fromDateSp).toBe("2026-06-01");
    expect(period.toDateSp).toBe("2026-06-03");
    expect(period.from.getTime()).toBeLessThan(period.to.getTime());
  });

  it("meia-noite SP não depende do fuso local do servidor", () => {
    const start = zonedDateTimeToUtc({
      year: 2026,
      month: 6,
      day: 15,
      hour: 0,
      minute: 0,
      second: 0,
      ms: 0,
    });
    expect(saoPauloDayKey(start)).toBe("2026-06-15");
    const hour = new Intl.DateTimeFormat("en-US", {
      timeZone: "America/Sao_Paulo",
      hour: "numeric",
      hourCycle: "h23",
    }).format(start);
    expect(Number(hour)).toBe(0);
  });
});
