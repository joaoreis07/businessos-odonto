"use client";

import { useEffect, useMemo, useState, useTransition } from "react";
import { toast } from "sonner";
import {
  approveBudgetAction,
  cancelBudgetAction,
  getBudgetEditorDataAction,
  saveBudgetAction,
  sendBudgetAction,
} from "@/modules/budgets/actions/budget.actions";
import { BudgetEditorScreen, type BudgetDraftItem } from "@/modules/budgets/components/budget-editor-screen";
import type { BudgetDTO, BudgetEditorDataDTO } from "@/modules/budgets/dto/budget.dto";

function budgetToDraftItems(budget: BudgetDTO): BudgetDraftItem[] {
  return budget.items.map((item) => ({
    procedureId: item.procedureId,
    odontogramProcedureId: item.odontogramProcedureId,
    description: item.description,
    code: item.code,
    toothRefs: item.teeth.map((tooth) => ({
      toothNumber: tooth.toothNumber,
      surfaces: [...tooth.surfaces],
    })),
    professionalId: item.professionalId,
    quantity: Number(item.quantity),
    unitPrice: Number(item.unitPrice),
    discount: Number(item.discount),
    notes: item.notes ?? "",
  }));
}

export function PatientBudgetEditorOverlay({
  patientId,
  initialBudget,
  open,
  onClose,
  onSaved,
  canManage,
  canApprove,
  companyName = "Clínica",
  createdByName = "—",
}: {
  patientId: string;
  initialBudget: BudgetDTO | null;
  open: boolean;
  onClose: () => void;
  onSaved: () => void;
  canManage: boolean;
  canApprove: boolean;
  companyName?: string;
  createdByName?: string;
}) {
  const [data, setData] = useState<BudgetEditorDataDTO | null>(null);
  const [editingBudget, setEditingBudget] = useState<BudgetDTO | null>(initialBudget);
  const [title, setTitle] = useState(initialBudget?.title ?? "Proposta de tratamento");
  const [priceTableId, setPriceTableId] = useState(initialBudget?.priceTable?.id ?? "");
  const [notes, setNotes] = useState(initialBudget?.notes ?? "");
  const [discount, setDiscount] = useState(Number(initialBudget?.discount ?? 0));
  const [items, setItems] = useState<BudgetDraftItem[]>(
    initialBudget ? budgetToDraftItems(initialBudget) : [],
  );
  const [saving, startSaving] = useTransition();

  useEffect(() => {
    if (!open) return;
    setEditingBudget(initialBudget);
    setTitle(initialBudget?.title ?? "Proposta de tratamento");
    setPriceTableId(initialBudget?.priceTable?.id ?? "");
    setNotes(initialBudget?.notes ?? "");
    setDiscount(Number(initialBudget?.discount ?? 0));
    setItems(initialBudget ? budgetToDraftItems(initialBudget) : []);
    void getBudgetEditorDataAction().then((result) => {
      if (result.success) setData(result.data);
      else toast.error(result.error);
    });
  }, [initialBudget, open]);

  useEffect(() => {
    document.body.classList.toggle("bos-fullscreen", open);
    return () => document.body.classList.remove("bos-fullscreen");
  }, [open]);

  const subtotal = useMemo(
    () => items.reduce((sum, item) => sum + item.quantity * item.unitPrice - item.discount, 0),
    [items],
  );
  const total = Math.max(0, subtotal - discount);

  const readOnly =
    !canManage ||
    Boolean(
      editingBudget &&
        !["DRAFT", "SENT"].includes(editingBudget.status),
    );

  function save() {
    if (readOnly) return;
    startSaving(async () => {
      const result = await saveBudgetAction({
        id: editingBudget?.id,
        expectedUpdatedAt: editingBudget?.updatedAt,
        patientId,
        priceTableId: priceTableId || null,
        title,
        notes: notes || null,
        discount,
        items: items.map((item) => ({
          procedureId: item.procedureId,
          odontogramProcedureId: item.odontogramProcedureId,
          description: item.description,
          code: item.code,
          teeth: item.toothRefs,
          professionalId: item.professionalId,
          quantity: item.quantity,
          unitPrice: item.unitPrice,
          discount: item.discount,
          notes: item.notes || null,
        })),
      });
      if (!result.success) {
        toast.error(result.error);
        return;
      }
      toast.success(result.message ?? "Orçamento salvo");
      setEditingBudget(result.data);
      onSaved();
    });
  }

  function send() {
    if (!editingBudget) {
      toast.error("Salve o orçamento antes de enviar.");
      return;
    }
    startSaving(async () => {
      const result = await sendBudgetAction({
        id: editingBudget.id,
        expectedUpdatedAt: editingBudget.updatedAt,
      });
      if (!result.success) {
        toast.error(result.error);
        return;
      }
      toast.success(result.message ?? "Orçamento enviado");
      setEditingBudget(result.data);
      onSaved();
    });
  }

  function approve() {
    if (!editingBudget) return;
    startSaving(async () => {
      const result = await approveBudgetAction({
        id: editingBudget.id,
        expectedUpdatedAt: editingBudget.updatedAt,
      });
      if (!result.success) {
        toast.error(result.error);
        return;
      }
      toast.success(result.message ?? "Orçamento aprovado");
      setEditingBudget(result.data);
      onSaved();
      onClose();
    });
  }

  function cancelBudget() {
    if (!editingBudget) {
      onClose();
      return;
    }
    startSaving(async () => {
      const result = await cancelBudgetAction({
        id: editingBudget.id,
        expectedUpdatedAt: editingBudget.updatedAt,
      });
      if (!result.success) {
        toast.error(result.error);
        return;
      }
      toast.success(result.message ?? "Orçamento cancelado");
      onSaved();
      onClose();
    });
  }

  if (!open || !data) return null;

  return (
    <div className="fixed inset-0 z-50 bg-background">
      <BudgetEditorScreen
        data={data}
        editingBudget={editingBudget}
        patient={patientId}
        title={title}
        priceTableId={priceTableId}
        notes={notes}
        items={items}
        discount={discount}
        subtotal={subtotal}
        total={total}
        saving={saving}
        canManage={canManage && !readOnly}
        canApprove={canApprove}
        companyName={companyName}
        createdByName={createdByName}
        onPatientChange={() => undefined}
        onTitleChange={setTitle}
        onPriceTableChange={setPriceTableId}
        onNotesChange={setNotes}
        onDiscountChange={setDiscount}
        onItemsChange={readOnly ? () => undefined : setItems}
        onSave={save}
        onCancel={onClose}
        onSend={send}
        onApprove={approve}
        onCancelBudget={cancelBudget}
      />
    </div>
  );
}
