import { afterAll, beforeAll, describe, expect, it } from "vitest";
import {
  isIntegrationDatabaseReachable,
  isLocalIntegrationDatabase,
  loadProjectEnv,
} from "./helpers/load-env";
import {
  createChart21VisualFixture,
  destroyChart21VisualFixture,
  type Chart21VisualFixture,
} from "../visual/helpers/chart-21-visual-fixture";
import { prisma } from "@/shared/lib/prisma";
import { ALL_FDI_TEETH } from "@/modules/odontogram/utils/fdi-notation";
import { flattenOdontogramProcedures } from "@/modules/odontogram/utils/odontogram-chart-display";

loadProjectEnv();

const describeIntegration = isLocalIntegrationDatabase() ? describe : describe.skip;

describeIntegration("Fixture visual tela 21 (Prisma local)", () => {
  let fixture: Chart21VisualFixture | null = null;
  let dbUp = false;

  beforeAll(async () => {
    dbUp = await isIntegrationDatabaseReachable();
    if (!dbUp) return;
    fixture = await createChart21VisualFixture();
  });

  afterAll(async () => {
    if (fixture) {
      await destroyChart21VisualFixture(fixture);
      fixture = null;
    }
  });

  it("cria odontograma com dois procedimentos de arcada", async () => {
    if (!dbUp || !fixture) return;

    const chart = await prisma.odontogram.findFirst({
      where: { id: fixture.odontogramId, companyId: fixture.companyId, deletedAt: null },
      include: {
        teeth: {
          include: { procedures: { where: { deletedAt: null } } },
        },
      },
    });
    expect(chart).toBeTruthy();
    const rows = flattenOdontogramProcedures(
      chart!.teeth.map((tooth) => ({
        number: tooth.toothNumber,
        procedures: tooth.procedures.map((procedure) => ({
          id: procedure.id,
          surfaces: procedure.surfaces,
          notes: procedure.notes,
          code: procedure.code,
          title: procedure.title,
          createdAt: procedure.createdAt.toISOString(),
        })),
      })),
    );
    expect(chart!.teeth).toHaveLength(ALL_FDI_TEETH.length);
    expect(rows).toHaveLength(2);
    expect(rows.some((row) => row.title.includes("Prótese"))).toBe(true);
  });
});
