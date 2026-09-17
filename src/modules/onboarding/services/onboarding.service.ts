import { revalidatePath, revalidateTag } from "next/cache";
import { PLAN_LABELS } from "@/modules/app-shell/labels";
import { assertTenantId } from "@/shared/lib/tenant";
import { prisma } from "@/shared/lib/prisma";
import { getAgendaCacheTag } from "@/modules/agenda/services/agenda.service";
import {
  ONBOARDING_STEP_COUNT,
  type AgendaProfessionalDTO,
  type OnboardingSnapshot,
} from "../onboarding.types";

export { ONBOARDING_STEP_COUNT, type AgendaProfessionalDTO, type OnboardingSnapshot };

const PROFESSIONAL_COLORS = ["#0066ff", "#0d9488", "#2563eb", "#059669", "#0b3d91"] as const;

export async function getOnboardingSnapshot(companyId: string): Promise<OnboardingSnapshot> {
  assertTenantId(companyId);
  const [company, professionalCount, patientCount, appointmentCount] = await Promise.all([
    prisma.company.findFirst({
      where: { id: companyId, deletedAt: null },
      select: { name: true, plan: true },
    }),
    prisma.professional.count({ where: { companyId, deletedAt: null } }),
    prisma.patient.count({ where: { companyId, deletedAt: null } }),
    prisma.appointment.count({ where: { companyId, deletedAt: null } }),
  ]);

  const companyName = company?.name?.trim() || "Clínica";
  const plan = company?.plan ?? "STARTER";
  const hasCompany = Boolean(company?.name?.trim());
  const hasProfessional = professionalCount > 0;
  const hasPatient = patientCount > 0;
  const hasAppointment = appointmentCount > 0;
  const completedSteps = [hasCompany, hasProfessional, hasPatient, hasAppointment].filter(Boolean)
    .length;

  return {
    companyName,
    plan,
    planLabel: PLAN_LABELS[plan],
    professionalCount,
    patientCount,
    appointmentCount,
    hasCompany,
    hasProfessional,
    hasPatient,
    hasAppointment,
    completedSteps,
    complete: completedSteps === ONBOARDING_STEP_COUNT,
  };
}

export async function listAgendaProfessionals(companyId: string): Promise<AgendaProfessionalDTO[]> {
  assertTenantId(companyId);
  const rows = await prisma.professional.findMany({
    where: { companyId, deletedAt: null },
    select: { id: true, name: true, specialty: true, color: true },
    orderBy: { createdAt: "asc" },
  });
  return rows;
}

export async function createAgendaProfessional(input: {
  companyId: string;
  name: string;
  specialty?: string | null;
}): Promise<AgendaProfessionalDTO> {
  assertTenantId(input.companyId);
  const name = input.name.trim();
  if (name.length < 2) {
    throw new Error("Informe o nome do profissional");
  }

  const existing = await prisma.professional.count({
    where: { companyId: input.companyId, deletedAt: null },
  });
  const color = PROFESSIONAL_COLORS[existing % PROFESSIONAL_COLORS.length];
  const specialty = input.specialty?.trim() || null;

  const created = await prisma.professional.create({
    data: {
      companyId: input.companyId,
      name,
      specialty,
      color,
      active: true,
    },
    select: { id: true, name: true, specialty: true, color: true },
  });

  try {
    revalidateTag(getAgendaCacheTag(input.companyId));
    revalidatePath("/app");
    revalidatePath("/app/agenda");
    revalidatePath("/app/settings");
  } catch {
    /* fora do Next */
  }

  return created;
}
