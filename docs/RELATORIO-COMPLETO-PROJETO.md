# Relatório completo — BusinessOS Odonto

Documento consolidado do que foi construído, configurado e alterado no repositório **BusinessOS Odonto** (Foundation / SaaS multi-tenant para clínicas odontológicas).

**Gerado em:** 12 de outubro de 2026  
**Branch de referência:** `main` (commit publicado mais recente: `87fb223`)  
**Estado do working tree:** existe trabalho **local extenso ainda não commitado** (54 arquivos modificados + vários arquivos novos — ver seção 12).

---

## 1. Visão geral do produto

- **Nome:** BusinessOS Odonto  
- **Propósito:** centralizar operação clínica e administrativa — pacientes, agenda, odontograma, planos de tratamento, orçamentos, financeiro (contas a receber / parcelas / recibos), prontuário (anamnese, evoluções, anexos), comunicações com pacientes, relatórios e configurações da clínica.  
- **Modelo:** SaaS **multi-tenant** (cada clínica = `Company`), com usuários, papéis (RBAC) e feature flags por tenant.  
- **Produto irmão:** [BusinessOS Finance](https://github.com/joaoreis07/buniseSOS-FINANCE) — mesma filosofia de arquitetura; **banco e schema separados** (porta PostgreSQL local **5433**, database `businessos_odonto`).  
- **Públicos:**  
  - **Clínicas reais:** rotas autenticadas em `/app/*` (Auth.js + PostgreSQL).  
  - **Visitantes:** landing em `/`, demonstração pública em `/demonstracao/*` (dados fictícios, sem sessão).  
  - **Plataforma:** `/platform` (super admin / `isPlatformAdmin`).

---

## 2. Stack tecnológica

| Camada | Tecnologia |
|--------|------------|
| Framework | Next.js **15** (App Router), React **19**, TypeScript |
| Estilo | Tailwind CSS **4**, shadcn/ui, tokens em `src/styles/theme.css` |
| Fonte | Geist |
| ORM / DB | Prisma **6**, PostgreSQL **16** (Docker Compose) |
| Auth | Auth.js (Credentials + JWT) |
| Validação / forms | Zod, React Hook Form |
| Dados client | TanStack Query (onde aplicável) |
| UX | Sonner (toasts), cmdk (command palette no app shell) |
| Pagamentos | Stripe (opcional — checkout, webhook, portal; desabilitado sem env) |
| Armazenamento | Driver `local` abstrato (`STORAGE_DRIVER`), paths por `companyId` |
| Deploy alvo | Vercel (`vercel.json`: migrate deploy + generate + build) |
| Package manager | pnpm 9.15.9 (README recomenda `npx pnpm@9.15.9` por compatibilidade Dropbox via `.npmrc`) |

---

## 3. Cronologia de commits (histórico Git)

| Data | Commit | Resumo |
|------|--------|--------|
| 2026-08-12 | `f563be7` | Release inicial com módulo de prontuário clínico |
| 2026-08-15 | `8627c55` | Evolução de módulos clínicos, financeiro e interface |
| 2026-08-15 | `23a4d36` | Botão “Ver demonstração” / fluxo demo |
| 2026-08-15 | `08abd86` … `2311b3f` | Correções de login demo, middleware Auth.js v5, limites Edge Vercel, JWT em `/demo` |
| 2026-08-16 | `8cab303` | UI navy/azul, ficha do paciente, comunicações |
| 2026-08-16 | `5a4e635` | Tema claro alinhado à referência visual |
| 2026-08-16 | `82976a4` | Refatoração da ficha do paciente fiel à referência |
| 2026-08-17 | `2a081e8` | Revisão visual completa do produto |
| 2026-08-17 | `41970c0` | Fix tipagem Prisma (build Vercel) |
| 2026-09-16 | `fa30a65` | Publicação do release corrente |
| 2026-09-17 | `87fb223` | Demonstração pública como clínica fictícia completa |

---

## 4. Arquitetura do código

```text
src/
  app/                    # Rotas Next.js, layouts, API routes
  modules/                # Domínios por feature (actions, services, components, DTOs)
  shared/                 # UI compartilhada, lib (auth, rbac, prisma, env, storage)
prisma/                   # schema.prisma, migrations, seed.ts
docs/                     # Checklists, referências visuais, inventário de telas
scripts/                  # QA, brand assets, SQL E2E
public/                   # Brand, odontogram assets
docker-compose.yml        # PostgreSQL local
vercel.json               # Build de produção
```

**Padrão por módulo (onde implementado):**

- **Server Actions** em `actions/*.ts` (validação Zod, RBAC, tenant)  
- **Services** com regras de negóio  
- **Repositories Prisma** (agenda, budgets, etc.)  
- **DTOs** para front client-safe  
- **Componentes** `"use client"` nas views principais  

**Boot / ambiente:**

- `instrumentation.ts` + `src/shared/lib/env.ts` — validação central no start  
- `GET /api/health` — app + PostgreSQL (sem vazar secrets)

---

## 5. Rotas da aplicação

### 5.1 Marketing e auth

| Rota | Função |
|------|--------|
| `/` | Landing (`Landing`) — SEO, Open Graph |
| `/login` | Login |
| `/register` | Cadastro de clínica/usuário |
| `/demo` | Legado: redirecionamento / demo login (produção bloqueada) |

### 5.2 Aplicação autenticada (`/app`)

| Rota | Módulo / view |
|------|----------------|
| `/app` | Dashboard (`dashboard-overview`) |
| `/app/agenda` | Agenda (`AgendaView`) — RBAC `agenda:view` / `agenda:manage` |
| `/app/patients` | Listagem de pacientes |
| `/app/patients/[id]` | Ficha do paciente (`PatientRecord`) |
| `/app/budgets` | Orçamentos |
| `/app/finance` | Financeiro (contas a receber, parcelas, recebimentos) |
| `/app/odontogram` | Odontograma standalone |
| `/app/clinical-records` | Prontuário clínico (lista + editor) |
| `/app/treatment-plans` | Planos de tratamento |
| `/app/reports` | Relatórios |
| `/app/communications` | Comunicações (contatos dos pacientes) |
| `/app/inventory` | Estoque (UI placeholder — sem backend) |
| `/app/settings` | Configurações da clínica |
| `/app/profile` | Perfil do usuário |

**Navegação principal** (`src/modules/app-shell/nav.ts`): grupos *Mais acessados*, *Módulos clínicos*, *Gestão* — Painel, Agenda, Pacientes, Orçamentos, Financeiro, Odontograma, Prontuário, Tratamentos, Relatórios, Comunicações, Estoque, Configurações.

### 5.3 Demonstração pública (`/demonstracao`)

Sem login; store client (`useDemoStore`) + seed fictício (`clinic-seed.ts`, `agenda-reference-seed.ts`).

| Rota | Componente demo |
|------|-----------------|
| `/demonstracao` | `DemoDashboard` |
| `/demonstracao/agenda` | `DemoAgenda` |
| `/demonstracao/pacientes` | `DemoPatients` |
| `/demonstracao/pacientes/[id]` | `DemoPatientRecord` |
| `/demonstracao/odontograma` | `DemoOdontogram` |
| `/demonstracao/tratamentos` | `DemoTreatments` |
| `/demonstracao/orcamentos` | `DemoBudgets` |
| `/demonstracao/financeiro` | `DemoFinance` |
| `/demonstracao/relatorios` | `DemoReports` |
| `/demonstracao/comunicacoes` | `DemoCommunications` |
| `/demonstracao/configuracoes` | `DemoSettings` |

Menu demo espelha o produto (`demo/nav.ts`): 6 itens principais + módulos clínicos auxiliares.

### 5.4 APIs e utilitários

| Rota | Função |
|------|--------|
| `/api/auth/[...nextauth]` | Auth.js |
| `/api/health` | Health check |
| `/api/stripe/webhook` | Webhook Stripe (assinatura obrigatória quando configurado) |
| `/api/files/[id]` | Download de anexos (autorizado, tenant) |
| `/api/company/logo` | Upload/logo da clínica |
| `/recibo/[paymentId]` | Recibo público/autenticado de pagamento |

### 5.5 Plataforma

| Rota | Função |
|------|--------|
| `/platform` | Super Admin — visão de clínicas, planos, assinaturas (`requirePlatformAdmin`) |

---

## 6. Autenticação, RBAC e multi-tenant

### 6.1 Papéis

- `ADMIN` — permissão total (`*`)  
- `MANAGER` — operação completa da clínica (exceto platform admin)  
- `EMPLOYEE` — leitura ampla, sem gestão financeira/orçamentos/edição sensível  

### 6.2 Permissões definidas (`src/shared/lib/rbac.ts`)

`dashboard:view`, `agenda:view`, `agenda:manage`, `patients:view`, `patients:manage`, `odontogram:view`, `odontogram:manage`, `treatments:view`, `treatments:manage`, `treatment_plans:view`, `treatment_plans:manage`, `treatment_plans:delete`, `clinical_records:view`, `clinical_records:manage`, `clinical_records:delete`, `anamnesis:view`, `anamnesis:manage`, `budgets:view`, `budgets:manage`, `budgets:approve`, `budgets:delete`, `finance:view`, `finance:manage`, `finance:receive`, `finance:cancel`, `documents:view`, `documents:manage`, `reports:view`, `settings:view`, `settings:manage`.

### 6.3 Tenant

- Sessão carrega `companyId` / membership  
- Queries Prisma filtradas por `companyId`  
- Uploads em `${companyId}/...`  
- Feature flags por `FeatureKey` no seed e no banco  

### 6.4 Contas demo (seed — somente desenvolvimento)

| Email | Senha | Role |
|-------|-------|------|
| `admin@odonto.demo` | `Demo@123456` | ADMIN (+ platform admin no seed) |
| `gerente@odonto.demo` | `Demo@123456` | MANAGER |

**Seed recusado** se `NODE_ENV=production`. Deploy Vercel **não** executa seed.

---

## 7. Banco de dados (Prisma)

### 7.1 Migrations aplicáveis (ordem)

1. `20260807120000_foundation` — tenant, auth, company, flags  
2. `20260807130000_agenda` — profissionais, salas, cadeiras, consultas, blocos, espera, retornos  
3. `20260807140000_patients_module`  
4. `20260810011455_odontogram_module`  
5. `20260810021049_budgets_module`  
6. `20260810163833_finance_module`  
7. `20260811170000_treatment_plans_module`  
8. `20260812130000_clinical_records_module`  
9. `20260813140000` … `20260813160000` — superfícies dentárias em plano/orçamento/evolução  
10. `20260817010000_patient_notes_and_attachment_category`  
11. `20260817120000_company_email_and_platform_admin`  
12. `20260824120000_stripe_event`  

### 7.2 Modelos principais (47 entidades de domínio)

**Core:** User, Account, Session, Company, Membership, CompanySettings, Notification, AuditLog, SystemLog, FeatureFlag, StripeEvent  

**Agenda:** Professional, Room, Chair, Appointment, ScheduleBlock, WaitingListEntry, ReturnAlert  

**Paciente:** Patient, PatientNote  

**Odontograma:** Odontogram, OdontogramTooth, ToothCondition, OdontogramProcedure, ToothObservation, OdontogramEvent, ProcedureCatalog, PriceTable  

**Orçamento:** TreatmentBudget, TreatmentBudgetItem, BudgetEvent  

**Financeiro:** Receivable, ReceivableItem, Installment, Payment, FinanceEvent  

**Tratamento:** TreatmentPlan, TreatmentPlanItem, TreatmentPlanEvent  

**Prontuário:** PatientAnamnesis, AnamnesisRevision, ClinicalEvolution, ClinicalAttachment, ClinicalEvolutionEvent  

### 7.3 Seed (`prisma/seed.ts`)

- Cria clínica **“Clinic+ Odonto Demo”** (Londrina/PR)  
- Usuários admin e gerente  
- Feature flags (reports/inventory desabilitados no seed por padrão)  
- Massa de dados: pacientes, profissionais, agenda, odontograma, orçamentos, financeiro, planos, anamnese, evoluções, anexos, etc. (arquivo extenso ~1100+ linhas)

---

## 8. Módulos funcionais (produto real)

### 8.1 App shell

- Header navy, busca, notificações, conta  
- Sidebar agrupada, títulos de página (`resolvePageTitle`)  
- Command palette  
- Layout responsivo (`app-shell`, `app-frame` — evolução recente local)  
- Middleware protegendo `/app` e `/platform`

### 8.2 Dashboard (`/app`)

- KPIs operacionais e financeiros resumidos  
- Atalhos e blocos de agenda/financeiro/orçamentos (evoluído nos commits de revisão visual)

### 8.3 Agenda (`/app/agenda`)

**Implementação:** `AgendaView` + `TimeGrid` + `AgendaToolbar` + `AgendaSidebar` + `AppointmentSheet` + `AppointmentFormDialog`.

**Funcionalidades:**

- Visões: **dia**, **semana**, **mês**, **timeline**, **lista**  
- Filtros: profissionais, salas, cadeiras, busca, cancelados, fim de semana, lista de espera, almoço, opacidade de passados  
- Sidebar: mini-calendário, profissionais, salas/cadeiras, legenda, lista de espera, alertas de retorno  
- Grade temporal: slots clicáveis para nova consulta  
- **Arrastar** consulta (mover) e **redimensionar** (alça ou Shift+arrastar) — `rescheduleAppointmentAction`  
- Layout de colisão (`layout.ts` + testes `layout.test.ts`)  
- Sheet de detalhe com ações (status, financeiro condicionado a `finance:view`)  
- Multi-profissional por dia/semana (`buildProfessionalWeekColumns`)  
- RBAC: criar/editar exige `agenda:manage`  
- Server actions: bootstrap, range, CRUD consulta, blocos, espera, retorno, busca pacientes  

**Referência visual:** `docs/referencia/agenda.html` + telas em `docs/referencia/telas/`.

### 8.4 Pacientes

**Listagem:** busca, KPIs, paginação, quotas de plano, CRUD, soft delete, lookup CEP.

**Ficha (`PatientRecord`) — abas:**

| Aba | Componente | Conteúdo |
|-----|------------|----------|
| Resumo | `overview` | Dados, alertas, atalhos |
| Agenda | `appointments` | Histórico / visão de consultas do paciente |
| Tratamentos | `treatment-plan` | Plano vinculado |
| Orçamentos | `budgets` | Lista e links para editor |
| Financeiro | `financial` | Parcelas e recebimentos do paciente |
| Documentos | `documents` | Anexos clínicos |
| Anotações | `notes` | Notas com CRUD |
| Histórico | `history` | Timeline |
| Odontograma | `odontogram-preview` | Preview / link |
| Anamnese | `anamnesis` | Formulário / revisões |
| Exames | `exams` | Anexos categorizados |
| Recibos | `receipts` | Recibos de pagamento |

**Toolbar:** WhatsApp, ligar, editar, exclusão (conforme permissões).

### 8.5 Odontograma

- Canvas interativo, dentes com superfícies (`tooth-surfaces`)  
- Condições, procedimentos, observações, eventos de auditoria  
- Catálogo de procedimentos e tabelas de preço  
- Prefill para orçamento e plano de tratamento  
- Actions: get, apply changes, list catalog  

### 8.6 Orçamentos

- Listagem e editor (`budget-editor-screen`)  
- Status: rascunho, enviado, aprovado parcial/total, rejeitado, cancelado, concluído  
- Itens com dentes/superfícies  
- Aprovação com sync para plano de tratamento (`budget-approval-sync.ts` — arquivo novo local)  
- Geração de financeiro a partir de orçamento aprovado  

### 8.7 Financeiro

- Dashboard: recebíveis, parcelas, KPIs  
- Registro de pagamento (métodos: PIX, dinheiro, cartões, boleto, transferência, outro)  
- Geração a partir de orçamento  
- Recibo (`receipt-document`, rota `/recibo/[paymentId]`)  
- Integração na aba financeira do paciente  

**Pendência de produto (registrada pelo usuário, não implementada):** UX de parcelas / “Nova venda” / acompanhamento mensal — ver seção 14.

### 8.8 Planos de tratamento

- CRUD de planos e itens, status por item  
- Prefill a partir do odontograma  
- Eventos de auditoria  

### 8.9 Prontuário clínico

- Anamnese com revisões  
- Evoluções clínicas (com dentes associados)  
- Anexos (upload, listagem, soft delete)  
- Módulo `/app/clinical-records` para navegação dedicada  

### 8.10 Relatórios

- View com KPIs e gráficos (financeiro, atendimentos, procedimentos)  
- Feature flag `reports` (desligada no seed demo por padrão)

### 8.11 Comunicações

- Lista de pacientes com telefone, e-mail, links WhatsApp/ligar  
- Cards de resumo (canais)  
- Paginação client-side  

### 8.12 Configurações

Categorias: Geral, Usuários, Permissões, Financeiro, Agenda, Comunicações, Segurança, Integrações, Planos.

- Formulário de dados da clínica + logo  
- **Agenda:** painel de profissionais (`AgendaProfessionalsPanel` / onboarding actions)  
- **Planos:** Stripe checkout e portal (`PlansBillingPanel`) quando configurado  

### 8.13 Billing (Stripe)

- Planos: STARTER, PROFESSIONAL, BUSINESS, ENTERPRISE  
- Checkout e Customer Portal (actions)  
- Webhook persiste `StripeEvent`  
- Opcional: app funciona sem Stripe (mensagem amigável)  
- Produção Live: checklist em `docs/PRODUCTION-CHECKLIST.md` (pendente)

### 8.14 Estoque

- Apenas **UI mock** — sem modelos Prisma de estoque  

### 8.15 Onboarding

- Snapshot de getting started  
- Cadastro de profissionais da agenda  

### 8.16 Marketing

- Landing, showcase, mockups de telas  

---

## 9. Demonstração pública (trabalho commitado `87fb223`)

- Clínica fictícia com pacientes gerados (`clinic-seed.ts`) — nomes e dados coerentes para demo  
- Agenda de referência (`agenda-reference-seed.ts`) + teste `agenda-reference-seed.test.ts`  
- Store unificado (`store.tsx`) para appointments, pacientes, orçamentos, etc.  
- Shell demo alinhado ao app real (header, sidebar, banner)  
- Rotas espelhando `/app` sem backend  

---

## 10. Identidade visual e documentação de referência

### 10.1 Documentos no repositório

| Arquivo | Conteúdo |
|---------|----------|
| `docs/referencia-visual/PADRAO-VISUAL-OFICIAL.md` | Padrão **escuro** navy + `#0066FF` (documento histórico/alternativo de composição) |
| `docs/referencia/agenda.html` | HTML estático de referência da **agenda clara** (toolbar 50px, sidebar 270px, grade semanal) |
| `docs/referencia/INVENTARIO.md` | Inventário de **26 telas** capturadas vs implementação demo/app — gaps por tela |
| `BusinessOS_Odonto_Referencias/REFERENCIAS.md` | Índice de imagens JPEG de referência |
| `docs/PRODUCTION-CHECKLIST.md` | Go-live, variáveis, Stripe, storage, QA |

### 10.2 Evolução visual (commits ago/2026)

1. Padronização navy/azul e shell  
2. Migração para **tema claro** alinhado às capturas de referência  
3. Refatoração da ficha do paciente  
4. Revisão visual global  
5. Agenda alinhada à referência (`#0066FF`, `#e3e8f0`, `#fbfcfe`, cards com borda lateral colorida, linha “agora” vermelha)

### 10.3 Componentes compartilhados de UI

`empty-state`, `page-header`, `page-skeleton`, `stat-card`, `section-card`, `surface-card`, tabelas, dialogs, sheets — tokens centralizados em `theme.css` / `globals.css`.

---

## 11. Infraestrutura, deploy e segurança

### 11.1 Docker local

- Serviço `postgres:16-alpine`, porta **5433→5432**, volume persistente `businessos_odonto_pg_data`.

### 11.2 Vercel

- Build: `prisma migrate deploy && prisma generate && next build`  
- Sem seed em produção  

### 11.3 Itens já preparados no código (checklist produção)

Health check, Auth.js, demo desabilitada em prod, headers de segurança, isolamento tenant, storage local abstrato, webhook Stripe seguro, validação de env no boot.

### 11.4 Bloqueios externos para go-live

Domínio, HTTPS, hosting, PostgreSQL prod, storage persistente, backups, Stripe Live, observabilidade — detalhados em `docs/PRODUCTION-CHECKLIST.md`.

---

## 12. Trabalho local em andamento (não commitado — out/2026)

Estado verificado em **12/10/2026**: **54 arquivos modificados** (~2.568 inserções, ~2.856 remoções) + arquivos novos.

### 12.1 Agenda (produto)

- Refatoração profunda: `time-grid.tsx`, `agenda-view.tsx`, `agenda-toolbar.tsx`, `agenda-sidebar.tsx`  
- Cards (`appointment-card.tsx`), sheet e formulário de consulta  
- Utilitários: `agenda.utils.ts`, **`layout.ts`**, **`layout.test.ts`**, **`time-grid.module.css`** (scrollbar oculta)  
- Schemas e `agenda.service.ts`  

**Objetivo:** visual e comportamento alinhados a `docs/referencia/agenda.html` (semana densa, profissional por dia, pill “hoje”, contagem de pacientes, paleta por profissional).

### 12.2 App shell e tema

- `app-header.tsx`, `app-sidebar.tsx`, `app-shell.tsx`, **`app-frame.tsx`** (novo)  
- `nav.ts` — agrupamento de menu  
- `theme.css` — ajustes de tokens  
- `middleware.ts`, `next.config.ts`, `layout.tsx`, `app/page.tsx`

### 12.3 Demonstração

- Simplificação/refatoração: `demo-agenda.tsx`, `demo-dashboard.tsx`, `demo-shell.tsx`, `demo-patient-record.tsx`  
- **`clinic-seed.ts`** — seed fictício centralizado  
- **`agenda-reference-seed.ts`** + teste  
- `data.ts` reduzido, `dialogs.tsx`, `store.tsx`, `demo-banner.tsx`

### 12.4 Pacientes e clínico

- `patient-record.tsx` enxuto; abas overview, financial, budgets, anamnesis, history, appointments  
- `patient.service.ts`, DTOs  
- Odontograma: `interactive-tooth.tsx`, `odontogram-canvas.tsx`, `odontogram-view.tsx`

### 12.5 Financeiro e orçamentos

- `finance-view.tsx`, `finance.service.ts`  
- `budget.service.ts`, repositório, **`budget-approval-sync.ts`**

### 12.6 Shared UI

- `empty-state`, `page-header`, `stat-card`, `table`, `providers`

### 12.7 Scripts e artefatos locais (não versionados desejáveis)

- `scripts/cleanup-qa-data.mjs`, `ensure-qa-rbac-users.mjs`, `qa-261-approval.ts`, `shot.ps1`  
- Pastas `.next-*`, `.pnpm-store`, `.shots/`, logs de build — **não devem ir para git**

### 12.8 Validação local recente

- Dev server: `cmd /c "npm run dev"` → `http://localhost:3000`  
- `/demonstracao/agenda` renderiza grade semanal conforme referência  
- `/app/agenda` requer PostgreSQL em `localhost:5433` (Docker)

---

## 13. Testes automatizados

| Arquivo | Escopo |
|---------|--------|
| `src/modules/agenda/utils/layout.test.ts` | Layout de intervalos na grade |
| `src/modules/demo/agenda-reference-seed.test.ts` | Consistência do seed de referência da agenda demo |

Não há suite E2E Playwright/Cypress no repositório; existem scripts SQL em `scripts/e2e-*.sql` para validação manual de cadeias odontograma/orçamento/financeiro.

---

## 14. Pendências, gaps e decisões registradas

### 14.1 Inventário visual (`docs/referencia/INVENTARIO.md`)

26 telas comparadas; **nenhuma marcada como idêntica**. Principais gaps ainda citados no inventário:

- Ficha demo vs capturas (abas **Fotos**, **Fichas de Especialidades**, **Agendamentos** em formato tabela)  
- Modais financeiros (parcelas, confirmar recebimento, editar parcela) vs demo  
- Anamnese vazia + modal “Nova anamnese”  
- Pacientes de referência (ex. Rosangela) não necessariamente no seed  

### 14.2 UX Financeiro / CRM (decisão do usuário — não implementar sem autorização)

Problemas reportados:

1. “Nova venda” difícil de encontrar na UI prod  
2. Fluxo de parcelas confuso; modal “Nova Movimentação” do Financeiro não cria parcelas  
3. Desejo de acompanhamento mensal de parcelas (organizado, mesma identidade visual)  

**Onde deveria estar hoje:** Clientes → ficha → “Nova venda”; listagem Clientes (se `finance:manage`); Contas a Receber.

### 14.3 Módulos placeholder

- Estoque (sem backend)  
- Partes de Configurações (usuários, permissões granulares, integrações) — UI informativa / parcial  

### 14.4 README desatualizado

O `README.md` ainda menciona algumas rotas `/app/*` como “placeholders”; na prática vários módulos já estão implementados (agenda, pacientes, financeiro, etc.). Este relatório reflete o estado real do código.

### 14.5 Documentação visual conflitante

`PADRAO-VISUAL-OFICIAL.md` descreve tema **escuro**; a linha recente de commits e a referência `agenda.html` seguem tema **claro clínico**. Implementação atual da agenda/shell tende ao claro + navy no header.

---

## 15. Como executar localmente

```bash
# Dependências (recomendado)
npx pnpm@9.15.9 install

cp .env.example .env

# Banco
npx pnpm@9.15.9 db:up
npx pnpm@9.15.9 db:migrate
npx pnpm@9.15.9 db:seed

# Dev (Windows: se PowerShell bloquear npm, usar cmd)
cmd /c "npx pnpm@9.15.9 dev"
```

- App: http://localhost:3000  
- Demo: http://localhost:3000/demonstracao  
- Login demo seed: `admin@odonto.demo` / `Demo@123456`  

---

## 16. Resumo executivo

| Área | Status |
|------|--------|
| Foundation multi-tenant + Auth + RBAC | Implementado |
| Agenda operacional completa | Implementado (refino visual local recente) |
| Pacientes + ficha multi-abas | Implementado |
| Odontograma interativo | Implementado |
| Orçamentos + aprovação | Implementado (+ sync plano local) |
| Financeiro (parcelas/pagamentos/recibos) | Implementado (UX parcelas pendente de produto) |
| Prontuário (anamnese, evoluções, anexos) | Implementado |
| Planos de tratamento | Implementado |
| Comunicações / Relatórios | Implementado (UI) |
| Demonstração pública | Implementado e evoluindo localmente |
| Billing Stripe | Código pronto; Live pendente |
| Estoque | Só UI |
| Go-live infra | Checklist documentado; itens externos abertos |
| Alinhamento 26 telas de referência | Parcial — ver inventário |
| Commit pendente | Grande refator visual + agenda + demo (out/2026) |

---

## 17. Referências cruzadas rápidas

- Setup: `README.md`  
- Produção: `docs/PRODUCTION-CHECKLIST.md`  
- Telas desejadas: `docs/referencia/INVENTARIO.md`  
- Agenda HTML: `docs/referencia/agenda.html`  
- Permissões: `src/shared/lib/rbac.ts`  
- Menu app: `src/modules/app-shell/nav.ts`  
- Menu demo: `src/modules/demo/nav.ts`  
- Schema: `prisma/schema.prisma`  

---

*Fim do relatório. Atualize este arquivo após commits relevantes ou ao fechar o pacote de mudanças locais da agenda/shell/demo.*
