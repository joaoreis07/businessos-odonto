"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { Eye, Printer, Receipt } from "lucide-react";
import { EmptyState } from "@/shared/components/empty-state";
import { Button } from "@/shared/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/shared/components/ui/dialog";
import {
  getPaymentReceiptAction,
  listPatientReceiptsAction,
} from "@/modules/finance/actions/finance.actions";
import { ReceiptDocument } from "@/modules/finance/components/receipt-document";
import type { PatientReceiptDTO, PaymentReceiptDTO } from "@/modules/finance/services/finance.service";
import {
  formatFinanceDate,
  moneyBrl,
  paymentMethodLabel,
} from "@/modules/finance/utils/finance-status";
import type { PatientClientDTO } from "../../dto/patient.dto";

export function PatientReceiptsTab({
  patient,
  canView,
  highlightPaymentId,
}: {
  patient: PatientClientDTO;
  canView: boolean;
  highlightPaymentId?: string | null;
}) {
  const [rows, setRows] = useState<PatientReceiptDTO[]>();
  const [selected, setSelected] = useState<PaymentReceiptDTO | null>(null);
  const [error, setError] = useState<string | null>(null);
  const openedHighlight = useRef<string | null>(null);

  const load = useCallback(async () => {
    if (!canView) return;
    const result = await listPatientReceiptsAction({ patientId: patient.id });
    if (result.success) {
      setRows(result.data);
      setError(null);
    } else {
      setError(result.error);
    }
  }, [canView, patient.id]);

  const openReceipt = useCallback(async (paymentId: string) => {
    const result = await getPaymentReceiptAction({ paymentId });
    if (!result.success) {
      setError(result.error);
      return;
    }
    setSelected(result.data);
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  useEffect(() => {
    if (!highlightPaymentId || !rows?.length) return;
    if (openedHighlight.current === highlightPaymentId) return;
    const match = rows.find((row) => row.paymentId === highlightPaymentId);
    if (!match) return;
    openedHighlight.current = highlightPaymentId;
    void openReceipt(match.paymentId);
  }, [highlightPaymentId, openReceipt, rows]);

  function printReceipt(paymentId: string) {
    window.open(`/recibo/${paymentId}`, "_blank", "noopener,noreferrer");
  }

  if (!canView) {
    return (
      <p className="text-sm text-muted-foreground">
        Você não tem permissão para visualizar os recibos deste paciente.
      </p>
    );
  }

  if (!rows) {
    return <p className="text-sm text-muted-foreground">Carregando recibos...</p>;
  }

  return (
    <div className="min-w-0 space-y-3">
      <div className="min-w-0">
        <p className="font-medium text-foreground">Recibos</p>
        <p className="text-sm text-muted-foreground">
          Comprovantes gerados a partir dos pagamentos registrados no financeiro deste paciente.
        </p>
      </div>

      {error ? <p className="text-sm text-destructive">{error}</p> : null}

      {rows.length === 0 ? (
        <EmptyState
          icon={Receipt}
          title="Ainda não existem recibos gerados"
          description="Os recibos são emitidos a partir dos recebimentos registrados no financeiro deste paciente."
        />
      ) : (
        <div className="surface-card min-w-0 overflow-hidden">
          <ul className="divide-y divide-border md:hidden">
            {rows.map((row) => (
              <li key={row.paymentId} className="min-w-0 px-3 py-3">
                <p className="truncate font-medium text-foreground">{row.number}</p>
                <p className="mt-0.5 truncate text-xs text-muted-foreground">{row.description}</p>
                <p className="mt-1 flex items-center justify-between gap-2 text-xs text-muted-foreground">
                  <span>
                    {formatFinanceDate(row.paidAt)} · {paymentMethodLabel(row.method)}
                  </span>
                  <span className="font-semibold tabular-nums text-[var(--success-foreground)]">
                    {moneyBrl.format(Number(row.amount))}
                  </span>
                </p>
                <div className="mt-2 flex flex-wrap gap-1.5">
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    className="min-h-10"
                    onClick={() => void openReceipt(row.paymentId)}
                  >
                    <Eye className="size-3.5" />
                    Visualizar
                  </Button>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    className="min-h-10"
                    onClick={() => printReceipt(row.paymentId)}
                  >
                    <Printer className="size-3.5" />
                    Imprimir
                  </Button>
                </div>
              </li>
            ))}
          </ul>
          <div className="hidden min-w-0 overflow-x-auto overscroll-x-contain md:block [scrollbar-width:thin]">
            <table className="w-full min-w-[40rem] text-sm">
              <thead>
                <tr className="border-b border-border text-left text-[11px] font-medium uppercase tracking-[0.06em] text-muted-foreground">
                  <th className="px-3 py-2 font-medium">Número</th>
                  <th className="px-3 py-2 font-medium">Pagamento</th>
                  <th className="px-3 py-2 text-right font-medium">Valor</th>
                  <th className="px-3 py-2 font-medium">Data</th>
                  <th className="px-3 py-2 font-medium">Forma</th>
                  <th className="px-3 py-2 font-medium">Ações</th>
                </tr>
              </thead>
              <tbody>
                {rows.map((row) => (
                  <tr key={row.paymentId} className="border-b border-border last:border-0">
                    <td className="px-3 py-2 font-medium">{row.number}</td>
                    <td className="px-3 py-2">{row.description}</td>
                    <td className="px-3 py-2 text-right font-medium text-[var(--success-foreground)]">
                      {moneyBrl.format(Number(row.amount))}
                    </td>
                    <td className="px-3 py-2 text-muted-foreground">
                      {formatFinanceDate(row.paidAt)}
                    </td>
                    <td className="px-3 py-2">{paymentMethodLabel(row.method)}</td>
                    <td className="px-3 py-2">
                      <div className="flex flex-wrap gap-1">
                        <Button
                          type="button"
                          variant="ghost"
                          size="icon"
                          className="size-10 md:size-8"
                          aria-label="Visualizar"
                          onClick={() => void openReceipt(row.paymentId)}
                        >
                          <Eye className="size-3.5" />
                        </Button>
                        <Button
                          type="button"
                          variant="ghost"
                          size="icon"
                          className="size-10 md:size-8"
                          aria-label="Imprimir"
                          onClick={() => printReceipt(row.paymentId)}
                        >
                          <Printer className="size-3.5" />
                        </Button>
                        <Button
                          type="button"
                          variant="ghost"
                          size="sm"
                          className="min-h-10 px-2 md:h-8 md:min-h-8"
                          onClick={() => printReceipt(row.paymentId)}
                        >
                          PDF
                        </Button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      <Dialog open={Boolean(selected)} onOpenChange={(open) => !open && setSelected(null)}>
        <DialogContent className="max-w-[calc(100%-1.5rem)] sm:max-w-2xl print:max-w-none print:border-0 print:shadow-none">
          <DialogHeader className="print:hidden">
            <DialogTitle>Recibo {selected?.number}</DialogTitle>
          </DialogHeader>
          {selected ? (
            <div className="min-w-0 overflow-x-auto overscroll-x-contain rounded-lg border border-border">
              <ReceiptDocument receipt={selected} />
            </div>
          ) : null}
          <DialogFooter className="print:hidden">
            <Button type="button" variant="outline" className="min-h-10" onClick={() => setSelected(null)}>
              Fechar
            </Button>
            {selected ? (
              <Button type="button" className="min-h-10" onClick={() => printReceipt(selected.paymentId)}>
                <Printer className="size-3.5" />
                Imprimir / Gerar PDF
              </Button>
            ) : null}
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
