# RELATÓRIO — ETAPA 0: Diagnóstico e congelamento

**Data:** 12/10/2026 · **Branch:** `etapa-0-diagnostico` · **Status:** concluída, **aguardando aprovação** para a Etapa 1.

## 1. Resumo

- Projeto auditado com `tsc`, `next lint`, testes unitários, `next build` e um crawler Playwright nas rotas públicas e de demonstração. **Tudo verde** (detalhes na seção 5).
- **Agenda congelada**: tokens isolados em `.bos-agenda-chrome`, header navy restaurado como `FrozenAgendaHeader`, 4 baselines de regressão visual + asserção de cores. Alterações globais de tema não vazam mais para a agenda.
- Cromo laranja/chumbo (tokens, Roboto, header 64px, home S01) aplicado às demais telas da **demo**; `/app/*` ainda não (bloqueado pelo banco).
- Documentação de governança criada: `BUGS.md`, `DECISOES.md` (10 perguntas + 2 decisões operacionais), `FUNCIONALIDADES.md` (M1–M12), `DESIGN.md`, `INVENTARIO.md` (26 PNGs mapeados), `STATUS-TELAS.md`, `prompt-codex-visual-completo.md`, cópia do prompt mestre; 7 regras permanentes em `.cursor/rules/`.
- **Nada foi declarado "idêntico"**. Nenhuma funcionalidade de produto foi adicionada.

## 2. Arquivos criados/alterados

| Grupo | Arquivos |
|---|---|
| Regras | `.cursor/rules/01…07-*.mdc` |
| Docs | `docs/BUGS.md`, `docs/DECISOES.md`, `docs/DESIGN.md`, `docs/FUNCIONALIDADES.md`, `docs/RELATORIO-ETAPA-0.md`, `docs/referencia/{INVENTARIO,STATUS-TELAS,prompt-codex-visual-completo,prompt-cursor-reconstrucao-total}.md`, `docs/referencia/telas/tela_1…26.png` |
| Tema/shell | `src/styles/theme.css` (tokens laranja + escopo `.bos-agenda-chrome`), `src/app/layout.tsx` (Roboto + Geist), `src/shared/components/reference-app-header.tsx`, `src/modules/demo/components/demo-shell.tsx` (`FrozenAgendaHeader`), `demo-dashboard.tsx`, `demo/data.ts`, `src/app/app/agenda/page.tsx` (wrapper com escopo) |
| Testes | `playwright.config.ts`, `tests/visual/agenda-freeze.spec.ts` (+ `__snapshots__`), `tests/visual/crawler.spec.ts`, `tests/visual/demo-home.spec.ts`, `package.json` (scripts `test`, `test:visual`, `test:visual:agenda`, `test:crawler`; devDeps Playwright/vitest/pixelmatch/pngjs) |
| Limpeza | `src/modules/demo/dialogs.tsx` (import não usado), `.gitignore` (artefatos) |

Commits nesta branch: `chore: ignora artefatos…` → `feat(agenda): consolida o estado aprovado…` → `feat(shell): cromo laranja/chumbo…` → `test(agenda): congelamento visual…` → `docs: etapa 0…`.

## 3. Como rodar

```bash
cmd /c "npm run dev"                      # http://localhost:3000 (PowerShell bloqueia npm.ps1; use cmd)
npm run typecheck && npm run lint && npm test
npm run test:visual:agenda                # regressão da agenda congelada
npm run test:crawler                      # rotas públicas + demo
set CODEX_BUILD_DIST_DIR=.next-build && npx next build   # build sem derrubar o dev
```

Pré-requisito do Playwright: `node node_modules/@playwright/test/cli.js install chromium` (feito). `/app/*` exige Docker + Postgres (`npm run db:up`) — **não iniciado** (D2).

## 4. Saúde do projeto

