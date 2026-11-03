import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";

vi.mock("next/cache", () => ({
  revalidatePath: vi.fn(),
}));
import { prisma } from "@/shared/lib/prisma";
import { createAnamnesis, upsertAnamnesis } from "@/modules/clinical-records/services/clinical-record.service";
import { isAnamnesisFilled } from "@/modules/clinical-records/utils/anamnesis-workflow";
import {
  createChart22VisualFixture,
  destroyChart22VisualFixture,
  type Chart22VisualFixture,
} from "../visual/helpers/chart-22-visual-fixture";
import {
  isIntegrationDatabaseReachable,
  isLocalIntegrationDatabase,
  loadProjectEnv,
} from "./helpers/load-env";

loadProjectEnv();

const describeIntegration = isLocalIntegrationDatabase() ? describe : describe.skip;

describeIntegration("createAnamnesis (Prisma local)", () => {
  let fixture: Chart22VisualFixture | null = null;
  let dbUp = false;
  let adminUserId = "";

  beforeAll(async () => {
    dbUp = await isIntegrationDatabaseReachable();
    if (!dbUp) return;
    const admin = await prisma.user.findFirst({
      where: { email: "admin@odonto.demo", deletedAt: null },
      select: { id: true },
    });
    if (!admin) throw new Error("admin@odonto.demo não encontrado.");
    adminUserId = admin.id;
    fixture = await createChart22VisualFixture();
  });

  afterAll(async () => {
    if (fixture) {
      await destroyChart22VisualFixture(fixture);
      fixture = null;
    }
    await prisma.$disconnect();
  });

  it("cria anamnese vazia para profissional sem duplicar registro", async () => {
    if (!dbUp || !fixture) return;

    const first = await createAnamnesis(fixture.companyId, adminUserId, {
      patientId: fixture.patientId,
      source: "NEW",
      responsible: "PROFESSIONAL",
    });
    expect(first.fillMode).toBe("PROFESSIONAL");
    expect(isAnamnesisFilled(first.anamnesis)).toBe(false);

    const countAfter = await prisma.patientAnamnesis.count({
      where: { companyId: fixture.companyId, patientId: fixture.patientId },
    });
    expect(countAfter).toBe(1);

    await upsertAnamnesis(fixture.companyId, adminUserId, {
      patientId: fixture.patientId,
      expectedUpdatedAt: first.anamnesis.updatedAt,
      allergies: "Látex",
      medications: null,
      diseases: null,
      surgeries: null,
      medicalHistory: null,
      dentalHistory: null,
      observations: null,
      smoking: null,
      alcoholUse: null,
      oralHygiene: null,
      parafunctionalHabits: null,
      otherHabits: null,
    });

    await expect(
      createAnamnesis(fixture.companyId, adminUserId, {
        patientId: fixture.patientId,
        source: "NEW",
        responsible: "PROFESSIONAL",
      }),
    ).rejects.toThrow(/já possui anamnese preenchida/i);

    const revisions = await prisma.anamnesisRevision.count({
      where: { companyId: fixture.companyId },
    });
    expect(revisions).toBeGreaterThanOrEqual(1);
  });
});
