# Dashboard operacional — métricas (Módulo 1)

Fuso de referência: **America/Sao_Paulo** (`resolveDashboardToday`, `resolveDashboardMonth`, `resolveDashboardLastDays`).

## Agenda (hoje)

- **Total:** agendamentos com `startsAt` no dia civil atual (todos os status).
- **Confirmadas:** `status = CONFIRMED` (não inclui faltas).
- **Concluídas:** `status = COMPLETED`.
- **Faltas:** `status = NO_SHOW` (separado de cancelamentos).
- **Cancelamentos:** `status = CANCELED`.
- **Próximos:** hoje, `startsAt >= agora`, status não em `CANCELED`, `COMPLETED`, `NO_SHOW` (máx. 8).

Fonte: `Appointment` via Prisma (`dashboard.service.ts`).

## Financeiro

- **Recebido hoje / no mês:** soma de `Payment.amount` com `paidAt` no intervalo (pagamentos efetivos, não orçamentos).
- **A receber:** soma de `Installment.balance` em aberto (`status` ≠ `CANCELLED`/`PAID`).

Fonte: mesma regra agregada do Financeiro Global (`global-finance.service.ts`).

## Pacientes

- **Cadastrados:** `Patient` com `deletedAt` nulo.
- **Novos no mês:** `createdAt` no mês civil corrente (SP).

## Tratamentos

- **Ativos:** `TreatmentPlan.status = ACTIVE`.
- **Continuidade pendente:** planos `ACTIVE` com itens `IN_PROGRESS` ou `SCHEDULED` (não conta só `PLANNED`).

## Central de Inteligência

- Motor: `listIntelligenceOpportunities` / `collectIntelligenceOpportunities` (sem regras duplicadas).
- Resumo: até 5 itens + contagem por categoria.

## Atividade (7 dias)

- Série de agendamentos por dia civil (`startsAt`).
- Série de novos pacientes por dia (`createdAt`).
- **Concluídos hoje:** `COMPLETED` com `startsAt` no dia atual (SP).

## Permissões

Blocos omitidos no DTO quando o usuário não tem permissão ou feature flag (`buildDashboardAccess`).
