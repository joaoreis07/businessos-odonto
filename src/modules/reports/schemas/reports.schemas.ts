import { z } from "zod";

export const reportsDashboardSchema = z.object({
  periodPreset: z.enum(["MONTH", "30", "90", "180"]).optional(),
  from: z.string().min(1).optional(),
  to: z.string().min(1).optional(),
  fromDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional(),
  toDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional(),
  professionalId: z.string().cuid().optional(),
  appointmentStatus: z
    .enum(["SCHEDULED", "CONFIRMED", "WAITING", "IN_PROGRESS", "COMPLETED", "CANCELED", "NO_SHOW"])
    .optional(),
});

export const reportsExportSchema = reportsDashboardSchema.extend({
  category: z.enum([
    "overview",
    "patients",
    "appointments",
    "procedures",
    "treatments",
    "budgets",
    "team",
  ]),
});
