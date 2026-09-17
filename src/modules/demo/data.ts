import type { AppointmentStatus, ToothSurface } from "@prisma/client";
import { ALL_FDI_TEETH, CONDITION_CATALOG, type ConditionCode } from "@/modules/odontogram/utils/fdi-notation";
import type { OdontogramToothDTO, ToothConditionDTO, OdontogramProcedureDTO } from "@/modules/odontogram/dto/odontogram.dto";

/** Clínica fictícia — não corresponde a nenhum tenant real. */
export const DEMO_CLINIC = {
  name: "Clínica Demo Odonto",
  userName: "Dra. Marina Oliveira",
  userInitials: "MO",
  roleLabel: "Administrador",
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

export const DEMO_PATIENTS: DemoPatient[] = [
  {
    id: "carlos-mendes",
    name: "Carlos Mendes",
    preferredName: "Carlos",
    gender: "MALE",
    birthDate: "14/06/1984",
    phone: "(00) 00000-0101",
    email: "carlos.mendes@exemplo.demo",
    lastVisit: "02/09/2026",
    status: "ACTIVE",
    profession: "Designer (demonstração)",
    insurance: "Não possui",
    maritalStatus: "MARRIED",
    allergies: "Nenhuma conhecida (demonstração)",
    observations: "Paciente fictício para demonstração da ficha.",
  },
  {
    id: "fernanda-souza",
    name: "Fernanda Souza",
    preferredName: "Fernanda",
    gender: "FEMALE",
    birthDate: "22/11/1991",
    phone: "(00) 00000-0102",
    email: "fernanda.souza@exemplo.demo",
    lastVisit: "28/08/2026",
    status: "ACTIVE",
    profession: "Professora (demonstração)",
    insurance: "Não possui",
    maritalStatus: "SINGLE",
    allergies: "Nenhuma conhecida (demonstração)",
    observations: "Paciente fictícia para demonstração da ficha.",
  },
  {
    id: "helena-duarte",
    name: "Helena Duarte",
    preferredName: "Helena",
    gender: "FEMALE",
    birthDate: "03/04/1976",
    phone: "(00) 00000-0103",
    email: "helena.duarte@exemplo.demo",
    lastVisit: "19/08/2026",
    status: "ACTIVE",
    profession: "Contadora (demonstração)",
    insurance: "Não possui",
    maritalStatus: "MARRIED",
    allergies: "Nenhuma conhecida (demonstração)",
    observations: "Paciente fictícia para demonstração da ficha.",
  },
  {
    id: "beatriz-nogueira",
    name: "Beatriz Nogueira",
    preferredName: "Beatriz",
    gender: "FEMALE",
    birthDate: "09/01/1998",
    phone: "(00) 00000-0104",
    email: "beatriz.nogueira@exemplo.demo",
    lastVisit: "11/04/2026",
    status: "INACTIVE",
    profession: "Estudante (demonstração)",
    insurance: "Não possui",
    maritalStatus: "SINGLE",
    allergies: "Nenhuma conhecida (demonstração)",
    observations: "Paciente fictícia inativa — apenas demonstração.",
  },
];

export const DEMO_PROFESSIONALS = [
  { id: "marina", name: "Dra. Marina Oliveira", color: "var(--chart-1)" },
  { id: "thiago", name: "Dr. Thiago Amaral", color: "var(--chart-2)" },
] as const;

export type DemoAppointment = {
  id: string;
  patientId: string;
  patientName: string;
  time: string;
  procedure: string;
  professionalId: (typeof DEMO_PROFESSIONALS)[number]["id"];
  professionalName: string;
  status: AppointmentStatus;
  day: number;
  start: number;
  span: number;
  weekOffset: number;
};

/** Grade demonstrativa da semana 14–18/09/2026. `day` 1–5 = seg–sex. */
export const DEMO_APPOINTMENTS: DemoAppointment[] = [
  {
    id: "apt-1",
    patientId: "carlos-mendes",
    patientName: "Carlos Mendes",
    time: "09:00",
    procedure: "Restauração",
    professionalId: "marina",
    professionalName: "Dra. Marina Oliveira",
    status: "CONFIRMED",
    day: 1,
    start: 3,
    span: 2,
    weekOffset: 0,
  },
  {
    id: "apt-2",
    patientId: "fernanda-souza",
    patientName: "Fernanda Souza",
    time: "10:30",
    procedure: "Avaliação",
    professionalId: "thiago",
    professionalName: "Dr. Thiago Amaral",
    status: "SCHEDULED",
    day: 1,
    start: 6,
    span: 2,
    weekOffset: 0,
  },
  {
    id: "apt-3",
    patientId: "helena-duarte",
    patientName: "Helena Duarte",
    time: "14:00",
    procedure: "Canal",
    professionalId: "marina",
    professionalName: "Dra. Marina Oliveira",
    status: "WAITING",
    day: 1,
    start: 13,
    span: 3,
    weekOffset: 0,
  },
  {
    id: "apt-4",
    patientId: "carlos-mendes",
    patientName: "Carlos Mendes",
    time: "08:30",
    procedure: "Profilaxia",
    professionalId: "thiago",
    professionalName: "Dr. Thiago Amaral",
    status: "COMPLETED",
    day: 2,
    start: 2,
    span: 2,
    weekOffset: 0,
  },
  {
    id: "apt-5",
    patientId: "fernanda-souza",
    patientName: "Fernanda Souza",
    time: "11:00",
    procedure: "Clareamento",
    professionalId: "marina",
    professionalName: "Dra. Marina Oliveira",
    status: "CONFIRMED",
    day: 3,
    start: 7,
    span: 2,
    weekOffset: 0,
  },
  {
    id: "apt-6",
    patientId: "helena-duarte",
    patientName: "Helena Duarte",
    time: "09:00",
    procedure: "Retorno",
    professionalId: "marina",
    professionalName: "Dra. Marina Oliveira",
    status: "SCHEDULED",
    day: 4,
    start: 3,
    span: 2,
    weekOffset: 0,
  },
  {
    id: "apt-7",
    patientId: "beatriz-nogueira",
    patientName: "Beatriz Nogueira",
    time: "10:30",
    procedure: "Ortodontia",
    professionalId: "thiago",
    professionalName: "Dr. Thiago Amaral",
    status: "CANCELED",
    day: 5,
    start: 6,
    span: 2,
    weekOffset: 0,
  },
];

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
] as const;

