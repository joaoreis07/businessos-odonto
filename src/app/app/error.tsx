"use client";

import { RouteError } from "@/shared/components/route-error";

export default function AppError({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return <RouteError reset={reset} />;
}
