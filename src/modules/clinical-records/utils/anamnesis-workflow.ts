import type { AnamnesisDTO } from "../dto/clinical-record.dto";

export const ANAMNESIS_TEXT_FIELDS = [
  "allergies",
  "medications",
  "diseases",
  "surgeries",
  "medicalHistory",
  "dentalHistory",
  "observations",
  "smoking",
  "alcoholUse",
  "oralHygiene",
  "parafunctionalHabits",
  "otherHabits",
] as const satisfies ReadonlyArray<keyof AnamnesisDTO>;

export type AnamnesisSourceKind = "NEW" | "LAST_FILLED";
export type AnamnesisResponsibleKind = "PATIENT" | "PROFESSIONAL";

export function isAnamnesisFilled(dto: AnamnesisDTO | null | undefined): boolean {
  if (!dto) return false;
  return ANAMNESIS_TEXT_FIELDS.some((field) => (dto[field] ?? "").trim().length > 0);
}

export type AnamnesisFieldValues = Record<
  (typeof ANAMNESIS_TEXT_FIELDS)[number],
  string | null
>;

export function emptyAnamnesisFieldValues(): AnamnesisFieldValues {
  return {
    allergies: null,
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
  };
}

export function canSelectLastFilledAnamnesis(revisionCount: number): boolean {
  return revisionCount > 0;
}

export function anamnesisFieldsFromRevisionSnapshot(snapshot: unknown): AnamnesisFieldValues {
  const empty = emptyAnamnesisFieldValues();
  if (!snapshot || typeof snapshot !== "object") return empty;
  const row = snapshot as Record<string, unknown>;
  const out: AnamnesisFieldValues = { ...empty };
  for (const field of ANAMNESIS_TEXT_FIELDS) {
    const value = row[field];
    out[field] = typeof value === "string" ? value : value == null ? null : String(value);
  }
  return out;
}
