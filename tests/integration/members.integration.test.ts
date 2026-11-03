import { beforeAll, describe, expect, it, vi } from "vitest";

vi.mock("next/cache", () => ({
  revalidatePath: vi.fn(),
}));

import { prisma } from "@/shared/lib/prisma";
import {
  addExistingUserByEmail,
  deactivateMember,
  getActorCanAdministerMembers,
  listCompanyMembers,
  updateMemberAccessGrant,
  updateMemberRole,
} from "@/modules/settings/services/members.service";
import {
  isLocalIntegrationDatabase,
  loadProjectEnv,
  requireLocalIntegrationDatabase,
} from "./helpers/load-env";

loadProjectEnv();

const describeIntegration = isLocalIntegrationDatabase() ? describe : describe.skip;

describeIntegration("Configurações — usuários e permissões (PostgreSQL local)", () => {
  let companyId = "";
  let adminUserId = "";
  let managerUserId = "";
  let employeeUserId = "";
  let managerMembershipId = "";
  let employeeMembershipId = "";

  beforeAll(async () => {
    await requireLocalIntegrationDatabase();
    const admin = await prisma.user.findFirst({
      where: { email: "admin@odonto.demo", deletedAt: null },
      select: {
        id: true,
        memberships: {
          where: { deletedAt: null },
          take: 1,
          select: { companyId: true },
        },
      },
    });
    const manager = await prisma.user.findFirst({
      where: { email: "gerente@odonto.demo", deletedAt: null },
      select: {
        id: true,
        memberships: {
          where: { deletedAt: null },
          take: 1,
          select: { id: true, companyId: true, canManageAccess: true },
        },
      },
    });
    const employee = await prisma.user.findFirst({
      where: { email: "colaborador@odonto.demo", deletedAt: null },
      select: {
        id: true,
        memberships: {
          where: { deletedAt: null },
          take: 1,
          select: { id: true },
        },
      },
    });
    if (!admin?.memberships[0] || !manager?.memberships[0] || !employee?.memberships[0]) {
      throw new Error("Seed demo ausente (admin/gerente/colaborador).");
    }
    companyId = admin.memberships[0].companyId;
    adminUserId = admin.id;
    managerUserId = manager.id;
    employeeUserId = employee.id;
    managerMembershipId = manager.memberships[0].id;
    employeeMembershipId = employee.memberships[0].id;

    await prisma.membership.update({
      where: { id: managerMembershipId },
      data: { canManageAccess: false, role: "MANAGER", deletedAt: null },
    });
  });

  it("colaborador não administra membros", async () => {
    const can = await getActorCanAdministerMembers(companyId, employeeUserId);
    expect(can).toBe(false);
    await expect(
      addExistingUserByEmail({
        companyId,
        actorUserId: employeeUserId,
        email: "admin@odonto.demo",
        role: "EMPLOYEE",
      }),
    ).rejects.toThrow(/permissão/i);
  });

  it("gerente sem grant não administra membros", async () => {
    const can = await getActorCanAdministerMembers(companyId, managerUserId);
    expect(can).toBe(false);
  });

  it("admin concede grant e gerente passa a listar membros", async () => {
    await updateMemberAccessGrant({
      companyId,
      actorUserId: adminUserId,
      membershipId: managerMembershipId,
      canManageAccess: true,
    });
    const can = await getActorCanAdministerMembers(companyId, managerUserId);
    expect(can).toBe(true);
    const rows = await listCompanyMembers(companyId);
    expect(rows.some((r) => r.userId === employeeUserId)).toBe(true);

    await updateMemberAccessGrant({
      companyId,
      actorUserId: adminUserId,
      membershipId: managerMembershipId,
      canManageAccess: false,
    });
  });

  it("gerente não promove usuário a administrador", async () => {
    await prisma.membership.update({
      where: { id: managerMembershipId },
      data: { canManageAccess: true },
    });
    await expect(
      updateMemberRole({
        companyId,
        actorUserId: managerUserId,
        membershipId: employeeMembershipId,
        role: "ADMIN",
      }),
    ).rejects.toThrow(/administradores/i);
    await prisma.membership.update({
      where: { id: managerMembershipId },
      data: { canManageAccess: false },
    });
  });

  it("impede autoalteração de cargo", async () => {
    const adminMembership = await prisma.membership.findFirst({
      where: { companyId, userId: adminUserId, deletedAt: null },
      select: { id: true },
    });
    if (!adminMembership) throw new Error("Membership admin ausente");
    await expect(
      updateMemberRole({
        companyId,
        actorUserId: adminUserId,
        membershipId: adminMembership.id,
        role: "EMPLOYEE",
      }),
    ).rejects.toThrow(/próprio cargo/i);
  });

  it("admin rebaixa segundo administrador sem bloquear o principal", async () => {
    await updateMemberRole({
      companyId,
      actorUserId: adminUserId,
      membershipId: managerMembershipId,
      role: "ADMIN",
    });
    await updateMemberRole({
      companyId,
      actorUserId: adminUserId,
      membershipId: managerMembershipId,
      role: "MANAGER",
    });
    const manager = await prisma.membership.findUnique({ where: { id: managerMembershipId } });
    expect(manager?.role).toBe("MANAGER");
  });

  it("impede colaborador desativar outro membro", async () => {
    await expect(
      deactivateMember({
        companyId,
        actorUserId: employeeUserId,
        membershipId: managerMembershipId,
      }),
    ).rejects.toThrow(/permissão/i);
  });

  it("membership de outra clínica não é alterável", async () => {
    const foreignCompany = await prisma.company.findFirst({
      where: { deletedAt: null, id: { not: companyId } },
      select: { id: true },
    });
    if (!foreignCompany) return;
    const foreignMembership = await prisma.membership.findFirst({
      where: { companyId: foreignCompany.id, deletedAt: null },
      select: { id: true },
    });
    if (!foreignMembership) return;
    await expect(
      updateMemberRole({
        companyId,
        actorUserId: adminUserId,
        membershipId: foreignMembership.id,
        role: "EMPLOYEE",
      }),
    ).rejects.toThrow(/não encontrado/i);
  });
});
