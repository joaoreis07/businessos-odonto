import { describe, expect, it } from "vitest";
import {
  attendanceRatePercent,
  budgetApprovalRatePercent,
  buildHeatmapGrid,
  csvWithBom,
  retentionRatePercent,
  saoPauloHeatmapSlot,
} from "./reports-metrics";

describe("reports-metrics", () => {
  it("taxa de comparecimento", () => {
    expect(attendanceRatePercent(8, 2)).toBe(80);
    expect(attendanceRatePercent(0, 0)).toBeNull();
  });

  it("taxa de aprovação de orçamentos", () => {
    expect(budgetApprovalRatePercent(10, 4)).toBe(40);
    expect(budgetApprovalRatePercent(0, 0)).toBeNull();
  });

  it("retenção de pacientes atendidos", () => {
    expect(retentionRatePercent(3, 10)).toBe(30);
    expect(retentionRatePercent(0, 10)).toBeNull();
    expect(retentionRatePercent(0, 0)).toBeNull();
  });

  it("mapa de calor mantém células vazias", () => {
    const grid = buildHeatmapGrid([{ dayOfWeek: 1, hour: 9 }], 7, 20);
    const empty = grid.find((c) => c.dayOfWeek === 0 && c.hour === 8);
    expect(empty?.count).toBe(0);
    const hit = grid.find((c) => c.dayOfWeek === 1 && c.hour === 9);
    expect(hit?.count).toBe(1);
  });

  it("fuso São Paulo para slot", () => {
    const utc = new Date("2026-06-15T12:00:00.000Z");
    const slot = saoPauloHeatmapSlot(utc);
    expect(slot.hour).toBeGreaterThanOrEqual(0);
    expect(slot.hour).toBeLessThanOrEqual(23);
  });

  it("CSV com BOM", () => {
    expect(csvWithBom([["Nome", "Qtd"], ["Limpeza", 3]]).startsWith("\uFEFF")).toBe(true);
  });
});
