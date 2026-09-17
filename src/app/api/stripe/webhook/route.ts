import { NextResponse } from "next/server";
import {
  constructStripeWebhookEvent,
  processStripeEvent,
} from "@/modules/billing/stripe-webhook.service";

export const runtime = "nodejs";

export async function POST(request: Request) {
  const signature = request.headers.get("stripe-signature");
  if (!signature) {
    return NextResponse.json({ error: "Assinatura ausente." }, { status: 400 });
  }

  const rawBody = Buffer.from(await request.arrayBuffer());

  let event;
  try {
    event = constructStripeWebhookEvent(rawBody, signature);
  } catch {
    return NextResponse.json({ error: "Assinatura inválida." }, { status: 400 });
  }

  try {
    const result = await processStripeEvent(event);
    return NextResponse.json({ received: true, duplicate: result.duplicate });
  } catch (error) {
    console.error("[stripe.webhook]", error);
    return NextResponse.json(
      { error: "Falha ao processar evento." },
      { status: 500 },
    );
  }
}
