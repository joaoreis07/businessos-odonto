"use client";

import { useEffect, useMemo, useState, useTransition } from "react";
import Link from "next/link";
import { AlertTriangle, Maximize2, RotateCcw, Save, Smile, Undo2 } from "lucide-react";
import { toast } from "sonner";
import type { ToothSurface } from "@prisma/client";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/shared/components/ui/alert-dialog";
import { Button } from "@/shared/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/shared/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/shared/components/ui/select";
import { PageSkeleton } from "@/shared/components/page-skeleton";
import { applyOdontogramChangesAction, getOdontogramAction, listProcedureCatalogAction } from "../actions/odontogram.actions";
import type { OdontogramDTO, OdontogramMutation, ProcedureCatalogItemDTO } from "../dto/odontogram.dto";
import type { DentitionFilter } from "../utils/fdi-notation";
import { mergeOdontogramTeethForDisplay } from "../utils/odontogram-chart-display";
import {
  buildDisplayTeeth,
  selectedToothNumbers,
  type ToothSelection,
} from "../utils/tooth-surfaces";
import { OdontogramCanvas } from "./odontogram-canvas";
import styles from "./odontogram-chart-tab.module.css";
import { OdontogramPatientPicker } from "./odontogram-patient-picker";
import { OdontogramProceduresPanel } from "./odontogram-procedures-panel";
import { ToothPanel } from "./tooth-panel";

