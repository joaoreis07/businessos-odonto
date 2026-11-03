import { describe, expect, it } from "vitest";
import {
  canAdministerMembers,
  validateAccessGrantChange,
  validateMembershipDeactivate,
  validateRoleChange,
  type MembershipAdminContext,
} from "./membership-admin";

function ctx(partial: Partial<MembershipAdminContext>): MembershipAdminContext {
  return {
    actorUserId: "actor",
    actorRole: "ADMIN",
    actorCanManageAccess: false,
    targetUserId: "target",
    targetRole: "EMPLOYEE",
    targetCanManageAccess: false,
    adminCountInCompany: 2,
    ...partial,
  };
}

describe("membership-admin", () => {
  it("canAdministerMembers — admin ou gerente autorizado", () => {
    expect(canAdministerMembers("ADMIN", false)).toBe(true);
    expect(canAdministerMembers("MANAGER", true)).toBe(true);
    expect(canAdministerMembers("MANAGER", false)).toBe(false);
    expect(canAdministerMembers("EMPLOYEE", false)).toBe(false);
  });

  it("impede autoelevação de cargo", () => {
    expect(() =>
      validateRoleChange(ctx({ actorUserId: "same", targetUserId: "same" }), "MANAGER"),
    ).toThrow(/próprio cargo/);
  });

  it("impede remover último admin", () => {
    expect(() =>
      validateRoleChange(
        ctx({ targetRole: "ADMIN", adminCountInCompany: 1 }),
        "MANAGER",
      ),
    ).toThrow(/último administrador/);
  });

  it("gerente não concede admin", () => {
    expect(() =>
      validateRoleChange(ctx({ actorRole: "MANAGER", actorCanManageAccess: true }), "ADMIN"),
    ).toThrow(/Somente administradores/);
  });

  it("líder não se autoriza", () => {
    expect(() =>
      validateAccessGrantChange(
        ctx({ actorRole: "MANAGER", actorCanManageAccess: true, targetUserId: "actor", actorUserId: "actor" }),
        true,
      ),
    ).toThrow(/própria administração/);
  });

  it("desativação do último admin bloqueada", () => {
    expect(() =>
      validateMembershipDeactivate(ctx({ targetRole: "ADMIN", adminCountInCompany: 1 })),
    ).toThrow(/último administrador/);
  });
});
