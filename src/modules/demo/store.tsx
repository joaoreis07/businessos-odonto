"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import type { AppointmentStatus, ToothSurface } from "@prisma/client";
import type { OdontogramToothDTO } from "@/modules/odontogram/dto/odontogram.dto";
import type { ConditionCode } from "@/modules/odontogram/utils/fdi-notation";
import {
  DEMO_ANAMNESIS,
  DEMO_APPOINTMENTS,
  DEMO_BUDGETS,
  DEMO_CLINIC,
  DEMO_DOCUMENTS,
  DEMO_EXAMS,
  DEMO_FINANCE,
  DEMO_HISTORY,
  DEMO_INSTALLMENTS,
  DEMO_NOTES,
  DEMO_PATIENTS,
  DEMO_PROFESSIONALS,
  DEMO_RECEIPTS,
  DEMO_TODAY,
  DEMO_TREATMENTS,
  SEEDED_PATIENT_IDS,
  buildDemoTeeth,
  buildEmptyTeeth,
  createDemoCondition,
  demoStamp,
  initialsFromName,
  slugPatientId,
  slotStart,
  type DemoAnamnesis,
  type DemoAppointment,
  type DemoBudget,
  type DemoFileItem,
  type DemoHistoryItem,
  type DemoInstallment,
  type DemoNote,
  type DemoPatient,
  type DemoReceipt,
  type DemoTreatment,
  type DemoTreatmentItemStatus,
} from "./data";
import { notifyDemoSaved } from "./blocked";

const STORAGE_KEY = "businessos-odonto-demo-state-v5";

type DemoFinanceTotals = typeof DEMO_FINANCE;

export type DemoState = {
  clinicName: string;
  userName: string;
  patients: DemoPatient[];
  appointments: DemoAppointment[];
  notes: DemoNote[];
  history: DemoHistoryItem[];
  documents: DemoFileItem[];
  exams: DemoFileItem[];
  receipts: DemoReceipt[];
  anamnesis: Record<string, DemoAnamnesis>;
  treatments: DemoTreatment[];
  budgets: DemoBudget[];
  installments: DemoInstallment[];
  finance: DemoFinanceTotals;
  teethByPatient: Record<string, OdontogramToothDTO[]>;
};

type PatientDraft = {
  name: string;
  phone: string;
  email: string;
  birthDate: string;
  profession: string;
  status: DemoPatient["status"];
};

type AppointmentDraft = {
  patientId: string;
  professionalId: (typeof DEMO_PROFESSIONALS)[number]["id"];
  day: number;
  time: string;
  procedure: string;
  notes?: string;
  weekOffset: number;
  status: AppointmentStatus;
  /** Quantidade de linhas de 30 minutos. 1 é o padrão; mais tempo é escolhido no agendamento. */
  span?: number;
};

type BudgetDraft = {
  patientId: string;
  title: string;
  procedure: string;
  teeth: string;
  value: number;
};

type TreatmentDraft = {
  patientId: string;
  name: string;
  procedure: string;
  teeth: string;
};

const INITIAL_STATE: DemoState = {
  clinicName: DEMO_CLINIC.name,
  userName: DEMO_CLINIC.userName,
  patients: DEMO_PATIENTS,
  appointments: DEMO_APPOINTMENTS,
  notes: DEMO_NOTES,
  history: DEMO_HISTORY,
  documents: DEMO_DOCUMENTS,
  exams: DEMO_EXAMS,
  receipts: DEMO_RECEIPTS,
  anamnesis: Object.fromEntries(DEMO_PATIENTS.map((patient) => [patient.id, { ...DEMO_ANAMNESIS }])),
  treatments: DEMO_TREATMENTS,
  budgets: DEMO_BUDGETS,
  installments: DEMO_INSTALLMENTS,
  finance: { ...DEMO_FINANCE },
  teethByPatient: {},
};

