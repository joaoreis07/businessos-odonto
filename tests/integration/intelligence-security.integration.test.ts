import { beforeAll, describe, expect, it, vi } from "vitest";

vi.mock("next/cache", () => ({
  revalidatePath: vi.fn(),
}));

import { prisma } from "@/shared/lib/prisma";
import {
  collectIntelligenceOpportunities,
  upsertIntelligenceDisposition,
} from "@/modules/intelligence/services/intelligence.service";
import {
  isLocalIntegrationDatabase,
  loadProjectEnv,
  requireLocalIntegrationDatabase,
} from "./helpers/load-env";

loadProjectEnv();

const describeIntegration = isLocalIntegrationDatabase() ? describe : describe.skip;

const fullAccess = {
  canViewPatients: true,
  canViewAgenda: true,
  canViewBudgets: true,
  canViewFinance: true,
  canReceiveFinance: true,
  canManageAgenda: true,
  canManagePatients: true,
};

describeIntegration("Central — segurança de disposição", () => {
  let companyId = "";
  let userId = "";
  let otherPatientId = "";

  beforeAll(async () => {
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

    const otherCompany = await prisma.company.findFirst({
      where: { deletedAt: null, id: { not: companyId } },
      select: { id: true },
    });
    if (otherCompany) {
      const foreign = await prisma.patient.findFirst({
        where: { companyId: otherCompany.id, deletedAt: null },
        select: { id: true },
      });
      otherPatientId = foreign?.id ?? "";
    }
  });

  it("rejeita dedupeKey inventada sem oportunidade ativa", async () => {
    await expect(
      upsertIntelligenceDisposition({
        companyId,
        userId,
        access: fullAccess,
        dedupeKey: "long_absence:000000000000000000000000",
        category: "LONG_ABSENCE",
        status: "DISMISSED",
      }),
    ).rejects.toThrow(/Oportunidade não encontrada/);
  });

  it("rejeita patientId de outra clínica na disposição", async () => {
    const raw = await collectIntelligenceOpportunities({
      companyId,
      recallDays: 180,
      access: fullAccess,
    });
    const sample = raw[0];
    expect(sample).toBeDefined();
    if (!otherPatientId) return;

    await expect(
      upsertIntelligenceDisposition({
        companyId,
        userId,
        access: fullAccess,
        dedupeKey: sample!.dedupeKey,
        category: sample!.category,
        patientId: otherPatientId,
        status: "IN_PROGRESS",
      }),
    ).rejects.toThrow(/Paciente/);
  });
});
