"use client";

import { useState, type ReactNode } from "react";
import Link from "next/link";
import { ArrowRight, Building2, CalendarDays, ShieldCheck } from "lucide-react";
import { PlansBillingPanel } from "@/modules/billing/components/plans-billing-panel";
import { NivoraMainContent } from "@/modules/app-shell/components/nivora-main-content";
import { PageHeader } from "@/shared/components/page-header";
import { SectionCard } from "@/shared/components/section-card";
import { Button } from "@/shared/components/ui/button";
import type { Plan, SubscriptionStatus } from "@prisma/client";
import { AgendaProfessionalsPanel } from "@/modules/onboarding/components/agenda-professionals-panel";
import { ClinicSettingsForm, type ClinicSettingsData } from "./clinic-settings-form";
import { SettingsCategoryNav } from "./settings-category-nav";
import type { SettingsCategoryId } from "../settings-categories";
import { GeneralSettingsPanel } from "./general-settings-panel";
import { MembersAdminPanel } from "./members-admin-panel";
import { AgendaSettingsPanel } from "./agenda-settings-panel";
import { ProcedureCatalogPanel } from "./procedure-catalog-panel";
import { SecurityAuditPanel } from "./security-audit-panel";
import { EmptyState } from "@/shared/components/empty-state";

function InfoNote({ children }: { children: ReactNode }) {
  return <p className="text-sm leading-6 text-muted-foreground">{children}</p>;
}

