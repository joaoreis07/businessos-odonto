import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  Building2,
  CalendarDays,
  ClipboardList,
  FileBarChart,
  FileText,
  MessageCircle,
  ReceiptText,
  Shield,
  Stethoscope,
  Users,
  Wallet,
} from "lucide-react";
import { Button } from "@/shared/components/ui/button";
import { LandingHeader } from "@/modules/marketing/components/landing-header";
import { ProductFlow } from "@/modules/marketing/components/product-flow";
import { ProductShowcase } from "@/modules/marketing/components/product-showcase";
import { DashboardScreen } from "@/modules/marketing/components/mockups";
import { STARTER_PATIENT_LIMIT } from "@/modules/billing/plan-limits";
import { PLAN_CATALOG } from "@/modules/billing/plan-catalog";

/**
 * Landing comercial do BusinessOS Odonto.
 *
 * Funil: entender o produto → ver os recursos → ver as telas → escolher um plano → criar conta.
 * Só entra aqui o que existe no produto.
 */

const FEATURES = [
  {
    icon: CalendarDays,
    title: "Agenda",
    body: "Organize consultas por horário e profissional, com visões de dia, semana, mês, timeline e lista.",
  },
  {
    icon: Users,
    title: "Pacientes",
    body: "Centralize o cadastro e encontre o paciente por nome, CPF ou telefone.",
  },
  {
    icon: Stethoscope,
    title: "Ficha clínica",
    body: "Acompanhe resumo, histórico, anotações, documentos, exames e anamnese na ficha.",
  },
  {
    icon: ClipboardList,
    title: "Odontograma",
    body: "Registre dentes e faces em notação FDI, com 16 dentes por arco.",
  },
  {
    icon: FileText,
    title: "Tratamentos",
    body: "Gerencie planos clínicos com dentes, faces, progresso e status por procedimento.",
  },
  {
    icon: ReceiptText,
    title: "Orçamentos",
    body: "Monte propostas a partir do odontograma e acompanhe a aprovação total ou parcial.",
  },
  {
    icon: Wallet,
    title: "Financeiro",
    body: "Controle recebíveis, parcelas, formas de pagamento, saldo em aberto e recibos.",
  },
  {
    icon: FileBarChart,
    title: "Relatórios",
    body: "Acompanhe indicadores de financeiro, atendimentos, pacientes e procedimentos.",
  },
  {
    icon: MessageCircle,
    title: "Comunicações",
    body: "Encontre o contato do paciente para WhatsApp, ligação ou e-mail.",
  },
];

const PROBLEMS = [
  "Agenda espalhada em cadernos e planilhas",
  "Dados do paciente em lugares diferentes",
  "Tratamentos sem acompanhamento de progresso",
  "Orçamentos difíceis de revisar e aprovar",
  "Financeiro separado do atendimento",
  "Histórico clínico disperso",
];

const STEPS = [
  {
    number: "01",
    title: "Crie sua clínica",
    body: "Cadastre a clínica e comece no plano Grátis, sem cartão.",
  },
  {
    number: "02",
    title: "Organize pacientes e agenda",
    body: "Centralize a base de pacientes e as consultas por profissional.",
  },
  {
    number: "03",
    title: "Registre o atendimento",
    body: "Marque o odontograma, monte o tratamento e gere o orçamento.",
  },
  {
    number: "04",
    title: "Acompanhe a operação",
    body: "Gerencie recebíveis no Financeiro e veja os indicadores em Relatórios.",
  },
];

const TRUST = [
  {
    icon: Building2,
    title: "Isolamento por clínica",
    body: "Cada clínica vê apenas os próprios dados. Pacientes, agenda e financeiro não se misturam entre empresas.",
  },
  {
    icon: Shield,
    title: "Acesso por função",
    body: "Administrador, gestor e colaborador entram com permissões diferentes — agenda, pacientes, financeiro e configurações.",
  },
  {
    icon: FileBarChart,
    title: "Dados organizados por empresa",
    body: "Ficha, odontograma, orçamentos e parcelas ficam no contexto da clínica que os registrou.",
  },
];

