import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";

vi.mock("next/cache", () => ({
  revalidatePath: vi.fn(),
  revalidateTag: vi.fn(),
}));

import { prisma } from "@/shared/lib/prisma";
import {
  createPatient,
  getPatient,
  listPatients,
  updatePatient,
} from "@/modules/patients/services/patient.service";
import {
  isLocalIntegrationDatabase,
  loadProjectEnv,
  requireLocalIntegrationDatabase,
} from "./helpers/load-env";

loadProjectEnv();

const describeIntegration = isLocalIntegrationDatabase() ? describe : describe.skip;

describeIntegration("Pacientes — listagem e tenant (PostgreSQL local)", () => {
  let companyId = "";
  let otherCompanyId = "";
  let userId = "";
  let createdPatientId = "";
  const tag = `vitest-pat-${Date.now()}`;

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

  afterAll(async () => {
    if (createdPatientId) {
      await prisma.patient.deleteMany({ where: { id: createdPatientId, companyId } });
    }
  });

  it("lista com busca, paginação e ordenação", async () => {
    const created = await createPatient({
      companyId,
      userId,
      data: {
        fullName: `${tag} Lista Paciente`,
        phone: "11999990001",
        email: `${tag}@example.test`,
        isActive: true,
      },
    });
    createdPatientId = created.id;

    const bySearch = await listPatients(companyId, {
      search: tag,
      status: "ALL",
      page: 1,
      pageSize: 10,
      sort: "name_asc",
    });
    expect(bySearch.total).toBeGreaterThanOrEqual(1);
    expect(bySearch.items.some((item) => item.id === created.id)).toBe(true);

    const page = await listPatients(companyId, {
      status: "ALL",
      page: 1,
      pageSize: 1,
      sort: "created_desc",
    });
    expect(page.items).toHaveLength(1);
    expect(page.totalPages).toBeGreaterThanOrEqual(1);
  });

  it("atualiza status (inativar) e isola tenant na leitura", async () => {
    if (!createdPatientId) {
      const created = await createPatient({
        companyId,
        userId,
        data: { fullName: `${tag} Status`, isActive: true },
      });
      createdPatientId = created.id;
    }

    const inactive = await updatePatient({
      companyId,
      userId,
      id: createdPatientId,
      data: { isActive: false },
    });
    expect(inactive.isActive).toBe(false);
    expect(inactive.status).toBe("INACTIVE");

    const filtered = await listPatients(companyId, {
      status: "INACTIVE",
      search: tag,
      page: 1,
      pageSize: 20,
      sort: "name_asc",
    });
    expect(filtered.items.some((item) => item.id === createdPatientId)).toBe(true);

    if (otherCompanyId !== companyId) {
      const cross = await getPatient(otherCompanyId, createdPatientId);
      expect(cross).toBeNull();
    }
  });
});
