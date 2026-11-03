# Plano ECC — Tela 18 (Plano e Ficha Clínica)

**Referência:** `docs/referencia/telas/tela_18.png` · **Rota:** `/app/patients/[id]?tab=tratamentos`

## Escopo

- Dois acordeões: **Planos de Tratamento Aprovados** e **Ficha Clínica**.
- Dados reais via `listTreatmentPlansAction` e `getClinicalRecordAction`.
- Filtro **Listar Procedimentos**, **Imprimir** (`window.print` em `#bos-clinical-chart-print`), **Novo** (`createEvolutionAction`).
- Sem Odontograma/Anamnese neste lote.

## Reutilização

| Camada | Artefato |
|--------|----------|
| Actions | `treatment-plan.actions`, `clinical-record.actions` |
| Utils | `treatment-plan-chart.utils.ts` (filtro orçamento aprovado, rótulo "Em aberto", filtro evoluções) |
| UI | `Collapsible`, `Select`, padrão prontuário (bordas, gradiente cabeçalho acordeão) |

## Decisões

1. **Aprovados:** planos com `budgets.status` ∈ `{APPROVED, PARTIALLY_APPROVED}` — título do acordeão é legado visual; status do plano continua `TreatmentPlanStatus` (ACTIVE → chip "Em aberto").
2. **Seed Zenildo:** orçamentos aprovados existem no paciente, mas não vinculados a planos → acordeão pode ficar vazio (sem dados fictícios).
3. **Assinatura paciente:** coluna fixa "Não assinado" (sem campo Prisma).
4. **Identidade:** primário `#0066FF` / tokens `--primary` (ref. PNG ainda laranja).

## Testes

- Vitest: `treatment-plan-chart.utils.test.ts`
- Fixture Prisma (somente local): `tests/visual/helpers/chart-18-visual-fixture.ts` + `tests/integration/chart-18-visual-fixture.integration.test.ts` — paciente `VIS-T18`, plano ACTIVE (05/05/2025), orçamento APPROVED R$ 16.400, sem evoluções/recebível; `afterAll`/`destroyOrphanChart18VisualFixtures` limpam resíduos.
- E2E: `patient-chart-18-treatment.spec.ts` (usa fixture, captura)
- Compare: `scripts/compare-chart-18-plano-ficha.mjs` (diff + side-by-side)

## Revisões ECC

- **Código:** props RBAC separadas (`canViewTreatmentPlans`, `canViewClinical`, `canManageClinical`).
- **Segurança:** actions já validam tenant + permissão; aba não cria/aprova planos.
