import "server-only";

import Stripe from "stripe";

let stripeClient: Stripe | null = null;

export function getStripeSecretKey(): string {
  const key = process.env.STRIPE_SECRET_KEY?.trim();
  if (!key) {
    throw new Error(
      "Stripe não está configurado. Defina STRIPE_SECRET_KEY no ambiente.",
    );
  }
  const isProduction = process.env.NODE_ENV === "production";
  if (!isProduction && key.startsWith("sk_live_")) {
    throw new Error(
      "Chave Stripe Live detectada fora de produção. Use sk_test_ em desenvolvimento.",
    );
  }
  if (isProduction && key.startsWith("sk_test_")) {
    throw new Error(
      "Chave Stripe Test detectada em produção. Configure sk_live_ e Price IDs Live.",
    );
  }
  return key;
}

export function getStripe(): Stripe {
  if (stripeClient) return stripeClient;
  stripeClient = new Stripe(getStripeSecretKey(), {
    apiVersion: "2026-07-29.dahlia",
    typescript: true,
  });
  return stripeClient;
}

export function getAppBaseUrl(): string {
  const url =
    process.env.NEXT_PUBLIC_APP_URL?.trim() ||
    process.env.AUTH_URL?.trim() ||
    "http://localhost:3000";
  return url.replace(/\/$/, "");
}