export function SettingsView({
  plan,
  subscriptionStatus,
  hasStripeCustomer,
  canManage,
  canManageAgenda = false,
  canAdminMembers = false,
  actorIsAdmin = false,
  initialTab,
  checkout,
  clinic,
  patientRecallDays,
  agendaSettings,
}: {
  plan: Plan;
  subscriptionStatus: SubscriptionStatus;
  hasStripeCustomer: boolean;
  canManage: boolean;
  canManageAgenda?: boolean;
  canAdminMembers?: boolean;
  actorIsAdmin?: boolean;
  initialTab?: SettingsCategoryId;
  checkout?: string | null;
  clinic: ClinicSettingsData;
  patientRecallDays: number;
  agendaSettings: { agendaStartHour: number; agendaEndHour: number; workingDays: number[] };
}) {
  const [active, setActive] = useState<SettingsCategoryId>(initialTab ?? "geral");

  return (
    <NivoraMainContent className="min-w-0">
      <PageHeader
        title="Configurações"
        description="Personalize sua clínica e ajuste o sistema de acordo com a sua rotina."
      />

      <SettingsCategoryNav
        active={active}
        onChange={setActive}
        hideMembersAdmin={!canAdminMembers}
      />

      {active === "geral" ? (
        <div className="grid min-w-0 gap-4 lg:grid-cols-12">
          <div className="space-y-4 lg:col-span-7">
            <SectionCard title="Informações da clínica" description="Identificação e contato da unidade">
              <div className="grid gap-x-6 gap-y-4 sm:grid-cols-2">
                <OverviewField label="Nome da clínica" value={clinic.name} />
                <OverviewField label="Plano" value={clinic.plan} />
                <OverviewField label="Telefone" value={clinic.phone || "Não informado"} />
                <OverviewField label="E-mail" value={clinic.email || "Não informado"} />
                <OverviewField label="Endereço" value={clinic.address || "Não informado"} />
                <OverviewField label="Cidade / UF" value={[clinic.city, clinic.state].filter(Boolean).join(" / ") || "Não informado"} />
                <OverviewField label="CNPJ" value={clinic.cnpj || "Não informado"} />
              </div>
              <Button type="button" variant="outline" className="mt-5 min-h-10" onClick={() => setActive("clinica")}>
                Editar dados da clínica <ArrowRight className="size-4" />
              </Button>
            </SectionCard>

            <SectionCard title="Horário de funcionamento" description="Disponibilidade configurada para a agenda">
              <div className="flex flex-wrap gap-2">
                {[
                  [1, "Seg"], [2, "Ter"], [3, "Qua"], [4, "Qui"], [5, "Sex"], [6, "Sáb"], [7, "Dom"],
                ].map(([day, label]) => {
                  const enabled = agendaSettings.workingDays.includes(Number(day));
                  return <span key={day} className={`rounded-md border px-3 py-1.5 text-sm ${enabled ? "border-primary/20 bg-primary/5 font-medium text-primary" : "border-border text-muted-foreground"}`}>{label}</span>;
                })}
              </div>
              <p className="mt-4 text-sm text-muted-foreground">
                {String(agendaSettings.agendaStartHour).padStart(2, "0")}:00 – {String(agendaSettings.agendaEndHour).padStart(2, "0")}:00
              </p>
              <Button type="button" variant="outline" className="mt-4 min-h-10" onClick={() => setActive("agenda")}>
                Configurar agenda <CalendarDays className="size-4" />
              </Button>
            </SectionCard>
          </div>

          <div className="space-y-4 lg:col-span-5">
            <SectionCard title="Identidade visual" description="Logo exibido nos documentos da clínica">
              <div className="flex items-center gap-4">
                {clinic.logo ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src="/api/company/logo" alt="Logo da clínica" className="size-16 rounded-lg border border-border bg-white object-contain p-1" />
                ) : (
                  <span className="grid size-16 place-items-center rounded-lg border border-dashed border-border bg-muted/40 text-muted-foreground"><Building2 className="size-7" /></span>
                )}
                <p className="text-sm text-muted-foreground">{clinic.logo ? "Logo cadastrado" : "Nenhum logo cadastrado"}</p>
              </div>
              <Button type="button" variant="outline" className="mt-5 min-h-10" onClick={() => setActive("clinica")}>
                Gerenciar identidade <ArrowRight className="size-4" />
              </Button>
            </SectionCard>

            <GeneralSettingsPanel
              canManage={canManage}
              patientRecallDays={patientRecallDays}
              prefs={{
                language: clinic.language,
                timezone: clinic.timezone,
                dateFormat: clinic.dateFormat,
                currency: clinic.currency,
                notifications: clinic.notifications,
              }}
            />

            <SectionCard title="Segurança e acesso" description="Permissões vinculadas ao seu usuário">
              <p className="text-sm text-muted-foreground">
                {actorIsAdmin ? "Você pode administrar usuários e permissões desta clínica." : "Seu acesso segue as permissões do seu cargo."}
              </p>
              <Button type="button" variant="outline" className="mt-4 min-h-10" onClick={() => setActive(canAdminMembers ? "usuarios-permissoes" : "seguranca")}>
                Revisar acesso <ShieldCheck className="size-4" />
              </Button>
            </SectionCard>
          </div>
        </div>
      ) : null}

      {active === "clinica" ? <ClinicSettingsForm initial={clinic} canManage={canManage} /> : null}

      {active === "usuarios-permissoes" && canAdminMembers ? (
        <MembersAdminPanel actorIsAdmin={actorIsAdmin} />
      ) : null}

      {active === "procedimentos" ? (
        <ProcedureCatalogPanel canManage={canManage} />
      ) : null}

      {active === "orcamentos" ? (
        <SectionCard title="Orçamentos" description="Preferências comerciais">
          <InfoNote>
            Regras de aprovação, validade e exibição de valores nos orçamentos serão configuradas
            nesta aba. Orçamentos continuam acessíveis na ficha do paciente.
          </InfoNote>
          <Button asChild variant="outline" size="sm" className="mt-3 min-h-10 sm:min-h-8">
            <Link href="/app/budgets">Listagem de orçamentos</Link>
          </Button>
        </SectionCard>
      ) : null}

      {active === "equipe" ? (
        <SectionCard title="Equipe clínica" description="Profissionais de atendimento (não confundir com usuários do sistema)">
          <AgendaProfessionalsPanel canManage={canManageAgenda} />
          <InfoNote>
            Usuários com login são administrados em Usuários e permissões. Profissionais podem
            existir sem conta no sistema.
          </InfoNote>
        </SectionCard>
      ) : null}

      {active === "estoque" ? (
        <EmptyState
          title="Estoque indisponível"
          description="Não há modelos de inventário confiáveis nesta versão. Nenhum dado fictício será exibido."
        />
      ) : null}

      {active === "financeiro" ? (
        <SectionCard title="Financeiro clínico" description="Preferências administrativas">
          <InfoNote>
            Categorias de despesas e movimentações são gerenciadas no módulo Financeiro Global.
            Lançamentos de pacientes permanecem na ficha clínica — não misturamos assinatura SaaS
            com recebíveis.
          </InfoNote>
          <Button asChild variant="outline" size="sm" className="mt-3 min-h-10 sm:min-h-8">
            <Link href="/app/finance">Abrir Financeiro</Link>
          </Button>
        </SectionCard>
      ) : null}

      {active === "agenda" ? (
        <div className="space-y-4">
          <AgendaSettingsPanel canManage={canManage} initial={agendaSettings} />
          <AgendaProfessionalsPanel canManage={canManageAgenda} />
        </div>
      ) : null}

      {active === "seguranca" ? <SecurityAuditPanel /> : null}

      {active === "integracoes" ? (
        <SectionCard title="Integrações" description="Área informativa">
          <InfoNote>
            Nenhuma integração externa está habilitada neste ambiente. WhatsApp e ligações usam os
            links nativos do dispositivo.
          </InfoNote>
        </SectionCard>
      ) : null}

      {active === "planos" ? (
        <SectionCard title="Planos" description="Assinatura da clínica">
          <PlansBillingPanel
            plan={plan}
            subscriptionStatus={subscriptionStatus}
            hasStripeCustomer={hasStripeCustomer}
            canManage={canManage}
            checkout={checkout}
          />
        </SectionCard>
      ) : null}
    </NivoraMainContent>
  );
}

function OverviewField({ label, value }: { label: string; value: string }) {
  return (
    <div className="min-w-0 border-b border-border/70 pb-2">
      <p className="text-[11px] font-medium uppercase tracking-[0.08em] text-muted-foreground">{label}</p>
      <p className="mt-1 truncate text-sm font-medium text-foreground" title={value}>{value}</p>
    </div>
  );
}
