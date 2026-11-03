"use client";

import { useCallback, useEffect, useMemo, useState, useTransition } from "react";
import Link from "next/link";
import {
  Ban,
  Banknote,
  CreditCard,
  DollarSign,
  ExternalLink,
  FileText,
  MessageSquare,
  MoreVertical,
  Pencil,
  QrCode,
  Receipt,
  Trash2,
  Wallet,
} from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/shared/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/shared/components/ui/dropdown-menu";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/shared/components/ui/dialog";
import { Input } from "@/shared/components/ui/input";
import { Label } from "@/shared/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/shared/components/ui/radio-group";
import {
  getFinanceDashboardAction,
  registerPaymentAction,
  updateInstallmentDueDateAction,
} from "@/modules/finance/actions/finance.actions";
import type { getFinanceDashboard } from "@/modules/finance/services/finance.service";
import {
  financeStatusLabel,
  financeStatusTone,
  formatFinanceDate,
  moneyBrl,
  paymentMethodLabel,
} from "@/modules/finance/utils/finance-status";
import type { PatientClientDTO } from "../../dto/patient.dto";

type FinanceData = Awaited<ReturnType<typeof getFinanceDashboard>>;
type ReceivableRow = FinanceData["receivables"][number];
type InstallmentRow = ReceivableRow["installments"][number];

const PAYMENT_METHODS = [
  { value: "BOLETO", label: "Boleto" },
  { value: "CARD_CREDIT", label: "Cartão de Crédito" },
  { value: "CARD_DEBIT", label: "Cartão de Débito" },
  { value: "OTHER", label: "Cheque" },
  { value: "CASH", label: "Dinheiro" },
  { value: "PIX", label: "Pix" },
  { value: "TRANSFER", label: "Transferência" },
] as const;

function MethodIcon({ method }: { method: string | null }) {
  if (!method) return <DollarSign className="size-4 text-muted-foreground" aria-hidden />;
  if (method === "PIX") return <QrCode className="size-4 text-muted-foreground" aria-hidden />;
  if (method === "CASH") return <Banknote className="size-4 text-muted-foreground" aria-hidden />;
  if (method === "BOLETO") return <FileText className="size-4 text-muted-foreground" aria-hidden />;
  return <CreditCard className="size-4 text-muted-foreground" aria-hidden />;
}

function launchTime(iso: string) {
  return new Intl.DateTimeFormat("pt-BR", { hour: "2-digit", minute: "2-digit" }).format(new Date(iso));
}

function paidCount(receivable: ReceivableRow) {
  return receivable.installments.filter((i) => i.status === "PAID").length;
}

function primaryPaymentMethod(receivable: ReceivableRow): string | null {
  for (const inst of receivable.installments) {
    const p = inst.payments[0];
    if (p) return p.method;
  }
  return null;
}

function lastPaymentDate(receivable: ReceivableRow): string | null {
  let latest: string | null = null;
  for (const inst of receivable.installments) {
    const p = inst.payments[0];
    if (p && (!latest || p.paidAt > latest)) latest = p.paidAt;
  }
  return latest;
}

/** Indicadores visuais 1–4 (sem legenda clínica documentada). */
function StepDots({ receivable }: { receivable: ReceivableRow }) {
  const paid = paidCount(receivable);
  const total = receivable.installments.length;
  const label = total > 0 ? `${Math.min(paid, total)}/${total}` : "—";
  return (
    <div className="flex flex-col items-center gap-0.5">
      <div className="flex gap-1">
        {[1, 2, 3, 4].map((n) => (
          <span
            key={n}
            className={`grid size-9 place-items-center rounded-full text-sm font-bold text-white ${
              n <= paid ? "bg-[var(--step-blue,#1aaef5)]" : "bg-[#cfd8dc] text-[#607d8b]"
            }`}
          >
            {n}
          </span>
        ))}
      </div>
      <span className="text-[11px] font-medium text-muted-foreground">{label}</span>
    </div>
  );
}