type DemoStoreValue = DemoState & {
  userInitials: string;
  getPatient: (id: string) => DemoPatient | undefined;
  getTeeth: (patientId: string) => OdontogramToothDTO[];
  upsertPatient: (draft: PatientDraft, id?: string) => string;
  removePatient: (id: string) => void;
  setPatientStatus: (id: string, status: DemoPatient["status"]) => void;
  saveAppointment: (draft: AppointmentDraft, id?: string, options?: { silent?: boolean }) => void;
  addNote: (patientId: string, body: string) => void;
  saveAnamnesis: (patientId: string, data: DemoAnamnesis) => void;
  addDocument: (patientId: string, name: string) => void;
  addExam: (patientId: string, name: string) => void;
  addTreatment: (draft: TreatmentDraft) => void;
  addTreatmentItem: (patientId: string, procedure: string, teeth: string) => void;
  addBudget: (draft: BudgetDraft) => void;
  receiveInstallment: (id: string) => void;
  addToothCondition: (patientId: string, toothNumber: number, code: ConditionCode, surfaces: ToothSurface[]) => void;
  saveClinic: (name: string) => void;
  saveProfile: (name: string) => void;
};

const DemoStoreContext = createContext<DemoStoreValue | null>(null);

function nextId(prefix: string) {
  return `${prefix}-${Math.random().toString(36).slice(2, 9)}`;
}

function professionalById(id: AppointmentDraft["professionalId"]) {
  return DEMO_PROFESSIONALS.find((item) => item.id === id) ?? DEMO_PROFESSIONALS[0];
}

function nextBudgetCode(budgets: DemoBudget[]) {
  const max = budgets.reduce((current, row) => {
    const value = Number.parseInt(row.code.replace(/\D/g, ""), 10);
    return Number.isFinite(value) ? Math.max(current, value) : current;
  }, 139);
  return `ORC-${String(max + 1).padStart(4, "0")}`;
}

function nextReceiptNumber(receipts: DemoReceipt[]) {
  const max = receipts.reduce((current, row) => {
    const value = Number.parseInt(row.number.replace(/\D/g, ""), 10);
    return Number.isFinite(value) ? Math.max(current, value) : current;
  }, 108);
  return `REC-${String(max + 1).padStart(4, "0")}`;
}

function readStoredState(): DemoState | null {
  try {
    const raw = sessionStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as DemoState;
    if (!Array.isArray(parsed.patients) || !Array.isArray(parsed.appointments)) return null;
    return parsed;
  } catch {
    return null;
  }
}

