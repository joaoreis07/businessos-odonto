import type { Prisma, Role } from "@prisma/client";
import { revalidatePath } from "next/cache";
import { prisma } from "@/shared/lib/prisma";
import { assertTenantId } from "@/shared/lib/tenant";
import {
  canAdministerMembers,
  roleLabel,
  validateAccessGrantChange,
  validateMembershipDeactivate,
  validateRoleChange,
  type MembershipAdminContext,
} from "@/shared/lib/membership-admin";

export type MemberRowDTO = {
  membershipId: string;
  userId: string;
  name: string | null;
  email: string;
  role: Role;
  roleLabel: string;
  canManageAccess: boolean;
  active: boolean;
  createdAt: string;
  lastSessionAt: string | null;
};

async function adminCount(companyId: string): Promise<number> {
  return prisma.membership.count({
    where: { companyId, deletedAt: null, role: "ADMIN" },
  });
}

async function actorMembership(companyId: string, userId: string) {
  return prisma.membership.findFirst({
    where: { companyId, userId, deletedAt: null },
    select: { role: true, canManageAccess: true },
  });
}

async function auditMember(
  companyId: string,
  userId: string,
  action: string,
  entityId: string,
  metadata?: Prisma.InputJsonValue,
) {
  await prisma.auditLog.create({
    data: {
      companyId,
      userId,
      module: "settings",
      action,
      entity: "Membership",
      entityId,
      metadata: metadata ?? undefined,
    },
  });
}

export async function listCompanyMembers(companyId: string): Promise<MemberRowDTO[]> {
  assertTenantId(companyId);
  const rows = await prisma.membership.findMany({
    where: { companyId, deletedAt: null },
    include: {
      user: {
        select: {
          id: true,
          name: true,
          email: true,
          sessions: { orderBy: { expires: "desc" }, take: 1, select: { expires: true } },
        },
      },
    },
    orderBy: [{ role: "asc" }, { createdAt: "asc" }],
  });

  return rows.map((row) => ({
    membershipId: row.id,
    userId: row.userId,
    name: row.user.name,
    email: row.user.email,
    role: row.role,
    roleLabel: roleLabel(row.role),
    canManageAccess: row.canManageAccess,
    active: true,
    createdAt: row.createdAt.toISOString(),
    lastSessionAt: row.user.sessions[0]?.expires.toISOString() ?? null,
  }));
}

export async function updateMemberRole(input: {
  companyId: string;
  actorUserId: string;
  membershipId: string;
  role: Role;
}) {
  assertTenantId(input.companyId);
  const target = await prisma.membership.findFirst({
    where: { id: input.membershipId, companyId: input.companyId, deletedAt: null },
  });
  if (!target) throw new Error("Membro não encontrado");

  const actor = await actorMembership(input.companyId, input.actorUserId);
  if (!actor) throw new Error("Membership inválida");

  const ctx: MembershipAdminContext = {
    actorUserId: input.actorUserId,
    actorRole: actor.role,
    actorCanManageAccess: actor.canManageAccess,
    targetUserId: target.userId,
    targetRole: target.role,
    targetCanManageAccess: target.canManageAccess,
    adminCountInCompany: await adminCount(input.companyId),
  };
  validateRoleChange(ctx, input.role);

  await prisma.membership.update({
    where: { id: target.id },
    data: { role: input.role },
  });
  await auditMember(input.companyId, input.actorUserId, "member_role_change", target.id, {
    from: target.role,
    to: input.role,
    targetUserId: target.userId,
  });
  revalidatePath("/app/settings");
}

