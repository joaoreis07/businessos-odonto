# ECC — Módulo 1 Dashboard (02/11/2026)

## Planner

- Agregação única em `dashboard.service.ts`; períodos reutilizam `reports-period`.
- UI em `nivora-dashboard-view.tsx` dentro do App Shell existente.

## Security

- `requirePermission("dashboard:view")` na página e action.
- Blocos financeiros/pacientes/agenda omitidos no servidor conforme RBAC + feature flags.
- `companyId` exclusivamente da sessão.

## Code Reviewer (manual)

- Recebido = `Payment`, não orçamento aprovado.
- Faltas ≠ cancelamentos nos KPIs.
- Central reutiliza `listIntelligenceOpportunities`.

## E2E Runner

- `npm run test:app -- nivora-dashboard-capture.spec.ts` → `tests/visual/output/nivora-dashboard/`.

## Testes automatizados

- `dashboard-metrics.test.ts`, `dashboard-access.test.ts`, `dashboard.integration.test.ts`.
