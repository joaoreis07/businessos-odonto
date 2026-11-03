# ECC — Módulo 7 Configurações (02/11/2026)

## Planner

- Navegação por categorias em `settings-view.tsx` / `settings-category-nav.tsx`; reutilização de `CompanySettings`, `Membership`, catálogo de procedimentos e painéis existentes (clínica, planos, profissionais).
- Administração de membros centralizada em `membership-admin.ts` + `members.service.ts` (sem segundo RBAC).

## Security

- `canAdministerMembers` (ADMIN ou MANAGER + `canManageAccess` persistido).
- Validações de escalada: auto-cargo, último ADMIN, promoção a ADMIN só por ADMIN, grant de líder só por ADMIN.
- Actions de membros e settings com `companyId` da sessão; rota `?tab=usuarios-permissoes` redireciona sem permissão.
- `AuditLog` em alterações de membership (`member_role_change`, `member_access_grant`, `member_deactivate`, etc.).
- Matriz de permissões **somente leitura** (derivada de `hasPermission` / papéis existentes).

## Code Reviewer (manual)

- Agenda: `getAgendaHoursForCompany` + `assertWorkingDay` no CRUD de agendamentos (não reconstruir UI congelada).
- `patientRecallDays` em `updateOperationalSettings` (Central de Inteligência).
- Integrações / estoque / orçamentos: estados honestos quando não há modelo.

## E2E Runner

- `npm run test:app -- nivora-settings-capture.spec.ts` → `tests/visual/output/nivora-settings/`.

## Testes automatizados

- Unitários: `membership-admin.test.ts`.
- Integração: `settings.integration.test.ts`, `members.integration.test.ts` (Postgres local obrigatório).
