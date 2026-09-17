import type { Plan, SubscriptionStatus } from "@prisma/client";

/**
 * Planos comerciais oficiais do BusinessOS Odonto.
 * ENTERPRISE permanece no enum Prisma como legado — fora deste catálogo.
 */
export const COMMERCIAL_PLANS = ["STARTER", "PROFESSIONAL", "BUSINESS"] as const;

export type CommercialPlan = (typeof COMMERCIAL_PLANS)[number];

export type PlanCatalogEntry = {
  code: CommercialPlan;
  /** Nome comercial exibido na UI */
  label: string;
  /** Pode ser assinado via Stripe Checkout */
  stripeCheckout: boolean;
  /** Limite de pacientes; null = sem teto definido */
  patientLimit: number | null;
  /** Env var do Stripe Price ID (apenas planos pagos) */
  stripePriceEnvVar?: "STRIPE_PRICE_PROFESSIONAL" | "STRIPE_PRICE_BUSINESS";
};

export const PLAN_CATALOG: Record<CommercialPlan, PlanCatalogEntry> = {
  STARTER: {
    code: "STARTER",
    label: "Grátis",
    stripeCheckout: false,
    patientLimit: 100,
  },
  PROFESSIONAL: {
    code: "PROFESSIONAL",
    label: "Profissional",
    stripeCheckout: true,
    patientLimit: null,
    stripePriceEnvVar: "STRIPE_PRICE_PROFESSIONAL",
  },
  BUSINESS: {
    code: "BUSINESS",
    label: "Business",
    stripeCheckout: true,
    patientLimit: null,
    stripePriceEnvVar: "STRIPE_PRICE_BUSINESS",
  },
};

export function isCommercialPlan(plan: Plan): plan is CommercialPlan {
  return (COMMERCIAL_PLANS as readonly string[]).includes(plan);
}

export function getCommercialPlanLabel(plan: Plan): string {
  if (isCommercialPlan(plan)) return PLAN_CATALOG[plan].label;
  return plan;
}

export function listCommercialPlans(): PlanCatalogEntry[] {
  return COMMERCIAL_PLANS.map((code) => PLAN_CATALOG[code]);
}

export function isStripeSellablePlan(plan: Plan): plan is "PROFESSIONAL" | "BUSINESS" {
  return plan === "PROFESSIONAL" || plan === "BUSINESS";
}

/** Resolve Price ID configurado no ambiente para um plano vendável. */
export function getConfiguredStripePriceId(
  plan: "PROFESSIONAL" | "BUSINESS",
): string | null {
  const envVar = PLAN_CATALOG[plan].stripePriceEnvVar;
  if (!envVar) return null;
  const value = process.env[envVar]?.trim();
  return value || null;
}

/**
 * Price ID → plano comercial.
 * Retorna null se o Price não estiver mapeado (não inventar plano).
 */
export function resolvePlanFromStripePriceId(
  priceId: string,
): "PROFESSIONAL" | "BUSINESS" | null {
  const normalized = priceId.trim();
  if (!normalized) return null;
  const professional = process.env.STRIPE_PRICE_PROFESSIONAL?.trim();
  const business = process.env.STRIPE_PRICE_BUSINESS?.trim();
  if (professional && normalized === professional) return "PROFESSIONAL";
  if (business && normalized === business) return "BUSINESS";
  return null;
}

export function mapStripeSubscriptionStatus(status: string): SubscriptionStatus {
  switch (status) {
    case "trialing":
      return "TRIALING";
    case "active":
      return "ACTIVE";
    case "past_due":
    case "unpaid":
      return "PAST_DUE";
    case "canceled":
    case "incomplete_expired":
      return "CANCELED";
    case "incomplete":
    case "paused":
      return "INCOMPLETE";
    default:
      return "INCOMPLETE";
  }
}

export const SUBSCRIPTION_STATUS_LABELS: Record<SubscriptionStatus, string> = {
  TRIALING: "Em período de avaliação",
  ACTIVE: "Ativa",
  PAST_DUE: "Pagamento pendente",
  CANCELED: "Cancelada",
  INCOMPLETE: "Incompleta",
};