export const DEMO_AGENDA_DAYS = [
  { label: "seg, 14/09", count: 3 },
  { label: "ter, 15/09", count: 1 },
  { label: "qua, 16/09", count: 1 },
  { label: "qui, 17/09", count: 1 },
  { label: "sex, 18/09", count: 1 },
] as const;

export const DEMO_TODAY_LABEL = "14 de setembro de 2026";

export const DEMO_KPIS = {
  patients: DEMO_PATIENTS.length,
  patientsThisMonth: 1,
  appointmentsToday: 3,
  openBudgets: 2,
  monthlyReceived: 38420,
  patientsInactive: 1,
  birthdaysThisMonth: 1,
};

export const DEMO_MONTHLY_SERIES = [
  { month: "abr", received: 26200 },
  { month: "mai", received: 31100 },
  { month: "jun", received: 29400 },
  { month: "jul", received: 34100 },
  { month: "ago", received: 35600 },
  { month: "set", received: 38420 },
];

export const DEMO_TOP_PROCEDURES = [
  { name: "Restauração em resina", count: 18 },
  { name: "Profilaxia", count: 14 },
  { name: "Tratamento endodôntico", count: 9 },
  { name: "Clareamento", count: 6 },
];

export const DEMO_WEEK_COUNTS = [
  { label: "Seg", date: 14, count: 3 },
  { label: "Ter", date: 15, count: 1 },
  { label: "Qua", date: 16, count: 1 },
  { label: "Qui", date: 17, count: 1 },
  { label: "Sex", date: 18, count: 1 },
  { label: "Sáb", date: 19, count: 0 },
  { label: "Dom", date: 20, count: 0 },
];

