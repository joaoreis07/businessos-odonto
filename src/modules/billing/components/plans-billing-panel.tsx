"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import type { Plan, SubscriptionStatus } from "@prisma/client";
import {
  openCustomerPortalAction,
  startCheckoutAction,
} from "@/modules/billing/actions/billing.actions";
import {
  SUBSCRIPTION_STATUS_LABELS,
  listCommercialPlans,
} from "@/modules/billing/plan-catalog";
import { STARTER_PATIENT_LIMIT } from "@/modules/billing/plan-limits";
import { Button } from "@/shared/components/ui/button";
import { cn } from "@/shared/lib/utils";

const PLANS = listCommercialPlans();

function checkoutBanner(checkout?: string | null) {
  if (checkout === "success") {
    return {
      tone: "success" as const,
      text: "Pagamento recebido. Sua assinatura está sendo sincronizada.",
    };
  }
  if (checkout === "cancel") {
    return {
      tone: "muted" as const,
      text: "Checkout cancelado. Nenhuma alteração foi feita na sua assinatura.",
    };
  }
  return null;
}

function ctaLabel(current: Plan, target: "PROFESSIONAL" | "BUSINESS") {
  if (current === target) return null;
  if (current === "STARTER") {
    return target === "PROFESSIONAL" ? "Assinar Profissional" : "Assinar Business";
  }
  if (current === "PROFESSIONAL" && target === "BUSINESS") {
    return "Fazer upgrade para Business";
  }
  // BUSINESS → PROFESSIONAL: apenas via Customer Portal
  return null;
}

export function PlansBillingPanel({
  plan,
  subscriptionStatus,
  hasStripeCustomer,
  canManage,
  checkout,
}: {
  plan: Plan;
  subscriptionStatus: SubscriptionStatus;
  hasStripeCustomer: boolean;
  canManage: boolean;
  checkout?: string | null;
}) {
  const router = useRouter();
  const [pendingPlan, setPendingPlan] = useState<"PROFESSIONAL" | "BUSINESS" | null>(null);
  const [portalPending, setPortalPending] = useState(false);
  const [isPending, startTransition] = useTransition();
  const banner = checkoutBanner(checkout);
  const busy = isPending || portalPending;

  function startCheckout(target: "PROFESSIONAL" | "BUSINESS") {
    if (!canManage || busy) return;
    setPendingPlan(target);
    startTransition(async () => {
      const result = await startCheckoutAction(target);
      if (!result.success) {
        toast.error(result.error);
        setPendingPlan(null);
        return;
      }
      window.location.assign(result.url);
    });
  }

  function openPortal() {
    if (!canManage || busy) return;
    setPortalPending(true);
    startTransition(async () => {
      const result = await openCustomerPortalAction();
      if (!result.success) {
        toast.error(result.error);
        setPortalPending(false);
        return;
      }
      window.location.assign(result.url);
    });
  }

  return (
    <div className="space-y-3">
      {banner ? (
        <div
          className={cn(
            "rounded-lg border px-3 py-2.5 text-sm",
            banner.tone === "success"
              ? "border-emerald-500/30 bg-emerald-500/10 text-foreground"
              : "border-border bg-muted/40 text-muted-foreground",
          )}
        >
          <span>{banner.text}</span>
          {checkout ? (
            <button
              type="button"
              className="ml-2 text-xs underline underline-offset-2"
              onClick={() => router.replace("/app/settings?tab=planos")}
            >
              Dispensar
            </button>
          ) : null}
        </div>
      ) : null}

      <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-border bg-muted/30 px-3 py-2.5">
        <div className="min-w-0">
          <p className="text-xs uppercase tracking-[0.08em] text-muted-foreground">
            Status da assinatura
          </p>
          <p className="text-sm font-medium text-foreground">
            {SUBSCRIPTION_STATUS_LABELS[subscriptionStatus]}
          </p>
        </div>
        {canManage && hasStripeCustomer ? (
          <Button
            type="button"
            variant="outline"
            size="sm"
            className="min-h-10 sm:min-h-8"
            disabled={busy}
            onClick={openPortal}
          >
            {portalPending ? "Abrindo portal…" : "Gerenciar assinatura"}
          </Button>
        ) : null}
      </div>

      <div className="grid gap-3 md:grid-cols-3">
        {PLANS.map((item) => {
          const current = item.code === plan;
          const sellable =
            item.stripeCheckout &&
            (item.code === "PROFESSIONAL" || item.code === "BUSINESS");
          const label =
            sellable && (item.code === "PROFESSIONAL" || item.code === "BUSINESS")
              ? ctaLabel(plan, item.code)
              : null;
          const loading = isPending && pendingPlan === item.code;

          return (
            <div
              key={item.code}
              className={cn(
                "flex min-w-0 flex-col rounded-lg border px-3 py-3",
                current ? "border-brand-200 bg-brand-50" : "border-border bg-muted/30",
              )}
            >
              <div className="flex min-w-0 items-center justify-between gap-2">
                <p className="min-w-0 break-words text-sm font-semibold text-foreground">
                  {item.label}
                </p>
                {current ? (
                  <span className="rounded-full bg-primary px-2 py-0.5 text-[10px] font-semibold uppercase tracking-[0.08em] text-primary-foreground">
                    Atual
                  </span>
                ) : null}
              </div>
              <p className="mt-2 text-xs leading-5 text-muted-foreground">
                {item.patientLimit != null
                  ? `Até ${item.patientLimit} pacientes.`
                  : "Sem limite de pacientes neste plano."}
              </p>

              <div className="mt-auto pt-3">
                {current ? (
                  <p className="text-xs font-medium text-muted-foreground">Plano atual</p>
                ) : label && canManage && sellable ? (
                  <Button
                    type="button"
                    size="sm"
                    className="min-h-10 w-full sm:min-h-8"
                    disabled={busy}
                    onClick={() => {
                      if (item.code === "PROFESSIONAL" || item.code === "BUSINESS") {
                        startCheckout(item.code);
                      }
                    }}
                  >
                    {loading ? "Abrindo Checkout…" : label}
                  </Button>
                ) : label && !canManage ? (
                  <p className="text-xs text-muted-foreground">
                    Somente administradores/gestores podem alterar o plano.
                  </p>
                ) : !current && item.code === "STARTER" ? (
                  <p className="text-xs text-muted-foreground">Plano gratuito — sem checkout.</p>
                ) : !current && item.code === "PROFESSIONAL" && plan === "BUSINESS" ? (
                  <p className="text-xs text-muted-foreground">
                    Downgrade disponível no portal Stripe.
                  </p>
                ) : null}
              </div>
            </div>
          );
        })}
      </div>

      {plan === "STARTER" ? (
        <p className="text-sm text-muted-foreground">
          Ao atingir {STARTER_PATIENT_LIMIT} pacientes, o cadastro de novos pacientes é bloqueado
          até o upgrade.
        </p>
      ) : null}

      <p className="text-xs text-muted-foreground">
        O pagamento é processado pelo Stripe. O plano da clínica só muda após a confirmação via
        webhook. Cancelamentos e alterações de cartão ficam no Customer Portal.
      </p>
    </div>
  );
}
