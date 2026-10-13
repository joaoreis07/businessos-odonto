import type { AppointmentStatus, ToothSurface } from "@prisma/client";
import { ALL_FDI_TEETH, CONDITION_CATALOG, type ConditionCode } from "@/modules/odontogram/utils/fdi-notation";
import type { OdontogramToothDTO, ToothConditionDTO, OdontogramProcedureDTO } from "@/modules/odontogram/dto/odontogram.dto";
import {
  DEMO_AGENDA_DAYS,
  DEMO_ALERTS,
  DEMO_APPOINTMENTS,
  DEMO_BUDGETS,
  DEMO_DOCUMENTS,
  DEMO_EXAMS,
  DEMO_FINANCE,
  DEMO_HISTORY,
  DEMO_INSTALLMENTS,
  DEMO_KPIS,
  DEMO_MONTHLY_SERIES,
  DEMO_NOTES,
  DEMO_PATIENTS,
  DEMO_RECEIPTS,
  DEMO_TOP_PROCEDURES,
  DEMO_TREATMENTS,
  DEMO_WEEK_COUNTS,
  SEEDED_PATIENT_IDS,
} from "./clinic-seed";

/** Clínica fictícia — não corresponde a nenhum tenant real. */
export const DEMO_CLINIC = {
  name: "Clínica Demo Odonto",
  userName: "JOÃO GABRIEL SILVA REIS",
  userInitials: "J",
  roleLabel: "Auxiliar Técnico",
  /** Asset de demonstração (ilustração em public/demo). Não é foto real. */
  userImageSrc: "/demo/avatar-joao.svg",
  planLabel: "Grátis",
  city: "São Paulo — dados demonstrativos",
} as const;

export type DemoPatientStatus = "ACTIVE" | "INACTIVE";

export type DemoPatient = {
  id: string;
  name: string;
  preferredName: string;
  gender: "MALE" | "FEMALE";
  birthDate: string;
  phone: string;
  email: string;
  lastVisit: string | null;
  status: DemoPatientStatus;
  profession: string;
  insurance: string;
  maritalStatus: "SINGLE" | "MARRIED" | "DIVORCED";
  allergies: string;
  observations: string;
};

export {
  DEMO_AGENDA_DAYS,
  DEMO_ALERTS,
  DEMO_APPOINTMENTS,
  DEMO_BUDGETS,
  DEMO_DOCUMENTS,
  DEMO_EXAMS,
  DEMO_FINANCE,
  DEMO_HISTORY,
  DEMO_INSTALLMENTS,
  DEMO_KPIS,
  DEMO_MONTHLY_SERIES,
  DEMO_NOTES,
  DEMO_PATIENTS,
  DEMO_RECEIPTS,
  DEMO_TOP_PROCEDURES,
  DEMO_TREATMENTS,
  DEMO_WEEK_COUNTS,
  SEEDED_PATIENT_IDS,
};

export const DEMO_PROFESSIONALS = [
  { id: "marina", name: "Dra. Marina Oliveira", color: "#0066FF" },
  { id: "thiago", name: "Dr. Thiago Amaral", color: "#16a34a" },
  { id: "leonardo", name: "Dr. Leonardo da Rosa", color: "#d99a00" },
  { id: "raissa", name: "Dra. Raissa Mariane", color: "#db2777" },
  { id: "vitor", name: "Dr. Vitor Baggio", color: "#7c3aed" },
] as const;

export type DemoAppointment = {
  id: string;
  patientId: string;
  patientName: string;
  time: string;
  procedure: string;
  notes?: string;
  professionalId: (typeof DEMO_PROFESSIONALS)[number]["id"];
  professionalName: string;
  status: AppointmentStatus;
  day: number;
  start: number;
  span: number;
  weekOffset: number;
  endTime?: string;
  chipLabel?: string;
  patientPhone?: string;
  financialOk?: boolean;
};

export const DEMO_AGENDA_SLOTS = [
  "08:00",
  "08:30",
  "09:00",
  "09:30",
  "10:00",
  "10:30",
  "11:00",
  "11:30",
  "12:00",
  "12:30",
  "13:00",
  "13:30",
  "14:00",
  "14:30",
  "15:00",
  "15:30",
  "16:00",
  "16:30",
  "17:00",
  "17:30",
  "18:00",
  "18:30",
  "19:00",
] as const;

