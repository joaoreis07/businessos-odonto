import type { IntelligenceCategory, IntelligenceOpportunityStatus } from "@prisma/client";

export type IntelligencePriority = "HIGH" | "MEDIUM" | "LOW";

export type IntelligenceActionKind =
  | "VIEW_PATIENT"
  | "SCHEDULE"
  | "VIEW_BUDGET"
  | "VIEW_FINANCE"
  | "VIEW_INSTALLMENT"
  | "REGISTER_PAYMENT"
  | "COMPLETE_RETURN"
  | "MARK_IN_PROGRESS"
  | "RESOLVE"
  | "DISMISS";

export type IntelligenceActionDTO = {
  kind: IntelligenceActionKind;
  label: string;
  href?: string;
  requiresManage?: boolean;
};

export type IntelligenceOpportunityDTO = {
  dedupeKey: string;
  category: IntelligenceCategory;
  categoryLabel: string;
  priority: IntelligencePriority;
  status: IntelligenceOpportunityStatus;
  patientId: string;
  patientName: string;
  patientPhone: string | null;
  identifiedAt: string;
  reason: string;
  dataSource: string;
  contextDate: string | null;
  contextLabel: string | null;
  amountLabel: string | null;
  professionalId: string | null;
  professionalName: string | null;
  entityType: string | null;
  entityId: string | null;
  dispositionId: string | null;
  actions: IntelligenceActionDTO[];
};

export type IntelligenceCategoryCountsDTO = Record<IntelligenceCategory, number>;

export type IntelligenceProfessionalOption = {
  id: string;
  name: string;
};

export type IntelligenceListResultDTO = {
  items: IntelligenceOpportunityDTO[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
  countsByCategory: IntelligenceCategoryCountsDTO;
  recallDays: number;
  professionals: IntelligenceProfessionalOption[];
};

export const INTELLIGENCE_CATEGORY_LABELS: Record<IntelligenceCategory, string> = {
  LONG_ABSENCE: "Faz tempo que não passa",
  COMMERCIAL_OPPORTUNITY: "Possíveis oportunidades",
  BUDGET_NO_RESPONSE: "Orçamentos sem resposta",
  NO_NEXT_APPOINTMENT: "Sem próximo agendamento",
  MISSED_OR_CANCELED: "Faltas e cancelamentos",
  FINANCE_OVERDUE: "Pendências financeiras",
  NEEDS_CONTACT: "Precisa de contato",
};

export const INTELLIGENCE_PRIORITY_LABELS: Record<IntelligencePriority, string> = {
  HIGH: "Alta",
  MEDIUM: "Média",
  LOW: "Baixa",
};
