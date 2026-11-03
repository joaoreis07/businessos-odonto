import { describe, expect, it } from "vitest";
import type { PatientListRow } from "../repositories/patient.repository";
import { toPatientClientDTO } from "./patient.service";

function baseRow(overrides: Partial<PatientListRow> = {}): PatientListRow {
  const now = new Date();
  return {
    id: "p1",
    companyId: "c1",
    name: "Test Patient",
    preferredName: null,
    birthDate: null,
    gender: "UNSPECIFIED",
    cpf: null,
    document: null,
    rg: null,
    email: null,
    phone: null,
    whatsapp: null,
    maritalStatus: null,
    profession: null,
    address: null,
    addressNumber: null,
    district: null,
    city: null,
    state: null,
    zipCode: null,
    responsibleName: null,
    responsiblePhone: null,
    insurance: null,
    insuranceNumber: null,
    bloodType: "UNKNOWN",
    allergies: null,
    medicalNotes: null,
    observations: null,
    notes: null,
    photoUrl: null,
    isActive: true,
    status: "ACTIVE",
    createdAt: now,
    updatedAt: now,
    deletedAt: null,
    createdById: null,
    updatedById: null,
    _count: { appointments: 1 },
    returnAlerts: [],
    appointments: [],
    treatmentPlans: [],
    ...overrides,
  } as PatientListRow;
}

describe("toPatientClientDTO — consultas", () => {
  it("separa última visita passada e próximo agendamento futuro", () => {
    const past = new Date(Date.now() - 86_400_000);
    const future = new Date(Date.now() + 86_400_000);
    const dto = toPatientClientDTO(
      baseRow({
        appointments: [
          { startsAt: future, procedure: "Limpeza", title: null, status: "SCHEDULED" },
          { startsAt: past, procedure: "Avaliação", title: null, status: "COMPLETED" },
        ],
      }),
    );
    expect(dto.lastAppointmentAt).toBe(past.toISOString());
    expect(dto.nextAppointmentAt).toBe(future.toISOString());
    expect(dto.nextAppointmentLabel).toBe("Limpeza");
  });

  it("ignora consultas canceladas no próximo agendamento", () => {
    const future = new Date(Date.now() + 86_400_000);
    const dto = toPatientClientDTO(
      baseRow({
        appointments: [{ startsAt: future, procedure: null, title: "X", status: "CANCELED" }],
      }),
    );
    expect(dto.nextAppointmentAt).toBeNull();
  });
});
