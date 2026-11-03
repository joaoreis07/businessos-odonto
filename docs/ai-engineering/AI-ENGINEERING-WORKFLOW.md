# Fluxo de engenharia com IA — BusinessOS Odonto

Workflow recomendado para agentes Cursor **com ECC instalado** e regras próprias em `.cursor/rules/businessos-odonto.mdc`.

## Ciclo padrão

1. **Entender** — Ler tarefa, `docs/ai-engineering/PROJECT-BASELINE.md`, `docs/referencia/STATUS-TELAS.md` e código adjacente.
2. **Planejar** — Mudanças transversais: esboço de arquivos, riscos (tenant, dinheiro, agenda congelada).
3. **Testes** — Comportamento novo ou bug: teste Vitest ou spec Playwright **antes/depois**.
4. **Implementar** — Escopo mínimo; reutilizar serviços existentes.
5. **Verificar** — Comandos reais (`typecheck`, `lint`, `test`, `build` conforme impacto).
6. **Revisar** — Diff, RBAC, duplicidade financeira, regressão agenda.
7. **Visual** — Se UI: captura 1917×1030 + compare scripts em `tests/visual/output/`.
8. **Documentar** — Atualizar `STATUS-TELAS.md` / baseline quando o estado do produto mudar.

## Matriz ECC (recursos **instalados** — usar o menor conjunto útil)

| Situação | Recurso Cursor / ECC | Como invocar |
|----------|----------------------|--------------|
| Planejamento / arquitetura transversal | Agente `ecc-planner`, comando `/plan` | Chat: referenciar agente ou command em `.cursor/commands/plan.md` |
| TDD / regras de negócio | Skill `tdd-workflow`, agente `ecc-tdd-guide` | Pedir teste primeiro; skill em `.cursor/skills/tdd-workflow/` |
| Code review pós-mudança | Agente `ecc-code-reviewer`, comando `/review-pr` ou `/quality-gate` | Após diff significativo |
| E2E / Playwright | Agente `ecc-e2e-runner`, skill `browser-qa` | Fluxos `/app`; usar `pnpm test:app` |
| Segurança (auth, RBAC, tenant, PHI, dinheiro) | Skill `security-review`, agente `ecc-security-reviewer`, comando `/security-scan` | **Scan only**; não `--fix` em lote sem revisão |
| Build / typecheck quebrado | Agentes `ecc-typescript-reviewer`, `ecc-react-build-resolver` (conforme stack) | Escopo TS/React |
| Documentação / baseline | Agente `ecc-doc-updater`, comando `/update-docs` | Após mudança de processo ou contrato |
| Revisão visual UI | Skill `browser-qa`, `click-path-audit`; scripts `compare-chart-09-16.mjs` | Obrigatório para declarar paridade |

Se um comando listado no catálogo ECC **não existir** em `.cursor/commands/`, use o agente/skill equivalente ou o fluxo manual acima — **não inventar** slash commands.

## Proteções BusinessOS (sempre)

- Agenda e `/app/finance` global: fora de escopo salvo OK explícito.
- Financeiro in-chart: serviços reais; sem estorno simulado; sem segunda implementação de recebíveis.
- Git: sem operações destrutivas; sem commit/push salvo pedido.

## Pendência: fixture visual parcelas (telas 14–16)

**Problema:** comparação visual do modal Parcelas fica pobre quando o recebível demo tem **1 parcela** (registro legado), enquanto a referência mostra lista longa.

**Política:**

- **Não** alterar semântica de `ensureReceivableFromBudget`, aprovação, `registerPayment` ou seed “de produção” só para pixelmatch.
- **Quando corrigir:** criar fixture **determinística** para Playwright/visual (tenant seed, paciente dedicado, recebível com N parcelas **via fluxo de serviço** ou seed idempotente **documentado**, isolado de dados reais).
- Seed local: idempotente, sem apagar tenant; testes E2E só em `NODE_ENV=test` + banco localhost (ver `scripts/e2e-app.mjs`).

## Próximo lote sugerido (prontuário)

Antes de Plano/Odontograma/Anamnese:

1. Comando ECC `/plan` ou agente `ecc-planner` com escopo **uma aba** + critérios de aceite visuais.
2. Implementação + `vitest` nos riscos de negócio.
3. `pnpm test:app` ou spec dedicada + compare com `tela_*.png`.
4. `/quality-gate` ou `ecc-code-reviewer` no diff.
