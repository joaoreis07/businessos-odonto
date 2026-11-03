"use client";

import { useEffect, useState, useTransition } from "react";
import { toast } from "sonner";
import { Button } from "@/shared/components/ui/button";
import { Input } from "@/shared/components/ui/input";
import { Label } from "@/shared/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/shared/components/ui/select";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/shared/components/ui/sheet";
import {
  getPayableDetailAction,
  listExpenseCategoriesAction,
  updatePayableAction,
} from "../actions/finance.actions";
import type { getPayableDetail } from "../services/global-finance.service";
import {
  financeStatusLabel,
  financeStatusTone,
  formatFinanceDate,
  moneyBrl,
  paymentMethodLabel,
} from "../utils/finance-status";

type PayableDetail = Awaited<ReturnType<typeof getPayableDetail>>;

const METHODS = ["PIX", "CASH", "CARD_CREDIT", "CARD_DEBIT", "BOLETO", "TRANSFER", "OTHER"] as const;

export function GlobalFinancePayableDetailSheet({
  payableId,
  open,
  onOpenChange,
  canManage,
  onUpdated,
}: {
  payableId: string | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  canManage: boolean;
  onUpdated: () => void;
}) {
  const [detail, setDetail] = useState<PayableDetail>();
  const [error, setError] = useState<string>();
  const [editing, setEditing] = useState(false);
  const [categories, setCategories] = useState<{ id: string; name: string }[]>([]);
  const [pending, startTransition] = useTransition();

  const [description, setDescription] = useState("");
  const [beneficiary, setBeneficiary] = useState("");
  const [categoryId, setCategoryId] = useState("");
  const [total, setTotal] = useState("");
  const [competenceDate, setCompetenceDate] = useState("");
  const [dueDate, setDueDate] = useState("");
  const [notes, setNotes] = useState("");
  const [preferredMethod, setPreferredMethod] = useState<(typeof METHODS)[number]>("PIX");

  const load = () => {
    if (!payableId) return;
    setError(undefined);
    void getPayableDetailAction({ payableId }).then((result) => {
      if (!result.success) {
        setDetail(undefined);
        setError(result.error);
        return;
      }
      setDetail(result.data);
      setDescription(result.data.description);
      setBeneficiary(result.data.beneficiary);
      setCategoryId(result.data.categoryId ?? "");
      setTotal(result.data.total);
      setCompetenceDate(result.data.competenceDate.slice(0, 10));
      setDueDate(result.data.dueDate.slice(0, 10));
      setNotes(result.data.notes ?? "");
      setPreferredMethod((result.data.preferredMethod as (typeof METHODS)[number]) ?? "PIX");
    });
  };

  useEffect(() => {
    if (!open || !payableId) return;
    setError(undefined);
    void getPayableDetailAction({ payableId }).then((result) => {
      if (!result.success) {
        setDetail(undefined);
        setError(result.error);
        return;
      }
      setDetail(result.data);
      setDescription(result.data.description);
      setBeneficiary(result.data.beneficiary);
      setCategoryId(result.data.categoryId ?? "");
      setTotal(result.data.total);
      setCompetenceDate(result.data.competenceDate.slice(0, 10));
      setDueDate(result.data.dueDate.slice(0, 10));
      setNotes(result.data.notes ?? "");
      setPreferredMethod((result.data.preferredMethod as (typeof METHODS)[number]) ?? "PIX");
      setEditing(false);
    });
  }, [open, payableId]);

  useEffect(() => {
    if (open && canManage) {
      void listExpenseCategoriesAction().then((result) => {
        if (result.success) setCategories(result.data);
      });
    }
  }, [open, canManage]);

  function save() {
    if (!payableId || !detail) return;
    startTransition(async () => {
      const result = await updatePayableAction({
        id: payableId,
        description,
        beneficiary,
        categoryId: categoryId || null,
        total: Number(total),
        competenceDate: new Date(`${competenceDate}T12:00:00.000Z`).toISOString(),
        dueDate: new Date(`${dueDate}T12:00:00.000Z`).toISOString(),
        preferredMethod,
        notes: notes.trim() ? notes : null,
      });
      if (!result.success) {
        toast.error(result.error);
        return;
      }
      toast.success(result.message ?? "Conta atualizada");
      setEditing(false);
      load();
      onUpdated();
    });
  }

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent className="flex w-full flex-col overflow-y-auto sm:max-w-lg">
        <SheetHeader>
          <SheetTitle>Conta a pagar</SheetTitle>
          <SheetDescription>Detalhes, histórico de liquidações e edição conforme permissões.</SheetDescription>
        </SheetHeader>

        {error ? (
          <p className="mt-4 text-sm text-destructive">{error}</p>
        ) : !detail ? (
          <p className="mt-4 text-sm text-muted-foreground">Carregando…</p>
        ) : (
          <div className="mt-4 flex min-h-0 flex-1 flex-col gap-4">
            <div className="surface-card space-y-2 p-3 text-sm">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="font-mono text-xs text-muted-foreground">{detail.code}</span>
                <span className={financeStatusTone(detail.obligationStatus)}>
                  {financeStatusLabel(detail.obligationStatus)}
                </span>
              </div>
              {!editing ? (
                <>
                  <p className="font-semibold text-foreground">{detail.description}</p>
                  <p className="text-muted-foreground">{detail.beneficiary}</p>
                  <dl className="grid grid-cols-2 gap-2 text-xs">
                    <div>
                      <dt className="text-muted-foreground">Total</dt>
                      <dd className="font-medium tabular-nums">{moneyBrl.format(Number(detail.total))}</dd>
                    </div>
                    <div>
                      <dt className="text-muted-foreground">Pago</dt>
                      <dd className="font-medium tabular-nums">{moneyBrl.format(Number(detail.paidAmount))}</dd>
                    </div>
                    <div>
                      <dt className="text-muted-foreground">Saldo</dt>
                      <dd className="font-medium tabular-nums">{moneyBrl.format(Number(detail.balance))}</dd>
                    </div>
                    <div>
                      <dt className="text-muted-foreground">Categoria</dt>
                      <dd>{detail.categoryName ?? "—"}</dd>
                    </div>
                    <div>
                      <dt className="text-muted-foreground">Competência</dt>
                      <dd>{formatFinanceDate(detail.competenceDate)}</dd>
                    </div>
                    <div>
                      <dt className="text-muted-foreground">Vencimento</dt>
                      <dd>{formatFinanceDate(detail.dueDate)}</dd>
                    </div>
                  </dl>
                  {detail.notes ? <p className="text-xs text-muted-foreground">{detail.notes}</p> : null}
                  {canManage ? (
                    <Button type="button" size="sm" variant="outline" onClick={() => setEditing(true)}>
                      Editar
                    </Button>
                  ) : null}
                </>
              ) : (
                <div className="space-y-3">
                  <div className="space-y-1">
                    <Label htmlFor="pay-desc">Descrição</Label>
                    <Input id="pay-desc" value={description} onChange={(e) => setDescription(e.target.value)} />
                  </div>
                  <div className="space-y-1">
                    <Label htmlFor="pay-ben">Fornecedor / beneficiário</Label>
                    <Input id="pay-ben" value={beneficiary} onChange={(e) => setBeneficiary(e.target.value)} />
                  </div>
                  <div className="space-y-1">
                    <Label>Categoria</Label>
                    <Select value={categoryId} onValueChange={setCategoryId}>
                      <SelectTrigger>
                        <SelectValue placeholder="Opcional" />
                      </SelectTrigger>
                      <SelectContent>
                        {categories.map((cat) => (
                          <SelectItem key={cat.id} value={cat.id}>
                            {cat.name}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-1">
                    <Label htmlFor="pay-total">Valor total (R$)</Label>
                    <Input
                      id="pay-total"
                      inputMode="decimal"
                      value={total}
                      disabled={!detail.canEditAmount}
                      onChange={(e) => setTotal(e.target.value)}
                    />
                    {!detail.canEditAmount ? (
                      <p className="text-[11px] text-muted-foreground">Conta liquidada: valor total bloqueado.</p>
                    ) : null}
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <div className="space-y-1">
                      <Label htmlFor="pay-comp">Competência</Label>
                      <Input
                        id="pay-comp"
                        type="date"
                        disabled={!detail.canEditDates}
                        value={competenceDate}
                        onChange={(e) => setCompetenceDate(e.target.value)}
                      />
                    </div>
                    <div className="space-y-1">
                      <Label htmlFor="pay-due">Vencimento</Label>
                      <Input
                        id="pay-due"
                        type="date"
                        disabled={!detail.canEditDates}
                        value={dueDate}
                        onChange={(e) => setDueDate(e.target.value)}
                      />
                    </div>
                  </div>
                  <div className="space-y-1">
                    <Label>Forma preferencial</Label>
                    <Select
                      value={preferredMethod}
                      onValueChange={(v) => setPreferredMethod(v as (typeof METHODS)[number])}
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {METHODS.map((m) => (
                          <SelectItem key={m} value={m}>
                            {paymentMethodLabel(m)}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-1">
                    <Label htmlFor="pay-notes">Observações</Label>
                    <Input id="pay-notes" value={notes} onChange={(e) => setNotes(e.target.value)} />
                  </div>
                  <div className="flex gap-2">
                    <Button type="button" size="sm" variant="outline" onClick={() => setEditing(false)} disabled={pending}>
                      Cancelar
                    </Button>
                    <Button type="button" size="sm" onClick={save} disabled={pending}>
                      {pending ? "Salvando…" : "Salvar"}
                    </Button>
                  </div>
                </div>
              )}
            </div>

            <section className="min-h-0 flex-1">
              <h3 className="text-sm font-semibold text-foreground">Histórico de liquidações</h3>
              <p className="text-xs text-muted-foreground">Pagamentos registrados — somente leitura.</p>
              {detail.paymentHistory.length === 0 ? (
                <p className="mt-3 text-sm text-muted-foreground">Nenhum pagamento registrado ainda.</p>
              ) : (
                <ul className="mt-2 divide-y divide-border rounded-lg border border-border">
                  {detail.paymentHistory.map((payment) => (
                    <li key={payment.id} className="space-y-1 px-3 py-2.5 text-xs">
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-medium tabular-nums">{formatFinanceDate(payment.paidAt)}</span>
                        <span className="font-semibold tabular-nums text-foreground">
                          {moneyBrl.format(Number(payment.amount))}
                        </span>
                      </div>
                      <p className="text-muted-foreground">
                        {paymentMethodLabel(payment.method)}
                        {payment.registeredByName ? ` · ${payment.registeredByName}` : ""}
                      </p>
                      <p className="font-mono text-[10px] text-muted-foreground">ID {payment.id.slice(-8)}</p>
                      {payment.notes ? <p className="text-muted-foreground">{payment.notes}</p> : null}
                      <p className="text-muted-foreground">
                        Saldo após pagamento:{" "}
                        <span className="tabular-nums text-foreground">
                          {moneyBrl.format(Number(payment.remainingBalance))}
                        </span>
                      </p>
                    </li>
                  ))}
                </ul>
              )}
            </section>
          </div>
        )}
      </SheetContent>
    </Sheet>
  );
}
