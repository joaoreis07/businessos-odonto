"use client";

import { useEffect, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { toast } from "sonner";
import { ArrowRight, Check } from "lucide-react";
import { Button } from "@/shared/components/ui/button";
import { Input } from "@/shared/components/ui/input";
import { Label } from "@/shared/components/ui/label";
import { cn } from "@/shared/lib/utils";
import { createAgendaProfessionalAction } from "../actions/onboarding.actions";
import { ONBOARDING_STEP_COUNT, type OnboardingSnapshot } from "../onboarding.types";

function StepStatus({ done }: { done: boolean }) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 text-[11px] font-medium",
        done ? "text-success" : "text-muted-foreground",
      )}
    >
      {done ? <Check className="size-3.5" aria-hidden /> : null}
      {done ? "Concluído" : "Pendente"}
    </span>
  );
}

export function GettingStarted({
  snapshot,
  suggestedName,
  canManageAgenda,
  canManagePatients,
  canViewSettings,
  canViewAgenda,
  canViewPatients,
}: {
  snapshot: OnboardingSnapshot;
  suggestedName: string;
  canManageAgenda: boolean;
  canManagePatients: boolean;
  canViewSettings: boolean;
  canViewAgenda: boolean;
  canViewPatients: boolean;
}) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [hasProfessional, setHasProfessional] = useState(snapshot.hasProfessional);
  const [name, setName] = useState(suggestedName);
  const [specialty, setSpecialty] = useState("");

  useEffect(() => {
    if (snapshot.hasProfessional) setHasProfessional(true);
  }, [snapshot.hasProfessional]);

  const professionalDone = snapshot.hasProfessional || hasProfessional;
  const completedSteps =
    [snapshot.hasCompany, professionalDone, snapshot.hasPatient, snapshot.hasAppointment].filter(
      Boolean,
    ).length;
  const complete = completedSteps === ONBOARDING_STEP_COUNT;
  const percent = Math.round((completedSteps / ONBOARDING_STEP_COUNT) * 100);

  function addProfessional() {
    startTransition(async () => {
      const result = await createAgendaProfessionalAction({
        name,
        specialty: specialty.trim() || undefined,
      });
      if (!result.success) {
        toast.error(result.error);
        return;
      }
      setHasProfessional(true);
      toast.success(result.message);
      router.refresh();
    });
  }

  if (complete) {
    return (
      <section className="surface-card min-w-0 scroll-mt-[calc(var(--app-header-height)+0.75rem)] p-4 sm:p-5">
        <p className="font-mono text-xs uppercase tracking-[0.14em] text-primary">Tudo pronto</p>
        <h2 className="mt-1.5 text-lg font-semibold tracking-[-0.03em] text-foreground">
          Tudo pronto. Sua clínica está configurada.
        </h2>
        <p className="mt-1 max-w-2xl text-sm leading-6 text-muted-foreground">
          Tudo pronto para começar a atender em {snapshot.companyName}.
        </p>
        <div className="mt-4 flex min-w-0 flex-wrap gap-2">
          {canViewAgenda ? (
            <Button asChild size="sm" className="min-h-10 sm:min-h-8">
              <Link href="/app/agenda">
                Ver agenda
                <ArrowRight className="size-4" />
              </Link>
            </Button>
          ) : null}
          {canViewPatients ? (
            <Button asChild size="sm" variant="outline" className="min-h-10 sm:min-h-8">
              <Link href="/app/patients">Abrir pacientes</Link>
            </Button>
          ) : null}
        </div>
      </section>
    );
  }

  return (
    <section className="surface-card min-w-0 scroll-mt-[calc(var(--app-header-height)+0.75rem)] p-5 sm:p-6">
      <p className="font-mono text-xs uppercase tracking-[0.14em] text-primary">Primeiros passos</p>
      <h2 className="mt-2 text-lg font-semibold tracking-[-0.03em] text-foreground">
        Sua clínica já está criada. Agora você sabe o que fazer.
      </h2>
      <p className="mt-2 max-w-2xl text-sm leading-6 text-muted-foreground">
        {snapshot.companyName} · plano {snapshot.planLabel}. Os passos abaixo usam o que já existe
        na clínica. Você pode pular e voltar depois.
      </p>
      <p className="mt-3 text-sm font-medium text-foreground" aria-live="polite">
        {completedSteps} de {ONBOARDING_STEP_COUNT} concluídos · {percent}%
      </p>
      <div
        className="mt-2 h-1.5 overflow-hidden rounded-full bg-muted"
        role="progressbar"
        aria-valuemin={0}
        aria-valuemax={ONBOARDING_STEP_COUNT}
        aria-valuenow={completedSteps}
        aria-label={`Progresso do onboarding: ${completedSteps} de ${ONBOARDING_STEP_COUNT} concluídos`}
      >
        <div className="h-full rounded-full bg-primary" style={{ width: `${percent}%` }} />
      </div>

      <ol className="mt-5 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <li className="rounded-lg border border-border bg-background p-4">
          <span className="flex items-center justify-between gap-2">
            <span className="font-mono text-[11px] text-primary">01</span>
            <StepStatus done={snapshot.hasCompany} />
          </span>
          <p className="mt-2 text-sm font-semibold text-foreground">Clínica</p>
          <p className="mt-1 text-sm leading-6 text-muted-foreground">
            {snapshot.companyName} criada no plano {snapshot.planLabel}. Logo, telefone e endereço
            continuam opcionais em Configurações.
          </p>
          {canViewSettings ? (
            <Button asChild size="sm" variant="outline" className="mt-3 w-full min-h-10 sm:min-h-8">
              <Link href="/app/settings">Abrir configurações</Link>
            </Button>
          ) : null}
        </li>

        <li className="rounded-lg border border-border bg-background p-4">
          <span className="flex items-center justify-between gap-2">
            <span className="font-mono text-[11px] text-primary">02</span>
            <StepStatus done={professionalDone} />
          </span>
          <p className="mt-2 text-sm font-semibold text-foreground">Profissional</p>
          {professionalDone ? (
            <p className="mt-1 text-sm leading-6 text-muted-foreground">
              A agenda já tem profissional. Inclua outros em Configurações › Agenda, se quiser.
            </p>
          ) : canManageAgenda ? (
            <form
              className="mt-3 space-y-2"
              onSubmit={(event) => {
                event.preventDefault();
                addProfessional();
              }}
            >
              <div className="space-y-1.5">
                <Label htmlFor="onboarding-pro-name">Nome na agenda</Label>
                <Input
                  id="onboarding-pro-name"
                  value={name}
                  onChange={(event) => setName(event.target.value)}
                  placeholder="Dra. Marina Souza"
                  required
                  minLength={2}
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="onboarding-pro-specialty">Especialidade (opcional)</Label>
                <Input
                  id="onboarding-pro-specialty"
                  value={specialty}
                  onChange={(event) => setSpecialty(event.target.value)}
                  placeholder="Clínico geral"
                />
              </div>
              <Button type="submit" size="sm" className="w-full min-h-10 sm:min-h-8" disabled={pending}>
                {pending ? "Salvando..." : "Adicionar à agenda"}
              </Button>
            </form>
          ) : (
            <p className="mt-1 text-sm leading-6 text-muted-foreground">
              Peça a um administrador para cadastrar o profissional da agenda.
            </p>
          )}
          {professionalDone && canViewSettings ? (
            <Button asChild size="sm" variant="outline" className="mt-3 w-full min-h-10 sm:min-h-8">
              <Link href="/app/settings?tab=agenda">Configurações › Agenda</Link>
            </Button>
          ) : null}
        </li>

        <li className="rounded-lg border border-border bg-background p-4">
          <span className="flex items-center justify-between gap-2">
            <span className="font-mono text-[11px] text-primary">03</span>
            <StepStatus done={snapshot.hasPatient} />
          </span>
          <p className="mt-2 text-sm font-semibold text-foreground">Paciente</p>
          <p className="mt-1 text-sm leading-6 text-muted-foreground">
            {snapshot.hasPatient
              ? "Já existe paciente cadastrado. Abra a ficha para odontograma e orçamento."
              : "A ficha clínica, o odontograma e os orçamentos nascem a partir do paciente."}
          </p>
          {canManagePatients && !snapshot.hasPatient ? (
            <Button asChild size="sm" className="mt-3 w-full min-h-10 sm:min-h-8">
              <Link href="/app/patients">
                Cadastrar paciente
                <ArrowRight className="size-4" />
              </Link>
            </Button>
          ) : canViewPatients ? (
            <Button asChild size="sm" variant="outline" className="mt-3 w-full min-h-10 sm:min-h-8">
              <Link href="/app/patients">Abrir pacientes</Link>
            </Button>
          ) : (
            <p className="mt-1 text-sm leading-6 text-muted-foreground">
              Seu perfil não inclui acesso à lista de pacientes.
            </p>
          )}
        </li>

        <li className="rounded-lg border border-border bg-background p-4">
          <span className="flex items-center justify-between gap-2">
            <span className="font-mono text-[11px] text-primary">04</span>
            <StepStatus done={snapshot.hasAppointment} />
          </span>
          <p className="mt-2 text-sm font-semibold text-foreground">Agenda</p>
          <p className="mt-1 text-sm leading-6 text-muted-foreground">
            {snapshot.hasAppointment
              ? "A primeira consulta já está na agenda."
              : professionalDone
                ? "Marque a primeira consulta no horário do profissional."
                : "A consulta precisa de um profissional cadastrado na etapa 02."}
          </p>
          {canViewAgenda ? (
            <Button
              asChild
              size="sm"
              variant={professionalDone ? "default" : "outline"}
              className="mt-3 w-full min-h-10 sm:min-h-8"
            >
              <Link href="/app/agenda">
                {snapshot.hasAppointment ? "Ver agenda" : "Abrir agenda"}
                {professionalDone ? <ArrowRight className="size-4" /> : null}
              </Link>
            </Button>
          ) : (
            <p className="mt-3 text-sm leading-6 text-muted-foreground">
              Seu perfil não inclui acesso à agenda.
            </p>
          )}
        </li>
      </ol>
    </section>
  );
}
