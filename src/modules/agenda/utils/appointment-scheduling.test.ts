import { describe, expect, it } from "vitest";
import { assertWithinClinicHours, intervalsOverlap } from "./appointment-scheduling";

describe("intervalsOverlap", () => {
  it("detecta sobreposição parcial", () => {
    const a0 = new Date(2026, 6, 15, 9, 0);
    const a1 = new Date(2026, 6, 15, 10, 0);
    const b0 = new Date(2026, 6, 15, 9, 30);
    const b1 = new Date(2026, 6, 15, 10, 30);
    expect(intervalsOverlap(a0, a1, b0, b1)).toBe(true);
  });

  it("ignora intervalos adjacentes", () => {
    const a0 = new Date(2026, 6, 15, 9, 0);
    const a1 = new Date(2026, 6, 15, 10, 0);
    const b0 = new Date(2026, 6, 15, 10, 0);
    const b1 = new Date(2026, 6, 15, 11, 0);
    expect(intervalsOverlap(a0, a1, b0, b1)).toBe(false);
  });
});

describe("assertWithinClinicHours", () => {
  it("aceita horário dentro do expediente", () => {
    expect(() =>
      assertWithinClinicHours(
        new Date(2026, 6, 15, 9, 0),
        new Date(2026, 6, 15, 9, 30),
        8,
        18,
      ),
    ).not.toThrow();
  });

  it("rejeita início antes da abertura", () => {
    expect(() =>
      assertWithinClinicHours(
        new Date(2026, 6, 15, 7, 0),
        new Date(2026, 6, 15, 8, 0),
        8,
        18,
      ),
    ).toThrow(/expediente/);
  });
});