export function OdontogramView({
  patientId,
  canManage,
  embedded = false,
}: {
  patientId?: string;
  canManage: boolean;
  embedded?: boolean;
}) {
  const [odontogram, setOdontogram] = useState<OdontogramDTO | null>(null);
  const [catalog, setCatalog] = useState<ProcedureCatalogItemDTO[]>([]);
  const [loading, setLoading] = useState(Boolean(patientId));
  const [error, setError] = useState<string | null>(null);
  const [dentition, setDentition] = useState<DentitionFilter>("PERMANENT");
  const [chartBaseDentition, setChartBaseDentition] = useState<"PERMANENT" | "DECIDUOUS">("PERMANENT");
  const [mixedDentition, setMixedDentition] = useState(false);
  const [procedureEditorOpen, setProcedureEditorOpen] = useState(false);
  const [selected, setSelected] = useState<ToothSelection[]>([]);
  const [draft, setDraft] = useState<OdontogramMutation[]>([]);
  const [saving, startSaving] = useTransition();

  const chartDentition: DentitionFilter = mixedDentition ? "BOTH" : chartBaseDentition;

  useEffect(() => {
    if (!patientId) return;
    let mounted = true;
    setLoading(true);
    void Promise.all([
      getOdontogramAction({ patientId }),
      listProcedureCatalogAction(),
    ]).then(([chart, procedures]) => {
      if (!mounted) return;
      if (!chart.success) {
        setError(chart.error);
      } else {
        setOdontogram(chart.data);
      }
      if (procedures.success) {
        setCatalog(procedures.data);
      } else {
        toast.error(procedures.error);
      }
      setLoading(false);
    });
    return () => {
      mounted = false;
    };
  }, [patientId]);

  const canvasDentition = embedded ? chartDentition : dentition;

  const displayTeeth = useMemo(() => {
    if (!odontogram) return [];
    const merged = mergeOdontogramTeethForDisplay(odontogram.teeth, canvasDentition);
    return buildDisplayTeeth(merged, draft);
  }, [odontogram, draft, canvasDentition]);

  const selectedNumbers = useMemo(() => selectedToothNumbers(selected), [selected]);

  const selectedProcedureIds = useMemo(
    () =>
      odontogram?.teeth
        .filter((tooth) => selectedNumbers.includes(tooth.number))
        .flatMap((tooth) => tooth.procedures.map((procedure) => procedure.id)) ?? [],
    [odontogram, selectedNumbers],
  );

  function selectFace(toothNumber: number, surface: ToothSurface, additive: boolean) {
    setSelected((current) => {
      const existing = current.find((item) => item.toothNumber === toothNumber);

      if (!additive) {
        if (
          current.length === 1 &&
          existing &&
          existing.surfaces.length === 1 &&
          existing.surfaces[0] === surface
        ) {
          return [];
        }
        return [{ toothNumber, surfaces: [surface] }];
      }

      if (!existing) {
        return [...current, { toothNumber, surfaces: [surface] }];
      }

      const withoutWhole = existing.surfaces.filter((item): item is ToothSurface => item !== "WHOLE");
      const hasFace = withoutWhole.includes(surface);
      if (hasFace) {
        const nextSurfaces = withoutWhole.filter((item) => item !== surface);
        if (nextSurfaces.length === 0) {
          return current.filter((item) => item.toothNumber !== toothNumber);
        }
        return current.map((item) =>
          item.toothNumber === toothNumber ? { toothNumber, surfaces: nextSurfaces } : item,
        );
      }

      return current.map((item) =>
        item.toothNumber === toothNumber
          ? { toothNumber, surfaces: [...withoutWhole, surface] }
          : item,
      );
    });
  }

  function selectWhole(toothNumber: number, additive: boolean) {
    setSelected((current) => {
      const existing = current.find((item) => item.toothNumber === toothNumber);

      if (!additive) {
        if (
          current.length === 1 &&
          existing &&
          existing.surfaces.length === 1 &&
          existing.surfaces[0] === "WHOLE"
        ) {
          return [];
        }
        return [{ toothNumber, surfaces: ["WHOLE"] }];
      }

      if (existing) {
        return current.filter((item) => item.toothNumber !== toothNumber);
      }
      return [...current, { toothNumber, surfaces: ["WHOLE"] }];
    });
  }

  function selectRegion(region: "upper" | "lower" | "left" | "right") {
    if (!odontogram) return;
    const values = odontogram.teeth
      .map((tooth) => tooth.number)
      .filter((number) => {
        if (region === "upper") {
          return (
            Math.floor(number / 10) === 1 ||
            Math.floor(number / 10) === 2 ||
            Math.floor(number / 10) === 5 ||
            Math.floor(number / 10) === 6
          );
        }
        if (region === "lower") {
          return (
            Math.floor(number / 10) === 3 ||
            Math.floor(number / 10) === 4 ||
            Math.floor(number / 10) === 7 ||
            Math.floor(number / 10) === 8
          );
        }
        if (region === "left") {
          return (
            number % 10 <= 5 &&
            (Math.floor(number / 10) === 2 ||
              Math.floor(number / 10) === 3 ||
              Math.floor(number / 10) === 6 ||
              Math.floor(number / 10) === 7)
          );
        }
        return (
          number % 10 <= 8 &&
          (Math.floor(number / 10) === 1 ||
            Math.floor(number / 10) === 4 ||
            Math.floor(number / 10) === 5 ||
            Math.floor(number / 10) === 8)
        );
      });
    setSelected(values.map((toothNumber) => ({ toothNumber, surfaces: ["WHOLE"] as ToothSurface[] })));
  }

  function updatePrimarySurfaces(surfaces: ToothSurface[]) {
    if (selected.length !== 1) return;
    const primary = selected[0]!;
    const next = surfaces.length > 0 ? surfaces : ["WHOLE" as ToothSurface];
    setSelected([{ toothNumber: primary.toothNumber, surfaces: next }]);
  }

  function save() {
    if (!odontogram || draft.length === 0) return;
    startSaving(async () => {
      const result = await applyOdontogramChangesAction({
        patientId: odontogram.patient.id,
        expectedUpdatedAt: odontogram.updatedAt,
        changes: draft,
      });
      if (!result.success) {
        toast.error(result.error);
        if (result.error.includes("alterado por outra pessoa")) setError(result.error);
        return;
      }
      setOdontogram(result.data);
      setDraft([]);
      toast.success(result.message ?? "Odontograma salvo");
    });
  }

  if (!patientId) {
    return <OdontogramPatientPicker />;
  }
  if (loading) return <PageSkeleton />;
  if (error || !odontogram) {
    return (
      <div className="surface-card p-6 text-destructive">
        <AlertTriangle className="size-5" />
        <p className="mt-3 font-semibold">Não foi possível carregar o odontograma</p>
        <p className="mt-1 text-sm">{error ?? "Tente novamente."}</p>
        <Button type="button" variant="outline" className="mt-4" onClick={() => window.location.reload()}>
          Tentar novamente
        </Button>
      </div>
    );
  }

  function printChart() {
    window.print();
  }

  function openProcedureEditor() {
    if (!canManage) return;
    if (selected.length === 0) {
      toast.message("Selecione um dente no odontograma antes de adicionar um procedimento.");
      return;
    }
    setProcedureEditorOpen(true);
  }

  function focusTooth(toothNumber: number) {
    setSelected([{ toothNumber, surfaces: ["WHOLE"] }]);
  }

  if (embedded) {
    return (
      <div className={styles.chartTab}>
        <div className={styles.mainGrid}>
          <section id="bos-odontogram-print" className={styles.chartCard}>
            <div className={`${styles.chartToolbar} print:hidden`}>
              <h2 className={styles.chartTitle}>Odontograma</h2>
              <div className={styles.chartToolbarActions}>
                <Select
                  value={chartBaseDentition}
                  onValueChange={(value) => setChartBaseDentition(value as "PERMANENT" | "DECIDUOUS")}
                >
                  <SelectTrigger className={styles.dentitionSelect} aria-label="Dentição">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="PERMANENT">Permanente</SelectItem>
                    <SelectItem value="DECIDUOUS">Decídua</SelectItem>
                  </SelectContent>
                </Select>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  className={`h-9 gap-1.5 font-semibold ${styles.mixedToggle}`}
                  data-active={mixedDentition ? "true" : "false"}
                  onClick={() => setMixedDentition((current) => !current)}
                >
                  <Smile className="size-4 shrink-0" aria-hidden />
                  Dentição mista
                </Button>
                <Button type="button" variant="ghost" size="icon" className="size-9 shrink-0" asChild>
                  <Link
                    href={`/app/odontogram?patientId=${odontogram.patient.id}`}
                    aria-label="Abrir odontograma ampliado"
                  >
                    <Maximize2 className="size-4" />
                  </Link>
                </Button>
              </div>
            </div>

            {canManage ? (
              <div className={`${styles.managerBar} print:hidden`}>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  disabled={draft.length === 0}
                  onClick={() => setDraft((current) => current.slice(0, -1))}
                >
                  <Undo2 className="size-3.5" />
                  Desfazer
                </Button>
                <Button
                  type="button"
                  size="sm"
                  disabled={draft.length === 0 || saving}
                  onClick={save}
                >
                  <Save className="size-3.5" />
                  {saving ? "Salvando..." : `Salvar${draft.length ? ` (${draft.length})` : ""}`}
                </Button>
                {draft.length > 0 ? (
                  <span className="self-center text-xs text-[var(--warning-foreground)]">
                    {draft.length} alteração(ões) pendente(s)
                  </span>
                ) : null}
              </div>
            ) : null}

            <div className={styles.chartBody}>
              <OdontogramCanvas
                teeth={displayTeeth}
                dentition={chartDentition}
                selected={selected}
                variant="chart"
                onSelectFace={selectFace}
                onSelectWhole={selectWhole}
              />
            </div>
          </section>

          <OdontogramProceduresPanel
            odontogram={odontogram}
            canManage={canManage}
            onPrint={printChart}
            onAddProcedure={openProcedureEditor}
            onFocusTooth={focusTooth}
          />
        </div>

        <Dialog open={procedureEditorOpen} onOpenChange={setProcedureEditorOpen}>
          <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-xl print:hidden">
            <DialogHeader>
              <DialogTitle>Adicionar procedimento</DialogTitle>
            </DialogHeader>
            {selected.length > 0 ? (
              <ToothPanel
                odontogram={odontogram}
                displayTeeth={displayTeeth}
                selected={selected}
                catalog={catalog}
                canManage={canManage}
                onDraft={(change) => {
                  setDraft((current) => [...current, change]);
                  setProcedureEditorOpen(false);
                }}
                onPrimarySurfacesChange={updatePrimarySurfaces}
              />
            ) : null}
          </DialogContent>
        </Dialog>
      </div>
    );
  }

  return (
    <div className="min-w-0 space-y-3">
      <header className="flex min-w-0 flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        {embedded ? (
          <p className="text-sm text-muted-foreground">
            Odontograma FDI · versão clínica {odontogram.version}
          </p>
        ) : (
          <div className="min-w-0">
            <p className="text-xs font-semibold uppercase tracking-[0.12em] text-muted-foreground">
              Odontograma clínico
            </p>
            <h2 className="mt-0.5 text-lg font-semibold tracking-[-0.03em] sm:text-xl">
              {odontogram.patient.preferredName || odontogram.patient.name}
            </h2>
            <p className="mt-1 text-sm text-muted-foreground">FDI · versão clínica {odontogram.version}</p>
          </div>
        )}
        <div className="flex min-w-0 flex-col gap-2">
          <div
            className="flex w-full gap-0.5 rounded-lg border border-border bg-card p-0.5 sm:w-auto"
            role="group"
            aria-label="Visualização da dentição"
          >
            {(
              [
                ["PERMANENT", "Permanente"],
                ["DECIDUOUS", "Decídua"],
                ["BOTH", "Ambas"],
              ] as const
            ).map(([value, label]) => (
              <button
                key={value}
                type="button"
                onClick={() => setDentition(value)}
                className={`min-h-10 flex-1 rounded-md px-2.5 text-[12px] font-medium transition sm:min-h-8 sm:flex-none ${
                  dentition === value
                    ? "bg-primary text-primary-foreground"
                    : "text-muted-foreground hover:bg-muted hover:text-foreground"
                }`}
              >
                {label}
              </button>
            ))}
          </div>
          {canManage ? (
            <div className="flex flex-wrap items-center gap-1.5">
              {selectedProcedureIds.length > 0 && (
                <>
                  <Button asChild type="button" variant="outline" size="sm" className="min-h-10 sm:min-h-8">
                    <Link
                      href={`/app/treatment-plans?patientId=${odontogram.patient.id}&procedureIds=${selectedProcedureIds.join(",")}`}
                    >
                      Adicionar ao plano
                    </Link>
                  </Button>
                  <Button asChild type="button" variant="outline" size="sm" className="min-h-10 sm:min-h-8">
                    <Link
                      href={`/app/budgets?patientId=${odontogram.patient.id}&teeth=${selectedNumbers.join(",")}&procedureIds=${selectedProcedureIds.join(",")}`}
                    >
                      Criar orçamento
                    </Link>
                  </Button>
                </>
              )}
              <Button
                type="button"
                variant="outline"
                size="sm"
                className="min-h-10 sm:min-h-8"
                disabled={draft.length === 0}
                onClick={() => setDraft((current) => current.slice(0, -1))}
              >
                <Undo2 className="size-3.5" />
                Desfazer
              </Button>
              <AlertDialog>
                <AlertDialogTrigger asChild>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    className="min-h-10 sm:min-h-8"
                    disabled={draft.length === 0}
                  >
                    <RotateCcw className="size-3.5" />
                    Descartar
                  </Button>
                </AlertDialogTrigger>
                <AlertDialogContent>
                  <AlertDialogHeader>
                    <AlertDialogTitle>Descartar alterações pendentes?</AlertDialogTitle>
                    <AlertDialogDescription>
                      As alterações ainda não salvas serão removidas do rascunho.
                    </AlertDialogDescription>
                  </AlertDialogHeader>
                  <AlertDialogFooter>
                    <AlertDialogCancel>Cancelar</AlertDialogCancel>
                    <AlertDialogAction onClick={() => setDraft([])}>Descartar</AlertDialogAction>
                  </AlertDialogFooter>
                </AlertDialogContent>
              </AlertDialog>
              <Button
                type="button"
                size="sm"
                className="min-h-10 sm:min-h-8"
                disabled={draft.length === 0 || saving}
                onClick={save}
              >
                <Save className="size-3.5" />
                {saving ? "Salvando..." : `Salvar${draft.length ? ` (${draft.length})` : ""}`}
              </Button>
            </div>
          ) : null}
        </div>
      </header>

      {draft.length > 0 ? (
        <p className="text-xs font-medium text-[var(--warning-foreground)]">
          {draft.length} alteração(ões) pendente(s) neste odontograma.
        </p>
      ) : null}

      <div className="flex flex-wrap items-center gap-1.5">
        <span className="self-center text-[11px] font-medium text-muted-foreground">Selecionar</span>
        <Button type="button" variant="outline" size="sm" className="min-h-10 sm:min-h-8" onClick={() => selectRegion("upper")}>
          Superior
        </Button>
        <Button type="button" variant="outline" size="sm" className="min-h-10 sm:min-h-8" onClick={() => selectRegion("lower")}>
          Inferior
        </Button>
        <Button type="button" variant="outline" size="sm" className="min-h-10 sm:min-h-8" onClick={() => selectRegion("left")}>
          Esquerda
        </Button>
        <Button type="button" variant="outline" size="sm" className="min-h-10 sm:min-h-8" onClick={() => selectRegion("right")}>
          Direita
        </Button>
        {selected.length > 0 ? (
          <Button type="button" variant="ghost" size="sm" className="min-h-10 sm:min-h-8" onClick={() => setSelected([])}>
            Limpar
          </Button>
        ) : null}
      </div>

      <div className="grid min-w-0 gap-4 xl:grid-cols-[minmax(0,1.9fr)_minmax(350px,1fr)]">
        <OdontogramCanvas
          teeth={displayTeeth}
          dentition={dentition}
          selected={selected}
          onSelectFace={selectFace}
          onSelectWhole={selectWhole}
        />
        {selected.length ? (
          <ToothPanel
            odontogram={odontogram}
            displayTeeth={displayTeeth}
            selected={selected}
            catalog={catalog}
            canManage={canManage}
            onDraft={(change) => setDraft((current) => [...current, change])}
            onPrimarySurfacesChange={updatePrimarySurfaces}
          />
        ) : (
          <section className="surface-card min-w-0 overflow-hidden">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border px-3 py-3">
              <h2 className="text-base font-semibold">Procedimentos</h2>
              <span className="text-xs text-muted-foreground">{odontogram?.teeth.reduce((total, tooth) => total + tooth.procedures.length, 0) ?? 0} procedimentos</span>
            </div>
            <div className="max-h-[38rem] overflow-auto">
              <table className="w-full min-w-[30rem] text-sm">
                <thead className="sticky top-0 bg-muted/60 text-left text-xs text-muted-foreground">
                  <tr>
                    <th className="px-3 py-2 font-medium">Data</th>
                    <th className="px-3 py-2 font-medium">Dente</th>
                    <th className="px-3 py-2 font-medium">Procedimento</th>
                    <th className="px-3 py-2 font-medium">Face</th>
                    <th className="px-3 py-2 font-medium">Status</th>
                  </tr>
                </thead>
                <tbody>
                  {(odontogram?.teeth.flatMap((tooth) => tooth.procedures.map((procedure) => ({ tooth, procedure }))) ?? []).map(({ tooth, procedure }) => (
                    <tr key={procedure.id} className="border-t border-border align-top">
                      <td className="whitespace-nowrap px-3 py-2.5 text-muted-foreground">{new Intl.DateTimeFormat("pt-BR").format(new Date(procedure.createdAt))}</td>
                      <td className="px-3 py-2.5 font-medium">{tooth.number}</td>
                      <td className="max-w-[15rem] px-3 py-2.5"><span className="block truncate" title={`${procedure.code} · ${procedure.title}`}>{procedure.code} · {procedure.title}</span></td>
                      <td className="px-3 py-2.5 text-muted-foreground">{procedure.surfaces.length ? procedure.surfaces.map((surface) => surface[0]).join(", ") : "—"}</td>
                      <td className="whitespace-nowrap px-3 py-2.5">{procedure.status === "COMPLETED" ? "Executado" : procedure.phase === "CURRENT" ? "Existente" : "A realizar"}</td>
                    </tr>
                  ))}
                  {!odontogram?.teeth.some((tooth) => tooth.procedures.length) ? <tr><td colSpan={5} className="px-3 py-8 text-center text-sm text-muted-foreground">Nenhum procedimento registrado neste odontograma.</td></tr> : null}
                </tbody>
              </table>
            </div>
            <div className="flex flex-wrap items-center gap-x-4 gap-y-2 border-t border-border px-3 py-3 text-xs text-muted-foreground">
              <span className="font-medium text-foreground">Legenda</span>
              <span><i className="mr-1.5 inline-block size-2.5 rounded-sm bg-red-500" />A realizar</span>
              <span><i className="mr-1.5 inline-block size-2.5 rounded-sm bg-green-500" />Executado</span>
              <span><i className="mr-1.5 inline-block size-2.5 rounded-sm bg-sky-500" />Existente</span>
              <span className="ml-auto">Selecione um dente para editar</span>
            </div>
          </section>
        )}
      </div>
    </div>
  );
}
