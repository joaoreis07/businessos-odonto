"use client";



import { BrainCircuit } from "lucide-react";

import { NivoraMainContent } from "@/modules/app-shell/components/nivora-main-content";

import { EmptyState } from "@/shared/components/empty-state";

import { PageHeader } from "@/shared/components/page-header";

import { cn } from "@/shared/lib/utils";



const INTELLIGENCE_CATEGORIES = [

  { label: "Faz tempo que não passa", accent: "border-t-warning" },

  { label: "Possíveis oportunidades", accent: "border-t-primary" },

  { label: "Orçamentos sem resposta", accent: "border-t-violet-500" },

  { label: "Sem próximo agendamento", accent: "border-t-sky-500" },

  { label: "Faltas e cancelamentos", accent: "border-t-destructive" },

  { label: "Pendências financeiras", accent: "border-t-success" },

  { label: "Precisa de contato", accent: "border-t-teal-500" },

] as const;



/** Fundação da rota — layout alinhado à Imagem 4; dados completos em etapa dedicada. */

export function IntelligenceFoundationView() {

  return (

    <NivoraMainContent className="space-y-6">

      <PageHeader

        title="Central de Inteligência"

        description="Oportunidades e pendências para você manter sua clínica sempre ativa."

      />



      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-7">

        {INTELLIGENCE_CATEGORIES.map((item) => (

          <div

            key={item.label}

            className={cn(

              "surface-card border-t-[3px] px-3 py-3",

              item.accent,

            )}

          >

            <p className="text-2xl font-bold tracking-tight text-foreground">—</p>

            <p className="mt-1 text-[11px] font-medium leading-snug text-muted-foreground">{item.label}</p>

          </div>

        ))}

      </div>



      <EmptyState

        icon={BrainCircuit}

        title="Módulo em preparação"

        description="A estrutura de navegação e categorias determinísticas já estão definidas. As listas acionáveis (agendar, WhatsApp, ver paciente) serão implementadas na próxima etapa, com dados reais do sistema."

      />

    </NivoraMainContent>

  );

}


