import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { ALL_FDI_TEETH } from "@/modules/odontogram/utils/fdi-notation";
import { getOrCreateOdontogram } from "@/modules/odontogram/services/odontogram.service";
import { prisma } from "@/shared/lib/prisma";
import {
  createIncompleteOdontogramFixture,
  destroyIncompleteOdontogramFixture,
  type IncompleteOdontogramFixture,
} from "./helpers/odontogram-incomplete-fixture";
import {
  isIntegrationDatabaseReachable,
  isLocalIntegrationDatabase,
  loadProjectEnv,
} from "./helpers/load-env";

loadProjectEnv();

const describeIntegration = isLocalIntegrationDatabase() ? describe : describe.skip;

describeIntegration("getOrCreateOdontogram — ensureAllTeeth (Prisma local)", () => {
  let fixture: IncompleteOdontogramFixture | null = null;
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
    fixture = await createIncompleteOdontogramFixture();
  });

  afterAll(async () => {
    if (fixture) {
      await destroyIncompleteOdontogramFixture(fixture);
      fixture = null;
    }
    await prisma.$disconnect();
  });

  it("preenche FDI ausentes, preserva clínica nos dentes 11/41 e é idempotente", async () => {
    if (!dbUp || !fixture) return;

    const budgetBefore = await prisma.treatmentBudget.count({
      where: { companyId: fixture.companyId, patientId: fixture.patientId, deletedAt: null },
    });
    const receivableBefore = await prisma.receivable.count({
      where: { companyId: fixture.companyId, patientId: fixture.patientId, deletedAt: null },
    });
    const chartCountBefore = await prisma.odontogram.count({
      where: { companyId: fixture.companyId, patientId: fixture.patientId, deletedAt: null },
    });
    expect(chartCountBefore).toBe(1);

    const toothCountBefore = await prisma.odontogramTooth.count({
      where: { companyId: fixture.companyId, odontogramId: fixture.odontogramId },
    });
    expect(toothCountBefore).toBe(2);

    const first = await getOrCreateOdontogram({
      companyId: fixture.companyId,
      patientId: fixture.patientId,
      userId: adminUserId,
    });

    expect(first.id).toBe(fixture.odontogramId);
    expect(first.teeth).toHaveLength(ALL_FDI_TEETH.length);

    const tooth11After = await prisma.odontogramTooth.findFirst({
      where: {
        companyId: fixture.companyId,
        odontogramId: fixture.odontogramId,
        toothNumber: 11,
      },
      include: {
        conditions: { where: { deletedAt: null }, include: { surfaces: true } },
      },
    });
    const tooth41After = await prisma.odontogramTooth.findFirst({
      where: {
        companyId: fixture.companyId,
        odontogramId: fixture.odontogramId,
        toothNumber: 41,
      },
      include: {
        procedures: { where: { deletedAt: null } },
      },
    });

    expect(tooth11After?.id).toBe(fixture.tooth11Id);
    expect(tooth41After?.id).toBe(fixture.tooth41Id);

    const condition = tooth11After?.conditions.find((row) => row.id === fixture!.conditionId);
    expect(condition?.code).toBe("CARIES");
    expect(condition?.notes).toBe("Marcação de regressão ensureAllTeeth");
    expect(condition?.surfaces.map((s) => s.surface).sort()).toEqual(["MESIAL", "OCCLUSAL"]);

    const procedure = tooth41After?.procedures.find((row) => row.id === fixture!.procedureId);
    expect(procedure?.title).toBe("Procedimento preservado");
    expect(procedure?.surfaces).toEqual(expect.arrayContaining(["VESTIBULAR", "WHOLE"]));

    const toothCountMid = await prisma.odontogramTooth.count({
      where: { companyId: fixture.companyId, odontogramId: fixture.odontogramId },
    });
    expect(toothCountMid).toBe(ALL_FDI_TEETH.length);

    const second = await getOrCreateOdontogram({
      companyId: fixture.companyId,
      patientId: fixture.patientId,
      userId: adminUserId,
    });

    expect(second.id).toBe(fixture.odontogramId);
    expect(second.teeth).toHaveLength(ALL_FDI_TEETH.length);

    const toothCountAfter = await prisma.odontogramTooth.count({
      where: { companyId: fixture.companyId, odontogramId: fixture.odontogramId },
    });
    expect(toothCountAfter).toBe(ALL_FDI_TEETH.length);

    const duplicateNumbers = await prisma.odontogramTooth.groupBy({
      by: ["toothNumber"],
      where: { companyId: fixture.companyId, odontogramId: fixture.odontogramId },
      _count: { toothNumber: true },
    });
    expect(duplicateNumbers.every((row) => row._count.toothNumber === 1)).toBe(true);

    const chartCountAfter = await prisma.odontogram.count({
      where: { companyId: fixture.companyId, patientId: fixture.patientId, deletedAt: null },
    });
    expect(chartCountAfter).toBe(1);

    const budgetAfter = await prisma.treatmentBudget.count({
      where: { companyId: fixture.companyId, patientId: fixture.patientId, deletedAt: null },
    });
    const receivableAfter = await prisma.receivable.count({
      where: { companyId: fixture.companyId, patientId: fixture.patientId, deletedAt: null },
    });
    expect(budgetAfter).toBe(budgetBefore);
    expect(receivableAfter).toBe(receivableBefore);
  });
});
