# DESIGN — Sistema visual do BusinessOS Odonto

**Atualizado:** 12/10/2026 (Etapa 0)

## 1. Dois cromos coexistem (decisão provisória)

O produto hoje tem **dois conjuntos de tokens**, por ordem do dono do produto (`docs/referencia/prompt-cursor-reconstrucao-total.md`):

| Área | Cromo | Fonte | Onde está |
|------|-------|-------|-----------|
| **Agenda** (`/app/agenda`, `/demonstracao/agenda`) | **Navy/azul — CONGELADO** | `docs/referencia/agenda.html` + visual aprovado em produção | classe `.bos-agenda-chrome` em `src/styles/theme.css`; header `FrozenAgendaHeader` em `demo-shell.tsx`; `AgendaToolbar`/`TimeGrid`/`AgendaSidebar` com `#0066ff` |
| **Todo o resto** (Home, Pacientes e 12 abas, modais, Financeiro…) | **Laranja/chumbo** | imagens `docs/referencia/telas/` (S01, S05–S23) | `:root` em `src/styles/theme.css`; `ReferenceAppHeader` |

A unificação **não é decisão da equipe técnica**. Está registrada como **Q1 em `docs/DECISOES.md`** e aguarda o dono. Até lá, nenhum pixel da agenda muda; só funcionalidade.

### Como o isolamento funciona

- `:root` define os tokens laranja/chumbo (`--primary #F26A21`, `--header #1F242C`, fonte Roboto, bordas quentes `#ECEAE6`).
- `.bos-agenda-chrome` sobrescreve, apenas dentro da agenda, os tokens que ela consumia antes (`--primary #0066ff`, `--muted-foreground #64748b`, `--border #e2e8f0`, `--background #f5f7fa`, fonte Geist…).
- Teste de regressão visual `tests/visual/agenda-freeze.spec.ts` (4 screenshots + asserção de cores do header/botão Novo) falha se algo vazar.
- **Ao alterar qualquer token em `:root`**, rode `pnpm test:visual:agenda`.

## 2. Tokens do cromo laranja/chumbo

| Token | Valor | Uso |
|---|---|---|
| `--primary` / `--primary-hover` / `--primary-tint` | `#F26A21` / `#E05A12` / `#FDE9DD` | botões primários, abas ativas, links, radios/checkbox, fundo de ícones |
| `--header` / `--header-search` | `#1F242C` / `#1A1512` | header 64px e campo de busca |
| `--success` / `--success-dark` / `--success-surface` | `#1FA24A` / `#137A3A` / `#E3F5E8` | badge Ativo, chip Aprovado, valores positivos |
| `--info-blue` / `--info-blue-dark` | `#129BE5` / `#1976D2` | só botão vertical "Adicionar" e "Aprovar" do orçamento |
| `--destructive` | `#D32F2F` | lixeira, pílula contrato; ícone vídeo do header usa `#E5484D` |
| `--table-dark` | `#22262E` | cabeçalho das tabelas Financeiro / Próximas Parcelas |
| `--step-blue` | `#1AAEF5` | bolinhas 1-2-3-4 de status do lançamento |
| `--warn-chip` | `#F9C100` | chip "Em aberto" |
| `--page-warm` / `--home-bg` | `#F6F6F4` / `#EFEFEF` | fundo das telas de paciente / home |
| `--border` / `--border-strong` | `#ECEAE6` / `#D8D6D2` | bordas de cards e inputs |
| `--font-sans` | Roboto 400/500/700 | tipografia |

Raios: cards 14px (home 20px), botões 8–10px, modais 12px, chips 6–8px. Sem gradientes (exceto acordeões S15).

## 3. Tokens do cromo da Agenda (congelado)

| Token | Valor |
|---|---|
| Header | `#0b1a33`, borda `#152a4a`, 54px, marca "BUSINESSOS **ODONTO**" (`#4d94ff`) |
| Busca do header | `#13294d`, borda `#234274`, 34px, largura `min(640px,46vw)` |
| `--primary` | `#0066ff` (Novo, Hoje, dia selecionado) |
| Bordas | `#e3e8f0` (toolbar/sidebar), `#e2e8f0` (geral) |
| Fonte | Geist Sans |
| Grade | conforme `docs/referencia/agenda.html` (linhas de 40px, lanes 62/36%, cores por profissional) |

## 4. Componentes de shell

- `src/shared/components/reference-app-header.tsx` — header laranja/chumbo (64px, "← Voltar para Agenda", busca central, 4 ícones, usuário).
- `src/modules/demo/components/demo-shell.tsx` — `FrozenAgendaHeader` (agenda) × `ReferenceAppHeader` (demais).
- `src/modules/app-shell/components/app-header.tsx` — header do produto autenticado; **ainda não** migrado para o cromo laranja (Etapa 1).

## 5. Regras

Ver `.cursor/rules/01…07`. Em resumo: imagem vence texto; agenda não muda; sem classes globais genéricas (só `bos-*`); tokens em `theme.css`; cada tela com loading/vazio/erro/sem-permissão; pt-BR.
