import type { AppointmentStatus, IntelligenceCategory } from "@prisma/client";
import type { IntelligenceOpportunityDTO } from "@/modules/intelligence/dto/intelligence.dto";

/** Alertas compactos exibidos no header do App Shell. */
export type DashboardAlert = {
  id: string;
  title: string;
  description: string;
  href: string;
};

export type DashboardAccess = {
  agenda: boolean;
  patients: boolean;
  finance: boolean;
  treatments: boolean;
  intelligence: boolean;
  canManageAgenda: boolean;
  canManagePatients: boolean;
  canManageFinance: boolean;
};

export type DashboardQuickActionId =
  | "new_appointment"
  | "new_patient"
  | "open_agenda"
  | "open_finance"
  | "open_intelligence";

export type DashboardQuickAction = {
  id: DashboardQuickActionId;
  label: string;
  href: string;
};

export type DashboardUpcomingAppointment = {
  id: string;
  startsAt: string;
  endsAt: string;
  patientId: string;
  patientName: string;
  professionalName: string;
  status: AppointmentStatus;
  statusLabel: string;
};

export type DashboardActivitySeries = {
  date: string;
  count: number;
};

export type OperationalDashboardDTO = {
  generatedAt: string;
  dateLabelSp: string;
  greeting: string;
  clinicName: string;
  userDisplayName: string;
  daySummary: string | null;
  agendaToday: {
    kpis: {
      total: number;
      confirmed: number;
      completed: number;
      noShow: number;
      canceled: number;
    };
    upcoming: DashboardUpcomingAppointment[];
  } | null;
  finance: {
    receivedToday: string;
    receivedMonth: string;
    toReceive: string;
  } | null;
  patients: {
    totalRegistered: number;
    newInMonth: number;
  } | null;
  treatments: {
    activePlans: number;
    pendingContinuity: number;
  } | null;
  intelligence: {
    totalOpen: number;
    highlights: IntelligenceOpportunityDTO[];
    countsByCategory: Record<IntelligenceCategory, number>;
  } | null;
  activity: {
    appointmentsLast7Days: DashboardActivitySeries[];
    newPatientsLast7Days: DashboardActivitySeries[];
    completedToday: number;
  } | null;
  quickActions: DashboardQuickAction[];
};
