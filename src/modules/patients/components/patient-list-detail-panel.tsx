"use client";

import { CalendarClock, ClipboardList, Mail, MapPin, Phone, X } from "lucide-react";
import Link from "next/link";
import { Button } from "@/shared/components/ui/button";
import type { PatientClientDTO } from "../dto/patient.dto";
import { formatCpf, formatPhone } from "../utils/patient.utils";
import { PatientAvatar } from "./patient-avatar";
import { PatientStatusBadge } from "./patient-status-badge";

function formatDate(iso: string | null) {
  if (!iso) return "—";
  return new Intl.DateTimeFormat("pt-BR", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
  }).format(new Date(iso));
}

function formatDateTime(iso: string | null) {
  if (!iso) return "—";
  return new Intl.DateTimeFormat("pt-BR", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(new Date(iso));
}

function locationLine(patient: PatientClientDTO) {
  const parts = [patient.city, patient.state].filter(Boolean);
  return parts.length > 0 ? parts.join(" · ") : null;
}

export function PatientListDetailPanel({
  patient,
  loading,
  canManage,
  onClose,
  onEdit,
  className,
}: {
  patient: PatientClientDTO | null;
  loading?: boolean;
  canManage: boolean;
  onClose: () => void;
  onEdit?: (patient: PatientClientDTO) => void;
  className?: string;
}) {
  if (!patient && !loading) return null;

  const chartHref = patient ? `/app/patients/${patient.id}` : "#";

  return (
    <aside
      className={`surface-card flex w-full shrink-0 flex-col overflow-hidden xl:w-[min(22rem,32vw)] ${className ?? ""}`}
      aria-label="Detalhes do paciente"
    >
      <div className="flex items-start justify-between gap-2 border-b border-border px-4 py-3">
        <p className="text-sm font-semibold text-foreground">Paciente selecionado</p>
        <Button
          type="button"
          variant="ghost"
          size="icon"
          className="size-8 shrink-0"
          onClick={onClose}
          aria-label="Fechar painel"
        >
          <X className="size-4" />
        </Button>
      </div>

      {loading || !patient ? (
        <div className="space-y-3 p-4">
          <div className="h-14 animate-pulse rounded-lg bg-muted" />
          <div className="h-24 animate-pulse rounded-lg bg-muted" />
          <div className="h-32 animate-pulse rounded-lg bg-muted" />
        </div>
      ) : (
        <>
          <div className="flex items-start gap-3 border-b border-border px-4 py-4">
            <PatientAvatar name={patient.fullName} photoUrl={patient.photoUrl} className="size-12" />
            <div className="min-w-0 flex-1">
              <p className="truncate text-base font-semibold text-foreground">{patient.fullName}</p>
              {patient.preferredName ? (
                <p className="truncate text-xs text-muted-foreground">{patient.preferredName}</p>
              ) : null}
              <div className="mt-1.5">
                <PatientStatusBadge isActive={patient.isActive} status={patient.status} />
              </div>
            </div>
          </div>

          <div className="flex-1 space-y-4 overflow-y-auto overscroll-contain px-4 py-4 text-sm">
            <dl className="space-y-2.5">
              <div className="flex gap-2">
                <Phone className="mt-0.5 size-3.5 shrink-0 text-muted-foreground" aria-hidden />
                <div>
                  <dt className="text-[11px] font-medium uppercase tracking-wide text-muted-foreground">
                    Telefone
                  </dt>
                  <dd>{formatPhone(patient.phone) || formatPhone(patient.whatsapp) || "—"}</dd>
                </div>
              </div>
              <div className="flex gap-2">
                <Mail className="mt-0.5 size-3.5 shrink-0 text-muted-foreground" aria-hidden />
                <div className="min-w-0">
                  <dt className="text-[11px] font-medium uppercase tracking-wide text-muted-foreground">
                    E-mail
                  </dt>
                  <dd className="truncate">{patient.email ?? "—"}</dd>
                </div>
              </div>
              {locationLine(patient) ? (
                <div className="flex gap-2">
                  <MapPin className="mt-0.5 size-3.5 shrink-0 text-muted-foreground" aria-hidden />
                  <div>
                    <dt className="text-[11px] font-medium uppercase tracking-wide text-muted-foreground">
                      Local
                    </dt>
                    <dd>{locationLine(patient)}</dd>
                  </div>
                </div>
              ) : null}
            </dl>

            <div className="rounded-lg border border-border bg-muted/30 p-3">
              <p className="text-[11px] font-medium uppercase tracking-wide text-muted-foreground">
                Cadastro
              </p>
              <ul className="mt-2 space-y-1 text-sm text-foreground">
                <li>
                  CPF: {patient.cpf ? formatCpf(patient.cpf) : "—"}
                </li>
                <li>Nascimento: {formatDate(patient.birthDate)}</li>
                {patient.insurance ? <li>Convênio: {patient.insurance}</li> : null}
              </ul>
            </div>

            <div className="space-y-2">
              <div className="flex items-start gap-2 rounded-lg border border-border p-3">
                <CalendarClock className="mt-0.5 size-3.5 shrink-0 text-primary" aria-hidden />
                <div>
                  <p className="text-xs font-medium text-muted-foreground">Última visita</p>
                  <p className="text-sm font-medium">{formatDateTime(patient.lastAppointmentAt)}</p>
                </div>
              </div>
              <div className="flex items-start gap-2 rounded-lg border border-border p-3">
                <CalendarClock className="mt-0.5 size-3.5 shrink-0 text-primary" aria-hidden />
                <div>
                  <p className="text-xs font-medium text-muted-foreground">Próximo agendamento</p>
                  <p className="text-sm font-medium">{formatDateTime(patient.nextAppointmentAt)}</p>
                  {patient.nextAppointmentLabel ? (
                    <p className="text-xs text-muted-foreground">{patient.nextAppointmentLabel}</p>
                  ) : null}
                </div>
              </div>
              {patient.activeTreatmentPlansCount > 0 ? (
                <div className="flex items-start gap-2 rounded-lg border border-border p-3">
                  <ClipboardList className="mt-0.5 size-3.5 shrink-0 text-primary" aria-hidden />
                  <div>
                    <p className="text-xs font-medium text-muted-foreground">Tratamentos</p>
                    <p className="text-sm font-medium">
                      {patient.activeTreatmentPlansCount} plano
                      {patient.activeTreatmentPlansCount === 1 ? "" : "s"} em andamento
                    </p>
                  </div>
                </div>
              ) : null}
              {patient.hasReturnAlert ? (
                <p className="rounded-md bg-warning/15 px-2 py-1.5 text-xs text-warning">
                  Alerta de retorno pendente.
                </p>
              ) : null}
            </div>
          </div>

          <div className="flex flex-col gap-2 border-t border-border p-4">
            <Button type="button" className="w-full" asChild>
              <Link href={chartHref}>Acessar prontuário</Link>
            </Button>
            {canManage && onEdit ? (
              <Button type="button" variant="outline" className="w-full" onClick={() => onEdit(patient)}>
                Editar cadastro
              </Button>
            ) : null}
          </div>
        </>
      )}
    </aside>
  );
}