export const DEMO_TODAY_LABEL = "14 de setembro de 2026";

export type DemoBudgetStatus =
  | "DRAFT"
  | "SENT"
  | "APPROVED"
  | "PARTIALLY_APPROVED"
  | "REJECTED"
  | "COMPLETED";

export type DemoBudget = {
  id: string;
  code: string;
  patientId: string;
  patientName: string;
  date: string;
  value: number;
  status: DemoBudgetStatus;
  title: string;
  items: { procedure: string; teeth: string; value: number }[];
};

export type DemoInstallmentStatus = "PAID" | "OPEN" | "OVERDUE";

export type DemoInstallment = {
  id: string;
  patientId: string;
  patientName: string;
  description: string;
  part: string;
  due: string;
  value: number;
  method: "PIX" | "CARD_CREDIT" | "BOLETO" | "CARD_DEBIT" | null;
  status: DemoInstallmentStatus;
};

export type DemoTreatmentItemStatus = "PLANNED" | "SCHEDULED" | "IN_PROGRESS" | "COMPLETED";

export type DemoTreatment = {
  id: string;
  patientId: string;
  patientName: string;
  professionalName: string;
  name: string;
  status: "ACTIVE" | "COMPLETED";
  done: number;
  total: number;
  items: { procedure: string; teeth: string; status: DemoTreatmentItemStatus }[];
};

export type DemoNote = {
  id: string;
  patientId: string;
  at: string;
  author: string;
  body: string;
};

export type DemoHistoryItem = {
  id: string;
  patientId: string;
  at: string;
  title: string;
  detail: string;
};

export type DemoFileItem = {
  id: string;
  patientId: string;
  name: string;
  at: string;
  body: string;
};

export type DemoReceipt = {
  id: string;
  patientId: string;
  number: string;
  patientName: string;
  value: number;
  at: string;
};

export type DemoAnamnesis = {
  allergies: string;
  medications: string;
  diseases: string;
  surgeries: string;
  medicalHistory: string;
  dentalHistory: string;
  smoking: string;
  alcoholUse: string;
  oralHygiene: string;
  parafunctionalHabits: string;
  otherHabits: string;
};

export const DEMO_ANAMNESIS: DemoAnamnesis = {
  allergies: "Nenhuma conhecida (demonstração)",
  medications: "Nenhum (demonstração)",
  diseases: "Nenhuma informada (demonstração)",
  surgeries: "Nenhuma (demonstração)",
  medicalHistory: "Histórico demonstrativo — sem dados clínicos reais.",
  dentalHistory: "Última profilaxia em 2025 (dado fictício).",
  smoking: "Não (demonstração)",
  alcoholUse: "Social (demonstração)",
  oralHygiene: "Escovação 2x ao dia (demonstração)",
  parafunctionalHabits: "Nenhum informado",
  otherHabits: "—",
};

const ISO = "2026-09-02T13:00:00.000Z";

function demoCondition(
  id: string,
  code: keyof typeof CONDITION_CATALOG,
  surfaces: ToothSurface[],
  status: ToothConditionDTO["status"] = "ACTIVE",
  phase: ToothConditionDTO["phase"] = "CURRENT",
): ToothConditionDTO {
  return {
    id,
    code,
    title: CONDITION_CATALOG[code].title,
    phase,
    status,
    notes: "Registro demonstrativo",
    surfaces,
    createdAt: ISO,
    updatedAt: ISO,
  };
}

function demoProcedure(
  id: string,
  title: string,
  surfaces: ToothSurface[],
  status: OdontogramProcedureDTO["status"],
): OdontogramProcedureDTO {
  return {
    id,
    conditionId: null,
    code: title.toUpperCase().replaceAll(" ", "_"),
    title,
    phase: status === "COMPLETED" ? "CURRENT" : "PLANNED",
    status,
    surfaces,
    notes: null,
    plannedAt: ISO,
    completedAt: status === "COMPLETED" ? ISO : null,
    createdAt: ISO,
    updatedAt: ISO,
  };
}

