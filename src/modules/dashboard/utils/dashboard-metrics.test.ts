import { describe, expect, it } from "vitest";
import { aggregateAppointmentDayKpis, buildDaySummary } from "./dashboard-metrics";

describe("dashboard-metrics", () => {
  it("conta status sem confundir falta com cancelamento", () => {
    const kpis = aggregateAppointmentDayKpis([
      { status: "CONFIRMED" },
      { status: "COMPLETED" },
      { status: "NO_SHOW" },
      { status: "CANCELED" },
      { status: "SCHEDULED" },
    ]);
    expect(kpis.total).toBe(5);
    expect(kpis.confirmed).toBe(1);
    expect(kpis.completed).toBe(1);
    expect(kpis.noShow).toBe(1);
    expect(kpis.canceled).toBe(1);
  });

  it("monta resumo do dia", () => {
    const summary = buildDaySummary({
      total: 3,
      confirmed: 2,
      completed: 1,
      noShow: 0,
      canceled: 0,
    });
    expect(summary).toContain("3 agendamentos");
    expect(summary).toContain("2 confirmadas");
  });
});
