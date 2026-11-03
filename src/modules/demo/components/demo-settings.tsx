"use client";

import { useEffect, useState, type ReactNode } from "react";
import Link from "next/link";
import { PLAN_CATALOG } from "@/modules/billing/plan-catalog";
import { NivoraMainContent } from "@/modules/app-shell/components/nivora-main-content";
import { SettingsCategoryNav } from "@/modules/settings/components/settings-category-nav";
import type { SettingsCategoryId } from "@/modules/settings/settings-categories";
import { PageHeader } from "@/shared/components/page-header";
import { SectionCard } from "@/shared/components/section-card";
import { Button } from "@/shared/components/ui/button";
import { Input } from "@/shared/components/ui/input";
import { DEMO_CLINIC } from "../data";
import { ProfileDialog } from "../dialogs";
import { useDemoStore } from "../store";

function Field({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-lg border border-border bg-muted/40 px-3 py-2.5">
      <p className="text-[11px] font-medium uppercase tracking-[0.08em] text-muted-foreground">{label}</p>
      <p className="mt-1 break-words text-sm font-medium text-foreground">{value}</p>
    </div>
  );
}

function InfoNote({ children }: { children: ReactNode }) {
  return <p className="text-sm leading-6 text-muted-foreground">{children}</p>;
}

export function DemoSettings() {
  const { clinicName, userName, saveClinic } = useDemoStore();
  const [active, setActive] = useState<SettingsCategoryId>("geral");
  const [name, setName] = useState(clinicName);
  const [profileOpen, setProfileOpen] = useState(false);

  useEffect(() => {
    setName(clinicName);
  }, [clinicName]);

  return (
    <NivoraMainContent>
      <PageHeader
        title="Configurações"
        description="Personalize sua clínica e ajuste o sistema de acordo com a sua rotina."
      />

      <SettingsCategoryNav active={active} onChange={setActive} hidePlanos />

      {active === "geral" ? (
        <SectionCard title="Configurações gerais" description="Preferências da clínica">
          <InfoNote>
            Horários de funcionamento, lembretes automáticos e agendamento online serão configurados
            nesta seção na próxima etapa.
          </InfoNote>
        </SectionCard>
      ) : null}

      {active === "clinica" ? (
        <SectionCard title="Clínica" description="Dados cadastrais">
          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <p className="text-[11px] font-medium uppercase tracking-[0.08em] text-muted-foreground">Nome</p>
              <Input className="mt-1.5" value={name} onChange={(event) => setName(event.target.value)} />
            </div>
            <Field label="Plano" value={DEMO_CLINIC.planLabel} />
            <Field label="Cidade" value={DEMO_CLINIC.city} />
            <Field label="Administrador" value={userName} />
          </div>
          <Button type="button" className="mt-4 min-h-10 sm:min-h-8" onClick={() => saveClinic(name)}>
            Salvar
          </Button>
        </SectionCard>
      ) : null}

      {active === "usuarios-permissoes" ? (
        <div className="grid gap-4 lg:grid-cols-2">
          <SectionCard title="Usuários da clínica" description="Administração">
            <InfoNote>
              Convites, cargos e unidades serão evoluídos em etapa dedicada. Os papéis Administrador,
              Gerente e Colaborador já existem no sistema.
            </InfoNote>
            <Button
              type="button"
              variant="outline"
              size="sm"
              className="mt-3 min-h-10 sm:min-h-8"
              onClick={() => setProfileOpen(true)}
            >
              Abrir meu perfil
            </Button>
          </SectionCard>
          <SectionCard title="Matriz de permissões" description="Papéis existentes">
            <div className="grid gap-3 sm:grid-cols-3">
              <Field label="Administrador" value="Acesso total" />
              <Field label="Gerente" value="Gestão e financeiro" />
              <Field label="Colaborador" value="Agenda e pacientes" />
            </div>
          </SectionCard>
        </div>
      ) : null}

      {active === "financeiro" ? (
        <SectionCard title="Financeiro" description="Área informativa">
          <InfoNote>
            Lançamentos, parcelas e recebimentos ficam na ficha do paciente e no módulo Financeiro.
          </InfoNote>
        </SectionCard>
      ) : null}

      {active === "agenda" ? (
        <SectionCard title="Agenda" description="Consultas e filtros">
          <InfoNote>
            Consultórios e cadeiras são opcionais. Depois de cadastrar o profissional, marque a consulta na
            Agenda.
          </InfoNote>
          <Button asChild variant="outline" size="sm" className="mt-3 min-h-10 sm:min-h-8">
            <Link href="/demonstracao/agenda">Abrir Agenda</Link>
          </Button>
        </SectionCard>
      ) : null}

      {active === "procedimentos" || active === "orcamentos" || active === "equipe" || active === "estoque" ? (
        <SectionCard title="Em preparação" description="Configuração avançada">
          <InfoNote>Esta categoria será detalhada conforme o roteiro Nivora nas próximas etapas.</InfoNote>
        </SectionCard>
      ) : null}

      {active === "integracoes" ? (
        <SectionCard title="Integrações" description="Área informativa">
          <InfoNote>Nenhuma integração externa está habilitada neste ambiente de demonstração.</InfoNote>
        </SectionCard>
      ) : null}

      {active === "seguranca" ? (
        <SectionCard title="Segurança" description="Acesso e sessão">
          <div className="grid gap-3 sm:grid-cols-2">
            <Field label="Autenticação" value="Auth.js / JWT" />
            <Field label="Controle de acesso" value="RBAC ativo" />
            <Field label="Multi-tenant" value="Isolamento por clínica" />
            <Field label="Tema" value="Nivora claro" />
          </div>
        </SectionCard>
      ) : null}

      {active === "planos" ? (
        <SectionCard title="Planos" description="Assinatura da clínica">
          <InfoNote>
            A demonstração não abre o Stripe Checkout. Planos: {PLAN_CATALOG.STARTER.label},{" "}
            {PLAN_CATALOG.PROFESSIONAL.label} e {PLAN_CATALOG.BUSINESS.label}.
          </InfoNote>
        </SectionCard>
      ) : null}

      <ProfileDialog open={profileOpen} onOpenChange={setProfileOpen} />
    </NivoraMainContent>
  );
}
