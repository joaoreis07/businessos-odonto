import { IntelligenceCategory } from "@prisma/client";
import { beforeAll, describe, expect, it, vi } from "vitest";

vi.mock("next/cache", () => ({
  revalidatePath: vi.fn(),
}));

import { prisma } from "@/shared/lib/prisma";
import {
  collectIntelligenceOpportunities,
  listIntelligenceOpportunities,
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

describeIntegration("Central de Inteligência — listagem e disposição (PostgreSQL local)", () => {
  let companyId = "";
  let otherCompanyId = "";
  let userId = "";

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
    const other = await prisma.company.findFirst({
      where: { deletedAt: null, id: { not: companyId } },
      select: { id: true },
    });
    otherCompanyId = other?.id ?? companyId;
  });

  it("lista oportunidades derivadas sem duplicar dedupeKey", async () => {
    const raw = await collectIntelligenceOpportunities({
      companyId,
      recallDays: 180,
      access: fullAccess,
    });
    const keys = raw.map((item) => item.dedupeKey);
    expect(new Set(keys).size).toBe(keys.length);
    const result = await listIntelligenceOpportunities({
      companyId,
      access: fullAccess,
      page: 1,
      pageSize: 100,
    });
    expect(result.recallDays).toBeGreaterThan(0);
    expect(Object.values(result.countsByCategory).every((n) => n >= 0)).toBe(true);
  });

  it("filtra por cada uma das 7 categorias", async () => {
    const categories = Object.values(IntelligenceCategory);
    for (const category of categories) {
      const result = await listIntelligenceOpportunities({
        companyId,
        access: fullAccess,
        category,
        page: 1,
        pageSize: 50,
      });
      expect(result.items.every((item) => item.category === category)).toBe(true);
    }
  });

  it("dispensa oportunidade e isola tenant na disposição", async () => {
    const raw = await collectIntelligenceOpportunities({
      companyId,
      recallDays: 180,
      access: fullAccess,
    });
    const sample = raw[0];
    expect(sample).toBeDefined();

    await upsertIntelligenceDisposition({
      companyId,
      userId,
      access: fullAccess,
      dedupeKey: sample!.dedupeKey,
      category: sample!.category,
      patientId: sample!.patientId,
      status: "DISMISSED",
    });

    const after = await listIntelligenceOpportunities({
      companyId,
      access: fullAccess,
      page: 1,
      pageSize: 100,
    });
    expect(after.items.some((item) => item.dedupeKey === sample!.dedupeKey)).toBe(false);

    await upsertIntelligenceDisposition({
      companyId,
      userId,
      access: fullAccess,
      dedupeKey: sample!.dedupeKey,
      category: sample!.category,
      patientId: sample!.patientId,
      status: "IN_PROGRESS",
    });
    const inProgress = await listIntelligenceOpportunities({
      companyId,
      access: fullAccess,
      status: "IN_PROGRESS",
      page: 1,
      pageSize: 50,
    });
    expect(inProgress.items.some((item) => item.dedupeKey === sample!.dedupeKey)).toBe(true);

    if (otherCompanyId !== companyId) {
      const cross = await prisma.intelligenceOpportunityDisposition.findFirst({
        where: { companyId: otherCompanyId, dedupeKey: sample!.dedupeKey },
      });
      expect(cross).toBeNull();
    }
  });
});
