"use server";

import {
  BillingError,
  createCustomerPortalSession,
  startPlanCheckout,
} from "@/modules/billing/billing.service";
import { auth } from "@/shared/lib/auth";
import { hasPermission } from "@/shared/lib/rbac";

export type StartCheckoutResult =
  | { success: true; url: string }
  | { success: false; error: string };

export async function startCheckoutAction(plan: unknown): Promise<StartCheckoutResult> {
  try {
    const session = await auth();
    if (!session?.user?.id || !session.user.companyId || !session.user.role) {
      return { success: false, error: "Faça login para continuar." };
    }

    if (!hasPermission(session.user.role, "settings:manage")) {
      return {
        success: false,
        error: "Você não tem permissão para gerenciar a assinatura da clínica.",
      };
    }

    if (typeof plan !== "string" || plan.trim().length === 0) {
      return { success: false, error: "Informe o plano desejado." };
    }

    const result = await startPlanCheckout({
      companyId: session.user.companyId,
      plan: plan.trim().toUpperCase(),
      userEmail: session.user.email ?? null,
      userId: session.user.id,
    });

    if (result.kind === "upgraded") {
      return { success: true, url: result.redirectUrl };
    }
    return { success: true, url: result.checkoutUrl };
  } catch (error) {
    if (error instanceof BillingError) {
      return { success: false, error: error.message };
    }
    return { success: false, error: "Não foi possível iniciar o checkout." };
  }
}

export type OpenPortalResult =
  | { success: true; url: string }
  | { success: false; error: string };

export async function openCustomerPortalAction(): Promise<OpenPortalResult> {
  try {
    const session = await auth();
    if (!session?.user?.id || !session.user.companyId || !session.user.role) {
      return { success: false, error: "Faça login para continuar." };
    }

    if (!hasPermission(session.user.role, "settings:manage")) {
      return {
        success: false,
        error: "Você não tem permissão para gerenciar a assinatura da clínica.",
      };
    }

    const portal = await createCustomerPortalSession({
      companyId: session.user.companyId,
      userId: session.user.id,
    });

    return { success: true, url: portal.portalUrl };
  } catch (error) {
    if (error instanceof BillingError) {
      return { success: false, error: error.message };
    }
    return {
      success: false,
      error: "Não foi possível abrir o portal de assinatura.",
    };
  }
}
