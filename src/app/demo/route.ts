import { redirect } from "next/navigation";

export const runtime = "nodejs";

/**
 * Legacy entry. Production used to mint a real clinic session via
 * admin@odonto.demo — that path is permanently disabled.
 * Visitors land on the public, static demonstration instead.
 */
export function GET() {
  redirect("/demonstracao");
}
