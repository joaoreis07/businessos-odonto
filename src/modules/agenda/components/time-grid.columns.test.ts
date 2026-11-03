import { describe, expect, it } from "vitest";
import { buildProfessionalWeekColumns } from "./time-grid";
import type { AppointmentClientDTO } from "../dto/agenda.dto";

describe("buildProfessionalWeekColumns", () => {
  const date = new Date(2026, 9, 30, 12, 0, 0);
  const professionals = [
    { id: "p1", name: "Ana", color: "#0066ff", specialty: "Ortodontia" },
    { id: "p2", name: "Bruno", color: "#22c55e", specialty: "Implante" },
  ];

  it("lista todos os profissionais filtrados mesmo sem consultas no dia", () => {
    const columns = buildProfessionalWeekColumns([date], professionals, []);
    expect(columns).toHaveLength(2);
    expect(columns.map((c) => ("professionalId" in c ? c.professionalId : null))).toEqual(["p1", "p2"]);
  });

  it("conta consultas ativas por profissional", () => {
    const appointments = [
      {
        id: "a1",
        professionalId: "p1",
        startsAt: new Date(2026, 9, 30, 9, 0).toISOString(),
        endsAt: new Date(2026, 9, 30, 9, 30).toISOString(),
        status: "CONFIRMED",
      },
      {
        id: "a2",
        professionalId: "p1",
        startsAt: new Date(2026, 9, 30, 10, 0).toISOString(),
        endsAt: new Date(2026, 9, 30, 10, 30).toISOString(),
        status: "CANCELED",
      },
    ] as AppointmentClientDTO[];
    const columns = buildProfessionalWeekColumns([date], professionals, appointments);
    const ana = columns.find((c) => "professionalId" in c && c.professionalId === "p1");
    expect(ana?.count).toBe(1);
  });
});
