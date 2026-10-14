import type { ReactNode } from "react";
import { Illustration, type IllustrationKind } from "./illustrations";

/** Estado vazio: ilustração + título + descrição + ação primária (regra 05-estados-de-tela). */
export function EmptyState({
  illustration = "dados",
  title,
  description,
  action,
}: {
  illustration?: IllustrationKind;
  title: string;
  description?: string;
  action?: ReactNode;
}) {
  return (
    <div
      role="status"
      className="flex flex-col items-center justify-center rounded-[12px] border border-dashed border-[var(--border-strong)] bg-card px-6 py-10 text-center"
    >
      <Illustration kind={illustration} />
      <h3 className="mt-3 text-base font-bold text-foreground">{title}</h3>
      {description ? <p className="mt-1.5 max-w-sm text-sm text-muted-foreground">{description}</p> : null}
      {action ? <div className="mt-4">{action}</div> : null}
    </div>
  );
}
