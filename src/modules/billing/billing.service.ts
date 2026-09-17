import "server-only";

import type { Plan, Prisma } from "@prisma/client";
import {
  PLAN_CATALOG,
  getConfiguredStripePriceId,
  isStripeSellablePlan,
  type CommercialPlan,
} from "@/modules/billing/plan-catalog";
import { getAppBaseUrl, getStripe } from "@/modules/billing/stripe";
import { prisma } from "@/shared/lib/prisma";

export type SellablePlan = "PROFESSIONAL" | "BUSINESS";

export class BillingError extends Error {
  readonly code:
    | "STRIPE_NOT_CONFIGURED"
    | "INVALID_PLAN"
    | "PRICE_MISSING"
    | "COMPANY_NOT_FOUND"
    | "CUSTOMER_MISSING"
    | "CHECKOUT_FAILED"
    | "PORTAL_FAILED"
    | "UPGRADE_FAILED";

  constructor(code: BillingError["code"], message: string) {
    super(message);
    this.name = "BillingError";
    this.code = code;
  }
}

function requireStripe() {
  try {
    return getStripe();
  } catch (error) {
    throw new BillingError(
      "STRIPE_NOT_CONFIGURED",
      error instanceof Error
        ? error.message
        : "Stripe não está configurado. Defina STRIPE_SECRET_KEY no ambiente (modo teste).",
    );
  }
}

function resolveStripePriceId(plan: SellablePlan): string {
  const priceId = getConfiguredStripePriceId(plan);
  if (!priceId) {
    const envVar = PLAN_CATALOG[plan].stripePriceEnvVar;
    throw new BillingError(
      "PRICE_MISSING",
      `Price ID ausente. Configure ${envVar} no ambiente.`,
    );
  }
  return priceId;
}

export function assertSellablePlan(plan: string): SellablePlan {
  const normalized = plan.trim().toUpperCase();
  if (!isStripeSellablePlan(normalized as Plan)) {
    throw new BillingError(
      "INVALID_PLAN",
      "Somente os planos Profissional e Business podem iniciar checkout.",
    );
  }
  return normalized as SellablePlan;
}

async function writeBillingAudit(input: {
  companyId: string;
  userId?: string | null;
  action: string;
  metadata?: Prisma.InputJsonValue;
}) {
  await prisma.auditLog.create({
    data: {
      companyId: input.companyId,
      userId: input.userId ?? null,
      module: "billing",
      action: input.action,
      entity: "Company",
      entityId: input.companyId,
      metadata: input.metadata,
    },
  });
}

/**
 * Garante um Stripe Customer para a clínica.
 * Não altera plan / subscriptionStatus / stripeSubscriptionId.
 */
export async function ensureStripeCustomer(input: {
  companyId: string;
  userEmail?: string | null;
}): Promise<string> {
  const company = await prisma.company.findFirst({
    where: { id: input.companyId, deletedAt: null },
    select: {
      id: true,
      name: true,
      email: true,
      stripeCustomerId: true,
    },
  });

  if (!company) {
    throw new BillingError("COMPANY_NOT_FOUND", "Clínica não encontrada.");
  }

  if (company.stripeCustomerId) {
    return company.stripeCustomerId;
  }

  const stripe = requireStripe();
  const email = company.email?.trim() || input.userEmail?.trim() || undefined;

  const customer = await stripe.customers.create({
    name: company.name,
    email,
    metadata: { companyId: company.id },
  });

  await prisma.company.update({
    where: { id: company.id },
    data: { stripeCustomerId: customer.id },
  });

  return customer.id;
}

export type PlanCheckoutResult =
  | { kind: "checkout"; checkoutUrl: string; sessionId: string }
  | { kind: "upgraded"; redirectUrl: string };

/**
 * Inicia checkout ou upgrade.
 * NÃO atualiza Company.plan no Checkout — isso ocorre só via webhook.
 */
