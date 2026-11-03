import { z } from "zod";
import { IntelligenceCategory, IntelligenceOpportunityStatus } from "@prisma/client";

export const intelligenceListQuerySchema = z.object({
  search: z.string().trim().max(120).optional(),
  category: z.nativeEnum(IntelligenceCategory).optional(),
  priority: z.enum(["HIGH", "MEDIUM", "LOW"]).optional(),
  status: z.nativeEnum(IntelligenceOpportunityStatus).optional(),
  professionalId: z.string().cuid().optional(),
  periodDays: z.coerce.number().int().min(1).max(365).optional(),
  page: z.coerce.number().int().min(1).default(1),
  pageSize: z.coerce.number().int().min(5).max(50).default(20),
});

export const intelligenceDispositionSchema = z.object({
  dedupeKey: z.string().min(3).max(200),
  category: z.nativeEnum(IntelligenceCategory),
  patientId: z.string().cuid().optional(),
  status: z.nativeEnum(IntelligenceOpportunityStatus),
  note: z.string().trim().max(500).optional(),
});

export const intelligenceCompleteReturnSchema = z.object({
  returnAlertId: z.string().cuid(),
});
