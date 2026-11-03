"use client";

import { useCallback, useEffect, useMemo, useState, useTransition } from "react";
import { ChevronDown, CirclePlus, Printer, Trash2 } from "lucide-react";
import { toast } from "sonner";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/shared/components/ui/collapsible";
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
import { Textarea } from "@/shared/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/shared/components/ui/select";
import {
  createEvolutionAction,
  deleteEvolutionAction,
  getClinicalRecordAction,
  getClinicalRecordEditorDataAction,
} from "@/modules/clinical-records/actions/clinical-record.actions";
import type {
  ClinicalEvolutionDTO,
  ClinicalRecordEditorDataDTO,
} from "@/modules/clinical-records/dto/clinical-record.dto";
import { parseTeethInput } from "@/modules/clinical-records/schemas/clinical-record.schemas";
import { listTreatmentPlansAction } from "@/modules/treatment-plans/actions/treatment-plan.actions";
import type { TreatmentPlanDTO } from "@/modules/treatment-plans/dto/treatment-plan.dto";
import { formatToothRefsCompact } from "@/modules/odontogram/utils/tooth-surfaces";
import {
  filterApprovedPlansForAccordion,
  filterEvolutionsByProcedureList,
  planStatusChartLabel,
  planTotalValue,
  type ClinicalProcedureFilter,
} from "../../utils/treatment-plan-chart.utils";
import type { PatientClientDTO } from "../../dto/patient.dto";
import styles from "./treatment-plan.module.css";

const money = new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" });
const dateFmt = new Intl.DateTimeFormat("pt-BR");