export async function startPlanCheckout(input: {
  companyId: string;
  plan: string;
  userEmail?: string | null;
  userId?: string | null;
}): Promise<PlanCheckoutResult> {
  const plan = assertSellablePlan(input.plan);
  const company = await prisma.company.findFirst({
    where: { id: input.companyId, deletedAt: null },
    select: {
      id: true,
      plan: true,
      stripeSubscriptionId: true,
    },
  });
  if (!company) {
    throw new BillingError("COMPANY_NOT_FOUND", "Clínica não encontrada.");
  }

  if (company.plan === plan) {
    throw new BillingError("INVALID_PLAN", "A clínica já está neste plano.");
  }

  if (company.plan === "BUSINESS" && plan === "PROFESSIONAL") {
    throw new BillingError(
      "INVALID_PLAN",
      "Para reduzir o plano, use Gerenciar assinatura (Customer Portal).",
    );
  }

  if (
    company.stripeSubscriptionId &&
    isStripeSellablePlan(company.plan) &&
    company.plan === "PROFESSIONAL" &&
    plan === "BUSINESS"
  ) {
    await upgradeExistingSubscription({
      companyId: company.id,
      subscriptionId: company.stripeSubscriptionId,
      plan,
      userId: input.userId,
    });
    return {
      kind: "upgraded",
      redirectUrl: `${getAppBaseUrl()}/app/settings?tab=planos&checkout=success`,
    };
  }

  const priceId = resolveStripePriceId(plan);
  const customerId = await ensureStripeCustomer({
    companyId: input.companyId,
    userEmail: input.userEmail,
  });
  const stripe = requireStripe();
  const baseUrl = getAppBaseUrl();

  try {
    const session = await stripe.checkout.sessions.create({
      mode: "subscription",
      customer: customerId,
      client_reference_id: input.companyId,
      line_items: [{ price: priceId, quantity: 1 }],
      success_url: `${baseUrl}/app/settings?tab=planos&checkout=success`,
      cancel_url: `${baseUrl}/app/settings?tab=planos&checkout=cancel`,
      metadata: { companyId: input.companyId, plan },
      subscription_data: {
        metadata: { companyId: input.companyId, plan },
      },
      allow_promotion_codes: true,
    });

    if (!session.url) {
      throw new BillingError(
        "CHECKOUT_FAILED",
        "Não foi possível obter a URL do Checkout Stripe.",
      );
    }

    await writeBillingAudit({
      companyId: input.companyId,
      userId: input.userId,
      action: "checkout_started",
      metadata: { plan, sessionId: session.id },
    });

    return {
      kind: "checkout",
      checkoutUrl: session.url,
      sessionId: session.id,
    };
  } catch (error) {
    if (error instanceof BillingError) throw error;
    throw new BillingError(
      "CHECKOUT_FAILED",
      "Não foi possível iniciar o Checkout. Verifique a configuração do Stripe.",
    );
  }
}

async function upgradeExistingSubscription(input: {
  companyId: string;
  subscriptionId: string;
  plan: SellablePlan;
  userId?: string | null;
}) {
  const stripe = requireStripe();
  const priceId = resolveStripePriceId(input.plan);

  try {
    const subscription = await stripe.subscriptions.retrieve(input.subscriptionId);
    const item = subscription.items.data[0];
    if (!item) {
      throw new BillingError(
        "UPGRADE_FAILED",
        "Assinatura Stripe sem itens para atualizar.",
      );
    }

    await stripe.subscriptions.update(input.subscriptionId, {
      items: [{ id: item.id, price: priceId }],
      metadata: { companyId: input.companyId, plan: input.plan },
      proration_behavior: "create_prorations",
    });

    await writeBillingAudit({
      companyId: input.companyId,
      userId: input.userId,
      action: "subscription_upgrade_requested",
      metadata: { plan: input.plan, subscriptionId: input.subscriptionId },
    });
  } catch (error) {
    if (error instanceof BillingError) throw error;
    throw new BillingError(
      "UPGRADE_FAILED",
      "Não foi possível atualizar a assinatura no Stripe.",
    );
  }
}

/**
 * Abre o Stripe Customer Portal.
 * Não altera plan / status localmente.
 */
export async function createCustomerPortalSession(input: {
  companyId: string;
  userId?: string | null;
}): Promise<{ portalUrl: string }> {
  const company = await prisma.company.findFirst({
    where: { id: input.companyId, deletedAt: null },
    select: { id: true, stripeCustomerId: true },
  });
  if (!company) {
    throw new BillingError("COMPANY_NOT_FOUND", "Clínica não encontrada.");
  }
  if (!company.stripeCustomerId) {
    throw new BillingError(
      "CUSTOMER_MISSING",
      "Nenhum Customer Stripe vinculado. Assine um plano pago antes de gerenciar a assinatura.",
    );
  }

  const stripe = requireStripe();
  const baseUrl = getAppBaseUrl();

  try {
    const session = await stripe.billingPortal.sessions.create({
      customer: company.stripeCustomerId,
      return_url: `${baseUrl}/app/settings?tab=planos`,
    });

    await writeBillingAudit({
      companyId: input.companyId,
      userId: input.userId,
      action: "portal_opened",
      metadata: { customerId: company.stripeCustomerId },
    });

    return { portalUrl: session.url };
  } catch (error) {
    if (error instanceof BillingError) throw error;
    throw new BillingError(
      "PORTAL_FAILED",
      "Não foi possível abrir o Customer Portal do Stripe.",
    );
  }
}

export function listUiPlans(): Array<{
  code: CommercialPlan;
  label: string;
  stripeCheckout: boolean;
  patientLimit: number | null;
}> {
  return (Object.keys(PLAN_CATALOG) as CommercialPlan[]).map((code) => ({
    code,
    label: PLAN_CATALOG[code].label,
    stripeCheckout: PLAN_CATALOG[code].stripeCheckout,
    patientLimit: PLAN_CATALOG[code].patientLimit,
  }));
}
