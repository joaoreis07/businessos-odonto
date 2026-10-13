"use client";

import { useCallback, useEffect, useMemo, useState, useTransition } from "react";
import Link from "next/link";
import {
  AlertCircle,
  Ban,
  Banknote,
  CheckCircle2,
  Clock,
  CreditCard,
  ExternalLink,
  FileText,
  MoreVertical,
  Pencil,
  QrCode,
  Receipt,
  Trash2,
  Wallet,
} from "lucide-react";
import { toast } from "sonner";
import { StatCard } from "@/shared/components/stat-card";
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
import {
  getFinanceDashboardAction,
  registerPaymentAction,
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
type Row = {
  receivableId: string;
  installmentId: string;
  paymentId: string | null;
  launchedAt: string;
  title: string;
  description: string;
  budgetId: string | null;
  budgetCode: string | null;
  amount: string;
  paid: string;
  balance: string;
  method: string | null;
  sequence: number;
  installmentCount: number;
  status: string;
  paidAt: string | null;
};

const METHODS = ["PIX", "CASH", "CARD_CREDIT", "CARD_DEBIT", "BOLETO", "TRANSFER", "OTHER"] as const;

function MethodIcon({ method }: { method: string | null }) {
  if (!method) return null;
  const Icon =
    method === "PIX"
      ? QrCode
      : method === "CASH"
        ? Banknote
        : method === "BOLETO"
          ? FileText
          : CreditCard;
  return <Icon className="size-3.5 shrink-0 text-muted-foreground" />;
}

export function PatientFinancialTab({
  patient,
  receiptsOnly = false,
  canView = true,
  canReceive = true,
}: {
  patient: PatientClientDTO;
  receiptsOnly?: boolean;
  canView?: boolean;
  canReceive?: boolean;
}) {
  const [data, setData] = useState<FinanceData>();
  const [paying, startPay] = useTransition();
  const [receive, setReceive] = useState<Row | null>(null);
  const [parcelsFor, setParcelsFor] = useState<string | null>(null);
  const [amount, setAmount] = useState("");
  const [method, setMethod] = useState<(typeof METHODS)[number]>("PIX");

  const reload = useCallback(() => {
    if (!canView) return;
    void getFinanceDashboardAction({ patientId: patient.id }).then((result) => {
      if (result.success) setData(result.data);
    });
  }, [canView, patient.id]);

  useEffect(() => {
    reload();
  }, [reload]);

  const rows = useMemo<Row[]>(() => {
    if (!data) return [];
    return data.receivables.flatMap((receivable) =>
      receivable.installments.map((installment) => {
        const lastPayment = installment.payments[0];
        return {
          receivableId: receivable.id,
          installmentId: installment.id,
          paymentId: lastPayment?.id ?? null,
          launchedAt: installment.dueDate,
          title: receivable.title,
          description: `${receivable.title} · Parcela ${installment.sequence}`,
          budgetId: receivable.budgetId,
          budgetCode: receivable.budgetCode,
          amount: installment.amount,
          paid: installment.receivedAmount,
          balance: installment.balance,
          method: lastPayment?.method ?? null,
          sequence: installment.sequence,
          installmentCount: receivable.installments.length,
          status: installment.status,
          paidAt: lastPayment?.paidAt ?? null,
        };
      }),
    );
  }, [data]);

  const visible = receiptsOnly ? rows.filter((row) => Number(row.paid) > 0) : rows;

  function openReceive(row: Row) {
    setReceive(row);
    setAmount(row.balance);
    setMethod("PIX");
  }

  function confirmReceive() {
    if (!receive) return;
    startPay(async () => {
      const result = await registerPaymentAction({
        installmentId: receive.installmentId,
        amount: Number(amount),
        method,
        paidAt: new Date().toISOString(),
      });
      if (!result.success) {
        toast.error(result.error);
        return;
      }
      toast.success(result.message ?? "Pagamento registrado");
      setReceive(null);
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
    return <p className="text-sm text-muted-foreground">Carregando situação financeira...</p>;
  }

  if (receiptsOnly) {
    return (
      <div className="surface-card min-w-0 overflow-hidden">
        <div className="border-b border-border px-4 py-3">
          <p className="font-medium text-foreground">Recibos</p>
          <p className="mt-0.5 text-xs text-muted-foreground">
            Pagamentos já registrados deste paciente.
          </p>
        </div>
        {visible.length === 0 ? (
          <p className="p-5 text-sm text-muted-foreground">Nenhum recibo emitido ainda.</p>
        ) : (
          <>
          <ul className="divide-y divide-border md:hidden">
            {visible.map((row) => (
              <li key={row.installmentId} className="min-w-0 px-3 py-3">
                <p className="truncate font-medium text-foreground">{row.description}</p>
                <p className="mt-0.5 text-xs text-muted-foreground">
                  {row.paidAt ? formatFinanceDate(row.paidAt) : "—"} · {paymentMethodLabel(row.method)}
                </p>
                <p className="mt-1 text-sm font-semibold tabular-nums text-success">
                  {moneyBrl.format(Number(row.paid))}
                </p>
              </li>
            ))}
          </ul>
          <div className="hidden min-w-0 overflow-x-auto overscroll-x-contain md:block [scrollbar-width:thin]">
            <table className="w-full min-w-[44rem] text-sm">
              <thead>
                <tr className="border-b border-sidebar bg-sidebar text-left text-[11px] font-medium uppercase tracking-[0.06em] text-white">
                  <th className="px-3 py-2 font-medium">Descrição</th>
                  <th className="px-3 py-2 text-right font-medium">Valor pago</th>
                  <th className="px-3 py-2 font-medium">Forma</th>
                  <th className="px-3 py-2 font-medium">Pagamento</th>
                </tr>
              </thead>
              <tbody>
                {visible.map((row) => (
                  <tr key={row.installmentId} className="border-b border-border last:border-b-0">
                    <td className="px-3 py-2">{row.description}</td>
                    <td className="px-3 py-2 text-right font-medium text-success">
                      {moneyBrl.format(Number(row.paid))}
                    </td>
                    <td className="px-3 py-2">{paymentMethodLabel(row.method)}</td>
                    <td className="px-3 py-2 text-muted-foreground">
                      {row.paidAt ? formatFinanceDate(row.paidAt) : "—"}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          </>
        )}
      </div>
    );
  }

  const overdue = Number(data.summary.overdue);
  const nextDue = data.summary.nextDue;

  return (
    <div className="min-w-0 space-y-3">
      <div className="flex min-w-0 flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between">
        <div className="min-w-0">
          <p className="font-medium text-foreground">Financeiro</p>
          <p className="text-sm text-muted-foreground">Lançamentos, parcelas e saldo do paciente.</p>
        </div>
        <div className="flex min-w-0 flex-wrap items-center gap-x-4 gap-y-2 text-sm">
          {overdue > 0 ? (
            <span className="font-medium text-destructive">
              Atrasado {moneyBrl.format(overdue)}
            </span>
          ) : null}
          {nextDue ? (
            <span className="text-muted-foreground">
              Próximo vencimento {formatFinanceDate(nextDue.dueDate)}
            </span>
          ) : null}
          <Button asChild size="sm" variant="outline" className="min-h-10 sm:min-h-8">
            <Link href={`/app/patients/${patient.id}?tab=orcamentos`}>Ver orçamentos</Link>
          </Button>
        </div>
      </div>

      <section className="grid grid-cols-1 gap-3 min-[390px]:grid-cols-2 lg:grid-cols-4">
        <StatCard
          size="compact"
          label="Total"
          value={moneyBrl.format(Number(data.summary.total))}
          tone="primary"
          icon={Wallet}
        />
        <StatCard
          size="compact"
          label="Recebido"
          value={moneyBrl.format(Number(data.summary.received))}
          tone="success"
          icon={CheckCircle2}
        />
        <StatCard
          size="compact"
          label="Em aberto"
          value={moneyBrl.format(Number(data.summary.balance))}
          tone="warning"
          icon={Clock}
        />
        <StatCard
          size="compact"
          label="Atrasado"
          value={moneyBrl.format(overdue)}
          tone={overdue > 0 ? "danger" : "info"}
          icon={AlertCircle}
        />
      </section>

      <div className="surface-card min-w-0 overflow-hidden">
        {visible.length === 0 ? (
          <p className="p-5 text-sm text-muted-foreground">
            Nenhum lançamento financeiro para este paciente. Ao aprovar um orçamento, o valor
            aprovado aparece aqui aguardando a confirmação do recebimento.
          </p>
        ) : (
          <>
            <ul className="divide-y divide-border md:hidden">
              {visible.map((row) => {
                const canReceiveRow = canReceive && Number(row.balance) > 0 && row.status !== "CANCELLED";
                return (
                  <li key={row.installmentId} className="flex items-start gap-1 px-1 py-1 pr-1">
                    <div className="min-w-0 flex-1 px-2 py-2">
                      <p className="truncate font-medium text-foreground">{row.title}</p>
                      <p className="mt-0.5 text-xs text-muted-foreground">
                        {formatFinanceDate(row.launchedAt)} · {row.sequence}/{row.installmentCount}
                        {row.budgetCode ? ` · ${row.budgetCode}` : ""}
                      </p>
                      <div className="mt-1 flex items-center justify-between gap-2 text-sm">
                        <span className={`status-pill ${financeStatusTone(row.status)}`}>
                          {financeStatusLabel(row.status)}
                        </span>
                        <span className={`font-semibold tabular-nums ${Number(row.balance) > 0 ? "text-destructive" : "text-success"}`}>
                          {moneyBrl.format(Number(row.balance))}
                        </span>
                      </div>
                    </div>
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button variant="ghost" size="icon" className="mt-1 size-10 shrink-0" aria-label="Ações do lançamento">
                          <MoreVertical className="size-4" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        {canReceiveRow ? (
                          <DropdownMenuItem onSelect={() => openReceive(row)}>
                            <Wallet className="size-3.5 text-success" />
                            Confirmar recebimento
                          </DropdownMenuItem>
                        ) : null}
                        <DropdownMenuItem
                          onSelect={() => toast.message("Edição de lançamento ainda não está disponível.")}
                        >
                          <Pencil className="size-3.5 text-primary" />
                          Editar lançamento
                        </DropdownMenuItem>
                        <DropdownMenuItem
                          onSelect={() => toast.message("Exclusão de lançamento ainda não está disponível.")}
                        >
                          <Trash2 className="size-3.5 text-destructive" />
                          Excluir lançamento
                        </DropdownMenuItem>
                        <DropdownMenuSeparator />
                        <DropdownMenuItem asChild>
                          <Link href={`/app/patients/${patient.id}?tab=recibos${row.paymentId ? `&paymentId=${row.paymentId}` : ""}`}>
                            <Receipt className="size-3.5 text-primary" />
                            Recibo
                          </Link>
                        </DropdownMenuItem>
                        <DropdownMenuItem
                          onSelect={() => toast.message("Cancelamento de pagamento ainda não está disponível.")}
                        >
                          <Ban className="size-3.5 text-warning" />
                          Cancelar pagamento
                        </DropdownMenuItem>
                        <DropdownMenuItem onSelect={() => setParcelsFor(row.receivableId)}>
                          <FileText className="size-3.5" />
                          Parcelas
                        </DropdownMenuItem>
                        <DropdownMenuItem
                          onSelect={() => toast.message("Emissão de NFS-e ainda não está disponível.")}
                        >
                          <FileText className="size-3.5 text-primary" />
                          Emitir NFS-e
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </li>
                );
              })}
            </ul>
            <div className="hidden min-w-0 overflow-x-auto overscroll-x-contain md:block [scrollbar-width:thin]">
            <table className="w-full min-w-[44rem] text-sm">
              <thead>
                <tr className="border-b border-sidebar bg-sidebar text-left text-[11px] font-medium uppercase tracking-[0.06em] text-white">
                  <th className="w-10 px-2 py-2 font-medium" />
                  <th className="px-3 py-2 font-medium">Lançamento</th>
                  <th className="px-3 py-2 font-medium">Descrição</th>
                  <th className="px-3 py-2 text-right font-medium">Valor a pagar</th>
                  <th className="px-3 py-2 text-right font-medium">Valor pago</th>
                  <th className="px-3 py-2 text-right font-medium">Saldo</th>
                  <th className="px-3 py-2 font-medium">Forma pagto.</th>
                  <th className="px-3 py-2 font-medium">Parcelas</th>
                  <th className="px-3 py-2 font-medium">Pagamento</th>
                  <th className="px-3 py-2 font-medium">Status</th>
                </tr>
              </thead>
              <tbody>
                {visible.map((row) => {
                  const canReceiveRow = canReceive && Number(row.balance) > 0 && row.status !== "CANCELLED";
                  const budgetHref = row.budgetId
                    ? `/app/patients/${patient.id}?tab=orcamentos&budgetId=${row.budgetId}`
                    : null;
                  return (
                    <tr key={row.installmentId} className="border-b border-border last:border-b-0 hover:bg-muted/40">
                      <td className="w-10 px-2 py-1.5">
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button variant="ghost" size="icon" className="size-10 md:size-8" aria-label="Ações do lançamento">
                              <MoreVertical className="size-4" />
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="start">
                            {canReceiveRow ? (
                              <DropdownMenuItem onSelect={() => openReceive(row)}>
                                <Wallet className="size-3.5 text-success" />
                                Confirmar recebimento
                              </DropdownMenuItem>
                            ) : null}
                            <DropdownMenuItem
                              onSelect={() => toast.message("Edição de lançamento ainda não está disponível.")}
                            >
                              <Pencil className="size-3.5 text-primary" />
                              Editar lançamento
                            </DropdownMenuItem>
                            <DropdownMenuItem
                              onSelect={() => toast.message("Exclusão de lançamento ainda não está disponível.")}
                            >
                              <Trash2 className="size-3.5 text-destructive" />
                              Excluir lançamento
                            </DropdownMenuItem>
                            <DropdownMenuItem
                              onSelect={() => toast.message("Cancelamento de pagamento ainda não está disponível.")}
                            >
                              <Ban className="size-3.5 text-warning" />
                              Cancelar pagamento
                            </DropdownMenuItem>
                            <DropdownMenuSeparator />
                            <DropdownMenuItem asChild>
                              <Link href={`/app/patients/${patient.id}?tab=recibos${row.paymentId ? `&paymentId=${row.paymentId}` : ""}`}>
                                <Receipt className="size-3.5 text-primary" />
                                Recibo
                              </Link>
                            </DropdownMenuItem>
                            <DropdownMenuItem onSelect={() => setParcelsFor(row.receivableId)}>
                              <FileText className="size-3.5" />
                              Parcelas
                            </DropdownMenuItem>
                            <DropdownMenuItem
                              onSelect={() => toast.message("Emissão de NFS-e ainda não está disponível.")}
                            >
                              <FileText className="size-3.5 text-primary" />
                              Emitir NFS-e
                            </DropdownMenuItem>
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </td>
                      <td className="whitespace-nowrap px-3 py-2 font-medium text-foreground">
                        {formatFinanceDate(row.launchedAt)}
                      </td>
                      <td className="min-w-[180px] px-3 py-2">
                        <p className="font-medium text-foreground">{row.title}</p>
                        {row.budgetCode ? (
                          budgetHref ? (
                            <Link
                              href={budgetHref}
                              className="mt-0.5 inline-flex items-center gap-1 text-xs text-primary hover:underline"
                            >
                              {row.budgetCode}
                              <ExternalLink className="size-3" />
                            </Link>
                          ) : (
                            <p className="mt-0.5 text-xs text-muted-foreground">{row.budgetCode}</p>
                          )
                        ) : (
                          <p className="mt-0.5 text-xs text-muted-foreground">Sem orçamento vinculado</p>
                        )}
                      </td>
                      <td className="whitespace-nowrap px-3 py-2 text-right tabular-nums">
                        {moneyBrl.format(Number(row.amount))}
                      </td>
                      <td className="whitespace-nowrap px-3 py-2 text-right tabular-nums text-success">
                        {moneyBrl.format(Number(row.paid))}
                      </td>
                      <td
                        className={`whitespace-nowrap px-3 py-2 text-right font-medium tabular-nums ${
                          Number(row.balance) > 0 ? "text-destructive" : "text-success"
                        }`}
                      >
                        {moneyBrl.format(Number(row.balance))}
                      </td>
                      <td className="whitespace-nowrap px-3 py-2">
                        <span className="inline-flex items-center gap-1.5 text-muted-foreground">
                          <MethodIcon method={row.method} />
                          {paymentMethodLabel(row.method)}
                        </span>
                      </td>
                      <td className="whitespace-nowrap px-3 py-2 tabular-nums text-muted-foreground">
                        {row.sequence}/{row.installmentCount}
                      </td>
                      <td className="whitespace-nowrap px-3 py-2 text-muted-foreground">
                        {row.paidAt ? formatFinanceDate(row.paidAt) : "—"}
                      </td>
                      <td className="px-3 py-2">
                        <span className={`status-pill ${financeStatusTone(row.status)}`}>
                          {financeStatusLabel(row.status)}
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
            </div>
          </>
        )}
        <div className="flex flex-wrap items-center justify-end gap-2 border-t border-border px-4 py-2.5 text-sm">
          <span className="text-muted-foreground">Saldo a pagar</span>
          <span className="ml-3 font-semibold tabular-nums text-destructive">
            {moneyBrl.format(Number(data.summary.balance))}
          </span>
        </div>
      </div>

      <Dialog open={Boolean(parcelsFor)} onOpenChange={(open) => !open && setParcelsFor(null)}>
        <DialogContent className="max-h-[min(80dvh,40rem)] overflow-hidden sm:max-w-3xl">
          <DialogHeader>
            <DialogTitle>Parcelas</DialogTitle>
          </DialogHeader>
          <div className="max-h-[60vh] overflow-auto">
            <table className="w-full min-w-[40rem] text-sm">
              <thead>
                <tr className="border-b border-sidebar bg-sidebar text-left text-[11px] font-medium uppercase tracking-[0.06em] text-white">
                  <th className="px-2 py-2">Parcela</th>
                  <th className="px-2 py-2">Vencimento</th>
                  <th className="px-2 py-2">Recebimento</th>
                  <th className="px-2 py-2">Status</th>
                  <th className="px-2 py-2">Forma</th>
                  <th className="px-2 py-2 text-right">Valor</th>
                  <th className="px-2 py-2">Ações</th>
                </tr>
              </thead>
              <tbody>
                {(data?.receivables.find((item) => item.id === parcelsFor)?.installments ?? []).map((installment) => {
                  const payment = installment.payments[0];
                  return (
                    <tr key={installment.id} className="border-b border-border">
                      <td className="px-2 py-1.5 tabular-nums">{installment.sequence}</td>
                      <td className="px-2 py-1.5">{formatFinanceDate(installment.dueDate)}</td>
                      <td className="px-2 py-1.5">{payment ? formatFinanceDate(payment.paidAt) : "—"}</td>
                      <td className="px-2 py-1.5">
                        <span className={`status-pill ${financeStatusTone(installment.status)}`}>
                          {financeStatusLabel(installment.status)}
                        </span>
                      </td>
                      <td className="px-2 py-1.5">{payment ? paymentMethodLabel(payment.method) : "—"}</td>
                      <td className="px-2 py-1.5 text-right tabular-nums">{moneyBrl.format(Number(installment.amount))}</td>
                      <td className="px-2 py-1.5">
                        {Number(installment.balance) > 0 && installment.status !== "CANCELLED" && canReceive ? (
                          <Button
                            type="button"
                            size="sm"
                            className="h-8"
                            onClick={() => {
                              const row = rows.find((item) => item.installmentId === installment.id);
                              setParcelsFor(null);
                              if (row) openReceive(row);
                            }}
                          >
                            Receber
                          </Button>
                        ) : payment ? (
                          <Link href={`/app/patients/${patient.id}?tab=recibos&paymentId=${payment.id}`} className="text-xs font-medium text-primary hover:underline">
                            Recibo
                          </Link>
                        ) : (
                          "—"
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => setParcelsFor(null)}>
              Fechar
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={Boolean(receive)} onOpenChange={(open) => !open && setReceive(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Confirmar recebimento</DialogTitle>
          </DialogHeader>
          <div className="space-y-3">
            <div className="rounded-lg border border-border bg-muted/40 px-3 py-2 text-sm">
              <p className="text-[11px] font-medium uppercase tracking-[0.06em] text-muted-foreground">
                Informações de checkout
              </p>
              <p className="mt-1 font-medium text-foreground">{patient.fullName}</p>
              <p className="text-muted-foreground">
                {receive?.budgetCode ? `Origem ${receive.budgetCode} · ` : ""}
                {receive?.description}
              </p>
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="pay-amount">Valor</Label>
              <Input
                id="pay-amount"
                type="number"
                min="0"
                step="0.01"
                value={amount}
                onChange={(event) => setAmount(event.target.value)}
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="pay-method">Forma de pagamento</Label>
              <select
                id="pay-method"
                className="h-10 w-full rounded-lg border border-input bg-input-background px-3 text-sm text-foreground"
                value={method}
                onChange={(event) => setMethod(event.target.value as (typeof METHODS)[number])}
              >
                {METHODS.map((item) => (
                  <option key={item} value={item}>
                    {paymentMethodLabel(item)}
                  </option>
                ))}
              </select>
            </div>
          </div>
          <DialogFooter>
            <Button type="button" variant="outline" className="min-h-10" onClick={() => setReceive(null)}>
              Cancelar
            </Button>
            <Button type="button" className="min-h-10" onClick={confirmReceive} disabled={paying}>
              {paying ? "Registrando..." : "Confirmar recebimento"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

export function PatientFinancialTabActions({ patientId }: { patientId: string }) {
  void patientId;
  return null;
}
