import { describe, expect, it } from "vitest";
import { buildDashboardAccess } from "./dashboard-access";

describe("buildDashboardAccess", () => {
  it("colaborador vê agenda e pacientes sem financeiro", () => {
    const access = buildDashboardAccess("EMPLOYEE", {
      agenda: true,
      patients: true,
      finance: true,
    });
    expect(access.agenda).toBe(true);
    expect(access.patients).toBe(true);
    expect(access.finance).toBe(false);
    expect(access.intelligence).toBe(true);
  });

  it("respeita feature flags desligadas", () => {
    const access = buildDashboardAccess("ADMIN", {
      agenda: false,
      patients: false,
      finance: false,
    });
    expect(access.agenda).toBe(false);
    expect(access.finance).toBe(false);
  });
});
