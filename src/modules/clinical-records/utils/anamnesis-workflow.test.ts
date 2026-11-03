import { describe, expect, it } from "vitest";
import {
  anamnesisFieldsFromRevisionSnapshot,
  canSelectLastFilledAnamnesis,
  isAnamnesisFilled,
} from "./anamnesis-workflow";

describe("isAnamnesisFilled", () => {
  it("retorna false sem registro ou campos vazios", () => {
    expect(isAnamnesisFilled(null)).toBe(false);
    expect(
      isAnamnesisFilled({
        id: "a",
        patientId: "p",
        allergies: "",
        medications: null,
        diseases: null,
        surgeries: null,
        medicalHistory: null,
        dentalHistory: null,
        observations: "  ",
        smoking: null,
        alcoholUse: null,
        oralHygiene: null,
        parafunctionalHabits: null,
        otherHabits: null,
        updatedByName: null,
        updatedAt: new Date().toISOString(),
        createdAt: new Date().toISOString(),
      }),
    ).toBe(false);
  });

  it("detecta qualquer campo preenchido", () => {
    expect(
      isAnamnesisFilled({
        id: "a",
        patientId: "p",
        allergies: "Látex",
        medications: null,
        diseases: null,
        surgeries: null,
        medicalHistory: null,
        dentalHistory: null,
        observations: null,
        smoking: null,
        alcoholUse: null,
        oralHygiene: null,
        parafunctionalHabits: null,
        otherHabits: null,
        updatedByName: null,
        updatedAt: new Date().toISOString(),
        createdAt: new Date().toISOString(),
      }),
    ).toBe(true);
  });
});

describe("canSelectLastFilledAnamnesis", () => {
  it("só habilita com revisões anteriores", () => {
    expect(canSelectLastFilledAnamnesis(0)).toBe(false);
    expect(canSelectLastFilledAnamnesis(1)).toBe(true);
  });
});

describe("anamnesisFieldsFromRevisionSnapshot", () => {
  it("extrai campos clínicos do snapshot Prisma", () => {
    const fields = anamnesisFieldsFromRevisionSnapshot({
      allergies: "Penicilina",
      medications: null,
      diseases: "Hipertensão",
    });
    expect(fields.allergies).toBe("Penicilina");
    expect(fields.diseases).toBe("Hipertensão");
    expect(fields.medications).toBeNull();
  });
});
