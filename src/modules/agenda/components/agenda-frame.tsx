import type { CSSProperties, ReactNode } from "react";
import { cn } from "@/shared/lib/utils";

/**
 * Moldura única da agenda. O header de cada rota tem altura diferente
 * (demo 54px, app 4rem); o miolo ocupa o resto da viewport, sem margem negativa.
 */
export function AgendaFrame({
  variant,
  className,
  style,
  children,
}: {
  variant: "demo" | "app";
  className?: string;
  style?: CSSProperties;
  children: ReactNode;
}) {
  return (
    <div
      className={cn(
        "flex w-full min-h-0 min-w-0 max-w-full flex-col overflow-hidden bg-white",
        variant === "demo" ? "h-[calc(100dvh-54px)]" : "h-[calc(100dvh-4rem)]",
        className,
      )}
      style={style}
    >
      {children}
    </div>
  );
}
