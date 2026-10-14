import type { ReactNode } from "react";
import { cn } from "@/shared/components/ui/utils";
import { EmptyState } from "./empty-state";

export type Column<Row> = {
  key: string;
  header: string;
  cell: (row: Row) => ReactNode;
  align?: "left" | "right";
  className?: string;
};

/** Tabela padrão: cabeçalho chumbo (`--table-dark`), linhas com hover e estado vazio ilustrado. */
export function DataTable<Row>({
  caption,
  columns,
  rows,
  getRowId,
  onRowClick,
  forceHoverRowId,
  empty,
}: {
  caption: string;
  columns: Column<Row>[];
  rows: Row[];
  getRowId: (row: Row) => string;
  onRowClick?: (row: Row) => void;
  /** Força a aparência de hover numa linha (somente demonstração/teste). */
  forceHoverRowId?: string;
  empty?: ReactNode;
}) {
  if (rows.length === 0) {
    return <>{empty ?? <EmptyState illustration="dados" title="Dados não encontrados." />}</>;
  }
  return (
    <div className="overflow-x-auto rounded-[12px] border border-border bg-card">
      <table className="w-full border-collapse text-sm">
        <caption className="sr-only">{caption}</caption>
        <thead>
          <tr className="bg-[var(--table-dark)] text-left text-[13px] font-medium text-white">
            {columns.map((c) => (
              <th key={c.key} scope="col" className={cn("px-4 py-3 font-medium", c.align === "right" && "text-right", c.className)}>
                {c.header}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => {
            const id = getRowId(row);
            return (
              <tr
                key={id}
                data-hover={forceHoverRowId === id ? "true" : undefined}
                onClick={onRowClick ? () => onRowClick(row) : undefined}
                className={cn(
                  "border-t border-border transition-colors hover:bg-[var(--page-warm)] data-[hover=true]:bg-[var(--page-warm)]",
                  onRowClick && "cursor-pointer",
                )}
              >
                {columns.map((c) => (
                  <td key={c.key} className={cn("px-4 py-3 text-foreground", c.align === "right" && "text-right", c.className)}>
                    {c.cell(row)}
                  </td>
                ))}
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
