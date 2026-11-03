"use client";

import { useCallback, useEffect, useMemo, useState, useTransition } from "react";
import { Plus, RefreshCw } from "lucide-react";
import { toast } from "sonner";
import { Illustration } from "@/ui/illustrations";
import { Button } from "@/shared/components/ui/button";
import { Skeleton } from "@/shared/components/ui/skeleton";
import {
  createAnamnesisAction,
  getClinicalRecordAction,
  listAnamnesisRevisionsAction,
  upsertAnamnesisAction,
} from "@/modules/clinical-records/actions/clinical-record.actions";
import type {
  AnamnesisDTO,
  AnamnesisFillMode,
  AnamnesisRevisionDTO,
} from "@/modules/clinical-records/dto/clinical-record.dto";
import { canSelectLastFilledAnamnesis, isAnamnesisFilled } from "@/modules/clinical-records/utils/anamnesis-workflow";
import type { PatientClientDTO } from "../../dto/patient.dto";
import { AnamnesisEditor } from "./anamnesis-editor";
import styles from "./anamnesis-tab.module.css";
import { NewAnamnesisDialog } from "./new-anamnesis-dialog";

const EMPTY_FORM: Partial<AnamnesisDTO> = {
  allergies: "",
  medications: "",
  diseases: "",
  surgeries: "",
  medicalHistory: "",
  dentalHistory: "",
  observations: "",
  smoking: "",
  alcoholUse: "",
  oralHygiene: "",
  parafunctionalHabits: "",
  otherHabits: "",
};