| Verificação | Resultado |
|---|---|
| `tsc --noEmit` | 0 erros |
| `next lint` | 0 warnings / 0 erros |
| Testes unitários (`layout.test.ts`, `agenda-reference-seed.test.ts`) | 2/2 passando |
| `next build` | OK — 34 rotas, compilado em 114 s |
| Playwright `agenda-freeze` | 5/5 (4 screenshots estáveis em 2 execuções + cromo navy/azul) |
| Playwright `crawler` (14 rotas) | 14/14 — sem 4xx/5xx, sem erro de console, sem hydration mismatch, sem página em branco, sem link morto |
| `/app/*` (15 rotas) e `/platform` | **não auditadas** — banco desligado (BUG-001) |

## 5. Tabela de divergências (amostra verificada nesta etapa)

| Tela | Referência | Atual | Divergência |
|---|---|---|---|
| S01 Home (`/demonstracao`) | `tela_1.png` | `tests/visual/output/s01-demo-home.png` | Título alinhado à esquerda do bloco na referência (aqui centralizado); avatar com foto e sem badge no sino (aqui iniciais laranja + badge); chevron após o nome; cards ~10 px mais altos na referência. Textos e ícones conferem. Saudação varia por horário (dinâmico). |
| S02/S04 Agenda | visual atual aprovado | baselines `tests/visual/__snapshots__/agenda-freeze.spec.ts/*.png` | Nenhuma (congelada). As imagens `tela_2…4` mostram cromo cinza/laranja — divergência **registrada**, não corrigida (Q1). |
| S05–S23 | `tela_6…26.png` | demo/app atuais | Todas divergentes — escopo das Etapas 2–5 (ver `STATUS-TELAS.md`). |

## 6. Screenshots

- `tests/visual/__snapshots__/agenda-freeze.spec.ts/agenda-semana-sidebar-aberta.png`
- `tests/visual/__snapshots__/agenda-freeze.spec.ts/agenda-semana-sidebar-fechada.png`
- `tests/visual/__snapshots__/agenda-freeze.spec.ts/agenda-semana-painel-aberto.png`
- `tests/visual/__snapshots__/agenda-freeze.spec.ts/agenda-dia.png`
- `tests/visual/output/s01-demo-home.png` (não versionado)

## 7. Bloqueios e pendências

| # | Item | Precisa de |
|---|---|---|
| D1 | Repositório dentro do Dropbox (EBUSY, lentidão de git/build) | **Sua autorização** para mover (sugestão `C:\dev\businessos-odonto`) |
| D2 | Docker/Postgres desligado → `/app/*` não auditável | **Sua autorização** para iniciar Docker Desktop / `npm run db:up` |
| Q0 | `prompt-codex-agenda*.md` não existem | Sua resposta (ignorar?) |
| Q1 | Cromo da agenda (navy) × imagens de referência (cinza/laranja) | Sua decisão |
| Q2–Q10 | Ícones do header/paciente, status 1-2-3-4, provedores, TISS, unidades, LGPD, relatórios, deploy | Suas respostas em `docs/DECISOES.md` (premissas adotadas lá para não travar) |
| BUG-003 | Dev server travou uma vez sem causa identificada | Observação contínua |
| BUG-007 | Testes unitários são scripts `node:assert`; migrar para vitest | Etapa 1 |

## 8. Plano ajustado

Etapa 1 (Fundação visual e shell) só começa após sua aprovação. Proposta de escopo da Etapa 1, sem alterar a agenda:

1. Portar `ReferenceAppHeader` e tokens para `/app/*` (`app-header.tsx`), mantendo `/app/agenda` dentro de `.bos-agenda-chrome`.
2. Home S01 pixel-perfect em demo e app (alinhamento do título, avatar, chevron, altura dos cards) com comparação pixelmatch contra `tela_1.png`.
3. Componentes base em `src/ui/` (botão, input, select, modal, tabela, chip, empty-state ilustrado) usando os tokens.
4. Migrar testes para vitest; adicionar login automatizado no Playwright para auditar `/app/*` (depende de D2).
5. Atualizar `STATUS-TELAS.md` com a primeira tela "Idêntica" comprovada.

**Pergunta de aprovação:** posso iniciar a Etapa 1 com o escopo acima? E quais são suas respostas para D1, D2 e Q1?