const TOOTH_OVERRIDES: Record<number, Pick<OdontogramToothDTO, "conditions" | "procedures">> = {
  11: {
    conditions: [],
    procedures: [demoProcedure("p-11", "Restauração em resina", ["VESTIBULAR"], "COMPLETED")],
  },
  15: {
    conditions: [],
    procedures: [demoProcedure("p-15", "Restauração em resina", ["OCCLUSAL"], "COMPLETED")],
  },
  16: {
    conditions: [demoCondition("c-16", "CARIES", ["OCCLUSAL", "DISTAL"])],
    procedures: [],
  },
  24: {
    conditions: [demoCondition("c-24", "FRACTURE", ["VESTIBULAR"], "ACTIVE", "PLANNED")],
    procedures: [],
  },
  26: {
    conditions: [],
    procedures: [demoProcedure("p-26", "Tratamento endodôntico", ["OCCLUSAL", "MESIAL"], "IN_PROGRESS")],
  },
  28: {
    conditions: [demoCondition("c-28", "MISSING", ["WHOLE"], "COMPLETED")],
    procedures: [],
  },
  36: {
    conditions: [],
    procedures: [demoProcedure("p-36", "Restauração em resina", ["OCCLUSAL", "LINGUAL"], "COMPLETED")],
  },
  38: {
    conditions: [demoCondition("c-38", "MISSING", ["WHOLE"], "COMPLETED")],
    procedures: [],
  },
  41: {
    conditions: [],
    procedures: [demoProcedure("p-41", "Restauração em resina", ["VESTIBULAR"], "COMPLETED")],
  },
  46: {
    conditions: [],
    procedures: [demoProcedure("p-46", "Profilaxia", ["OCCLUSAL"], "ACTIVE")],
  },
  47: {
    conditions: [demoCondition("c-47", "CARIES", ["MESIAL"])],
    procedures: [],
  },
};

export function buildEmptyTeeth(): OdontogramToothDTO[] {
  return ALL_FDI_TEETH.map((number) => ({
    id: `demo-tooth-${number}`,
    number,
    conditions: [],
    procedures: [],
    observations: [],
  }));
}

export function buildDemoTeeth(): OdontogramToothDTO[] {
  return ALL_FDI_TEETH.map((number) => {
    const override = TOOTH_OVERRIDES[number];
    return {
      id: `demo-tooth-${number}`,
      number,
      conditions: override?.conditions ?? [],
      procedures: override?.procedures ?? [],
      observations: [],
    };
  });
}

export function createDemoCondition(code: ConditionCode, surfaces: ToothSurface[]): ToothConditionDTO {
  const iso = new Date().toISOString();
  return {
    id: `c-${Math.random().toString(36).slice(2, 9)}`,
    code,
    title: CONDITION_CATALOG[code].title,
    phase: "CURRENT",
    status: "ACTIVE",
    notes: "Registro da demonstração",
    surfaces: surfaces.length > 0 ? surfaces : ["WHOLE"],
    createdAt: iso,
    updatedAt: iso,
  };
}

export function getDemoPatient(id: string) {
  if (!/^[a-z0-9-]+$/.test(id)) return undefined;
  return DEMO_PATIENTS.find((patient) => patient.id === id);
}

export const DEMO_TODAY = "17/09/2026";

export function demoStamp() {
  return `${DEMO_TODAY} · 14:32`;
}

export function slugPatientId(name: string) {
  const base =
    name
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "") || "paciente";
  return `${base}-${Math.random().toString(36).slice(2, 7)}`;
}

export function initialsFromName(name: string) {
  const parts = name
    .replace(/^(dra?|srta?|sra?)\.?\s+/i, "")
    .trim()
    .split(/\s+/)
    .filter(Boolean);
  return ((parts[0]?.[0] ?? "") + (parts[1]?.[0] ?? "")).toUpperCase() || "MO";
}

export function slotStart(time: string) {
  const index = DEMO_AGENDA_SLOTS.indexOf(time as (typeof DEMO_AGENDA_SLOTS)[number]);
  return index >= 0 ? index + 1 : 1;
}

export const moneyBrl = new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" });
