import { beforeAll, describe, expect, it, vi } from "vitest";

vi.mock("next/cache", () => ({
  revalidatePath: vi.fn(),
}));
import { prisma } from "@/shared/lib/prisma";
import { getAgendaHoursForCompany } from "@/modules/settings/services/agenda-settings.service";
import { updateOperationalSettings } from "@/modules/settings/services/settings.service";
import {
  isLocalIntegrationDatabase,
  loadProjectEnv,
  requireLocalIntegrationDatabase,
} from "./helpers/load-env";

loadProjectEnv();

describe("Configurações (PostgreSQL local)", () => {
  let companyId = "";
  let userId = "";

  beforeAll(async () => {
    if (!isLocalIntegrationDatabase()) {
      throw new Error("DATABASE_URL local obrigatório para testes de Configurações.");
    }
    await requireLocalIntegrationDatabase();
    const admin = await prisma.user.findFirst({
      where: { email: "admin@odonto.demo", deletedAt: null },
      select: {
        id: true,
        memberships: { where: { deletedAt: null }, take: 1, select: { companyId: true } },
      },
    });
    if (!admin?.memberships[0]) throw new Error("Seed admin ausente.");
    userId = admin.id;
    companyId = admin.memberships[0].companyId;
  });

  it("patientRecallDays persiste e é lido pela configuração", async () => {
    await updateOperationalSettings(companyId, userId, { patientRecallDays: 120 });
    const settings = await prisma.companySettings.findUnique({ where: { companyId } });
    expect(settings?.patientRecallDays).toBe(120);
    await updateOperationalSettings(companyId, userId, { patientRecallDays: 180 });
  });

  it("horários de agenda vêm do CompanySettings", async () => {
    const hours = await getAgendaHoursForCompany(companyId);
    expect(hours.startHour).toBeGreaterThanOrEqual(0);
    expect(hours.endHour).toBeGreaterThan(hours.startHour);
    expect(hours.workingDays.length).toBeGreaterThan(0);
  });
});
