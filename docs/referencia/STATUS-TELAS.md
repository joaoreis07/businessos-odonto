# Status visual — referência × implementação

**Viewport alvo:** 1917×1030
**Última revisão:** 19/10/2026 — fechamento da Etapa 1.2. Nenhuma tela foi declarada "Idêntica". A S01 continua divergente e melhorada (não-texto 0,070%; total 0,829% é quase todo raster de texto). A agenda congelada foi regravada só nas quatro capturas, depois do encaixe na viewport e do conteúdo dos blocos longos. Cromo navy e botão Novo azul continuam no teste de cor.

Legenda: **Idêntica** (com prova) · **Divergente** (motivo) · **Congelada** (agenda; referência = visual atual) · **N/A**

| Referência | PNG | Rota demonstração | Rota app | Status | Motivo / próximo passo |
|------------|-----|-------------------|----------|--------|-------------------------|
| S01 Home | tela_1 | `/demonstracao` | `/app` | Divergente (melhorada) | Título à esquerda, aceito em 694 px (referência 692). Descrição no peso 400, mesma largura de linha da referência. Cards 284×250, avatar ilustrado + chevron, sem badge no sino. **Não é Idêntica**: não-texto 0,070% (1.356 px); total 16.376 px (0,829%), quase todo raster de texto. `/app` usa o mesmo `HomeBody` da demo, filtrado por permissão. |
| S02 Agenda semana | tela_3/4 | `/demonstracao/agenda` | `/app/agenda` | **Congelada** | `pnpm test:visual:agenda` 5/5 em 19/10, depois de regravar quatro baselines. A mudança é o encaixe na viewport (sem margem negativa) e o texto interno dos blocos altos. As imagens anteriores ficam no Git e em `tests/visual/output/baselines-antes-1.2/` (pasta local, ignorada). `/app/agenda` usa header de 64 px de propósito (Q1); a demo usa 54 px navy. |
| S03 Config agenda | tela_5 | `/demonstracao/agenda` | `/app/agenda` | Congelada (visual) / Divergente (função) | Popover tem 4 opções; faltam 5 + persistência (Etapa 6) |
| S04 Agenda dia | tela_2 | `/demonstracao/agenda` (Dia) | `/app/agenda` | **Congelada** | Baseline `agenda-dia.png`. `/app/agenda` não tem visão Dia por profissional (Etapa 6) |
| S05 Cabeçalho paciente | tela_6 | `/demonstracao/pacientes/[id]` | `/app/patients/[id]` | Divergente | Subtarefa 2.0: header sem sobrepor ícones, abas largura total, avatar/WhatsApp/badge e ícones com ação. Sem medição pixelmatch ainda. Corpo da Visão Geral continua inventado até a 2.2. |
| S06 Visão geral | tela_6/7 | aba Visão Geral | `overview` | Divergente | Layout 3 colunas + SVGs vazios (Etapa 2) |
| S07 Modal paciente | tela_8 | modal | `PatientFormDialog` | Divergente | Formulário ≠ Material spec (Etapa 2) |
| S08 Orçamentos | tela_9 | aba | `budgets` | Divergente | Tabela cartões (Etapa 3) |
| S09 Modal orçamento | tela_10/11 | modal | `budget-editor-screen` | Divergente | Layout full-screen (Etapa 3) |
| S10 Financeiro | tela_12 | aba | `financial` | Divergente | Tabela escura + steps (Etapa 4) |
| S11 Menu financeiro | tela_13 | contexto | idem | Divergente | Menu ⋮ (Etapa 4) |
| S12 Parcelas | tela_14 | modal | idem | Divergente | Modal largo (Etapa 4) |
| S13 Confirmar recebimento | tela_15 | modal | idem | Divergente | Etapa 4 |
| S14 Editar parcela | tela_16 | modal | idem | Divergente | Etapa 4 |
| S15 Plano/Ficha | tela_18 | aba | `treatment-plan` | Divergente | Acordeões (Etapa 5) |
| S16 Fotos | tela_17 | aba | **ausente** | Divergente | Aba inexistente (Etapa 5) |
| S17 Fichas esp. | tela_19/20 | aba + modal | **ausente** | Divergente | Aba/modal inexistentes (Etapa 5) |
| S18 Odontograma | tela_21 | aba | `odontogram` | Divergente | Visual/legenda (Etapa 5) |
| S19 Anamnese | tela_22/23 | aba + modal | `anamnesis` | Divergente | Empty + modal (Etapa 5) |
| S20 Documentos | tela_24 | aba | `documents` | Divergente | Paginação (Etapa 5) |
| S21 Recibos | tela_25 | aba | `receipts` | Divergente | Empty state (Etapa 5) |
| S22 Agendamentos | tela_26 | aba | `appointments` | Divergente | Tabela histórico (Etapa 5) |
| S23 Exames | — | aba | `exams` | Divergente | Padrão empty, sem PNG (Etapa 5) |

## Verificação automatizada

- `pnpm test:visual:agenda` — regressão visual da agenda congelada (4 screenshots + asserção de cores do cromo).
- `pnpm test:crawler` — status/console/hydration/links em rotas públicas e demo (inclui `/demonstracao/ui`).
- `pnpm test:app` — crawler autenticado das rotas `/app/*` mais o tenant sem dados (só com `NODE_ENV=test` + `E2E_AUTH=1` + banco local). Em 19/10: 17/17.
- `pnpm test:crawler` — só o projeto Chromium e `crawler.spec.ts`. O filtro antigo `crawler` puxava `app-crawler` e o login de teste, que recusa rodar sem `NODE_ENV=test`.
- `pnpm test:visual` — tudo acima + captura S01 (`tests/visual/demo-home.spec.ts`).
- Comparação pixel-a-pixel: `node scripts/compare-ref.mjs docs/referencia/telas/tela_1.png tests/visual/output/s01-demo-home.png tests/visual/output/s01-compare.png` (folha referência \| atual \| diferença).
- Pré-requisito: servidor em `http://127.0.0.1:3000`.

## Como rodar demo

```bash
cmd /c "npm run dev"
# http://localhost:3000/demonstracao
```
