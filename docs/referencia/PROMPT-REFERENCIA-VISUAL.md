# Prompt — paridade visual BusinessOS Odonto

Este arquivo indexa a especificação **obrigatória** entregue pelo dono do produto em **12/10/2026** (texto completo no chat / documento “PROMPT PARA O CODEX”).

## Regras inegociáveis

1. Imagens em `docs/referencia/telas/tela_*.png` são **spec**, não inspiração.
2. **Agenda (grade):** lógica e layout de `docs/referencia/agenda.html` — sem subcolunas por profissional na **semana** (um dia → um profissional).
3. **Cromo:** laranja `#F26A21`, header `#1F242C`, Roboto 400/500/700.
4. Não alterar Prisma, Auth, RBAC, multi-tenant neste epic (só UI + seeds demo + modais/empty states).

## Seções da spec (S01–S23)

Detalhamento tela a tela está no prompt original (seções S01–S23, tokens §2, header §3, critérios §7).

Mapa implementação ↔ rota: **`INVENTARIO.md`**.  
Status atual: **`STATUS-TELAS.md`**.

## Processo

1. Inventariar PNGs ↔ S## (conteúdo, não número do arquivo).
2. Implementar: tokens → header → home → ficha → abas → modais → agenda.
3. Playwright 1917×1030 + pixel diff até paridade (exceto dados dinâmicos).

## Scripts úteis

```bash
node scripts/copy-reference-telas.mjs
```