export const DEMO_FINANCE = {
  total: 96340,
  received: 58120,
  open: 31480,
  overdue: 6740,
};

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

export const DEMO_BUDGETS: DemoBudget[] = [
  {
    id: "orc-0142",
    code: "ORC-0142",
    patientId: "carlos-mendes",
    patientName: "Carlos Mendes",
    date: "12/09/2026",
    value: 4280,
    status: "APPROVED",
    title: "Reabilitação",
    items: [
      { procedure: "Restauração em resina", teeth: "16 (OD)", value: 680 },
      { procedure: "Tratamento endodôntico", teeth: "26 (OM)", value: 1450 },
      { procedure: "Coroa metalocerâmica", teeth: "36 (OL)", value: 2150 },
    ],
  },
  {
    id: "orc-0141",
    code: "ORC-0141",
    patientId: "fernanda-souza",
    patientName: "Fernanda Souza",
    date: "10/09/2026",
    value: 1950,
    status: "SENT",
    title: "Avaliação e clareamento",
    items: [
      { procedure: "Avaliação", teeth: "—", value: 250 },
      { procedure: "Clareamento", teeth: "11–21", value: 1700 },
    ],
  },
  {
    id: "orc-0140",
    code: "ORC-0140",
    patientId: "helena-duarte",
    patientName: "Helena Duarte",
    date: "08/09/2026",
    value: 7640,
    status: "PARTIALLY_APPROVED",
    title: "Endodontia",
    items: [
      { procedure: "Tratamento endodôntico", teeth: "46 (O)", value: 1450 },
      { procedure: "Coroa metalocerâmica", teeth: "46 (OL)", value: 2150 },
    ],
  },
  {
    id: "orc-0139",
    code: "ORC-0139",
    patientId: "beatriz-nogueira",
    patientName: "Beatriz Nogueira",
    date: "05/09/2026",
    value: 880,
    status: "DRAFT",
    title: "Profilaxia",
    items: [{ procedure: "Profilaxia", teeth: "—", value: 880 }],
  },
];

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

export const DEMO_INSTALLMENTS: DemoInstallment[] = [
  {
    id: "ins-1",
    patientId: "carlos-mendes",
    patientName: "Carlos Mendes",
    description: "ORC-0142 · Reabilitação",
    part: "2/6",
    due: "20/09/2026",
    value: 713,
    method: "PIX",
    status: "PAID",
  },
  {
    id: "ins-2",
    patientId: "fernanda-souza",
    patientName: "Fernanda Souza",
    description: "ORC-0141 · Avaliação",
    part: "1/3",
    due: "25/09/2026",
    value: 650,
    method: "CARD_CREDIT",
    status: "OPEN",
  },
  {
    id: "ins-3",
    patientId: "helena-duarte",
    patientName: "Helena Duarte",
    description: "ORC-0140 · Endodontia",
    part: "3/8",
    due: "02/09/2026",
    value: 955,
    method: "BOLETO",
    status: "OVERDUE",
  },
  {
    id: "ins-4",
    patientId: "beatriz-nogueira",
    patientName: "Beatriz Nogueira",
    description: "ORC-0139 · Profilaxia",
    part: "1/1",
    due: "28/09/2026",
    value: 880,
    method: "CARD_DEBIT",
    status: "OPEN",
  },
];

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