const PLANS = [
  {
    label: PLAN_CATALOG.STARTER.label,
    summary: "Para começar a organizar a rotina da clínica.",
    facts: [
      `Até ${STARTER_PATIENT_LIMIT} pacientes`,
      "Todos os módulos do produto",
      "Sem cartão e sem checkout",
    ],
    cta: "Criar clínica grátis",
    highlighted: true,
  },
  {
    label: PLAN_CATALOG.PROFESSIONAL.label,
    summary: "Para a clínica que já passou do limite do plano Grátis.",
    facts: [
      "Sem limite de pacientes neste plano",
      "Todos os módulos do produto",
      "Upgrade depois, em Configurações › Planos",
    ],
    cta: "Começar agora",
    highlighted: false,
  },
  {
    label: PLAN_CATALOG.BUSINESS.label,
    summary: "Para clínicas com mais volume de atendimento.",
    facts: [
      "Sem limite de pacientes neste plano",
      "Todos os módulos do produto",
      "Upgrade depois, em Configurações › Planos",
    ],
    cta: "Começar agora",
    highlighted: false,
  },
];

function SectionLabel({ children }: { children: React.ReactNode }) {
  return (
    <span className="block font-mono text-xs uppercase tracking-[0.14em] text-primary">
      {children}
    </span>
  );
}

