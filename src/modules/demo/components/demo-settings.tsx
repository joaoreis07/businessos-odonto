"use client";

import { useEffect, useState, type ReactNode } from "react";
import Link from "next/link";
import {
  Building2,
  CalendarDays,
  CreditCard,
  Link2,
  MessageCircle,
  ShieldCheck,
  Users,
  Wallet,
} from "lucide-react";
import { PLAN_CATALOG } from "@/modules/billing/plan-catalog";
import { PageHeader } from "@/shared/components/page-header";
import { SectionCard } from "@/shared/components/section-card";
import { Button } from "@/shared/components/ui/button";
import { Input } from "@/shared/components/ui/input";
import { cn } from "@/shared/lib/utils";
import { DEMO_CLINIC } from "../data";
import { ProfileDialog } from "../dialogs";
import { useDemoStore } from "../store";

const CATEGORIES = [
  { id: "geral", label: "Geral", icon: Building2 },
  { id: "usuarios", label: "Usuários", icon: Users },
  { id: "permissoes", label: "Permissões", icon: ShieldCheck },
  { id: "financeiro", label: "Financeiro", icon: CreditCard },
  { id: "agenda", label: "Agenda", icon: CalendarDays },
  { id: "comunicacoes", label: "Comunicações", icon: MessageCircle },
  { id: "seguranca", label: "Segurança", icon: ShieldCheck },
  { id: "integracoes", label: "Integrações", icon: Link2 },
  { id: "planos", label: "Planos", icon: Wallet },
] as const;

type CategoryId = (typeof CATEGORIES)[number]["id"];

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
  const [active, setActive] = useState<CategoryId>("geral");
  const [name, setName] = useState(clinicName);
  const [profileOpen, setProfileOpen] = useState(false);

  useEffect(() => {
    setName(clinicName);
  }, [clinicName]);

  return (
    <div className="min-w-0 space-y-4">
      <PageHeader
        title="Configurações"
        description="Gerencie as preferências e configurações da sua clínica."
      />

      <nav className="surface-card min-w-0 p-1.5">
        <div className="flex min-w-0 gap-1 overflow-x-auto overscroll-x-contain [scrollbar-width:thin]">
          {CATEGORIES.map((category) => {
            const Icon = category.icon;
            const isActive = active === category.id;
            return (
              <button
                key={category.id}
                type="button"
                onClick={() => setActive(category.id)}
                className={cn(
                  "inline-flex min-h-10 shrink-0 items-center gap-1.5 rounded-lg px-3.5 py-2 text-sm font-medium transition md:min-h-8",
                  isActive
                    ? "bg-primary text-primary-foreground shadow-sm"
                    : "text-muted-foreground hover:bg-muted hover:text-foreground",
                )}
              >
                <Icon className="size-3.5" />
                {category.label}
              </button>
            );
          })}
        </div>
      </nav>

      {active === "geral" ? (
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
          <Button
            type="button"
            className="mt-4 min-h-10 sm:min-h-8"
            onClick={() => saveClinic(name)}
          >
            Salvar
          </Button>
        </SectionCard>
      ) : null}

      {active === "usuarios" ? (
        <div className="grid gap-4 lg:grid-cols-2">
          <SectionCard title="Usuários" description="Área informativa">
            <InfoNote>
              Quem cria a clínica entra como Administrador. Os papéis Gerente e Colaborador já existem no
              sistema. O editor de convites ainda não está disponível nesta tela.
            </InfoNote>
          </SectionCard>
          <SectionCard title="Seu perfil" description="Dados da conta conectada">
            <InfoNote>Nome, e-mail e senha são gerenciados na tela de perfil.</InfoNote>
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
        </div>
      ) : null}

      {active === "permissoes" ? (
        <SectionCard title="Permissões" description="Papéis existentes no sistema">
          <div className="grid gap-3 sm:grid-cols-3">
            <Field label="Administrador" value="Acesso total" />
            <Field label="Gerente" value="Gestão e financeiro" />
            <Field label="Colaborador" value="Agenda e pacientes" />
          </div>
        </SectionCard>
      ) : null}

      {active === "financeiro" ? (
        <SectionCard title="Financeiro" description="Área informativa">
          <InfoNote>
            Lançamentos, parcelas e recebimentos ficam na ficha do paciente, na aba Financeiro. Não há
            categorias de despesa nem métodos de pagamento configuráveis nesta tela.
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

      {active === "comunicacoes" ? (
        <SectionCard title="Comunicações" description="Área informativa">
          <InfoNote>
            Não há gateway de WhatsApp, e-mail ou ligação nesta tela. A recepção encontra pacientes e abre o
            aplicativo do dispositivo em Comunicações.
          </InfoNote>
          <Button asChild variant="outline" size="sm" className="mt-3 min-h-10 sm:min-h-8">
            <Link href="/demonstracao/comunicacoes">Abrir Comunicações</Link>
          </Button>
        </SectionCard>
      ) : null}

      {active === "seguranca" ? (
        <SectionCard title="Segurança" description="Acesso e sessão">
          <div className="grid gap-3 sm:grid-cols-2">
            <Field label="Autenticação" value="Auth.js / JWT" />
            <Field label="Controle de acesso" value="RBAC ativo" />
            <Field label="Multi-tenant" value="Isolamento por clínica" />
            <Field label="Tema" value="Escuro" />
          </div>
        </SectionCard>
      ) : null}

      {active === "integracoes" ? (
        <SectionCard title="Integrações" description="Área informativa">
          <InfoNote>
            Nenhuma integração externa está habilitada neste ambiente. WhatsApp e ligações usam os links
            nativos do dispositivo.
          </InfoNote>
        </SectionCard>
      ) : null}

      {active === "planos" ? (
        <SectionCard title="Planos" description="Assinatura da clínica">
          <InfoNote>
            A demonstração não abre o Stripe Checkout e não altera assinatura. Os nomes comerciais oficiais
            são {PLAN_CATALOG.STARTER.label}, {PLAN_CATALOG.PROFESSIONAL.label} e {PLAN_CATALOG.BUSINESS.label}.
          </InfoNote>
          <div className="mt-4 grid gap-3 sm:grid-cols-3">
            <Field label={PLAN_CATALOG.STARTER.label} value="Plano atual da demonstração" />
            <Field label={PLAN_CATALOG.PROFESSIONAL.label} value="Disponível após criar a clínica" />
            <Field label={PLAN_CATALOG.BUSINESS.label} value="Disponível após criar a clínica" />
          </div>
          <Button asChild className="mt-4 min-h-10 sm:min-h-8">
            <Link href="/register">Começar agora</Link>
          </Button>
        </SectionCard>
      ) : null}

      <ProfileDialog open={profileOpen} onOpenChange={setProfileOpen} />
    </div>
  );
}
