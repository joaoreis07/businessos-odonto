# Relatórios — definições de indicadores (Módulo 6)

Fuso de exibição e agrupamento: **America/Sao_Paulo**. Período inclusivo: `from` 00:00:00.000 e `to` 23:59:59.999 no fuso da clínica, convertidos para instantes UTC via `resolveReportsPeriod` / `zonedDateTimeToUtc` (independente do fuso do servidor).

Todas as consultas filtram `companyId` da sessão e `deletedAt: null`, salvo indicação contrária.

## Pacientes

| Indicador | Fonte | Fórmula / critério |
|-----------|--------|-------------------|
| Total cadastrados | `Patient` | `count(*)` sem filtro de período |
| Novos no período | `Patient.createdAt` | `createdAt` ∈ [from, to] |
| Atendidos no período | `Appointment` | `count(distinct patientId)` com `status = COMPLETED` e `startsAt` ∈ período |
| Recorrentes no período | `Appointment` | Atendidos no período com ≥1 `COMPLETED` com `startsAt` **antes** de `from` |
| Novos atendidos | Derivado | Atendidos no período − recorrentes |
| Distribuição por situação | `Patient.status` | `groupBy status` (cadastro ativo, não deletado) |
| Origem | — | **Indisponível** — campo de origem não existe no modelo `Patient` |
| Retenção | Derivado | recorrentes / atendidos; retorna `null` se atendidos = 0 ou recorrentes = 0 |

## Agendamentos

| Indicador | Fonte | Fórmula / critério |
|-----------|--------|-------------------|
| Total | `Appointment` | `startsAt` ∈ período |
| Concluídos | `status = COMPLETED` | idem |
| Confirmados | `status = CONFIRMED` | consultas ainda confirmadas no período |
| Faltas | `status = NO_SHOW` | não confundir com `CANCELED` |
| Cancelamentos | `status = CANCELED` | |
| Taxa de comparecimento | Derivado | `concluídos / (concluídos + faltas)`; se denominador 0 → `null` |
| Reagendamentos | — | **Indisponível** — sem histórico dedicado no modelo |
| Mapa de calor | `Appointment.startsAt` | Contagem por dia da semana × hora (SP), exclui `CANCELED`; células vazias = 0 |

## Procedimentos

| Indicador | Fonte | Fórmula / critério |
|-----------|--------|-------------------|
| Realizados | `OdontogramProcedure` | `status ∈ { COMPLETED, RESOLVED }` e `completedAt` ∈ período |
| Ranking | idem | `groupBy title`, ordenado por quantidade |
| Por profissional | idem | `groupBy professionalId` quando `professionalId` preenchido |
| Por categoria | `ProcedureCatalog.category` | Via `TreatmentPlanItem.procedureId` concluído no período; sem vínculo → agrupado em "Sem categoria" |

Não inferir procedimentos só por orçamento ou agendamento não concluído.

## Tratamentos

| Indicador | Fonte | Fórmula / critério |
|-----------|--------|-------------------|
| Em andamento | `TreatmentPlan` | `status = ACTIVE` |
| Concluídos (carteira) | `TreatmentPlan` | `status = COMPLETED` |
| Iniciados no período | `TreatmentPlan.createdAt` | ∈ período (plano criado; não equivale a execução clínica de etapa) |
| Concluídos no período | `TreatmentPlan` | `status = COMPLETED` e `updatedAt` ∈ período |
| Interrompidos | `TreatmentPlan` | `status = CANCELLED` |
| Etapas pendentes | `TreatmentPlanItem` | `status ∈ { PLANNED, SCHEDULED, IN_PROGRESS }` |

## Orçamentos (conversão comercial — não financeiro)

| Indicador | Fonte | Fórmula / critério |
|-----------|--------|-------------------|
| Enviados no período | `TreatmentBudget.sentAt` | ∈ período |
| Aprovados no período | `approvedAt` ∈ período e status ∈ { APPROVED, PARTIALLY_APPROVED, COMPLETED } |
| Recusados no período | `status = REJECTED` e `updatedAt` ∈ período |
| Pendentes | `status = SENT` com `sentAt` ∈ período | |
| Cancelados | `status = CANCELED` e `canceledAt` ou `updatedAt` ∈ período |
| Expirados | — | **Indisponível** — sem status/expiração no modelo |
| Taxa de aprovação (cohorte) | Cohorte | Entre orçamentos com `sentAt` ∈ período: aprovados / enviados |

Valores aprovados não são receita recebida.

## Equipe

| Indicador | Fonte | Fórmula / critério |
|-----------|--------|-------------------|
| Atendimentos concluídos | `Appointment` | `COMPLETED` por `professionalId` |
| Faltas / cancelamentos | idem | `NO_SHOW` / `CANCELED` por profissional |
| Procedimentos | `OdontogramProcedure` | Realizados no período por `professionalId` |
| Ocupação % | — | **Não calculada** sem jornada confiável |

Respeita `reports:view`; dados agregados por profissional.

## Estoque

**Indisponível** — modelos `Inventory` / `InventoryMovement` não existem no schema atual.
