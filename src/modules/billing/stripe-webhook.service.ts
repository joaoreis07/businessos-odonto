import "server-only";

import type { Plan, Prisma, SubscriptionStatus } from "@prisma/client";
import type Stripe from "stripe";
import {
  mapStripeSubscriptionStatus,
  resolvePlanFromStripePriceId,
} from "@/modules/billing/plan-catalog";
import { getStripe } from "@/modules/billing/stripe";
import { prisma } from "@/shared/lib/prisma";

function asCustomerId(
  value: string | Stripe.Customer | Stripe.DeletedCustomer | null,
): string | null {
  if (!value) return null;
  if (typeof value === "string") return value;
  if ("deleted" in value && value.deleted) return null;
  return value.id;
}

function asSubscriptionId(
  value: string | Stripe.Subscription | null | undefined,
): string | null {
  if (!value) return null;
  return typeof value === "string" ? value : value.id;
}

function priceIdFromSubscription(subscription: Stripe.Subscription): string | null {
  const price = subscription.items.data[0]?.price;
  if (!price) return null;
  return typeof price === "string" ? price : price.id;
}

async function writeBillingAudit(input: {
  companyId: string;
  action: string;
  metadata?: Prisma.InputJsonValue;
}) {
  await prisma.auditLog.create({
    data: {
      companyId: input.companyId,
      module: "billing",
      action: input.action,
      entity: "Company",
      entityId: input.companyId,
      metadata: input.metadata,
    },
  });
}

async function writeSystemError(input: {
  companyId?: string | null;
  message: string;
}) {
  await prisma.systemLog.create({
    data: {
      companyId: input.companyId ?? null,
      level: "ERROR",
      module: "billing",
      message: input.message,
    },
  });
}

/**
 * Resolve a Company de forma segura (sem confiar em e-mail).
 * Prioridade: metadata.companyId → Customer ID → Subscription ID.
 */
export async function resolveCompanyIdFromStripe(input: {
  metadataCompanyId?: string | null;
  clientReferenceId?: string | null;
  stripeCustomerId?: string | null;
  stripeSubscriptionId?: string | null;
}): Promise<string | null> {
  const fromMeta = input.metadataCompanyId?.trim() || input.clientReferenceId?.trim();
  if (fromMeta) {
    const byId = await prisma.company.findFirst({
      where: { id: fromMeta, deletedAt: null },
      select: { id: true },
    });
    if (byId) return byId.id;
  }

  if (input.stripeCustomerId) {
    const byCustomer = await prisma.company.findFirst({
      where: { stripeCustomerId: input.stripeCustomerId, deletedAt: null },
      select: { id: true },
    });
    if (byCustomer) return byCustomer.id;
  }

  if (input.stripeSubscriptionId) {
    const bySubscription = await prisma.company.findFirst({
      where: { stripeSubscriptionId: input.stripeSubscriptionId, deletedAt: null },
      select: { id: true },
    });
    if (bySubscription) return bySubscription.id;
  }

  return null;
}

async function syncCompanySubscription(input: {
  companyId: string;
  plan?: Plan | null;
  subscriptionStatus: SubscriptionStatus;
  stripeCustomerId?: string | null;
  stripeSubscriptionId?: string | null;
  clearSubscriptionId?: boolean;
  auditAction: string;
  metadata?: Record<string, unknown>;
}) {
  const current = await prisma.company.findFirst({
    where: { id: input.companyId, deletedAt: null },
    select: {
      plan: true,
      subscriptionStatus: true,
    },
  });
  if (!current) return;

  await prisma.company.update({
    where: { id: input.companyId },
    data: {
      ...(input.plan ? { plan: input.plan } : {}),
      subscriptionStatus: input.subscriptionStatus,
      ...(input.stripeCustomerId ? { stripeCustomerId: input.stripeCustomerId } : {}),
      ...(input.clearSubscriptionId
        ? { stripeSubscriptionId: null }
        : input.stripeSubscriptionId
          ? { stripeSubscriptionId: input.stripeSubscriptionId }
          : {}),
    },
  });

  await writeBillingAudit({
    companyId: input.companyId,
    action: input.auditAction,
    metadata: {
      previousPlan: current.plan,
      previousStatus: current.subscriptionStatus,
      nextPlan: input.plan ?? current.plan,
      nextStatus: input.subscriptionStatus,
      ...(input.metadata ?? {}),
    },
  });
}

async function applySubscriptionSnapshot(
  subscription: Stripe.Subscription,
  auditAction: string,
) {
  const companyId = await resolveCompanyIdFromStripe({
    metadataCompanyId: subscription.metadata?.companyId,
    stripeCustomerId: asCustomerId(subscription.customer),
    stripeSubscriptionId: subscription.id,
  });

  if (!companyId) {
    await writeSystemError({
      message: `subscription ${subscription.id} sem Company resolvida`,
    });
    return;
  }

  const priceId = priceIdFromSubscription(subscription);
  const mappedPlan = priceId ? resolvePlanFromStripePriceId(priceId) : null;
  const status = mapStripeSubscriptionStatus(subscription.status);

  if (priceId && !mappedPlan) {
    await writeSystemError({
      companyId,
      message: `Price ID não reconhecido (${priceId}) na subscription ${subscription.id}; plan não alterado`,
    });
    await syncCompanySubscription({
      companyId,
      plan: null,
      subscriptionStatus: status,
      stripeCustomerId: asCustomerId(subscription.customer),
      stripeSubscriptionId: subscription.id,
      auditAction: `${auditAction}_status_only`,
      metadata: { priceId, stripeStatus: subscription.status },
    });
    return;
  }

  await syncCompanySubscription({
    companyId,
    plan: mappedPlan,
    subscriptionStatus: status,
    stripeCustomerId: asCustomerId(subscription.customer),
    stripeSubscriptionId: subscription.id,
    auditAction,
    metadata: { priceId, stripeStatus: subscription.status },
  });
}

