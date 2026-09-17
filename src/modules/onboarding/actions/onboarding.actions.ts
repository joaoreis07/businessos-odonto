"use server";

import { ZodError, z } from "zod";
import { requirePermission, rethrowIfNextControlFlow } from "@/shared/lib/session";
import {
  createAgendaProfessional,
  getOnboardingSnapshot,
  listAgendaProfessionals,
} from "../services/onboarding.service";

const createProfessionalSchema = z.object({
  name: z.string().trim().min(2, "Informe o nome do profissional"),
  specialty: z.string().trim().max(80).optional(),
});

function publicError(error: unknown, fallback: string) {
  if (error instanceof ZodError) return error.issues[0]?.message ?? "Dados inválidos";
  if (error instanceof Error && error.message === "Você não tem permissão para esta ação") {
    return error.message;
  }
  if (error instanceof Error && error.message === "Informe o nome do profissional") {
    return error.message;
  }
  return fallback;
}

export async function getOnboardingSnapshotAction() {
  try {
    const user = await requirePermission("dashboard:view");
    const data = await getOnboardingSnapshot(user.companyId);
    return { success: true as const, data };
  } catch (error) {
    rethrowIfNextControlFlow(error);
    return {
      success: false as const,
      error: publicError(error, "Não foi possível carregar o início"),
    };
  }
}

export async function listAgendaProfessionalsAction() {
  try {
    const user = await requirePermission("agenda:view");
    const data = await listAgendaProfessionals(user.companyId);
    return { success: true as const, data };
  } catch (error) {
    rethrowIfNextControlFlow(error);
    return {
      success: false as const,
      error: publicError(error, "Não foi possível listar os profissionais"),
    };
  }
}

export async function createAgendaProfessionalAction(input: unknown) {
  try {
    const user = await requirePermission("agenda:manage");
    const data = createProfessionalSchema.parse(input);
    const professional = await createAgendaProfessional({
      companyId: user.companyId,
      name: data.name,
      specialty: data.specialty,
    });
    return {
      success: true as const,
      data: professional,
      message: "Profissional adicionado à agenda",
    };
  } catch (error) {
    rethrowIfNextControlFlow(error);
    return {
      success: false as const,
      error: publicError(error, "Não foi possível adicionar o profissional"),
    };
  }
}