function toLocalInput(iso?: string) {
  const date = iso ? new Date(iso) : new Date();
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}`;
}

function evolutionProcedureLabel(row: ClinicalEvolutionDTO): string {
  if (row.procedure?.name) return row.procedure.name;
  if (row.treatmentPlanItem?.title) return row.treatmentPlanItem.title;
  return row.title;
}

function nextAppointmentDetail(row: ClinicalEvolutionDTO): string {
  if (!row.appointment) return "—";
  const when = dateFmt.format(new Date(row.appointment.startsAt));
  const proc = row.appointment.procedure?.trim();
  return proc ? `${when} · ${proc}` : when;
}

export function PatientTreatmentPlanTab({
  patient,
  canViewTreatmentPlans,
  canViewClinical,
  canManageClinical,
}: {
  patient: PatientClientDTO;
  canViewTreatmentPlans: boolean;
  canViewClinical: boolean;
  canManageClinical: boolean;
}) {
  const [plans, setPlans] = useState<TreatmentPlanDTO[]>([]);
  const [evolutions, setEvolutions] = useState<ClinicalEvolutionDTO[]>([]);
  const [editor, setEditor] = useState<ClinicalRecordEditorDataDTO | null>(null);
  const [procedureFilter, setProcedureFilter] = useState<ClinicalProcedureFilter>("all");
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [plansOpen, setPlansOpen] = useState(true);
  const [chartOpen, setChartOpen] = useState(true);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [form, setForm] = useState({
    title: "",
    description: "",
    occurredAt: toLocalInput(),
    professionalId: "",
    teeth: "",
  });
  const [pending, start] = useTransition();

  const load = useCallback(async () => {
    setLoadError(null);
    setLoading(true);
    const tasks: Promise<void>[] = [];

    if (canViewTreatmentPlans) {
      tasks.push(
        listTreatmentPlansAction({ patientId: patient.id }).then((result) => {
          if (result.success) setPlans(result.data);
          else throw new Error(result.error);
        }),
      );
    } else {
      setPlans([]);
    }

    if (canViewClinical) {
      tasks.push(
        getClinicalRecordAction({ patientId: patient.id }).then((result) => {
          if (result.success) setEvolutions(result.data.evolutions);
          else throw new Error(result.error);
        }),
      );
      if (canManageClinical) {
        tasks.push(
          getClinicalRecordEditorDataAction({ patientId: patient.id }).then((result) => {
            if (result.success) setEditor(result.data);
          }),
        );
      }
    } else {
      setEvolutions([]);
    }

    try {
      await Promise.all(tasks);
    } catch (error) {
      setLoadError(error instanceof Error ? error.message : "Não foi possível carregar a aba.");
    } finally {
      setLoading(false);
    }
  }, [canManageClinical, canViewClinical, canViewTreatmentPlans, patient.id]);

  useEffect(() => {
    void load();
  }, [load]);

  const approvedPlans = useMemo(() => filterApprovedPlansForAccordion(plans), [plans]);
  const visibleEvolutions = useMemo(
    () => filterEvolutionsByProcedureList(evolutions, procedureFilter),
    [evolutions, procedureFilter],
  );

  function printClinicalChart() {
    window.print();
  }

  function openNewEvolution() {
    setForm({
      title: "",
      description: "",
      occurredAt: toLocalInput(),
      professionalId: editor?.professionals[0]?.id ?? "",
      teeth: "",
    });
    setDialogOpen(true);
  }

  function saveEvolution() {
    start(async () => {
      const teeth = parseTeethInput(form.teeth);
      const occurredAt = new Date(form.occurredAt);
      if (Number.isNaN(occurredAt.getTime())) {
        toast.error("Data e hora inválidas.");
        return;
      }
      const result = await createEvolutionAction({
        patientId: patient.id,
        title: form.title.trim(),
        description: form.description.trim(),
        professionalId: form.professionalId || null,
        occurredAt: occurredAt.toISOString(),
        teeth,
      });
      if (!result.success) {
        toast.error(result.error);
        return;
      }
      toast.success(result.message ?? "Registro clínico salvo");
      setDialogOpen(false);
      await load();
    });
  }

  function removeEvolution(row: ClinicalEvolutionDTO) {
    start(async () => {
      const result = await deleteEvolutionAction({
        id: row.id,
        expectedUpdatedAt: row.updatedAt,
      });
      if (!result.success) {
        toast.error(result.error);
        return;
      }
      toast.success(result.message ?? "Registro removido");
      await load();
    });
  }

  if (!canViewTreatmentPlans && !canViewClinical) {
    return (
      <p className="text-sm text-muted-foreground">
        Você não tem permissão para visualizar planos ou ficha clínica deste paciente.
      </p>
    );
  }

  if (loading) {
    return <p className="text-sm text-muted-foreground">Carregando plano e ficha clínica…</p>;
  }

  if (loadError) {
    return (
      <div className="flex flex-col items-center gap-3 py-12 text-center">
        <p className="text-sm text-destructive">{loadError}</p>
        <Button type="button" variant="outline" onClick={() => void load()}>
          Tentar novamente
        </Button>
      </div>
    );
  }

  return (
    <div className={`mx-auto flex min-w-0 max-w-[1600px] flex-col gap-4 ${styles.root}`}>
      {canViewTreatmentPlans ? (
        <Collapsible open={plansOpen} onOpenChange={setPlansOpen}>
          <section className="overflow-hidden rounded-[10px] border border-[var(--card-border-warm)] bg-white shadow-sm">
            <CollapsibleTrigger className="flex w-full items-center justify-between gap-3 bg-gradient-to-b from-[#ececec] to-[#e2e2e2] px-4 py-3 text-left text-[15px] font-bold text-foreground">
              Planos de Tratamento Aprovados
              <ChevronDown
                className={`size-5 shrink-0 text-muted-foreground transition-transform ${plansOpen ? "rotate-180" : ""}`}
                aria-hidden
              />
            </CollapsibleTrigger>
            <CollapsibleContent>
              {approvedPlans.length === 0 ? (
                <p className="px-4 py-6 text-sm text-muted-foreground">
                  Nenhum plano com orçamento aprovado para este paciente.
                </p>
              ) : (
                <ul className="divide-y divide-[var(--card-border-warm)]">
                  {approvedPlans.map((plan) => (
                    <li
                      key={plan.id}
                      className="flex flex-wrap items-center gap-x-6 gap-y-2 px-4 py-3 text-sm"
                    >
                      <span className="tabular-nums text-foreground">
                        {dateFmt.format(new Date(plan.createdAt))}
                      </span>
                      <span className="min-w-0 text-foreground">
                        Profissional:{" "}
                        <strong className="font-bold text-primary">
                          {plan.responsibleProfessional?.name?.toUpperCase() ?? "—"}
                        </strong>
                      </span>
                      <span className="tabular-nums text-foreground">
                        Valor Total: {money.format(planTotalValue(plan))}
                      </span>
                      <span className="inline-flex items-center gap-2">
                        Status:{" "}
                        <span className="rounded-md bg-[var(--warning-surface)] px-2.5 py-0.5 text-xs font-semibold text-[var(--warning-foreground)]">
                          {planStatusChartLabel(plan.status)}
                        </span>
                      </span>
                      <ChevronDown className="ml-auto size-4 text-muted-foreground" aria-hidden />
                    </li>
                  ))}
                </ul>
              )}
            </CollapsibleContent>
          </section>
        </Collapsible>
      ) : null}

      {canViewClinical ? (
        <Collapsible open={chartOpen} onOpenChange={setChartOpen}>
          <section
            id="bos-clinical-chart-print"
            className="overflow-hidden rounded-[10px] border border-[var(--card-border-warm)] bg-white shadow-sm print:border-0 print:shadow-none"
          >
            <CollapsibleTrigger className="flex w-full items-center justify-between gap-3 bg-gradient-to-b from-[#ececec] to-[#e2e2e2] px-4 py-3 text-left text-[15px] font-bold text-foreground print:hidden">
              Ficha Clínica
              <ChevronDown
                className={`size-5 shrink-0 text-muted-foreground transition-transform ${chartOpen ? "rotate-180" : ""}`}
                aria-hidden
              />
            </CollapsibleTrigger>
            <CollapsibleContent className={styles.chartBody}>
              <div className={`${styles.chartToolbar} print:hidden`}>
                <Select
                  value={procedureFilter}
                  onValueChange={(value) => setProcedureFilter(value as ClinicalProcedureFilter)}
                >
                  <SelectTrigger
                    id="procedure-filter"
                    aria-label="Listar Procedimentos"
                    className={styles.chartFilterTrigger}
                  >
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">Listar Procedimentos</SelectItem>
                    <SelectItem value="executed">Procedimentos executados</SelectItem>
                  </SelectContent>
                </Select>
                <div className={styles.chartActions}>
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    className="h-9 gap-1.5 px-3 font-bold text-primary hover:bg-[var(--primary-tint)]"
                    onClick={printClinicalChart}
                  >
                    <Printer className="size-4 shrink-0" aria-hidden />
                    Imprimir
                  </Button>
                  {canManageClinical ? (
                    <Button
                      type="button"
                      size="sm"
                      className="h-9 gap-1.5 px-3 font-bold"
                      disabled={pending}
                      onClick={openNewEvolution}
                    >
                      <CirclePlus className="size-4 shrink-0" aria-hidden />
                      Novo
                    </Button>
                  ) : null}
                </div>
              </div>

              <div className={styles.chartTableWrap}>
                <table className={`w-full min-w-[960px] border-collapse text-sm ${styles.chartTable}`}>
                  <thead>
                    <tr className="text-left font-bold text-foreground">
                      <th>Ações</th>
                      <th className="underline decoration-2 underline-offset-[3px]">Data</th>
                      <th>Dente</th>
                      <th>Procedimentos Executados</th>
                      <th>Profissional</th>
                      <th>Detalhes Próx. Consulta</th>
                      <th>Obs</th>
                      <th>Assinatura Paciente</th>
                    </tr>
                  </thead>
                  <tbody>
                    {visibleEvolutions.length === 0
                      ? Array.from({ length: 5 }).map((_, index) => (
                          <tr
                            key={`empty-${index}`}
                            className={`${styles.chartEmptyRow} ${index % 2 === 0 ? "bg-[#fafafa]" : "bg-white"}`}
                          >
                            <td colSpan={8} />
                          </tr>
                        ))
                      : visibleEvolutions.map((row, index) => (
                          <tr
                            key={row.id}
                            className={index % 2 === 0 ? "bg-[#fafafa]" : "bg-white"}
                          >
                            <td className="px-2 py-2">
                              {canManageClinical ? (
                                <Button
                                  type="button"
                                  variant="ghost"
                                  size="icon"
                                  className="size-8 text-destructive"
                                  aria-label="Excluir registro clínico"
                                  disabled={pending}
                                  onClick={() => removeEvolution(row)}
                                >
                                  <Trash2 className="size-4" />
                                </Button>
                              ) : (
                                "—"
                              )}
                            </td>
                            <td className="whitespace-nowrap px-2 py-2 tabular-nums">
                              {dateFmt.format(new Date(row.occurredAt))}
                            </td>
                            <td className="px-2 py-2 tabular-nums text-muted-foreground">
                              {row.teeth.length ? formatToothRefsCompact(row.teeth) : "—"}
                            </td>
                            <td className="max-w-[200px] px-2 py-2">{evolutionProcedureLabel(row)}</td>
                            <td className="px-2 py-2">{row.professional?.name ?? row.authorName ?? "—"}</td>
                            <td className="max-w-[180px] px-2 py-2 text-muted-foreground">
                              {nextAppointmentDetail(row)}
                            </td>
                            <td className="max-w-[120px] truncate px-2 py-2 text-muted-foreground">
                              {row.notes?.trim() || "—"}
                            </td>
                            <td className="px-2 py-2 text-muted-foreground">Não assinado</td>
                          </tr>
                        ))}
                  </tbody>
                </table>
              </div>
            </CollapsibleContent>
          </section>
        </Collapsible>
      ) : null}

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="sm:max-w-lg print:hidden">
          <DialogHeader>
            <DialogTitle>Novo registro clínico</DialogTitle>
          </DialogHeader>
          <div className="grid gap-3">
            <div className="space-y-1">
              <Label htmlFor="evo-title">Título</Label>
              <Input
                id="evo-title"
                value={form.title}
                onChange={(e) => setForm((c) => ({ ...c, title: e.target.value }))}
                placeholder="Ex.: Restauração — dente 36"
              />
            </div>
            <div className="space-y-1">
              <Label htmlFor="evo-desc">Procedimentos / evolução</Label>
              <Textarea
                id="evo-desc"
                rows={4}
                value={form.description}
                onChange={(e) => setForm((c) => ({ ...c, description: e.target.value }))}
                placeholder="Descreva o procedimento realizado."
              />
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              <div className="space-y-1">
                <Label htmlFor="evo-when">Data e hora</Label>
                <Input
                  id="evo-when"
                  type="datetime-local"
                  value={form.occurredAt}
                  onChange={(e) => setForm((c) => ({ ...c, occurredAt: e.target.value }))}
                />
              </div>
              <div className="space-y-1">
                <Label htmlFor="evo-prof">Profissional</Label>
                <select
                  id="evo-prof"
                  className="flex h-10 w-full rounded-md border border-input bg-background px-3 text-sm"
                  value={form.professionalId}
                  onChange={(e) => setForm((c) => ({ ...c, professionalId: e.target.value }))}
                >
                  <option value="">Selecione</option>
                  {editor?.professionals.map((pro) => (
                    <option key={pro.id} value={pro.id}>
                      {pro.name}
                    </option>
                  ))}
                </select>
              </div>
            </div>
            <div className="space-y-1">
              <Label htmlFor="evo-teeth">Dentes (FDI, opcional)</Label>
              <Input
                id="evo-teeth"
                value={form.teeth}
                onChange={(e) => setForm((c) => ({ ...c, teeth: e.target.value }))}
                placeholder="36, 16"
              />
            </div>
          </div>
          <DialogFooter className="gap-2">
            <Button type="button" variant="outline" onClick={() => setDialogOpen(false)}>
              Cancelar
            </Button>
            <Button type="button" disabled={pending} onClick={saveEvolution}>
              Salvar
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
