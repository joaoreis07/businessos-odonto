# ECC — Módulo 6 Relatórios (02/11/2026)

## Planner

- Métricas centralizadas em `docs/referencia/REPORTS-METRICS.md` e funções puras em `reports-metrics.ts`.
- Agregações em `reports.service.ts`; UI em `nivora-reports-view.tsx` (sem duplicar Financeiro).

## Security

- `requirePermission("reports:view")` nas actions.
- `companyId` exclusivamente da sessão; feature flags + RBAC por bloco (`ReportsAccess`).
- Export CSV reutiliza o mesmo servício filtrado (sem PII além de agregados por profissional).

## Code Reviewer (manual)

- Comparecimento e coorte de orçamentos com denominadores explícitos.
- Período resolvido em `America/Sao_Paulo` via `resolveReportsPeriod` / `zonedDateTimeToUtc`.
- Recorrentes via SQL `EXISTS` (sem duplicar pacientes).

## E2E Runner

- `npm run test:app -- nivora-reports-capture.spec.ts` — capturas em `tests/visual/output/nivora-reports/`.

## Testes automatizados

- Unitários: `reports-metrics.test.ts`, `reports-period.test.ts`.
- Integração: `reports.integration.test.ts`, `reports.fixture.integration.test.ts` (exige Postgres local; falha se indisponível).
