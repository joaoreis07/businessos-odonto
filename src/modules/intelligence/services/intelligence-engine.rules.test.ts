import { describe, expect, it } from "vitest";
import {
  appointmentResolvedAfterMissed,
  daysSince,
  longAbsenceReason,
  priorityDaysOverdue,
  priorityLongAbsence,
} from "./intelligence-engine.rules";

describe("intelligence-engine.rules", () => {
  it("longAbsence — prioridade e texto sem recomendação clínica", () => {
    expect(priorityLongAbsence(400, 180)).toBe("HIGH");
    const reason = longAbsenceReason(200, 180, true);
    expect(reason).toContain("180 dias");
    expect(reason).toContain("Não indica procedimento clínico");
  });

  it("financeiro — prioridade por dias em atraso", () => {
    expect(priorityDaysOverdue(45)).toBe("HIGH");
    expect(priorityDaysOverdue(10)).toBe("MEDIUM");
  });

  it("faltas — detecta remarcação ou visita posterior", () => {
    const missedAt = new Date("2026-01-01T12:00:00Z");
    expect(
      appointmentResolvedAfterMissed(missedAt, [
        { startsAt: new Date("2026-01-15T12:00:00Z"), status: "COMPLETED" },
      ]),
    ).toBe(true);
    expect(
      appointmentResolvedAfterMissed(missedAt, [
        { startsAt: new Date("2025-12-01T12:00:00Z"), status: "COMPLETED" },
      ]),
    ).toBe(false);
  });

  it("daysSince — dias inteiros", () => {
    const now = new Date("2026-06-01T12:00:00Z");
    const past = new Date("2026-05-01T12:00:00Z");
    expect(daysSince(past, now)).toBe(31);
  });
});
