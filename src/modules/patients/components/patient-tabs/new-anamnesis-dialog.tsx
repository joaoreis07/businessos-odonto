"use client";

import { useEffect, useState, useTransition } from "react";
import { Clock, Heart, MessageCircle, ClipboardList, UserRound, Zap } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/shared/components/ui/dialog";
import { Button } from "@/shared/components/ui/button";
import type { AnamnesisSourceKind, AnamnesisResponsibleKind } from "@/modules/clinical-records/utils/anamnesis-workflow";
import styles from "./anamnesis-tab.module.css";

const PATIENT_BENEFITS = [
  { icon: Clock, text: "Otimização de tempo de consulta e agenda." },
  { icon: UserRound, text: "Engajamento e protagonismo do paciente." },
  { icon: ClipboardList, text: "Padronização e qualidade dos dados." },
] as const;

const PROFESSIONAL_BENEFITS = [
  { icon: Zap, text: "Precisão técnica imediata." },
  { icon: Heart, text: "Atendimento personalizado." },
  { icon: MessageCircle, text: "Flexibilidade para adaptar perguntas." },
] as const;

export function NewAnamnesisDialog({
  open,
  onOpenChange,
  lastFilledAvailable,
  onConfirm,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  lastFilledAvailable: boolean;
  onConfirm: (input: {
    source: AnamnesisSourceKind;
    responsible: AnamnesisResponsibleKind;
  }) => Promise<void>;
}) {
  const [source, setSource] = useState<AnamnesisSourceKind>("NEW");
  const [responsible, setResponsible] = useState<AnamnesisResponsibleKind | null>(null);
  const [pending, start] = useTransition();

  useEffect(() => {
    if (!open) {
      setSource("NEW");
      setResponsible(null);
    }
  }, [open]);

  useEffect(() => {
    if (source === "LAST_FILLED" && !lastFilledAvailable) {
      setSource("NEW");
    }
  }, [source, lastFilledAvailable]);

  const canCreate = responsible !== null && !pending;

  function submit() {
    if (!responsible) return;
    start(async () => {
      await onConfirm({ source, responsible });
    });
  }

  return (
    <Dialog open={open} onOpenChange={(next) => !pending && onOpenChange(next)}>
      <DialogContent className="max-w-[min(1050px,calc(100vw-2rem))] gap-0 p-0">
        <DialogHeader className="border-b border-[var(--card-border-warm)] px-6 py-4">
          <DialogTitle className="text-lg font-bold">Nova Anamnese</DialogTitle>
        </DialogHeader>

        <div className={`px-6 py-5 ${styles.dialogBody}`}>
          <section>
            <p className={styles.sectionLabel}>Selecione o tipo de anamnese</p>
            <div className={styles.sourceRow} role="radiogroup" aria-label="Tipo de anamnese">
              <label className={styles.sourceOption}>
                <input
                  type="radio"
                  name="anamnesis-source"
                  checked={source === "NEW"}
                  onChange={() => setSource("NEW")}
                />
                Nova
              </label>
              <label className={styles.sourceOption}>
                <input
                  type="radio"
                  name="anamnesis-source"
                  checked={source === "LAST_FILLED"}
                  disabled={!lastFilledAvailable}
                  onChange={() => setSource("LAST_FILLED")}
                />
                Última preenchida
              </label>
            </div>
            {!lastFilledAvailable ? (
              <p className="mt-2 text-xs text-muted-foreground">
                Disponível quando existir histórico de versões anteriores deste paciente.
              </p>
            ) : null}
          </section>

          <section>
            <p className={styles.sectionLabel}>Escolha o responsável pelo preenchimento da anamnese</p>
            <div className={styles.responsibleGrid}>
              <ResponsibleCard
                title="Paciente"
                benefits={PATIENT_BENEFITS}
                selected={responsible === "PATIENT"}
                onSelect={() => setResponsible("PATIENT")}
              />
              <ResponsibleCard
                title="Profissional"
                benefits={PROFESSIONAL_BENEFITS}
                selected={responsible === "PROFESSIONAL"}
                onSelect={() => setResponsible("PROFESSIONAL")}
              />
            </div>
          </section>
        </div>

        <DialogFooter className="border-t border-[var(--card-border-warm)] px-6 py-4 sm:justify-end">
          <Button type="button" variant="outline" disabled={pending} onClick={() => onOpenChange(false)}>
            Cancelar
          </Button>
          <Button type="button" disabled={!canCreate} onClick={submit}>
            {pending ? "Criando..." : "Criar anamnese"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

function ResponsibleCard({
  title,
  benefits,
  selected,
  onSelect,
}: {
  title: string;
  benefits: ReadonlyArray<{ icon: typeof Clock; text: string }>;
  selected: boolean;
  onSelect: () => void;
}) {
  return (
    <button
      type="button"
      className={styles.responsibleCard}
      data-selected={selected}
      aria-pressed={selected}
      onClick={onSelect}
    >
      <input type="radio" readOnly tabIndex={-1} checked={selected} aria-hidden />
      <div className="min-w-0 flex-1">
        <p className={styles.responsibleTitle}>{title}</p>
        <ul className={styles.benefitList}>
          {benefits.map(({ icon: Icon, text }) => (
            <li key={text}>
              <Icon className={`size-4 ${styles.benefitIcon}`} aria-hidden />
              <span>{text}</span>
            </li>
          ))}
        </ul>
      </div>
    </button>
  );
}
