import type { ReactNode } from "react";
import { cn } from "@/shared/lib/utils";

/** Área útil padrão dos módulos Nivora (margens e largura máxima consistentes). */
export function NivoraMainContent({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <div className={cn("mx-auto w-full max-w-[1600px] space-y-5", className)}>{children}</div>
  );
}