export function PatientFinancialTab({
  patient,
  receiptsOnly = false,
  canView = true,
  canReceive = true,
  canManage = false,
}: {
  patient: PatientClientDTO;
  receiptsOnly?: boolean;
  canView?: boolean;
  canReceive?: boolean;
  canManage?: boolean;
}) {
  const [data, setData] = useState<FinanceData>();
  const [paying, startPay] = useTransition();
  const [parcelsFor, setParcelsFor] = useState<ReceivableRow | null>(null);
  const [receiveInstallment, setReceiveInstallment] = useState<{
    receivable: ReceivableRow;
    installment: InstallmentRow;
  } | null>(null);
  const [receiptMode, setReceiptMode] = useState<"none" | "receipt">("none");
  const [paidAt, setPaidAt] = useState(() => new Date().toISOString().slice(0, 10));
  const [receiveMethod, setReceiveMethod] =
    useState<(typeof PAYMENT_METHODS)[number]["value"]>("PIX");
  const [editInstallment, setEditInstallment] = useState<{
    receivable: ReceivableRow;
    installment: InstallmentRow;
  } | null>(null);
  const [editDueDate, setEditDueDate] = useState("");

  const reload = useCallback(() => {
    if (!canView) return;
    void getFinanceDashboardAction({ patientId: patient.id }).then((result) => {
      if (result.success) setData(result.data);
    });
  }, [canView, patient.id]);

  useEffect(() => {
    reload();
  }, [reload]);

  const receivables = useMemo(() => data?.receivables ?? [], [data]);

  function openReceive(receivable: ReceivableRow, installment: InstallmentRow) {
    setReceiveInstallment({ receivable, installment });
    setReceiptMode("none");
    setPaidAt(new Date().toISOString().slice(0, 10));
    setReceiveMethod("PIX");
  }

  function confirmReceive() {
    if (!receiveInstallment) return;
    const { installment } = receiveInstallment;
    if (Number(installment.balance) <= 0) return;
    startPay(async () => {
      const result = await registerPaymentAction({
        installmentId: installment.id,
        amount: Number(installment.balance),
        method: receiveMethod,
        paidAt: new Date(`${paidAt}T12:00:00.000Z`).toISOString(),
      });
      if (!result.success) {
        toast.error(result.error);
        return;
      }
      toast.success(result.message ?? "Recebimento registrado");
      if (receiptMode === "receipt") {
        window.open(`/app/patients/${patient.id}?tab=recibos&paymentId=${result.data.id}`, "_blank");
      }
      setReceiveInstallment(null);
      setParcelsFor(null);
      reload();
    });
  }

  function openEdit(receivable: ReceivableRow, installment: InstallmentRow) {
    setEditInstallment({ receivable, installment });
    setEditDueDate(installment.dueDate.slice(0, 10));
  }

  function saveEdit() {
    if (!editInstallment || !canManage) return;
    const { installment } = editInstallment;
    const unchanged = editDueDate === installment.dueDate.slice(0, 10);
    if (unchanged) {
      toast.message("Altere o vencimento para salvar.");
      return;
    }
    startPay(async () => {
      const result = await updateInstallmentDueDateAction({
        installmentId: installment.id,
        dueDate: new Date(`${editDueDate}T12:00:00.000Z`).toISOString(),
      });
      if (!result.success) {
        toast.error(result.error);
        return;
      }
      toast.success(result.message ?? "Parcela atualizada");
      setEditInstallment(null);
      reload();
    });
  }

  if (!canView) {
    return (
      <p className="text-sm text-muted-foreground">
        Você não tem permissão para visualizar o financeiro deste paciente.
      </p>
    );
  }

  if (!data) {
    return <p className="text-sm text-muted-foreground">Carregando situação financeira…</p>;
  }

  if (receiptsOnly) {
    return (
      <p className="text-sm text-muted-foreground">
        Utilize a aba Recibos para comprovantes deste paciente.
      </p>
    );
  }

  return (
    <div className="mx-auto min-w-0 max-w-[1600px] space-y-4">
      <div className="space-y-2">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-end">
          <Button type="button" variant="secondary" disabled className="font-bold" title="Indisponível">
            Crédito do Paciente
          </Button>
          <Button type="button" variant="outline" disabled className="font-bold" title="Indisponível">
            Adicionar Mensalidades
          </Button>
          <Button type="button" variant="outline" disabled className="font-bold" title="Indisponível">
            Adicionar Lançamento
          </Button>
        </div>
        <p className="text-right text-xs text-muted-foreground">
          Lançamentos deste paciente são gerados ao aprovar um orçamento. Mensalidades avulsas e crédito
          de paciente ainda não estão disponíveis nesta versão.
        </p>
      </div>

      <div className="overflow-hidden rounded-[14px] border border-[var(--card-border-warm)] bg-white">
        {receivables.length === 0 ? (
          <p className="p-8 text-center text-sm text-muted-foreground">
            Nenhum lançamento financeiro para este paciente. Ao aprovar um orçamento, o valor aprovado
            aparece aqui aguardando confirmação do recebimento.
          </p>
        ) : (
          <>
            <div className="hidden min-w-0 overflow-x-auto md:block">
              <table className="w-full min-w-[1100px] text-sm">
                <thead>
                  <tr className="bg-[var(--table-dark,#22262e)] text-left text-[11px] font-bold uppercase tracking-wide text-white">
                    <th className="w-10 px-2 py-3" aria-label="Ações" />
                    <th className="px-3 py-3">$</th>
                    <th className="px-3 py-3">Lançamento</th>
                    <th className="px-3 py-3">Hora</th>
                    <th className="px-3 py-3">Descrição</th>
                    <th className="px-3 py-3">Contrato</th>
                    <th className="px-3 py-3 text-right">Valor a Pagar</th>
                    <th className="px-3 py-3 text-right">Valor Pago</th>
                    <th className="px-3 py-3 text-right">Saldo</th>
                    <th className="px-3 py-3">Forma Pagto.</th>
                    <th className="px-3 py-3 text-center">Parcelas</th>
                    <th className="px-3 py-3">Pagamento</th>
                    <th className="px-3 py-3">Status</th>
                  </tr>
                </thead>
                <tbody>
                  {receivables.map((row, index) => {
                    const hasPayment = Number(row.receivedAmount) > 0;
                    const method = primaryPaymentMethod(row);
                    const paymentDay = lastPaymentDate(row);
                    return (
                      <tr
                        key={row.id}
                        className={`border-b border-[var(--border)] ${index % 2 === 1 ? "bg-[#fafafa]" : "bg-white"}`}
                      >
                        <td className="px-2 py-2">
                          <RowMenu
                            patientId={patient.id}
                            receivable={row}
                            hasPayment={hasPayment}
                            onParcels={() => setParcelsFor(row)}
                          />
                        </td>
                        <td className="px-3 py-2 text-muted-foreground">$</td>
                        <td className="whitespace-nowrap px-3 py-2 font-medium">
                          {formatFinanceDate(row.updatedAt)}
                          <button
                            type="button"
                            className="ml-1 inline-flex text-primary"
                            aria-label="Detalhes"
                            onClick={() => setParcelsFor(row)}
                          >
                            <ExternalLink className="size-3.5" />
                          </button>
                        </td>
                        <td className="whitespace-nowrap px-3 py-2 text-muted-foreground">
                          {launchTime(row.updatedAt)}
                        </td>
                        <td className="px-3 py-2 font-medium">{row.title || "Lançamento de Tratamento"}</td>
                        <td className="px-3 py-2">
                          <span className="inline-flex size-8 items-center justify-center rounded-full bg-[#fce4ec] text-destructive">
                            📄
                          </span>
                        </td>
                        <td className="whitespace-nowrap px-3 py-2 text-right tabular-nums">
                          {moneyBrl.format(Number(row.total))}
                        </td>
                        <td className="whitespace-nowrap px-3 py-2 text-right tabular-nums text-[#137a3a]">
                          {moneyBrl.format(Number(row.receivedAmount))}
                        </td>
                        <td className="whitespace-nowrap px-3 py-2 text-right text-base font-bold tabular-nums text-[var(--info-blue-dark,#1976d2)]">
                          {moneyBrl.format(Number(row.balance))}
                        </td>
                        <td className="px-3 py-2">
                          <MethodIcon method={method} />
                        </td>
                        <td className="px-3 py-2 text-center tabular-nums">{row.installments.length}</td>
                        <td className="whitespace-nowrap px-3 py-2 text-muted-foreground">
                          {paymentDay ? formatFinanceDate(paymentDay) : "—"}
                        </td>
                        <td className="px-3 py-2">
                          <StepDots receivable={row} />
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
            <ul className="divide-y divide-border md:hidden">
              {receivables.map((row) => (
                <li key={row.id} className="px-4 py-3">
                  <p className="font-medium">{row.title}</p>
                  <p className="text-xs text-muted-foreground">
                    {formatFinanceDate(row.updatedAt)} · Saldo {moneyBrl.format(Number(row.balance))}
                  </p>
                  <Button type="button" size="sm" className="mt-2" onClick={() => setParcelsFor(row)}>
                    Parcelas
                  </Button>
                </li>
              ))}
            </ul>
          </>
        )}
        <div className="flex justify-end border-t border-[var(--border)] px-4 py-3">
          <span className="text-muted-foreground">Saldo a pagar</span>
          <span className="ml-3 text-2xl font-bold tabular-nums text-[var(--info-blue-dark,#1976d2)]">
            {moneyBrl.format(Number(data.summary.balance))}
          </span>
        </div>
      </div>

      <Dialog open={Boolean(parcelsFor)} onOpenChange={(open) => !open && setParcelsFor(null)}>
        <DialogContent className="flex max-h-[90dvh] max-w-[min(96vw,1580px)] flex-col gap-0 p-0 sm:rounded-[12px]">
          <DialogHeader className="border-b border-border px-6 py-4">
            <DialogTitle className="text-xl font-bold">Parcelas</DialogTitle>
          </DialogHeader>
          <div className="min-h-0 flex-1 overflow-auto px-4 py-2">
            <table className="w-full min-w-[1200px] text-sm">
              <thead>
                <tr className="bg-[var(--table-dark,#22262e)] text-left text-[11px] font-bold uppercase text-white">
                  <th className="px-2 py-2">Parcela</th>
                  <th className="px-2 py-2">Vencimento</th>
                  <th className="px-2 py-2">Pagamento</th>
                  <th className="px-2 py-2 underline decoration-white/60">Recebimento</th>
                  <th className="px-2 py-2">Status</th>
                  <th className="px-2 py-2">Transação</th>
                  <th className="px-2 py-2">Forma de Pagamento</th>
                  <th className="px-2 py-2 text-right">Valor</th>
                  <th className="px-2 py-2">Obs</th>
                  <th className="px-2 py-2">Recibo/NFSe</th>
                  <th className="px-2 py-2">Ações</th>
                </tr>
              </thead>
              <tbody>
                {(parcelsFor?.installments ?? []).map((installment, idx) => {
                  const payment = installment.payments[0];
                  const canReceiveRow =
                    canReceive && Number(installment.balance) > 0 && installment.status !== "CANCELLED";
                  return (
                    <tr
                      key={installment.id}
                      className={`border-b border-border ${idx % 2 === 1 ? "bg-[#fafafa]" : ""}`}
                    >
                      <td className="px-2 py-2 tabular-nums">{installment.sequence}</td>
                      <td className="px-2 py-2">{formatFinanceDate(installment.dueDate)}</td>
                      <td className="px-2 py-2">{payment ? formatFinanceDate(payment.paidAt) : "—"}</td>
                      <td className="px-2 py-2 font-medium underline decoration-primary/40">
                        {payment ? formatFinanceDate(payment.paidAt) : "—"}
                      </td>
                      <td className="px-2 py-2">
                        <span className={`status-pill ${financeStatusTone(installment.status)}`}>
                          {financeStatusLabel(installment.status)}
                        </span>
                      </td>
                      <td className="px-2 py-2 text-muted-foreground">—</td>
                      <td className="px-2 py-2">{payment ? paymentMethodLabel(payment.method) : "—"}</td>
                      <td className="px-2 py-2 text-right tabular-nums">
                        {moneyBrl.format(Number(installment.amount))}
                      </td>
                      <td className="px-2 py-2 text-muted-foreground">—</td>
                      <td className="px-2 py-2">
                        {payment ? (
                          <Link
                            href={`/app/patients/${patient.id}?tab=recibos&paymentId=${payment.id}`}
                            className="text-xs font-bold text-primary hover:underline"
                          >
                            Recibo
                          </Link>
                        ) : (
                          "—"
                        )}
                      </td>
                      <td className="px-2 py-2">
                        <div className="flex gap-1">
                          {canReceiveRow && parcelsFor ? (
                            <Button
                              type="button"
                              size="icon"
                              variant="ghost"
                              className="size-8"
                              aria-label="Receber"
                              onClick={() => openReceive(parcelsFor, installment)}
                            >
                              <MessageSquare className="size-4 text-primary" />
                            </Button>
                          ) : null}
                          {canManage && Number(installment.receivedAmount) === 0 ? (
                            <Button
                              type="button"
                              size="icon"
                              variant="ghost"
                              className="size-8"
                              aria-label="Editar parcela"
                              onClick={() => parcelsFor && openEdit(parcelsFor, installment)}
                            >
                              <Pencil className="size-4 text-primary" />
                            </Button>
                          ) : null}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
          <DialogFooter className="border-t border-border px-6 py-4">
            <Button type="button" variant="outline" className="font-bold" onClick={() => setParcelsFor(null)}>
              Fechar
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={Boolean(receiveInstallment)} onOpenChange={(open) => !open && setReceiveInstallment(null)}>
        <DialogContent className="max-w-[min(96vw,1125px)] sm:rounded-[12px]">
          <DialogHeader>
            <DialogTitle className="text-xl font-bold">Confirmar Recebimento</DialogTitle>
          </DialogHeader>
          <fieldset className="space-y-4 rounded-lg border border-border p-4">
            <legend className="px-1 text-sm font-bold">Informações de checkout</legend>
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label>Nosso Número</Label>
                <Input disabled placeholder="—" />
              </div>
              <div className="space-y-1.5 sm:col-span-2">
                <Label>Sacado</Label>
                <Input readOnly value={patient.fullName} className="bg-muted/40" />
              </div>
              <div className="space-y-1.5">
                <Label>Data de Vencimento</Label>
                <Input
                  readOnly
                  className="bg-muted/40"
                  value={
                    receiveInstallment
                      ? formatFinanceDate(receiveInstallment.installment.dueDate)
                      : ""
                  }
                />
              </div>
              <div className="space-y-1.5">
                <Label>Valor da Parcela</Label>
                <Input
                  readOnly
                  className="bg-muted/40"
                  value={
                    receiveInstallment
                      ? moneyBrl.format(Number(receiveInstallment.installment.balance))
                      : ""
                  }
                />
              </div>
              <div className="space-y-1.5 sm:col-span-2">
                <Label htmlFor="recv-date">Data de Recebimento</Label>
                <Input
                  id="recv-date"
                  type="date"
                  value={paidAt}
                  onChange={(e) => setPaidAt(e.target.value)}
                />
              </div>
              <div className="space-y-1.5 sm:col-span-2">
                <Label htmlFor="recv-method">Forma de pagamento</Label>
                <select
                  id="recv-method"
                  className="h-10 w-full rounded-md border border-input bg-input-background px-3 text-sm"
                  value={receiveMethod}
                  onChange={(e) =>
                    setReceiveMethod(e.target.value as (typeof PAYMENT_METHODS)[number]["value"])
                  }
                >
                  {PAYMENT_METHODS.map((m) => (
                    <option key={m.value} value={m.value}>
                      {m.label}
                    </option>
                  ))}
                </select>
              </div>
            </div>
            <RadioGroup
              value={receiptMode}
              onValueChange={(v) => setReceiptMode(v as "none" | "receipt")}
              className="flex flex-wrap gap-6 pt-2"
            >
              <div className="flex items-center gap-2">
                <RadioGroupItem value="none" id="sem-recibo" />
                <Label htmlFor="sem-recibo">Sem recibo</Label>
              </div>
              <div className="flex items-center gap-2">
                <RadioGroupItem value="receipt" id="com-recibo" />
                <Label htmlFor="com-recibo">Recibo</Label>
              </div>
            </RadioGroup>
          </fieldset>
          <DialogFooter className="gap-2">
            <Button type="button" variant="outline" onClick={() => setReceiveInstallment(null)}>
              Cancelar
            </Button>
            <Button type="button" disabled={paying} onClick={confirmReceive}>
              OK
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={Boolean(editInstallment)} onOpenChange={(open) => !open && setEditInstallment(null)}>
        <DialogContent className="max-w-[min(96vw,1475px)] sm:rounded-[12px]">
          <DialogHeader>
            <DialogTitle className="text-xl font-bold">Editar Parcela</DialogTitle>
          </DialogHeader>
          {editInstallment ? (
            <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_280px]">
              <div className="space-y-4">
                <p className="text-sm font-bold text-foreground">
                  N° da Parcela: {editInstallment.installment.sequence} · Vencimento:{" "}
                  {formatFinanceDate(editInstallment.installment.dueDate)} · Valor:{" "}
                  {moneyBrl.format(Number(editInstallment.installment.amount))}
                </p>
                <div className="space-y-2 rounded-lg border border-dashed border-border bg-muted/30 p-3">
                  <p className="text-sm font-bold text-foreground">Forma de Pagamento</p>
                  <p className="text-sm text-muted-foreground">
                    {editInstallment.installment.payments[0]
                      ? paymentMethodLabel(editInstallment.installment.payments[0].method)
                      : "Definida apenas ao confirmar o recebimento (não editável nesta tela)."}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    Desconto e alteração de valor não estão disponíveis; apenas o vencimento pode ser
                    ajustado em parcelas sem pagamento registrado.
                  </p>
                </div>
                <div className="grid gap-3 sm:grid-cols-2">
                  <div className="space-y-1.5">
                    <Label>Sacado</Label>
                    <Input readOnly value={patient.fullName} className="bg-muted/40" />
                  </div>
                  <div className="space-y-1.5">
                    <Label htmlFor="edit-due">Data de Vencimento</Label>
                    <Input
                      id="edit-due"
                      type="date"
                      value={editDueDate}
                      onChange={(e) => setEditDueDate(e.target.value)}
                    />
                  </div>
                  <div className="space-y-1.5">
                    <Label>Valor</Label>
                    <Input
                      readOnly
                      className="bg-muted/40"
                      value={moneyBrl.format(Number(editInstallment.installment.amount))}
                    />
                  </div>
                </div>
              </div>
              <aside className="rounded-lg border border-[var(--table-dark)] overflow-hidden">
                <div className="bg-[var(--table-dark)] px-3 py-2 text-sm font-bold text-white">
                  Próximas Parcelas
                </div>
                <table className="w-full text-xs">
                  <thead>
                    <tr className="border-b border-border bg-muted/50">
                      <th className="px-2 py-1.5 text-left">Parcela</th>
                      <th className="px-2 py-1.5 text-left">Data</th>
                      <th className="px-2 py-1.5 text-right">Valor</th>
                    </tr>
                  </thead>
                  <tbody>
                    {editInstallment.receivable.installments
                      .filter((i) => i.sequence > editInstallment.installment.sequence)
                      .slice(0, 5)
                      .map((i) => (
                        <tr key={i.id} className="border-b border-border">
                          <td className="px-2 py-1.5">{i.sequence}</td>
                          <td className="px-2 py-1.5">{formatFinanceDate(i.dueDate)}</td>
                          <td className="px-2 py-1.5 text-right tabular-nums">
                            {moneyBrl.format(Number(i.amount))}
                          </td>
                        </tr>
                      ))}
                  </tbody>
                </table>
              </aside>
            </div>
          ) : null}
          <DialogFooter className="gap-2">
            <Button type="button" variant="outline" onClick={() => setEditInstallment(null)}>
              Cancelar
            </Button>
            <Button
              type="button"
              disabled={
                paying ||
                !canManage ||
                !editInstallment ||
                editDueDate === editInstallment.installment.dueDate.slice(0, 10)
              }
              onClick={saveEdit}
            >
              OK
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

function RowMenu({
  patientId,
  receivable,
  hasPayment,
  onParcels,
}: {
  patientId: string;
  receivable: ReceivableRow;
  hasPayment: boolean;
  onParcels: () => void;
}) {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" size="icon" className="size-10" aria-label="Menu do lançamento">
          <MoreVertical className="size-4" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="start" className="min-w-[280px]">
        <DropdownMenuItem disabled className="gap-2 text-muted-foreground" title="Exclusão de lançamento indisponível">
          <Trash2 className="size-4" />
          Excluir Lançamento
        </DropdownMenuItem>
        <DropdownMenuItem
          disabled
          className="gap-2 text-muted-foreground"
          title="Estorno de pagamento não implementado no servidor"
        >
          <Ban className="size-4" />
          Cancelar Pagamento
        </DropdownMenuItem>
        {hasPayment && receivable.installments[0]?.payments[0] ? (
          <DropdownMenuItem asChild>
            <Link
              href={`/app/patients/${patientId}?tab=recibos&paymentId=${receivable.installments[0].payments[0].id}`}
              className="gap-2"
            >
              <Receipt className="size-4" />
              Recibo
            </Link>
          </DropdownMenuItem>
        ) : (
          <DropdownMenuItem disabled className="gap-2 text-muted-foreground">
            <Receipt className="size-4" />
            Recibo
          </DropdownMenuItem>
        )}
        <DropdownMenuSeparator />
        <DropdownMenuItem className="gap-2 font-medium" onSelect={onParcels}>
          <Wallet className="size-4 text-primary" />
          Parcelas
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

export function PatientFinancialTabActions({ patientId }: { patientId: string }) {
  void patientId;
  return null;
}