async function handleCheckoutSessionCompleted(session: Stripe.Checkout.Session) {
  const companyId = await resolveCompanyIdFromStripe({
    metadataCompanyId: session.metadata?.companyId,
    clientReferenceId: session.client_reference_id,
    stripeCustomerId: asCustomerId(session.customer),
    stripeSubscriptionId: asSubscriptionId(session.subscription),
  });

  if (!companyId) {
    await writeSystemError({
      message: `checkout.session.completed sem Company resolvida (session=${session.id})`,
    });
    return;
  }

  const customerId = asCustomerId(session.customer);
  const subscriptionId = asSubscriptionId(session.subscription);

  await prisma.company.update({
    where: { id: companyId },
    data: {
      ...(customerId ? { stripeCustomerId: customerId } : {}),
      ...(subscriptionId ? { stripeSubscriptionId: subscriptionId } : {}),
    },
  });

  await writeBillingAudit({
    companyId,
    action: "checkout_session_completed",
    metadata: {
      sessionId: session.id,
      customerId,
      subscriptionId,
      planMeta: session.metadata?.plan ?? null,
    },
  });

  if (subscriptionId) {
    const subscription = await getStripe().subscriptions.retrieve(subscriptionId);
    await applySubscriptionSnapshot(subscription, "checkout_session_completed_sync");
  }
}

async function handleSubscriptionDeleted(subscription: Stripe.Subscription) {
  const companyId = await resolveCompanyIdFromStripe({
    metadataCompanyId: subscription.metadata?.companyId,
    stripeCustomerId: asCustomerId(subscription.customer),
    stripeSubscriptionId: subscription.id,
  });

  if (!companyId) {
    await writeSystemError({
      message: `customer.subscription.deleted sem Company (subscription=${subscription.id})`,
    });
    return;
  }

  await syncCompanySubscription({
    companyId,
    plan: "STARTER",
    subscriptionStatus: "CANCELED",
    stripeCustomerId: asCustomerId(subscription.customer),
    clearSubscriptionId: true,
    auditAction: "subscription_deleted",
    metadata: { subscriptionId: subscription.id },
  });
}

async function handleInvoiceEvent(invoice: Stripe.Invoice, auditAction: string) {
  const customerId = asCustomerId(invoice.customer);
  const parentSub = invoice.parent?.subscription_details?.subscription;
  const subscriptionId =
    asSubscriptionId(parentSub) ??
    asSubscriptionId(
      (invoice as Stripe.Invoice & { subscription?: string | Stripe.Subscription | null })
        .subscription,
    );

  const companyId = await resolveCompanyIdFromStripe({
    metadataCompanyId: invoice.metadata?.companyId,
    stripeCustomerId: customerId,
    stripeSubscriptionId: subscriptionId,
  });

  if (!companyId) {
    await writeSystemError({
      message: `${auditAction} sem Company (invoice=${invoice.id})`,
    });
    return;
  }

  if (subscriptionId) {
    const subscription = await getStripe().subscriptions.retrieve(subscriptionId);
    await applySubscriptionSnapshot(subscription, auditAction);
    return;
  }

  await writeBillingAudit({
    companyId,
    action: auditAction,
    metadata: {
      invoiceId: invoice.id,
      customerId,
      amountPaid: invoice.amount_paid,
      currency: invoice.currency,
    },
  });
}

/**
 * Processa um evento Stripe já validado.
 * Idempotente via StripeEvent.eventId.
 */
export async function processStripeEvent(event: Stripe.Event): Promise<{
  duplicate: boolean;
}> {
  try {
    await prisma.stripeEvent.create({
      data: {
        eventId: event.id,
        type: event.type,
      },
    });
  } catch (error) {
    if (
      typeof error === "object" &&
      error !== null &&
      "code" in error &&
      (error as { code?: string }).code === "P2002"
    ) {
      return { duplicate: true };
    }
    throw error;
  }

  try {
    switch (event.type) {
      case "checkout.session.completed":
        await handleCheckoutSessionCompleted(
          event.data.object as Stripe.Checkout.Session,
        );
        break;
      case "customer.subscription.created":
        await applySubscriptionSnapshot(
          event.data.object as Stripe.Subscription,
          "subscription_created",
        );
        break;
      case "customer.subscription.updated":
        await applySubscriptionSnapshot(
          event.data.object as Stripe.Subscription,
          "subscription_updated",
        );
        break;
      case "customer.subscription.deleted":
        await handleSubscriptionDeleted(event.data.object as Stripe.Subscription);
        break;
      case "invoice.paid":
        await handleInvoiceEvent(event.data.object as Stripe.Invoice, "invoice_paid");
        break;
      case "invoice.payment_failed":
        await handleInvoiceEvent(
          event.data.object as Stripe.Invoice,
          "invoice_payment_failed",
        );
        break;
      default:
        break;
    }

    await prisma.stripeEvent.update({
      where: { eventId: event.id },
      data: { processedAt: new Date() },
    });
  } catch (error) {
    await prisma.stripeEvent
      .delete({ where: { eventId: event.id } })
      .catch(() => undefined);
    throw error;
  }

  return { duplicate: false };
}

export function constructStripeWebhookEvent(
  rawBody: string | Buffer,
  signature: string,
): Stripe.Event {
  const secret = process.env.STRIPE_WEBHOOK_SECRET?.trim();
  if (!secret) {
    throw new Error("STRIPE_WEBHOOK_SECRET não configurado.");
  }
  return getStripe().webhooks.constructEvent(rawBody, signature, secret);
}
