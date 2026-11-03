# BusinessOS Odonto — baseline do projeto

**Atualizado:** 22/10/2026  
**Repositório:** `C:\dev\businessos-odonto`  
**Branch:** `etapa-1-fundacao`  
**HEAD (momento da baseline):** `fc63738299cb2ebd3249c8aa4705607c659915f7`  
**Git:** 9 commits à frente de `origin/etapa-1-fundacao`; alterações locais extensas (etapa 2.0 + prontuário) **preservadas**, sem commit nesta rodada.

## Finalidade

Sistema de gestão odontológica multi-tenant (clínica): agenda, pacientes, prontuário, orçamentos, financeiro in-chart, odontograma, documentos, etc. Produto real em evolução por etapas visuais alinhadas a `docs/referencia/telas/`.

## Stack (confirmada no repo)

- **Runtime:** Node.js, Next.js 15 (App Router), React, TypeScript
- **Dados:** PostgreSQL, Prisma ORM
- **Auth:** NextAuth (sessão, RBAC no servidor)
- **UI:** Tailwind, componentes Radix/shadcn em `src/shared/components/ui`
- **Testes:** Vitest (unitário), Playwright (visual/E2E), scripts `scripts/e2e-app.mjs` para `/app` autenticado

## Estrutura relevante

| Área | Caminho |
|------|---------|
| App autenticada | `src/app/app/` |
| Prontuário | `src/modules/patients/components/patient-record.tsx`, abas em `patient-tabs/` |
| Orçamentos (serviço) | `src/modules/budgets/` |
| Financeiro in-chart | `src/modules/patients/components/patient-tabs/financial.tsx`, `src/modules/finance/` |
| Aprovação → recebível | `src/modules/budgets/services/budget-approval-sync.ts` |
| Demo (sem Postgres) | `src/app/demonstracao/`, `src/modules/demo/` |
| Referências visuais | `docs/referencia/telas/tela_6.png` … `tela_26.png` |
| Status telas | `docs/referencia/STATUS-TELAS.md` |

## Comandos (package.json)

| Comando | Uso |
|---------|-----|
| `pnpm dev` / `next dev` | Desenvolvimento (:3000) |
| `pnpm typecheck` | `tsc --noEmit` |
| `pnpm lint` | ESLint (Next) |
| `pnpm test` | `vitest run` |
| `pnpm build` | Prisma generate + `next build` |
| `pnpm db:up` | Docker Postgres (:5433) |
| `pnpm db:seed` | Seed demo (tsx); alternativa: `node node_modules/tsx/dist/cli.mjs prisma/seed.ts` |
| `pnpm test:app` | E2E autenticado (`scripts/e2e-app.mjs`) |
| `pnpm test:visual:agenda` | Regressão agenda congelada |
| Comparação 09–16 | `node scripts/compare-chart-09-16.mjs`, `node scripts/compare-chart-side-by-side.mjs` |

## Ambiente local (22/10/2026)

- Docker Desktop: **ativo**; container `businessos-odonto-postgres` **healthy**, porta **5433**
- Banco: `businessos_odonto` (somente desenvolvimento local; credenciais em `.env`, não versionadas)

## Prontuário — 12 abas (`PATIENT_CHART_TABS`)

| Aba | Ref. aprox. | Estado (22/10) |
|-----|-------------|----------------|
| Visão Geral | tela_6/7 | Implementada (dados reais); divergente da ref. |
| Orçamentos | tela_9–11 | Implementada in-chart + E2E 09–11; divergente visual |
| Financeiro | tela_12–16 | Implementada in-chart + E2E; funcional parcial (estorno/mensalidades); divergente visual |
| Fotos | tela_17 | Parcial (UI nova) |
| Plano e Ficha Clínica | tela_18 | Parcial / legado |
| Fichas Especialidades | tela_19/20 | Parcial |
| Odontograma | tela_21 | **Aprovado** 27/10/2026 (etapa atual; refinamento visual futuro) |
| Anamnese | tela_22/23 | Existente; não validado neste lote |
| Documentos | tela_24 | Existente |
| Exames | — | Existente |
| Recibos | tela_25 | Ajustado copy |
| Agendamentos | tela_26 | Existente |

## Evidências de teste (execuções recentes)

| Verificação | Resultado | Quando |
|-------------|-----------|--------|
| `patient-chart-09-16.spec.ts` (via `e2e-app.mjs`) | **8/8** | 22/10/2026 |
| `vitest run` | **58/58** | 22/10/2026 (pós-ECC: `tsc` OK) |
| `test:visual:agenda` | **5/5** | 22/10/2026 (manhã) |
| Capturas `/app` 09–16 | `tests/visual/output/chart-09-16/app/*.png` | 22/10/2026 |

## Proteções permanentes

- **Agenda geral:** visual congelado; regra `01-visual-identico-agenda-congelada.mdc`
- **`/app/finance` global** e **BusinessOS Finance:** fora do escopo do prontuário salvo autorização
- Multi-tenant + RBAC no servidor; dinheiro em centavos/Decimal; soft delete clínico

## Pendências visuais — lote 09–16 (pixelmatch app × ref., crop viewport)

| Ref | % diff (última medição) | Notas |
|-----|--------------------------|--------|
| 09 | ~3,52% | Dados seed ≠ ref.; primário azul vs laranja na ref. |
| 10 | ~35,20% | Editor + odontograma; layout distinto |
| 11 | ~32,46% | Idem |
| 12 | ~10,85% | Várias linhas seed; aviso botões indisponíveis |
| 13 | ~13,80% | Menu ⋮ |
| 14–16 | ~60–71% | Modal + conteúdo; **parcelas insuficientes no registro demo legado** |

**Decisão (não alterar agora):** não mudar `ensureReceivableFromBudget`, aprovação, `registerPayment` nem seed de produção só para pixelmatch. Para telas 14–16, usar **fixture visual/E2E dedicada** com N parcelas determinísticas, isolada do fluxo financeiro real. Ver `AI-ENGINEERING-WORKFLOW.md`.

## ECC

Camada de workflow do agente Cursor documentada em `ECC-ADOPTION.md`. Não é dependência de runtime da aplicação.
