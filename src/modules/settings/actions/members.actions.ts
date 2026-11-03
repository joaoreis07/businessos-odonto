"use server";

import { ZodError, z } from "zod";
import { rethrowIfNextControlFlow } from "@/shared/lib/session";
import { requirePermission } from "@/shared/lib/session";
import {
  addMemberSchema,
  memberGrantSchema,
  memberRoleSchema,
} from "../schemas/settings.schemas";
import {
  addExistingUserByEmail,
  deactivateMember,
  listCompanyMembers,
  updateMemberAccessGrant,
  updateMemberRole,
} from "../services/members.service";
import { getActorCanAdministerMembers } from "../services/members.service";

export type MembersActionResult<T = undefined> =
  | { success: true; data: T; message?: string }
  | { success: false; error: string };

function zodMessage(error: ZodError): string {
  return error.issues[0]?.message ?? "Dados inválidos";
}

async function requireMembersAdmin() {
  const user = await requirePermission("settings:view");
  const ok = await getActorCanAdministerMembers(user.companyId, user.id);
  if (!ok) {
    throw new Error("Você não tem permissão para administrar usuários");
  }
  return user;
}

export async function listCompanyMembersAction(): Promise<
  MembersActionResult<Awaited<ReturnType<typeof listCompanyMembers>>>
> {
  try {
    const user = await requireMembersAdmin();
    const data = await listCompanyMembers(user.companyId);
    return { success: true, data };
  } catch (error) {
    rethrowIfNextControlFlow(error);
    if (error instanceof ZodError) return { success: false, error: zodMessage(error) };
    return {
      success: false,
      error: error instanceof Error ? error.message : "Não foi possível listar usuários",
    };
  }
}

export async function updateMemberRoleAction(input: unknown): Promise<MembersActionResult> {
  try {
    const user = await requireMembersAdmin();
    const body = memberRoleSchema.parse(input);
    await updateMemberRole({
      companyId: user.companyId,
      actorUserId: user.id,
      membershipId: body.membershipId,
      role: body.role,
    });
    return { success: true, data: undefined, message: "Cargo atualizado" };
  } catch (error) {
    rethrowIfNextControlFlow(error);
    if (error instanceof ZodError) return { success: false, error: zodMessage(error) };
    return {
      success: false,
      error: error instanceof Error ? error.message : "Não foi possível alterar o cargo",
    };
  }
}

export async function updateMemberGrantAction(input: unknown): Promise<MembersActionResult> {
  try {
    const user = await requireMembersAdmin();
    const body = memberGrantSchema.parse(input);
    await updateMemberAccessGrant({
      companyId: user.companyId,
      actorUserId: user.id,
      membershipId: body.membershipId,
      canManageAccess: body.canManageAccess,
    });
    return { success: true, data: undefined, message: "Autorização atualizada" };
  } catch (error) {
    rethrowIfNextControlFlow(error);
    if (error instanceof ZodError) return { success: false, error: zodMessage(error) };
    return {
      success: false,
      error: error instanceof Error ? error.message : "Não foi possível atualizar a autorização",
    };
  }
}

export async function deactivateMemberAction(input: unknown): Promise<MembersActionResult> {
  try {
    const user = await requireMembersAdmin();
    const membershipId = z.object({ membershipId: z.string().cuid() }).parse(input).membershipId;
    await deactivateMember({
      companyId: user.companyId,
      actorUserId: user.id,
      membershipId,
    });
    return { success: true, data: undefined, message: "Acesso desativado" };
  } catch (error) {
    rethrowIfNextControlFlow(error);
    if (error instanceof ZodError) return { success: false, error: zodMessage(error) };
    return {
      success: false,
      error: error instanceof Error ? error.message : "Não foi possível desativar o usuário",
    };
  }
}

export async function addMemberByEmailAction(input: unknown): Promise<MembersActionResult> {
  try {
    const user = await requireMembersAdmin();
    const body = addMemberSchema.parse(input);
    await addExistingUserByEmail({
      companyId: user.companyId,
      actorUserId: user.id,
      email: body.email,
      role: body.role,
    });
    return { success: true, data: undefined, message: "Usuário vinculado à clínica" };
  } catch (error) {
    rethrowIfNextControlFlow(error);
    if (error instanceof ZodError) return { success: false, error: zodMessage(error) };
    return {
      success: false,
      error: error instanceof Error ? error.message : "Não foi possível adicionar o usuário",
    };
  }
}