export function Landing() {
  return (
    <div className="min-h-screen overflow-x-hidden bg-background">
      <a
        href="#conteudo"
        className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-[60] focus:rounded-lg focus:bg-primary focus:px-4 focus:py-2 focus:text-sm focus:font-medium focus:text-primary-foreground"
      >
        Ir para o conteúdo
      </a>

      <LandingHeader />

      <main id="conteudo">
        <section className="border-b border-border">
          <div className="mx-auto grid w-full max-w-6xl gap-10 px-4 py-16 sm:px-6 lg:grid-cols-[minmax(0,0.92fr)_minmax(0,1.08fr)] lg:items-center lg:gap-12 lg:py-20 xl:py-24">
            <div className="min-w-0">
              <span className="inline-flex items-center gap-2 rounded-full border border-brand-200 bg-brand-50 px-3 py-1 text-xs font-medium text-primary">
                <span className="size-1.5 rounded-full bg-success" aria-hidden />
                Sistema de gestão para clínicas odontológicas
              </span>

              <h1 className="mt-6 max-w-xl text-[2rem] font-semibold leading-[1.12] tracking-[-0.04em] text-foreground sm:text-4xl lg:text-[2.75rem] xl:text-[3.25rem] xl:leading-[1.08]">
                Toda a gestão da sua clínica odontológica em um só lugar.
              </h1>

              <p className="mt-5 max-w-xl text-base leading-7 text-muted-foreground">
                Centralize pacientes, agenda, odontograma, tratamentos, orçamentos e financeiro.
                A tela reproduz o Painel da clínica, com os mesmos menus, indicadores e status do
                sistema.
              </p>

              <div className="mt-8 flex flex-col gap-3 sm:flex-row">
                <Button asChild size="lg" className="w-full sm:w-auto">
                  <Link href="/register">
                    Começar agora
                    <ArrowRight className="size-4" />
                  </Link>
                </Button>
                <Button asChild size="lg" variant="outline" className="w-full sm:w-auto">
                  <Link href="/demonstracao">Ver demonstração</Link>
                </Button>
              </div>

              <p className="mt-5 text-sm text-muted-foreground">
                Comece no plano {PLAN_CATALOG.STARTER.label}, com até {STARTER_PATIENT_LIMIT}{" "}
                pacientes e sem cartão de crédito.
              </p>
            </div>

            <div className="relative min-w-0">
              <div
                className="pointer-events-none absolute -inset-6 -z-10 rounded-full bg-primary/10 blur-3xl"
                aria-hidden
              />
              <DashboardScreen className="w-full" />
            </div>
          </div>
        </section>

        <section className="border-b border-border bg-card/40">
          <div className="mx-auto w-full max-w-6xl px-4 py-16 sm:px-6 lg:py-20">
            <div className="grid gap-6 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,0.9fr)] lg:items-end">
              <div className="min-w-0">
                <SectionLabel>01 / O desafio</SectionLabel>
                <h2 className="mt-4 text-3xl font-semibold tracking-[-0.03em] text-foreground sm:text-4xl">
                  Sua clínica não precisa ser organizada no improviso.
                </h2>
              </div>
              <p className="text-base leading-7 text-muted-foreground">
                Quando cada informação fica em um lugar diferente, a operação perde ritmo.
                Centralizar muda a rotina sem adicionar complexidade.
              </p>
            </div>

            <ul className="mt-10 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {PROBLEMS.map((problem, index) => (
                <li key={problem} className="surface-card min-w-0 p-5">
                  <span className="font-mono text-xs text-muted-foreground">
                    {String(index + 1).padStart(2, "0")}
                  </span>
                  <p className="mt-3 text-sm font-medium leading-6 text-foreground">{problem}</p>
                </li>
              ))}
            </ul>
          </div>
        </section>

        <section className="border-b border-border">
          <div className="mx-auto w-full max-w-6xl px-4 py-16 sm:px-6 lg:py-20">
            <div className="max-w-2xl">
              <SectionLabel>02 / O fluxo</SectionLabel>
              <h2 className="mt-4 text-3xl font-semibold tracking-[-0.03em] text-foreground sm:text-4xl">
                Do paciente ao relatório, no mesmo sistema.
              </h2>
              <p className="mt-4 text-base leading-7 text-muted-foreground">
                O odontograma alimenta o tratamento, o tratamento vira orçamento, o orçamento
                aprovado gera o recebível e o pagamento registrado emite o recibo. Nada disso é um
                módulo separado: acontece na ficha do paciente e nas telas da clínica.
              </p>
            </div>

            <div className="mt-10">
              <ProductFlow />
            </div>
          </div>
        </section>

        <section id="recursos" className="scroll-mt-20 border-b border-border bg-card/40">
          <div className="mx-auto w-full max-w-6xl px-4 py-16 sm:px-6 lg:py-20">
            <div className="mx-auto max-w-2xl text-center">
              <SectionLabel>03 / Recursos</SectionLabel>
              <h2 className="mt-4 text-3xl font-semibold tracking-[-0.03em] text-foreground sm:text-4xl">
                Tudo o que sua clínica precisa.
              </h2>
              <p className="mt-4 text-base leading-7 text-muted-foreground">
                Os módulos abaixo são os que estão no BusinessOS Odonto hoje.
              </p>
            </div>

            <ul className="mt-10 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {FEATURES.map(({ icon: Icon, title, body }) => (
                <li key={title} className="surface-card min-w-0 p-4">
                  <div className="flex items-center gap-3">
                    <span className="grid size-9 shrink-0 place-items-center rounded-lg bg-brand-50 text-primary">
                      <Icon className="size-4" strokeWidth={1.6} />
                    </span>
                    <h3 className="min-w-0 text-sm font-semibold tracking-[-0.02em] text-foreground">
                      {title}
                    </h3>
                  </div>
                  <p className="mt-3 text-sm leading-6 text-muted-foreground">{body}</p>
                </li>
              ))}
            </ul>

            <p className="mt-8 text-center text-sm text-muted-foreground">
              A navegação principal reúne Painel, Agenda, Pacientes, Relatórios, Comunicações e
              Configurações. Os recursos clínicos e financeiros aparecem no contexto do paciente.
            </p>
          </div>
        </section>

        <section id="plataforma" className="scroll-mt-20 border-b border-border">
          <div className="mx-auto w-full max-w-6xl px-4 py-16 sm:px-6 lg:py-20">
            <div className="mx-auto max-w-2xl text-center">
              <SectionLabel>04 / A plataforma</SectionLabel>
              <h2 className="mt-4 text-3xl font-semibold tracking-[-0.03em] text-foreground sm:text-4xl">
                Veja o sistema, não um mockup inventado.
              </h2>
              <p className="mt-4 text-base leading-7 text-muted-foreground">
                Cada tela reproduz a interface real: mesmos menus, rótulos, colunas e status.
              </p>
            </div>

            <div className="mt-10">
              <ProductShowcase />
            </div>

            <div className="mt-10 flex flex-col items-center justify-center gap-3 sm:flex-row">
              <Button asChild size="lg">
                <Link href="/register">
                  Começar agora
                  <ArrowRight className="size-4" />
                </Link>
              </Button>
              <Button asChild size="lg" variant="outline">
                <Link href="/demonstracao">Ver demonstração</Link>
              </Button>
            </div>
          </div>
        </section>

        <section id="como-funciona" className="scroll-mt-20 border-b border-border bg-card/40">
          <div className="mx-auto w-full max-w-6xl px-4 py-16 sm:px-6 lg:py-20">
            <SectionLabel>05 / Como funciona</SectionLabel>
            <h2 className="mt-4 max-w-xl text-3xl font-semibold tracking-[-0.03em] text-foreground sm:text-4xl">
              Crie a clínica. Organize. Acompanhe.
            </h2>

            <ol className="mt-12 grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
              {STEPS.map(({ number, title, body }) => (
                <li key={number} className="min-w-0">
                  <span className="font-mono text-2xl font-semibold text-primary">{number}</span>
                  <span className="mt-3 block h-px w-full bg-border" aria-hidden />
                  <h3 className="mt-4 text-base font-semibold tracking-[-0.02em] text-foreground">
                    {title}
                  </h3>
                  <p className="mt-2 text-sm leading-6 text-muted-foreground">{body}</p>
                </li>
              ))}
            </ol>
          </div>
        </section>

        <section className="border-b border-border">
          <div className="mx-auto w-full max-w-6xl px-4 py-16 sm:px-6 lg:py-20">
            <div className="max-w-2xl">
              <SectionLabel>06 / Organização e acesso</SectionLabel>
              <h2 className="mt-4 text-3xl font-semibold tracking-[-0.03em] text-foreground sm:text-4xl">
                Feito para a clínica operar com controle.
              </h2>
              <p className="mt-4 text-base leading-7 text-muted-foreground">
                Consultórios, clínicas odontológicas e equipes com mais de um profissional usam o
                mesmo produto. A diferença entre as contas é a clínica e a função de cada usuário.
              </p>
            </div>

            <ul className="mt-10 grid gap-4 lg:grid-cols-3">
              {TRUST.map(({ icon: Icon, title, body }) => (
                <li key={title} className="surface-card min-w-0 p-4">
                  <div className="flex items-center gap-3">
                    <span className="grid size-9 shrink-0 place-items-center rounded-lg bg-brand-50 text-primary">
                      <Icon className="size-4" strokeWidth={1.6} />
                    </span>
                    <h3 className="min-w-0 text-sm font-semibold tracking-[-0.02em] text-foreground">
                      {title}
                    </h3>
                  </div>
                  <p className="mt-3 text-sm leading-6 text-muted-foreground">{body}</p>
                </li>
              ))}
            </ul>
          </div>
        </section>

        <section id="planos" className="scroll-mt-20 border-b border-border bg-card/40">
          <div className="mx-auto w-full max-w-6xl px-4 py-16 sm:px-6 lg:py-20">
            <div className="mx-auto max-w-2xl text-center">
              <SectionLabel>07 / Planos</SectionLabel>
              <h2 className="mt-4 text-3xl font-semibold tracking-[-0.03em] text-foreground sm:text-4xl">
                Comece no seu ritmo.
              </h2>
              <p className="mt-4 text-base leading-7 text-muted-foreground">
                A diferença entre os planos é o limite de pacientes. Todos incluem os mesmos
                módulos. Os valores dos planos pagos aparecem no checkout, dentro do sistema.
              </p>
            </div>

            <ul className="mt-12 grid items-stretch gap-4 lg:grid-cols-3">
              {PLANS.map(({ label, summary, facts, cta, highlighted }) => (
                <li
                  key={label}
                  className={`flex h-full min-w-0 flex-col rounded-lg border p-6 ${
                    highlighted
                      ? "border-primary bg-brand-50"
                      : "border-border bg-card"
                  }`}
                >
                  <h3 className="text-2xl font-semibold tracking-[-0.03em] text-foreground">
                    {label}
                  </h3>
                  <p className="mt-2 text-sm leading-6 text-muted-foreground">{summary}</p>

                  <ul className="mt-5 mb-6 flex-1 space-y-2 border-t border-border pt-5">
                    {facts.map((fact) => (
                      <li key={fact} className="flex items-start gap-2 text-sm text-foreground">
                        <span
                          className="mt-2 size-1.5 shrink-0 rounded-full bg-primary"
                          aria-hidden
                        />
                        {fact}
                      </li>
                    ))}
                  </ul>

                  <Button
                    asChild
                    size="lg"
                    variant={highlighted ? "default" : "outline"}
                    className="w-full"
                  >
                    <Link href="/register">
                      {cta}
                      <ArrowRight className="size-4" />
                    </Link>
                  </Button>
                </li>
              ))}
            </ul>

            <p className="mx-auto mt-8 max-w-2xl text-center text-sm leading-6 text-muted-foreground">
              A clínica começa no plano {PLAN_CATALOG.STARTER.label}. A mudança para{" "}
              {PLAN_CATALOG.PROFESSIONAL.label} ou {PLAN_CATALOG.BUSINESS.label} é feita em
              Configurações › Planos, com o valor exibido no Stripe Checkout.{" "}
              <Link href="/login" className="font-semibold text-primary hover:underline">
                Já tem conta? Entrar
              </Link>
            </p>
          </div>
        </section>

        <section className="border-b border-border">
          <div className="mx-auto w-full max-w-6xl px-4 py-16 sm:px-6 lg:py-20">
            <div className="relative overflow-hidden rounded-lg border border-brand-200 bg-card p-8 sm:p-12">
              <div
                className="pointer-events-none absolute -right-16 -top-16 size-56 rounded-full bg-primary/10 blur-3xl"
                aria-hidden
              />
              <div className="relative max-w-2xl">
                <SectionLabel>08 / Próximo passo</SectionLabel>
                <h2 className="mt-4 text-3xl font-semibold tracking-[-0.03em] text-foreground sm:text-4xl">
                  Sua clínica mais organizada começa aqui.
                </h2>
                <p className="mt-4 text-base leading-7 text-muted-foreground">
                  Crie a clínica, organize os pacientes e tenha mais controle sobre a rotina — no
                  mesmo sistema que você viu acima.
                </p>
                <div className="mt-8 flex flex-col gap-3 sm:flex-row">
                  <Button asChild size="lg" className="w-full sm:w-auto">
                    <Link href="/register">
                      Começar agora
                      <ArrowRight className="size-4" />
                    </Link>
                  </Button>
                  <Button asChild size="lg" variant="outline" className="w-full sm:w-auto">
                    <Link href="/login">Entrar</Link>
                  </Button>
                </div>
              </div>
            </div>
          </div>
        </section>
      </main>

      <footer className="border-t border-border">
        <div className="mx-auto flex w-full max-w-6xl flex-col gap-6 px-4 py-10 sm:px-6 lg:flex-row lg:items-center lg:justify-between">
          <Link href="/" className="flex shrink-0 items-center" aria-label="BusinessOS Odonto">
            <Image
              src="/brand/businessos-odonto-logo.png"
              alt="BusinessOS Odonto"
              width={797}
              height={163}
              sizes="160px"
              className="h-8 w-auto"
            />
          </Link>

          <nav className="flex flex-wrap items-center gap-x-5 gap-y-2" aria-label="Rodapé">
            {[
              { href: "#recursos", label: "Recursos" },
              { href: "#como-funciona", label: "Como funciona" },
              { href: "#planos", label: "Planos" },
              { href: "#plataforma", label: "Plataforma" },
            ].map(({ href, label }) => (
              <a
                key={href}
                href={href}
                className="text-sm text-muted-foreground transition-colors hover:text-foreground"
              >
                {label}
              </a>
            ))}
            <Link
              href="/demonstracao"
              className="text-sm text-muted-foreground transition-colors hover:text-foreground"
            >
              Demonstração
            </Link>
            <Link
              href="/login"
              className="text-sm text-muted-foreground transition-colors hover:text-foreground"
            >
              Entrar
            </Link>
            <Link
              href="/register"
              className="text-sm font-semibold text-primary transition-colors hover:underline"
            >
              Começar agora
            </Link>
          </nav>

          <p className="font-mono text-xs text-muted-foreground">© 2026 BusinessOS Odonto</p>
        </div>
      </footer>
    </div>
  );
}
