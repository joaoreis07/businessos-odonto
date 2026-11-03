import type { Role } from "@prisma/client";

export type MembershipAdminContext = {
  actorUserId: string;
  actorRole: Role;
  actorCanManageAccess: boolean;
  targetUserId: string;
  targetRole: Role;
  targetCanManageAccess: boolean;
  adminCountInCompany: number;
};

/** Administrador principal ou líder com grant explícito. */
export function canAdministerMembers(role: Role, canManageAccess: boolean): boolean {
  if (role === "ADMIN") return true;
  return role === "MANAGER" && canManageAccess;
}

export function roleLabel(role: Role): string {
  if (role === "ADMIN") return "Administrador";
  if (role === "MANAGER") return "Gerente";
  return "Colaborador";
}

export function assertCanViewMembersAdmin(role: Role, canManageAccess: boolean): void {
  if (!canAdministerMembers(role, canManageAccess)) {
    throw new Error("Você não tem permissão para administrar usuários");
  }
}

export function validateRoleChange(ctx: MembershipAdminContext, nextRole: Role): void {
  assertCanViewMembersAdmin(ctx.actorRole, ctx.actorCanManageAccess);

  if (ctx.targetUserId === ctx.actorUserId) {
    throw new Error("Você não pode alterar o próprio cargo");
  }

  if (ctx.targetRole === "ADMIN" && nextRole !== "ADMIN" && ctx.adminCountInCompany <= 1) {
    throw new Error("Não é possível remover o último administrador da clínica");
  }

  if (nextRole === "ADMIN" && ctx.actorRole !== "ADMIN") {
    throw new Error("Somente administradores podem conceder cargo de administrador");
  }

  if (ctx.targetRole === "ADMIN" && ctx.actorRole !== "ADMIN") {
    throw new Error("Somente administradores podem alterar outro administrador");
  }
}

export function validateAccessGrantChange(
  ctx: MembershipAdminContext,
  nextGrant: boolean,
): void {
  assertCanViewMembersAdmin(ctx.actorRole, ctx.actorCanManageAccess);

  if (ctx.targetUserId === ctx.actorUserId && nextGrant && ctx.actorRole !== "ADMIN") {
    throw new Error("Você não pode autorizar a própria administração de acessos");
  }

  if (nextGrant && ctx.actorRole !== "ADMIN") {
    throw new Error("Somente administradores podem autorizar líderes");
  }

  if (ctx.targetRole === "ADMIN") {
    throw new Error("Administradores já possuem acesso total");
  }
}

export function validateMembershipDeactivate(ctx: MembershipAdminContext): void {
  assertCanViewMembersAdmin(ctx.actorRole, ctx.actorCanManageAccess);

  if (ctx.targetUserId === ctx.actorUserId) {
    throw new Error("Você não pode desativar o próprio acesso");
  }

  if (ctx.targetRole === "ADMIN" && ctx.adminCountInCompany <= 1) {
    throw new Error("Não é possível desativar o último administrador");
  }

  if (ctx.targetRole === "ADMIN" && ctx.actorRole !== "ADMIN") {
    throw new Error("Somente administradores podem desativar outro administrador");
  }
}
