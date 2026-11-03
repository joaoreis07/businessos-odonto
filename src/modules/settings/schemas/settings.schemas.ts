import { z } from "zod";

export const clinicProfileSchema = z.object({
  name: z.string().trim().min(2, "Informe o nome da clínica").max(120),
  phone: z.string().trim().max(40).optional().nullable(),
  email: z
    .string()
    .trim()
    .max(180)
    .optional()
    .nullable()
    .refine((value) => !value || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value), "E-mail inválido"),
  cnpj: z.string().trim().max(20).optional().nullable(),
  address: z.string().trim().max(200).optional().nullable(),
  city: z.string().trim().max(80).optional().nullable(),
  state: z.string().trim().max(2).optional().nullable(),
  zipCode: z.string().trim().max(12).optional().nullable(),
});

export const clinicPreferencesSchema = z.object({
  language: z.string().min(2).max(12),
  timezone: z.string().min(3).max(60),
  dateFormat: z.string().min(4).max(20),
  currency: z.string().min(3).max(8),
  notifications: z.boolean(),
});

export const operationalSettingsSchema = z.object({
  patientRecallDays: z
    .number()
    .int("Informe um número inteiro")
    .min(30, "Mínimo de 30 dias")
    .max(730, "Máximo de 730 dias"),
});

export const agendaSettingsSchema = z.object({
  agendaStartHour: z.number().int().min(0).max(23),
  agendaEndHour: z.number().int().min(1).max(24),
  workingDays: z.array(z.number().int().min(1).max(7)).min(1, "Selecione ao menos um dia"),
});

export const memberRoleSchema = z.object({
  membershipId: z.string().cuid(),
  role: z.enum(["ADMIN", "MANAGER", "EMPLOYEE"]),
});

export const memberGrantSchema = z.object({
  membershipId: z.string().cuid(),
  canManageAccess: z.boolean(),
});

export const addMemberSchema = z.object({
  email: z.string().trim().email("E-mail inválido"),
  role: z.enum(["ADMIN", "MANAGER", "EMPLOYEE"]),
});
