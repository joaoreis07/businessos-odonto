import type { Plan } from "@prisma/client";

/** Quatro passos: clínica, profissional, paciente, consulta. 0/4 não ocorre no fluxo normal porque o cadastro já cria a clínica. */
export const ONBOARDING_STEP_COUNT = 4;

export type OnboardingSnapshot = {
  companyName: string;
  plan: Plan;
  planLabel: string;
  professionalCount: number;
  patientCount: number;
  appointmentCount: number;
  hasCompany: boolean;
  hasProfessional: boolean;
  hasPatient: boolean;
  hasAppointment: boolean;
  completedSteps: number;
  complete: boolean;
};

export type AgendaProfessionalDTO = {
  id: string;
  name: string;
  specialty: string | null;
  color: string;
};
