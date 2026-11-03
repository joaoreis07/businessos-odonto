# Plano ECC — Telas 22–23 (Anamnese)

**Referências:** `tela_22.png` (vazio) · `tela_23.png` (modal Nova Anamnese)  
**Rota:** `/app/patients/[id]?tab=anamnese`

## Reutilização

- `PatientAnamnesisTab`, `createAnamnesisAction`, `upsertAnamnesisAction`, `listAnamnesisRevisionsAction`
- Modelo `PatientAnamnesis` + `AnamnesisRevision` (snapshot em atualizações)
- Campos clínicos existentes em `AnamnesisEditor` (sem questionário inventado)

## Decisões

- Estado vazio (tela 22) quando **não há** registro `PatientAnamnesis`.
- Modal tela 23: `createAnamnesis` persiste registro real; **Criar anamnese** desabilitado até escolher Paciente ou Profissional.
- **Última preenchida:** habilitada só com revisões anteriores; restaura campos do último `AnamnesisRevision.snapshot`.
- **Paciente:** cria registro vazio + UI `PATIENT_PENDING` (link/QR/tablet — lacuna de produto documentada).
- **Profissional:** abre editor com campos existentes do domínio.
- Identidade azul `#0066FF`; textos conforme `prompt-codex-visual-completo.md` (S19).

## Lacunas (produto)

- Envio ao paciente (link, QR, tablet, assinatura) não implementado nesta etapa.
- Modelos configuráveis (adulto, infantil, ortodontia) não existem no repositório.

## Testes

- Vitest: `anamnesis-workflow.test.ts`
- Integração: `anamnesis-create.integration.test.ts`, fixture `VIS-T22`
- E2E: `patient-chart-22-23-anamnesis.spec.ts`
- Compare: `compare-chart-22-anamnese.mjs`, `compare-chart-23-anamnese-modal.mjs`

## Revisões ECC (27/10/2026)

- **Bugbot:** corrigido indicador de anamnese na Visão Geral (`isAnamnesisFilled` via `getClinicalRecordAction`, não contagem de revisões).
- **Bugbot:** submissão duplicada mitigada no modal (`useTransition` + botão desabilitado em `NewAnamnesisDialog`).
- **Segurança:** `createAnamnesis` / actions com `tenantId` da sessão, `anamnesis:manage`, validação Zod; sem achados P0/P1 adicionais nos arquivos clínicos revisados.
