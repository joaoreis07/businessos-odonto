"use server";

import { ZodError, z } from "zod";
import { requirePermission } from "@/shared/lib/session";
import {
  agendaSettingsSchema,
  clinicPreferencesSchema,
  clinicProfileSchema,
  operationalSettingsSchema,
} from "../schemas/settings.schemas";
import {
  getClinicSettings,
  listSettingsAuditLog,
  updateAgendaSettings,
  updateClinicPreferences,
  updateClinicProfile,
  updateOperationalSettings,
  uploadClinicLogo,
} from "../services/settings.service";

export type SettingsActionResult<T = undefined> =
  | { success: true; data: T; message?: string }
  | { success: false; error: string };

function message(error: unknown, fallback: string) {
  if (error instanceof ZodError) return error.issues[0]?.message ?? "Dados inválidos";
  return error instanceof Error ? error.message : fallback;
}

export async function getClinicSettingsAction() {
  try {
    const user = await requirePermission("settings:view");
    const company = await getClinicSettings(user.companyId);
    return {
      success: true as const,
      data: {
        name: company.name,
        plan: company.plan,
        logo: company.logo,
        phone: company.phone,
        email: company.email,
        cnpj: company.cnpj,
        address: company.address,
        city: company.city,
        state: company.state,
        zipCode: company.zipCode,
        language: company.settings?.language ?? "pt-BR",
        timezone: company.settings?.timezone ?? "America/Sao_Paulo",
        dateFormat: company.settings?.dateFormat ?? "dd/MM/yyyy",
        currency: company.settings?.currency ?? "BRL",
        notifications: company.settings?.notifications ?? true,
      },
    };
  } catch (error) {
    return { success: false as const, error: message(error, "Não foi possível carregar as configurações") };
  }
}

export async function updateClinicProfileAction(input: unknown): Promise<SettingsActionResult> {
  try {
    const user = await requirePermission("settings:manage");
    await updateClinicProfile(user.companyId, clinicProfileSchema.parse(input));
    return { success: true, data: undefined, message: "Dados da clínica salvos" };
  } catch (error) {
    return { success: false, error: message(error, "Não foi possível salvar os dados da clínica") };
  }
}

export async function updateClinicPreferencesAction(input: unknown): Promise<SettingsActionResult> {
  try {
    const user = await requirePermission("settings:manage");
    await updateClinicPreferences(user.companyId, clinicPreferencesSchema.parse(input));
    return { success: true, data: undefined, message: "Preferências salvas" };
  } catch (error) {
    return { success: false, error: message(error, "Não foi possível salvar as preferências") };
  }
}

export async function updateOperationalSettingsAction(input: unknown): Promise<SettingsActionResult> {
  try {
    const user = await requirePermission("settings:manage");
    const body = operationalSettingsSchema.parse(input);
    await updateOperationalSettings(user.companyId, user.id, body);
    return {
      success: true,
      data: undefined,
      message: "Intervalo de retorno atualizado",
    };
  } catch (error) {
    return { success: false, error: message(error, "Não foi possível salvar") };
  }
}

export async function updateAgendaSettingsAction(input: unknown): Promise<SettingsActionResult> {
  try {
    const user = await requirePermission("settings:manage");
    const body = agendaSettingsSchema.parse(input);
    await updateAgendaSettings(user.companyId, user.id, body);
    return { success: true, data: undefined, message: "Preferências da agenda salvas" };
  } catch (error) {
    return { success: false, error: message(error, "Não foi possível salvar a agenda") };
  }
}

export async function listSettingsAuditLogAction() {
  try {
    const user = await requirePermission("settings:view");
    const data = await listSettingsAuditLog(user.companyId);
    return { success: true as const, data };
  } catch (error) {
    return {
      success: false as const,
      error: message(error, "Não foi possível carregar o histórico"),
    };
  }
}

export async function listProcedureCatalogSettingsAction() {
  try {
    const user = await requirePermission("settings:view");
    const { listProcedureCatalogSettings } = await import(
      "../services/procedure-catalog-settings.service"
    );
    const data = await listProcedureCatalogSettings(user.companyId);
    return { success: true as const, data };
  } catch (error) {
    return { success: false as const, error: message(error, "Erro ao listar procedimentos") };
  }
}

export async function upsertProcedureCatalogAction(input: unknown): Promise<SettingsActionResult> {
  try {
    const user = await requirePermission("settings:manage");
    const body = z
      .object({
        id: z.string().cuid().optional(),
        code: z.string().min(1),
        name: z.string().min(2),
        category: z.string().nullable().optional(),
        defaultPrice: z.number().min(0),
        active: z.boolean(),
      })
      .parse(input);
    const { upsertProcedureCatalogItem } = await import(
      "../services/procedure-catalog-settings.service"
    );
    await upsertProcedureCatalogItem(user.companyId, user.id, body);
    return { success: true, data: undefined, message: "Procedimento salvo" };
  } catch (error) {
    return { success: false, error: message(error, "Não foi possível salvar") };
  }
}

export async function uploadClinicLogoAction(formData: FormData): Promise<SettingsActionResult> {
  try {
    const user = await requirePermission("settings:manage");
    const file = formData.get("file");
    if (!(file instanceof File) || file.size === 0) {
      return { success: false, error: "Selecione uma imagem de logo" };
    }
    await uploadClinicLogo(user.companyId, {
      fileName: file.name,
      contentType: file.type || "image/png",
      data: Buffer.from(await file.arrayBuffer()),
    });
    return { success: true, data: undefined, message: "Logo atualizada" };
  } catch (error) {
    return { success: false, error: message(error, "Não foi possível enviar a logo") };
  }
}