export const DEMO_TREATMENTS: DemoTreatment[] = [
  {
    id: "plan-carlos",
    patientId: "carlos-mendes",
    patientName: "Carlos Mendes",
    professionalName: "Dra. Marina Oliveira",
    name: "Reabilitação oral",
    status: "ACTIVE",
    done: 3,
    total: 6,
    items: [
      { procedure: "Restauração em resina", teeth: "16 (OD)", status: "COMPLETED" },
      { procedure: "Tratamento endodôntico", teeth: "26 (OM)", status: "IN_PROGRESS" },
      { procedure: "Coroa metalocerâmica", teeth: "36 (OL)", status: "SCHEDULED" },
      { procedure: "Profilaxia", teeth: "46 (O)", status: "PLANNED" },
    ],
  },
  {
    id: "plan-fernanda",
    patientId: "fernanda-souza",
    patientName: "Fernanda Souza",
    professionalName: "Dr. Thiago Amaral",
    name: "Clareamento e avaliação",
    status: "ACTIVE",
    done: 1,
    total: 2,
    items: [
      { procedure: "Avaliação", teeth: "—", status: "COMPLETED" },
      { procedure: "Clareamento", teeth: "11–21", status: "PLANNED" },
    ],
  },
];

export const DEMO_ALERTS = [
  {
    id: "alert-1",
    title: "Consulta na espera",
    description: "Helena Duarte · Canal · 14:00",
    href: "/demonstracao/agenda",
  },
  {
    id: "alert-2",
    title: "Parcela atrasada",
    description: "Helena Duarte · ORC-0140",
    href: "/demonstracao/financeiro",
  },
];

export type DemoNote = {
  id: string;
  patientId: string;
  at: string;
  author: string;
  body: string;
};

export const DEMO_NOTES: DemoNote[] = [
  {
    id: "note-1",
    patientId: "carlos-mendes",
    at: "02/09/2026 · 10:12",
    author: "Dra. Marina Oliveira",
    body: "Anotação demonstrativa: retorno para avaliação da restauração no dente 16.",
  },
];

export type DemoHistoryItem = {
  id: string;
  patientId: string;
  at: string;
  title: string;
  detail: string;
};

export const DEMO_HISTORY: DemoHistoryItem[] = [
  { id: "h1", patientId: "carlos-mendes", at: "12/09/2026", title: "Orçamento criado", detail: "ORC-0142 · Reabilitação" },
  { id: "h2", patientId: "carlos-mendes", at: "02/09/2026", title: "Consulta finalizada", detail: "Restauração · Dra. Marina Oliveira" },
  { id: "h3", patientId: "carlos-mendes", at: "15/08/2026", title: "Plano de tratamento", detail: "Reabilitação oral" },
];

export type DemoFileItem = {
  id: string;
  patientId: string;
  name: string;
  at: string;
  body: string;
};

export const DEMO_DOCUMENTS: DemoFileItem[] = [
  {
    id: "doc-1",
    patientId: "carlos-mendes",
    name: "Termo de consentimento (demonstração).pdf",
    at: "02/09/2026",
    body: "Termo de consentimento informado — documento fictício da Clínica Demo Odonto para Carlos Mendes.",
  },
  {
    id: "doc-2",
    patientId: "carlos-mendes",
    name: "Pedido de exame (demonstração).pdf",
    at: "15/08/2026",
    body: "Pedido de radiografia periapical do dente 16 — documento fictício para demonstração.",
  },
];

export const DEMO_EXAMS: DemoFileItem[] = [
  {
    id: "ex-1",
    patientId: "carlos-mendes",
    name: "Radiografia periapical 16 (demonstração)",
    at: "15/08/2026",
    body: "Imagem demonstrativa. Neste ambiente o exame abre como pré-visualização textual, sem arquivo real.",
  },
];

export type DemoReceipt = {
  id: string;
  patientId: string;
  number: string;
  patientName: string;
  value: number;
  at: string;
};

export const DEMO_RECEIPTS: DemoReceipt[] = [
  {
    id: "rec-1",
    patientId: "carlos-mendes",
    number: "REC-0108",
    patientName: "Carlos Mendes",
    value: 713,
    at: "20/09/2026",
  },
];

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
export const SEEDED_PATIENT_IDS = DEMO_PATIENTS.map((patient) => patient.id);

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