function formatWhen(iso: string) {
  return new Intl.DateTimeFormat("pt-BR", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(new Date(iso));
}

export function PatientAnamnesisTab({
  patient,
  canManage,
}: {
  patient: PatientClientDTO;
  canManage: boolean;
}) {
  const [current, setCurrent] = useState<AnamnesisDTO | null>(null);
  const [form, setForm] = useState<Partial<AnamnesisDTO>>(EMPTY_FORM);
  const [revisions, setRevisions] = useState<AnamnesisRevisionDTO[]>([]);
  const [fillMode, setFillMode] = useState<AnamnesisFillMode | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [savePending, startSave] = useTransition();

  const load = useCallback(async () => {
    setRefreshing(true);
    const [record, history] = await Promise.all([
      getClinicalRecordAction({ patientId: patient.id }),
      listAnamnesisRevisionsAction({ patientId: patient.id }),
    ]);
    if (record.success) {
      setCurrent(record.data.anamnesis);
      setForm(record.data.anamnesis ?? EMPTY_FORM);
      setError(null);
      if (record.data.anamnesis && isAnamnesisFilled(record.data.anamnesis)) {
        setFillMode("PROFESSIONAL");
      }
    } else {
      setError(record.error);
    }
    if (history.success) setRevisions(history.data);
    setLoading(false);
    setRefreshing(false);
  }, [patient.id]);

  useEffect(() => {
    void load();
  }, [load]);

  const showEmptyState = !current;
  const lastFilledAvailable = canSelectLastFilledAnamnesis(revisions.length);
  const showPatientPending = fillMode === "PATIENT_PENDING" && current !== null;
  const showEditor = current !== null && !showPatientPending;

  const toolbar = useMemo(
    () => (
      <div className={styles.toolbar}>
        <h2 className={styles.title}>Anamnese</h2>
        <div className={styles.toolbarActions}>
          <button
            type="button"
            className={styles.refreshBtn}
            aria-label="Atualizar anamnese"
            disabled={refreshing || loading}
            onClick={() => void load()}
          >
            <RefreshCw className={`size-4 ${refreshing ? "animate-spin" : ""}`} />
          </button>
          {canManage ? (
            <Button
              type="button"
              size="sm"
              className="min-h-9 gap-1.5"
              onClick={() => setDialogOpen(true)}
              disabled={showEditor && isAnamnesisFilled(current)}
            >
              <Plus className="size-4" aria-hidden />
              Nova Anamnese
            </Button>
          ) : null}
        </div>
      </div>
    ),
    [canManage, current, load, loading, refreshing, showEditor],
  );

  async function handleCreate(input: {
    source: "NEW" | "LAST_FILLED";
    responsible: "PATIENT" | "PROFESSIONAL";
  }) {
    const result = await createAnamnesisAction({
      patientId: patient.id,
      source: input.source,
      responsible: input.responsible,
    });
    if (!result.success) {
      toast.error(result.error);
      return;
    }
    setCurrent(result.data.anamnesis);
    setForm(result.data.anamnesis);
    setFillMode(result.data.fillMode);
    setDialogOpen(false);
    toast.success(result.message ?? "Anamnese criada");
    const history = await listAnamnesisRevisionsAction({ patientId: patient.id });
    if (history.success) setRevisions(history.data);
  }

  function save() {
    if (!current) return;
    startSave(async () => {
      const result = await upsertAnamnesisAction({
        patientId: patient.id,
        expectedUpdatedAt: current.updatedAt,
        allergies: form.allergies || null,
        medications: form.medications || null,
        diseases: form.diseases || null,
        surgeries: form.surgeries || null,
        medicalHistory: form.medicalHistory || null,
        dentalHistory: form.dentalHistory || null,
        observations: form.observations || null,
        smoking: form.smoking || null,
        alcoholUse: form.alcoholUse || null,
        oralHygiene: form.oralHygiene || null,
        parafunctionalHabits: form.parafunctionalHabits || null,
        otherHabits: form.otherHabits || null,
      });
      if (!result.success) {
        toast.error(result.error);
        return;
      }
      setCurrent(result.data);
      setForm(result.data);
      setFillMode("PROFESSIONAL");
      toast.success(result.message);
      const history = await listAnamnesisRevisionsAction({ patientId: patient.id });
      if (history.success) setRevisions(history.data);
    });
  }

  if (loading) {
    return (
      <div className={styles.shell}>
        {toolbar}
        <div className="grid min-w-0 gap-4 lg:grid-cols-[minmax(0,1.4fr)_minmax(0,0.8fr)]">
          <Skeleton className="h-72 rounded-lg" />
          <Skeleton className="h-40 rounded-lg" />
        </div>
      </div>
    );
  }

  if (error && !current) {
    return (
      <div className={styles.shell}>
        {toolbar}
        <div className="surface-card p-5">
          <p className="font-medium text-destructive">Não foi possível carregar a anamnese</p>
          <p className="mt-1 text-sm text-muted-foreground">{error}</p>
          <Button type="button" size="sm" className="mt-3 min-h-10" onClick={() => void load()}>
            Tentar novamente
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className={styles.shell}>
      {toolbar}

      {showEmptyState ? (
        <div className={styles.emptyCard}>
          <Illustration kind="anamnese" />
          <h3 className={styles.emptyTitle}>Paciente sem anamnese preenchida</h3>
          <p className={styles.emptyDescription}>
            Registre o histórico de saúde do paciente, receba alertas importantes e agilize a emissão de
            documentos com assinatura eletrônica.
          </p>
        </div>
      ) : showPatientPending ? (
        <div className={styles.pendingPanel}>
          <p className={styles.pendingTitle}>Anamnese aguardando preenchimento pelo paciente</p>
          <p className={styles.pendingText}>
            O registro foi criado para o paciente. O envio por link, QR Code ou tablet será disponibilizado
            em etapa futura. Use o botão Atualizar para verificar quando houver dados salvos.
          </p>
        </div>
      ) : showEditor ? (
        <div className="grid min-w-0 gap-4 lg:grid-cols-[minmax(0,1.4fr)_minmax(0,0.8fr)]">
          <section className="surface-card min-w-0 p-4">
            <AnamnesisEditor
              form={form}
              canManage={canManage}
              onChange={(key, value) => setForm((prev) => ({ ...prev, [key]: value }))}
            />
            {canManage ? (
              <div className="sticky bottom-0 z-10 -mx-4 mt-3 border-t border-border bg-card px-4 py-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] sm:static sm:mx-0 sm:border-0 sm:bg-transparent sm:px-0 sm:py-0 sm:pb-0">
                <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
                  <Button
                    type="button"
                    size="sm"
                    className="min-h-10 w-full sm:w-auto sm:min-h-8"
                    disabled={savePending}
                    onClick={save}
                  >
                    {savePending ? "Salvando..." : current ? "Salvar anamnese" : "Registrar anamnese"}
                  </Button>
                </div>
              </div>
            ) : null}
          </section>

          <aside className="min-w-0 space-y-3">
            <div className="surface-card p-3.5 text-sm">
              <p className="font-medium">Última atualização</p>
              {current ? (
                <>
                  <p className="mt-1.5 break-words text-muted-foreground">{formatWhen(current.updatedAt)}</p>
                  <p className="mt-0.5 break-words text-muted-foreground">
                    {current.updatedByName ? `Responsável: ${current.updatedByName}` : "Responsável não informado"}
                  </p>
                </>
              ) : null}
            </div>
            <div className="surface-card p-3.5">
              <p className="font-medium">Histórico de alterações</p>
              {revisions.length === 0 ? (
                <p className="mt-1.5 text-sm text-muted-foreground">
                  {current
                    ? "A versão atual é a primeira. Alterações futuras ficam registradas aqui."
                    : "Ainda não há anamnese para versionar."}
                </p>
              ) : (
                <ol className="mt-2 space-y-0">
                  {revisions.map((revision, index) => (
                    <li key={revision.id} className="relative flex gap-2.5 py-1.5 pl-1">
                      {index < revisions.length - 1 ? (
                        <span className="absolute left-[7px] top-6 bottom-0 w-px bg-border" />
                      ) : null}
                      <span className="relative z-10 mt-1.5 size-2 shrink-0 rounded-full bg-primary" />
                      <div className="min-w-0 flex-1">
                        <p className="text-xs font-medium text-foreground">Versão anterior</p>
                        <p className="break-words text-[11px] text-muted-foreground">
                          {formatWhen(revision.createdAt)}
                          {revision.actorName ? ` · ${revision.actorName}` : ""}
                        </p>
                      </div>
                    </li>
                  ))}
                </ol>
              )}
            </div>
          </aside>
        </div>
      ) : null}

      <NewAnamnesisDialog
        open={dialogOpen}
        onOpenChange={setDialogOpen}
        lastFilledAvailable={lastFilledAvailable}
        onConfirm={handleCreate}
      />
    </div>
  );
}