export function DemoStoreProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<DemoState>(INITIAL_STATE);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const stored = readStoredState();
    if (stored) setState(stored);
    setReady(true);
  }, []);

  useEffect(() => {
    if (!ready) return;
    sessionStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  }, [ready, state]);

  const getPatient = useCallback(
    (id: string) => {
      if (!/^[a-z0-9-]+$/.test(id)) return undefined;
      return state.patients.find((patient) => patient.id === id);
    },
    [state.patients],
  );

  const getTeeth = useCallback(
    (patientId: string) => {
      if (state.teethByPatient[patientId]) return state.teethByPatient[patientId];
      return SEEDED_PATIENT_IDS.includes(patientId) ? buildDemoTeeth() : buildEmptyTeeth();
    },
    [state.teethByPatient],
  );

  const upsertPatient = useCallback((draft: PatientDraft, id?: string) => {
    const name = draft.name.trim();
    const savedId = id && /^[a-z0-9-]+$/.test(id) ? id : slugPatientId(name);
    setState((current) => {
      const existing = current.patients.find((patient) => patient.id === savedId);
      const nextPatient: DemoPatient = {
        id: savedId,
        name,
        preferredName: name.split(/\s+/)[0] ?? name,
        gender: existing?.gender ?? "FEMALE",
        birthDate: draft.birthDate.trim() || existing?.birthDate || "Não informado",
        phone: draft.phone.trim() || "(00) 00000-0000",
        email: draft.email.trim() || `${savedId}@exemplo.demo`,
        lastVisit: existing?.lastVisit ?? null,
        status: draft.status,
        profession: draft.profession.trim() || "Não informado",
        insurance: existing?.insurance ?? "Não possui",
        maritalStatus: existing?.maritalStatus ?? "SINGLE",
        allergies: existing?.allergies ?? "Nenhuma conhecida (demonstração)",
        observations: existing?.observations ?? "Paciente criado na demonstração.",
      };
      const patients = existing
        ? current.patients.map((patient) => (patient.id === savedId ? nextPatient : patient))
        : [nextPatient, ...current.patients];
      const anamnesis = current.anamnesis[savedId]
        ? current.anamnesis
        : { ...current.anamnesis, [savedId]: { ...DEMO_ANAMNESIS } };
      const history = existing
        ? current.history
        : [
            {
              id: nextId("h"),
              patientId: savedId,
              at: DEMO_TODAY,
              title: "Paciente cadastrado",
              detail: name,
            },
            ...current.history,
          ];
      return { ...current, patients, anamnesis, history };
    });
    notifyDemoSaved(id ? "Paciente atualizado" : "Paciente cadastrado");
    return savedId;
  }, []);

  const removePatient = useCallback((id: string) => {
    setState((current) => ({
      ...current,
      patients: current.patients.filter((patient) => patient.id !== id),
    }));
    notifyDemoSaved("Paciente removido");
  }, []);

  const setPatientStatus = useCallback((id: string, status: DemoPatient["status"]) => {
    setState((current) => ({
      ...current,
      patients: current.patients.map((patient) =>
        patient.id === id ? { ...patient, status } : patient,
      ),
    }));
    notifyDemoSaved(status === "ACTIVE" ? "Paciente reativado" : "Paciente inativado");
  }, []);

  const saveAppointment = useCallback((draft: AppointmentDraft, id?: string, options?: { silent?: boolean }) => {
    setState((current) => {
      const patient = current.patients.find((item) => item.id === draft.patientId);
      if (!patient) return current;
      const professional = professionalById(draft.professionalId);
      const previous = id ? current.appointments.find((item) => item.id === id) : undefined;
      const appointment: DemoAppointment = {
        id: id ?? nextId("apt"),
        patientId: patient.id,
        patientName: patient.name,
        time: draft.time,
        procedure: draft.procedure.trim() || "Avaliação",
        notes: draft.notes ?? previous?.notes,
        professionalId: professional.id,
        professionalName: professional.name,
        status: draft.status,
        day: draft.day,
        start: slotStart(draft.time),
        span: draft.span ?? previous?.span ?? 1,
        weekOffset: draft.weekOffset,
      };
      const appointments = id
        ? current.appointments.map((item) => (item.id === id ? appointment : item))
        : [...current.appointments, appointment];
      const patients = current.patients.map((item) =>
        item.id === patient.id ? { ...item, lastVisit: DEMO_TODAY, status: "ACTIVE" as const } : item,
      );
      return {
        ...current,
        appointments,
        patients,
        history: [
          {
            id: nextId("h"),
            patientId: patient.id,
            at: DEMO_TODAY,
            title: id ? "Consulta atualizada" : "Consulta agendada",
            detail: `${appointment.procedure} · ${appointment.time}`,
          },
          ...current.history,
        ],
      };
    });
    if (!options?.silent) notifyDemoSaved(id ? "Consulta atualizada" : "Consulta criada com sucesso!");
  }, []);

  const addNote = useCallback((patientId: string, body: string) => {
    const text = body.trim();
    if (!text) return;
    setState((current) => ({
      ...current,
      notes: [
        {
          id: nextId("note"),
          patientId,
          at: demoStamp(),
          author: current.userName,
          body: text,
        },
        ...current.notes,
      ],
    }));
    notifyDemoSaved("Anotação registrada");
  }, []);

  const saveAnamnesis = useCallback((patientId: string, data: DemoAnamnesis) => {
    setState((current) => ({
      ...current,
      anamnesis: { ...current.anamnesis, [patientId]: data },
    }));
    notifyDemoSaved("Anamnese salva");
  }, []);

  const addDocument = useCallback((patientId: string, name: string) => {
    const label = name.trim() || "Documento da demonstração.pdf";
    setState((current) => ({
      ...current,
      documents: [
        {
          id: nextId("doc"),
          patientId,
          name: label,
          at: DEMO_TODAY,
          body: `${label} — arquivo fictício gerado na demonstração.`,
        },
        ...current.documents,
      ],
    }));
    notifyDemoSaved("Documento anexado");
  }, []);

  const addExam = useCallback((patientId: string, name: string) => {
    const label = name.trim() || "Exame da demonstração";
    setState((current) => ({
      ...current,
      exams: [
        {
          id: nextId("ex"),
          patientId,
          name: label,
          at: DEMO_TODAY,
          body: `${label} — pré-visualização fictícia da demonstração.`,
        },
        ...current.exams,
      ],
    }));
    notifyDemoSaved("Exame enviado");
  }, []);

  const addTreatment = useCallback((draft: TreatmentDraft) => {
    setState((current) => {
      const patient = current.patients.find((item) => item.id === draft.patientId);
      if (!patient) return current;
      const procedure = draft.procedure.trim() || "Avaliação";
      const teeth = draft.teeth.trim() || "—";
      const treatment: DemoTreatment = {
        id: nextId("plan"),
        patientId: patient.id,
        patientName: patient.name,
        professionalName: current.userName,
        name: draft.name.trim() || `Plano de ${patient.preferredName}`,
        status: "ACTIVE",
        done: 0,
        total: 1,
        items: [{ procedure, teeth, status: "PLANNED" }],
      };
      return {
        ...current,
        treatments: [treatment, ...current.treatments],
        history: [
          {
            id: nextId("h"),
            patientId: patient.id,
            at: DEMO_TODAY,
            title: "Plano de tratamento",
            detail: treatment.name,
          },
          ...current.history,
        ],
      };
    });
    notifyDemoSaved("Plano de tratamento criado");
  }, []);

  const addTreatmentItem = useCallback((patientId: string, procedure: string, teeth: string) => {
    setState((current) => {
      const patient = current.patients.find((item) => item.id === patientId);
      if (!patient) return current;
      const item = {
        procedure: procedure.trim() || "Procedimento",
        teeth: teeth.trim() || "—",
        status: "PLANNED" as DemoTreatmentItemStatus,
      };
      const existing = current.treatments.find((plan) => plan.patientId === patientId && plan.status === "ACTIVE");
      if (!existing) {
        return {
          ...current,
          treatments: [
            {
              id: nextId("plan"),
              patientId,
              patientName: patient.name,
              professionalName: current.userName,
              name: `Plano de ${patient.preferredName}`,
              status: "ACTIVE",
              done: 0,
              total: 1,
              items: [item],
            },
            ...current.treatments,
          ],
        };
      }
      return {
        ...current,
        treatments: current.treatments.map((plan) =>
          plan.id === existing.id
            ? { ...plan, total: plan.total + 1, items: [...plan.items, item] }
            : plan,
        ),
      };
    });
    notifyDemoSaved("Item adicionado ao plano");
  }, []);

  const addBudget = useCallback((draft: BudgetDraft) => {
    setState((current) => {
      const patient = current.patients.find((item) => item.id === draft.patientId);
      if (!patient) return current;
      const value = Number.isFinite(draft.value) && draft.value > 0 ? draft.value : 0;
      const code = nextBudgetCode(current.budgets);
      const title = draft.title.trim() || draft.procedure.trim() || "Orçamento";
      const budget: DemoBudget = {
        id: nextId("orc"),
        code,
        patientId: patient.id,
        patientName: patient.name,
        date: DEMO_TODAY,
        value,
        status: "DRAFT",
        title,
        items: [
          {
            procedure: draft.procedure.trim() || title,
            teeth: draft.teeth.trim() || "—",
            value,
          },
        ],
      };
      const installment: DemoInstallment = {
        id: nextId("ins"),
        patientId: patient.id,
        patientName: patient.name,
        description: `${code} · ${title}`,
        part: "1/1",
        due: "28/09/2026",
        value,
        method: null,
        status: "OPEN",
      };
      return {
        ...current,
        budgets: [budget, ...current.budgets],
        installments: [installment, ...current.installments],
        finance: {
          ...current.finance,
          total: current.finance.total + value,
          open: current.finance.open + value,
        },
        history: [
          {
            id: nextId("h"),
            patientId: patient.id,
            at: DEMO_TODAY,
            title: "Orçamento criado",
            detail: `${code} · ${title}`,
          },
          ...current.history,
        ],
      };
    });
    notifyDemoSaved("Orçamento criado");
  }, []);

  const receiveInstallment = useCallback((id: string) => {
    setState((current) => {
      const row = current.installments.find((item) => item.id === id);
      if (!row || row.status === "PAID") return current;
      const installments = current.installments.map((item) =>
        item.id === id ? { ...item, status: "PAID" as const, method: item.method ?? "PIX" } : item,
      );
      const finance = {
        ...current.finance,
        received: current.finance.received + row.value,
        open: row.status === "OPEN" ? current.finance.open - row.value : current.finance.open,
        overdue: row.status === "OVERDUE" ? current.finance.overdue - row.value : current.finance.overdue,
      };
      return {
        ...current,
        installments,
        finance,
        receipts: [
          {
            id: nextId("rec"),
            patientId: row.patientId,
            number: nextReceiptNumber(current.receipts),
            patientName: row.patientName,
            value: row.value,
            at: DEMO_TODAY,
          },
          ...current.receipts,
        ],
      };
    });
    notifyDemoSaved("Pagamento registrado");
  }, []);

  const addToothCondition = useCallback(
    (patientId: string, toothNumber: number, code: ConditionCode, surfaces: ToothSurface[]) => {
      setState((current) => {
        const teeth = current.teethByPatient[patientId]
          ? current.teethByPatient[patientId]
          : SEEDED_PATIENT_IDS.includes(patientId)
            ? buildDemoTeeth()
            : buildEmptyTeeth();
        const nextTeeth = teeth.map((tooth) =>
          tooth.number === toothNumber
            ? { ...tooth, conditions: [...tooth.conditions, createDemoCondition(code, surfaces)] }
            : tooth,
        );
        return { ...current, teethByPatient: { ...current.teethByPatient, [patientId]: nextTeeth } };
      });
      notifyDemoSaved("Odontograma atualizado");
    },
    [],
  );

  const saveClinic = useCallback((name: string) => {
    const clinicName = name.trim() || DEMO_CLINIC.name;
    setState((current) => ({ ...current, clinicName }));
    notifyDemoSaved("Configurações salvas");
  }, []);

  const saveProfile = useCallback((name: string) => {
    const userName = name.trim() || DEMO_CLINIC.userName;
    setState((current) => ({ ...current, userName }));
    notifyDemoSaved("Perfil atualizado");
  }, []);

  const value = useMemo<DemoStoreValue>(
    () => ({
      ...state,
      userInitials: initialsFromName(state.userName),
      getPatient,
      getTeeth,
      upsertPatient,
      removePatient,
      setPatientStatus,
      saveAppointment,
      addNote,
      saveAnamnesis,
      addDocument,
      addExam,
      addTreatment,
      addTreatmentItem,
      addBudget,
      receiveInstallment,
      addToothCondition,
      saveClinic,
      saveProfile,
    }),
    [
      state,
      getPatient,
      getTeeth,
      upsertPatient,
      removePatient,
      setPatientStatus,
      saveAppointment,
      addNote,
      saveAnamnesis,
      addDocument,
      addExam,
      addTreatment,
      addTreatmentItem,
      addBudget,
      receiveInstallment,
      addToothCondition,
      saveClinic,
      saveProfile,
    ],
  );

  return <DemoStoreContext.Provider value={value}>{children}</DemoStoreContext.Provider>;
}

export function useDemoStore() {
  const value = useContext(DemoStoreContext);
  if (!value) throw new Error("useDemoStore precisa estar dentro de DemoStoreProvider");
  return value;
}
