"use client";

import { CirclePlus, MoreVertical, Printer } from "lucide-react";
import { Button } from "@/shared/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/shared/components/ui/dropdown-menu";
import type { OdontogramDTO } from "../dto/odontogram.dto";
import {
  flattenOdontogramProcedures,
  formatOdontogramProcedureSite,
} from "../utils/odontogram-chart-display";
import styles from "./odontogram-chart-tab.module.css";

const dateFmt = new Intl.DateTimeFormat("pt-BR");

export function OdontogramProceduresPanel({
  odontogram,
  canManage,
  onPrint,
  onAddProcedure,
  onFocusTooth,
}: {
  odontogram: OdontogramDTO;
  canManage: boolean;
  onPrint: () => void;
  onAddProcedure: () => void;
  onFocusTooth: (toothNumber: number) => void;
}) {
  const rows = flattenOdontogramProcedures(odontogram.teeth);

  return (
    <section className={styles.proceduresPanel} aria-labelledby="odontogram-procedures-title">
      <div className={styles.proceduresHeader}>
        <h2 id="odontogram-procedures-title" className={styles.proceduresTitle}>
          Procedimentos
        </h2>
        <Button
          type="button"
          variant="outline"
          size="sm"
          className="h-9 gap-1.5 font-semibold"
          onClick={onPrint}
        >
          <Printer className="size-4 shrink-0" aria-hidden />
          Imprimir
        </Button>
      </div>

      {canManage ? (
        <Button type="button" className="mb-3 w-full gap-2 font-bold" onClick={onAddProcedure}>
          <CirclePlus className="size-4 shrink-0" aria-hidden />
          Adicionar procedimento
        </Button>
      ) : null}

      <div className={styles.proceduresTableWrap}>
        <table className={styles.proceduresTable}>
          <thead>
            <tr>
              <th>Data</th>
              <th>Dente</th>
              <th>Procedimento</th>
              <th className="w-10">
                <span className="sr-only">Opções</span>
              </th>
            </tr>
          </thead>
          <tbody>
            {rows.length === 0 ? (
              <tr>
                <td colSpan={4} className={styles.proceduresEmpty}>
                  Nenhum procedimento registrado neste odontograma.
                </td>
              </tr>
            ) : (
              rows.map((row) => (
                <tr key={row.id}>
                  <td className="whitespace-nowrap tabular-nums text-muted-foreground">
                    {dateFmt.format(new Date(row.createdAt))}
                  </td>
                  <td className="font-medium">
                    {formatOdontogramProcedureSite(row.toothNumber, row.surfaces, row.notes)}
                  </td>
                  <td className="max-w-[12rem] truncate" title={`${row.code} - ${row.title}`}>
                    {row.code} - {row.title}
                  </td>
                  <td className="text-right">
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button
                          type="button"
                          variant="ghost"
                          size="icon"
                          className="size-8"
                          aria-label="Opções do procedimento"
                        >
                          <MoreVertical className="size-4" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <DropdownMenuItem onClick={() => onFocusTooth(row.toothNumber)}>
                          Localizar no odontograma
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      <footer className={styles.proceduresFooter}>
        <span className={styles.proceduresCount}>{rows.length}</span>
        <span>{rows.length === 1 ? "procedimento" : "procedimentos"}</span>
      </footer>
    </section>
  );
}
