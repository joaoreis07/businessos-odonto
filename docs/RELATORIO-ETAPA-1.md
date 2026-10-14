# Relatório — Etapa 0.5 + Etapa 1

**Data:** 13/10/2026
**Branch:** `etapa-1-fundacao` em `C:\dev\businessos-odonto`
**Repo:** privado `joaoreis07/businessos-odonto`
**Modelo desta sessão:** Cursor Grok 4.6 (o pedido era Opus 5.5 Medium como principal e Sonnet 5.5 como revisor; a troca de modelo não está no controle do agente).

**Status: PARADO para aprovação do dono.** Nenhuma tela foi declarada idêntica.

---

## Etapa 0.5 (feita antes da 1)

Com o Postgres local no ar (D2: container `businessos-odonto-postgres`, porta 5433; nenhum comando destrutivo, seed não rerodado):

| Item | Resultado |
|------|-----------|
| Login de teste | Usuário seed `admin@odonto.demo` + `storageState`. Só roda com `NODE_ENV=test` **e** `E2E_AUTH=1` **e** host localhost **e** `DATABASE_URL` local (`scripts/e2e-app.mjs`). Sem bypass em dev/prod. |
| Crawler `/app/*` | 15/15 OK (4xx/5xx, console, hydration, página em branco, links mortos). |
| Bloqueante | Faltavam `error.tsx` / `not-found.tsx` → BUG-013, corrigido. |
| Agenda freeze | 5/5 no novo disco. |

D1 executado: repo em `C:\dev\businessos-odonto`. Pasta Dropbox **não removida**. O `origin` público antigo não recebeu push (BUG-015).

---

## O que a Etapa 1 entregou

1. **S01 Home (`/demonstracao`)** — título à esquerda, cards 284×250 nas posições da `tela_1.png`, avatar de demonstração (`public/demo/avatar-joao.svg`, ilustração, não foto), chevron, sino **sem** badge. Tokens do header medidos na imagem (`#292d36`).
2. **`/demonstracao/ui`** — catálogo do UI kit (`src/ui`): botão, campo, select, modal, tabela, chip, empty-state com 4 ilustrações SVG. Estados normal / hover / desabilitado / erro / carregando. Testes em `tests/visual/ui-kit.spec.ts`.
3. **Header em `/app/*`** — `ReferenceAppHeader`. `/app/agenda` permanece no `AgendaAppHeader` anterior (Q1 / visual congelado).
4. **Testes unitários** — `pnpm test` agora é vitest (16 testes).
5. **Agenda** — `pnpm test:visual:agenda` 5/5 em todo commit desta etapa.
6. **Finance e Billing** — não tocados.

---

## Comparação S01 (1917×1030)

Referência: `docs/referencia/telas/tela_1.png` (1917×1031, recortada para 1030).
Atual: `tests/visual/output/s01-demo-home.png`
Folha (referência \| atual \| diferença): `tests/visual/output/s01-compare.png`

Comando: `node scripts/compare-ref.mjs docs/referencia/telas/tela_1.png tests/visual/output/s01-demo-home.png tests/visual/output/s01-compare.png`

**Pixelmatch (limiar 0,1): 15.759 pixels (0,798%).** Não é Idêntica.

### Geometria (bateu)

| Medida | Referência | Atual |
|--------|------------|-------|
| Cards (x, largura) | 496–779 / 818–1101 / 1140–1423 (284 px) | iguais |
| Cards (y, altura) | 472–721 (250 px) | iguais |
| Título, borda esquerda | x = 337 | x = 337 |
| Fundo | `#f0f0f0` | `#f0f0f0` |
| Header | `#292d36` | `#292d36` |
| Badge no sino | ausente | ausente |
| Chevron na pílula | presente | presente |

### Divergências que restam

| # | Área | Esperado (imagem) | Atual | Região (pixelmatch) |
|---|------|-------------------|-------|---------------------|
| 1 | Avatar | Foto real do usuário | Ilustração SVG (`avatar-joao.svg`). Não há foto fornecida. | header 4,00% |
| 2 | Ícones do header | Traço fino da referência (vídeo `#fa6552`) | Lucide (Video/Headset/MessageSquare/Bell), stroke 1,5 | header |
| 3 | Ícones dos cards | Calendário com grade, usuário em quadrado, cifrão em quadrado | SVG próprio + `SquareUser` — próximos, não idênticos | cards 2,57% |
| 4 | Título | y 366–405, largura 692 | y 367–406 (1 px abaixo), largura 689 | título 6,02% |
| 5 | Fonte | raster da captura original | Roboto no Chromium (antialiasing diferente) | título + cards |
| 6 | Descrição dos cards | ~17–18 px, cinza médio | 17,5 px / `#78716c` — peso visual um pouco mais leve | cards |
| 7 | `/app` (Home autenticada) | Mesmo corpo da S01 | Header novo; corpo ainda é `DashboardOverview` (título centralizado, ícones Lucide antigos) | fora desta folha |

---

## Condições do dono

| # | Condição | Status |
|---|----------|--------|
| 1 | Login de teste só com `NODE_ENV=test` + env explícita; sem bypass em dev/prod | Atendido |
| 2 | S01: título à esquerda, avatar + chevron, sem badge | Atendido na demo; não idêntico (tabela acima) |
| 3 | `/demonstracao/ui` com estados e ilustrações | Atendido |
| 4 | Agenda freeze em todo commit | 5/5 |
| 5 | Não tocar Finance nem Billing | Atendido |
| 6 | Screenshots 1917×1030 + tabela + parar | Este arquivo |

---

## O que **não** foi feito (de propósito)

- Declarar S01 “Idêntica”.
- Unificar cromo da agenda (Q1 = manter os dois).
- Portar o **corpo** da Home para `/app` (só o header).
- Copiar `prompt-codex-agenda*.md` (Q0 / BUG-012 — o dono copia).
- `unitId` nullable (Q7 — próxima migração, Etapa 2).
- Remover a pasta antiga no Dropbox.
- Qualquer alteração em Finance ou Billing.

---

## Como conferir

```text
cd C:\dev\businessos-odonto
cmd /c "npm run dev"
# http://127.0.0.1:3000/demonstracao
# http://127.0.0.1:3000/demonstracao/ui
# http://127.0.0.1:3000/demonstracao/agenda   (navy congelado)
```

Folha lado a lado: `tests/visual/output/s01-compare.png`.

---

## Aguardando

1. Aprovar ou pedir ajuste fino da S01 (itens 1–6 da tabela).
2. Decidir se o corpo da Home de `/app` deve copiar a demo agora ou na próxima etapa.
3. Copiar os dois prompts da agenda para `docs/referencia/` (Q0).
4. Confirmar remoção da pasta Dropbox e destino do repo público (BUG-015).
