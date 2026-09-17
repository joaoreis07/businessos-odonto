"use client";

import { useMemo, useState } from "react";
import type { ToothSurface } from "@prisma/client";
import { PageHeader } from "@/shared/components/page-header";
import { Button } from "@/shared/components/ui/button";
import { OdontogramCanvas } from "@/modules/odontogram/components/odontogram-canvas";
import { CONDITION_CATALOG, type ConditionCode } from "@/modules/odontogram/utils/fdi-notation";
import type { DentitionFilter } from "@/modules/odontogram/utils/fdi-notation";
import { SURFACE_LABELS, type ToothSelection } from "@/modules/odontogram/utils/tooth-surfaces";
import { cn } from "@/shared/lib/utils";
import { BudgetFormDialog } from "../dialogs";
import { useDemoStore } from "../store";

const DENTITION: { id: DentitionFilter; label: string }[] = [
  { id: "PERMANENT", label: "Permanente" },
  { id: "DECIDUOUS", label: "Decídua" },
  { id: "BOTH", label: "Ambas" },
];

const SELECT_CLASS =
  "h-10 rounded-lg border border-border bg-background px-3 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring";

export function DemoOdontogram({
  patientId,
  patientName,
}: {
  patientId?: string;
  patientName?: string;
}) {
  const { patients, getTeeth, addToothCondition, addTreatmentItem } = useDemoStore();
  const [selectedPatientId, setSelectedPatientId] = useState(patientId ?? patients[0]?.id ?? "");
  const activePatientId = patientId ?? selectedPatientId;
  const patient = patients.find((item) => item.id === activePatientId);
  const teeth = getTeeth(activePatientId);
  const [dentition, setDentition] = useState<DentitionFilter>("PERMANENT");
  const [selected, setSelected] = useState<ToothSelection[]>([
    { toothNumber: 16, surfaces: ["OCCLUSAL", "DISTAL"] },
  ]);
  const [budgetOpen, setBudgetOpen] = useState(false);

  const selectedTooth = selected[0]?.toothNumber ?? 16;
  const selectedSurfaces = selected.find((item) => item.toothNumber === selectedTooth)?.surfaces ?? [];
  const tooth = teeth.find((item) => item.number === selectedTooth);
  const conditions = tooth?.conditions ?? [];
  const procedures = tooth?.procedures ?? [];
  const teethLabel =
    selectedSurfaces.length > 0
      ? `${selectedTooth} (${selectedSurfaces.map((surface) => SURFACE_LABELS[surface]).join(", ")})`
      : String(selectedTooth);

  function onSelectFace(toothNumber: number, surface: ToothSurface, additive: boolean) {
    setSelected((current) => {
      if (additive) {
        const existing = current.find((item) => item.toothNumber === toothNumber);
        if (!existing) return [...current, { toothNumber, surfaces: [surface] }];
        const surfaces = existing.surfaces.includes(surface)
          ? existing.surfaces.filter((item) => item !== surface)
          : [...existing.surfaces, surface];
        return current.map((item) => (item.toothNumber === toothNumber ? { ...item, surfaces } : item));
      }
      return [{ toothNumber, surfaces: [surface] }];
    });
  }

  function onSelectWhole(toothNumber: number, additive: boolean) {
    setSelected((current) => {
      if (additive) {
        if (current.some((item) => item.toothNumber === toothNumber)) {
          return current.filter((item) => item.toothNumber !== toothNumber);
        }
        return [...current, { toothNumber, surfaces: [] }];
      }
      return [{ toothNumber, surfaces: [] }];
    });
  }

  const patientOptions = useMemo(() => patients, [patients]);

  return (
    <div className="min-w-0 space-y-4">
      <PageHeader
        title="Odontograma clínico"
        description={`FDI · versão clínica 1 · ${patient?.name ?? patientName ?? "Paciente"}`}
        actions={
          <div className="flex flex-wrap items-center gap-2">
            {patientId ? null : (
              <select
                className={SELECT_CLASS}
                value={activePatientId}
                onChange={(event) => setSelectedPatientId(event.target.value)}
                aria-label="Paciente do odontograma"
              >
                {patientOptions.map((item) => (
                  <option key={item.id} value={item.id}>
                    {item.name}
                  </option>
                ))}
              </select>
            )}
            <div className="flex rounded-lg border border-border p-0.5">
              {DENTITION.map((option) => (
                <button
                  key={option.id}
                  type="button"
                  onClick={() => setDentition(option.id)}
                  className={cn(
                    "min-h-10 rounded-md px-3 text-sm font-medium sm:min-h-8",
                    dentition === option.id
                      ? "bg-primary text-primary-foreground"
                      : "text-muted-foreground hover:text-foreground",
                  )}
                >
                  {option.label}
                </button>
              ))}
            </div>
          </div>
        }
      />

      <div className="grid min-w-0 gap-4 xl:grid-cols-[minmax(0,1fr)_18rem]">
        <OdontogramCanvas
          teeth={teeth}
          dentition={dentition}
          selected={selected}
          onSelectFace={onSelectFace}
          onSelectWhole={onSelectWhole}
        />

        <aside className="surface-card min-w-0 p-4 sm:p-5">
          <p className="text-[15px] font-semibold tracking-[-0.01em] text-foreground">Dente {selectedTooth}</p>
          <p className="mt-0.5 font-mono text-xs text-muted-foreground">Notação FDI</p>

          <div className="mt-4 space-y-3 border-t border-border pt-4">
            {conditions.length === 0 && procedures.length === 0 ? (
              <p className="text-sm text-muted-foreground">Nenhum registro neste dente.</p>
            ) : null}
            {conditions.map((item) => (
              <div key={item.id}>
                <p className="text-sm font-medium text-foreground">{item.title}</p>
                <p className="text-xs text-muted-foreground">
                  {item.surfaces.map((surface) => SURFACE_LABELS[surface]).join(", ") || "Dente inteiro"}
                </p>
              </div>
            ))}
            {procedures.map((item) => (
              <div key={item.id}>
                <p className="text-sm font-medium text-foreground">{item.title}</p>
                <p className="text-xs text-muted-foreground">
                  {item.surfaces.map((surface) => SURFACE_LABELS[surface]).join(", ") || "Dente inteiro"}
                </p>
              </div>
            ))}
          </div>

          <div className="mt-4">
            <p className="text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">Condições</p>
            <ul className="mt-2 flex flex-wrap gap-1.5">
              {Object.entries(CONDITION_CATALOG).map(([code, item]) => (
                <li key={code}>
                  <button
                    type="button"
                    className="rounded-md border border-border px-2 py-1 text-[11px] text-muted-foreground hover:bg-muted"
                    onClick={() =>
                      addToothCondition(activePatientId, selectedTooth, code as ConditionCode, selectedSurfaces)
                    }
                  >
                    {item.title}
                  </button>
                </li>
              ))}
            </ul>
          </div>

          <p className="mt-4 text-[11px] text-muted-foreground">Faces: M · D · O/I · V · L/P</p>

          <div className="mt-4 space-y-2">
            <Button
              type="button"
              variant="outline"
              className="w-full min-h-10 sm:min-h-8"
              onClick={() =>
                addTreatmentItem(
                  activePatientId,
                  conditions[0]?.title ?? "Procedimento",
                  teethLabel,
                )
              }
            >
              Adicionar ao plano
            </Button>
            <Button type="button" className="w-full min-h-10 sm:min-h-8" onClick={() => setBudgetOpen(true)}>
              Criar orçamento
            </Button>
          </div>
        </aside>
      </div>

      <BudgetFormDialog
        open={budgetOpen}
        onOpenChange={setBudgetOpen}
        patientId={activePatientId}
        title={`Dente ${selectedTooth}`}
        procedure={conditions[0]?.title ?? procedures[0]?.title ?? "Procedimento"}
        teeth={teethLabel}
      />
    </div>
  );
}
