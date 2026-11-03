"use client";

import { useEffect, useId, useMemo, useState, useTransition } from "react";
import { toast } from "sonner";
import { Button } from "@/shared/components/ui/button";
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
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/shared/components/ui/select";
import {
  createPayableAction,
  listExpenseCategoriesAction,
  registerPayablePaymentAction,
  registerPaymentAction,
} from "../actions/finance.actions";

const METHODS = ["PIX", "CASH", "CARD_CREDIT", "CARD_DEBIT", "BOLETO", "TRANSFER", "OTHER"] as const;

type OpenInstallmentOption = {
  installmentId: string;
  label: string;
  balance: string;
};

type OpenPayableOption = {
  id: string;
  label: string;
  balance: string;
};

export function GlobalFinanceMovementDialog({
  open,
  onOpenChange,
  onSuccess,
  openInstallments,
  openPayables,
  canReceive,
  canManage,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSuccess: () => void;
  openInstallments: OpenInstallmentOption[];
  openPayables: OpenPayableOption[];
  canReceive: boolean;
  canManage: boolean;
}) {
  const requestSeed = useId();
  const [pending, start] = useTransition();
  const [movementType, setMovementType] = useState<"RECEIVE" | "PAYABLE" | "EXPENSE" | "PAY_PAYABLE">(
    "RECEIVE",
  );
  const [categories, setCategories] = useState<{ id: string; name: string }[]>([]);
  const [installmentId, setInstallmentId] = useState("");
  const [payableId, setPayableId] = useState("");
  const [amount, setAmount] = useState("");
  const [method, setMethod] = useState<(typeof METHODS)[number]>("PIX");
  const [description, setDescription] = useState("");
  const [beneficiary, setBeneficiary] = useState("");
  const [categoryId, setCategoryId] = useState<string>("");
  const [dueDate, setDueDate] = useState("");
  const [competenceDate, setCompetenceDate] = useState("");

  useEffect(() => {
    if (!open || !canManage) return;
    void listExpenseCategoriesAction().then((result) => {
      if (result.success) setCategories(result.data);
    });
  }, [open, canManage]);

  useEffect(() => {
    if (!open) return;
    const today = new Date().toISOString().slice(0, 10);
    setDueDate(today);
    setCompetenceDate(today);
    setInstallmentId(openInstallments[0]?.installmentId ?? "");
    setPayableId(openPayables[0]?.id ?? "");
    if (openInstallments[0]) setAmount(openInstallments[0].balance);
    else if (openPayables[0]) setAmount(openPayables[0].balance);
    else setAmount("");
  }, [open, openInstallments, openPayables]);

  const availableTypes = useMemo(
    () => [
      ...(canReceive ? (["RECEIVE"] as const) : []),
      ...(canManage ? (["PAYABLE", "EXPENSE", "PAY_PAYABLE"] as const) : []),
    ],
    [canReceive, canManage],
  );

  useEffect(() => {
    if (availableTypes.length && !availableTypes.includes(movementType)) {
      setMovementType(availableTypes[0]);
    }
  }, [availableTypes, movementType]);

  function submit() {
    start(async () => {
      const paidAt = new Date().toISOString();
      const clientRequestId = `${requestSeed}-${Date.now()}`;

      if (movementType === "RECEIVE") {
        const result = await registerPaymentAction({
          installmentId,
          amount: Number(amount),
          method,
          paidAt,
        });
        if (!result.success) {
          toast.error(result.error);
          return;
        }
        toast.success(result.message ?? "Recebimento registrado");
      } else if (movementType === "PAY_PAYABLE") {
        const result = await registerPayablePaymentAction({
          payableId,
          amount: Number(amount),
          method,
          paidAt,
          clientRequestId,
        });
        if (!result.success) {
          toast.error(result.error);
          return;
        }
        toast.success(result.message ?? "Pagamento registrado");
      } else {
        const total = Number(amount);
        const isoDue = new Date(`${dueDate}T12:00:00.000Z`).toISOString();
        const isoComp = new Date(`${competenceDate}T12:00:00.000Z`).toISOString();
        const result = await createPayableAction({
          description,
          beneficiary,
          categoryId: categoryId || null,
          total,
          dueDate: isoDue,
          competenceDate: isoComp,
          preferredMethod: method,
          payImmediately: movementType === "EXPENSE",
          immediatePayment:
            movementType === "EXPENSE"
              ? { amount: total, method, paidAt, clientRequestId }
              : undefined,
        });
        if (!result.success) {
          toast.error(result.error);
          return;
        }
        toast.success(result.message ?? "Movimentação registrada");
      }
      onOpenChange(false);
      onSuccess();
    });
  }

  if (!availableTypes.length) return null;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>Nova movimentação</DialogTitle>
        </DialogHeader>
        <div className="space-y-3">
          <div className="space-y-1.5">
            <Label>Tipo</Label>
            <Select value={movementType} onValueChange={(v) => setMovementType(v as typeof movementType)}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {canReceive ? <SelectItem value="RECEIVE">Recebimento (parcela)</SelectItem> : null}
                {canManage ? <SelectItem value="PAYABLE">Conta a pagar</SelectItem> : null}
                {canManage ? <SelectItem value="EXPENSE">Despesa paga</SelectItem> : null}
                {canManage ? <SelectItem value="PAY_PAYABLE">Pagar conta a pagar</SelectItem> : null}
              </SelectContent>
            </Select>
          </div>

          {movementType === "RECEIVE" ? (
            <div className="space-y-1.5">
              <Label>Parcela</Label>
              <Select value={installmentId} onValueChange={setInstallmentId}>
                <SelectTrigger>
                  <SelectValue placeholder="Selecione a parcela" />
                </SelectTrigger>
                <SelectContent>
                  {openInstallments.map((row) => (
                    <SelectItem key={row.installmentId} value={row.installmentId}>
                      {row.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          ) : null}

          {movementType === "PAY_PAYABLE" ? (
            <div className="space-y-1.5">
              <Label>Conta a pagar</Label>
              <Select value={payableId} onValueChange={setPayableId}>
                <SelectTrigger>
                  <SelectValue placeholder="Selecione a conta" />
                </SelectTrigger>
                <SelectContent>
                  {openPayables.map((row) => (
                    <SelectItem key={row.id} value={row.id}>
                      {row.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          ) : null}

          {(movementType === "PAYABLE" || movementType === "EXPENSE") && (
            <>
              <div className="space-y-1.5">
                <Label htmlFor="gf-desc">Descrição</Label>
                <Input id="gf-desc" value={description} onChange={(e) => setDescription(e.target.value)} />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="gf-ben">Fornecedor / beneficiário</Label>
                <Input id="gf-ben" value={beneficiary} onChange={(e) => setBeneficiary(e.target.value)} />
              </div>
              <div className="space-y-1.5">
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
              <div className="grid grid-cols-2 gap-2">
                <div className="space-y-1.5">
                  <Label htmlFor="gf-comp">Competência</Label>
                  <Input id="gf-comp" type="date" value={competenceDate} onChange={(e) => setCompetenceDate(e.target.value)} />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="gf-due">Vencimento</Label>
                  <Input id="gf-due" type="date" value={dueDate} onChange={(e) => setDueDate(e.target.value)} />
                </div>
              </div>
            </>
          )}

          <div className="grid grid-cols-2 gap-2">
            <div className="space-y-1.5">
              <Label htmlFor="gf-amount">Valor (R$)</Label>
              <Input id="gf-amount" inputMode="decimal" value={amount} onChange={(e) => setAmount(e.target.value)} />
            </div>
            <div className="space-y-1.5">
              <Label>Forma</Label>
              <Select value={method} onValueChange={(v) => setMethod(v as (typeof METHODS)[number])}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {METHODS.map((m) => (
                    <SelectItem key={m} value={m}>
                      {m}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
        </div>
        <DialogFooter>
          <Button type="button" variant="outline" onClick={() => onOpenChange(false)} disabled={pending}>
            Cancelar
          </Button>
          <Button type="button" onClick={submit} disabled={pending}>
            {pending ? "Salvando…" : "Confirmar"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