export async function updateMemberAccessGrant(input: {
  companyId: string;
  actorUserId: string;
  membershipId: string;
  canManageAccess: boolean;
}) {
  assertTenantId(input.companyId);
  const target = await prisma.membership.findFirst({
    where: { id: input.membershipId, companyId: input.companyId, deletedAt: null },
  });
  if (!target) throw new Error("Membro não encontrado");

  const actor = await actorMembership(input.companyId, input.actorUserId);
  if (!actor) throw new Error("Membership inválida");

  const ctx: MembershipAdminContext = {
    actorUserId: input.actorUserId,
    actorRole: actor.role,
    actorCanManageAccess: actor.canManageAccess,
    targetUserId: target.userId,
    targetRole: target.role,
    targetCanManageAccess: target.canManageAccess,
    adminCountInCompany: await adminCount(input.companyId),
  };
  validateAccessGrantChange(ctx, input.canManageAccess);

  await prisma.membership.update({
    where: { id: target.id },
    data: { canManageAccess: input.canManageAccess },
  });
  await auditMember(input.companyId, input.actorUserId, "member_access_grant", target.id, {
    canManageAccess: input.canManageAccess,
    targetUserId: target.userId,
  });
  revalidatePath("/app/settings");
}

export async function deactivateMember(input: {
  companyId: string;
  actorUserId: string;
  membershipId: string;
}) {
  assertTenantId(input.companyId);
  const target = await prisma.membership.findFirst({
    where: { id: input.membershipId, companyId: input.companyId, deletedAt: null },
  });
  if (!target) throw new Error("Membro não encontrado");

  const actor = await actorMembership(input.companyId, input.actorUserId);
  if (!actor) throw new Error("Membership inválida");

  const ctx: MembershipAdminContext = {
    actorUserId: input.actorUserId,
    actorRole: actor.role,
    actorCanManageAccess: actor.canManageAccess,
    targetUserId: target.userId,
    targetRole: target.role,
    targetCanManageAccess: target.canManageAccess,
    adminCountInCompany: await adminCount(input.companyId),
  };
  validateMembershipDeactivate(ctx);

  await prisma.membership.update({
    where: { id: target.id },
    data: { deletedAt: new Date() },
  });
  await auditMember(input.companyId, input.actorUserId, "member_deactivate", target.id, {
    targetUserId: target.userId,
  });
  revalidatePath("/app/settings");
}

export async function addExistingUserByEmail(input: {
  companyId: string;
  actorUserId: string;
  email: string;
  role: Role;
}) {
  assertTenantId(input.companyId);
  const actor = await actorMembership(input.companyId, input.actorUserId);
  if (!actor || !canAdministerMembers(actor.role, actor.canManageAccess)) {
    throw new Error("Você não tem permissão para administrar usuários");
  }
  if (input.role === "ADMIN" && actor.role !== "ADMIN") {
    throw new Error("Somente administradores podem conceder cargo de administrador");
  }

  const email = input.email.trim().toLowerCase();
  const user = await prisma.user.findFirst({
    where: { email, deletedAt: null },
    select: { id: true },
  });
  if (!user) {
    throw new Error(
      "Usuário não encontrado. Convite por e-mail ainda não está disponível; o colaborador precisa possuir cadastro.",
    );
  }

  const existing = await prisma.membership.findFirst({
    where: { companyId: input.companyId, userId: user.id },
  });
  if (existing && !existing.deletedAt) {
    throw new Error("Este usuário já faz parte da clínica");
  }

  if (existing?.deletedAt) {
    await prisma.membership.update({
      where: { id: existing.id },
      data: { deletedAt: null, role: input.role, canManageAccess: false },
    });
    await auditMember(input.companyId, input.actorUserId, "member_reactivate", existing.id, {
      email,
      role: input.role,
    });
    revalidatePath("/app/settings");
    return;
  }

  const created = await prisma.membership.create({
    data: {
      companyId: input.companyId,
      userId: user.id,
      role: input.role,
      canManageAccess: false,
    },
  });
  await auditMember(input.companyId, input.actorUserId, "member_add", created.id, {
    email,
    role: input.role,
  });
  revalidatePath("/app/settings");
}

export async function getActorCanAdministerMembers(
  companyId: string,
  userId: string,
): Promise<boolean> {
  const row = await actorMembership(companyId, userId);
  if (!row) return false;
  return canAdministerMembers(row.role, row.canManageAccess);
}
