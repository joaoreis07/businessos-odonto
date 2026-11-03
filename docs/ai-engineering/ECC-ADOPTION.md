# Adoção ECC (Everything Claude Code) — Cursor

**Data:** 22/10/2026  
**Origem oficial:** [https://github.com/affaan-m/ECC](https://github.com/affaan-m/ECC)  
**Pacote npm:** `ecc-universal` **2.2.3** (versão registrada em `.cursor/ecc-install-state.json` → `source.repoVersion`)

## O que é ECC aqui

ECC organiza regras, skills, agentes e comandos para o **agente Cursor**. **Não** é dependência da aplicação Next.js, **não** aumenta cota de modelos e **não** substitui as regras de negócio do BusinessOS Odonto.

## Instalação realizada

| Campo | Valor |
|-------|--------|
| Alvo | `--target cursor` (projeto: `C:\dev\businessos-odonto\.cursor`) |
| Perfil base | `core` |
| Hooks automáticos | **Não** (`--no-hooks`, `hookConsent: declined`) |
| Componentes extras (`--with`) | `framework:nextjs`, `capability:security`, `agent:code-reviewer`, `agent:e2e-runner`, `agent:planner` |
| Módulos resolvidos | `rules-core`, `agents-core`, `commands-core`, `platform-configs`, `framework-language`, `skill-unified-memory`, `workflow-quality`, `security` |
| Operações | 628 arquivos materializados |
| Estado | `.cursor/ecc-install-state.json` |

### Comandos executados (via `cmd /c` — PowerShell com execution policy restrita)

```text
npx --yes ecc-universal@2.2.3 consult Next.js Prisma Playwright security code review planning TDD --target cursor
npx --yes ecc-universal@2.2.3 --dry-run plan --profile core --target cursor
npx --yes ecc-universal@2.2.3 install --profile core --target cursor --no-hooks --dry-run --with framework:nextjs --with capability:security --with agent:code-reviewer --with agent:e2e-runner --with agent:planner
npx --yes ecc-universal@2.2.3 install --profile core --target cursor --no-hooks --with framework:nextjs --with capability:security --with agent:code-reviewer --with agent:e2e-runner --with agent:planner
npx --yes ecc-universal@2.2.3 doctor --target cursor
npx --yes ecc-universal@2.2.3 list-installed --json
```

### Consulta ECC (recomendações para Cursor)

- `capability:security`, `agent:code-reviewer`, `framework:nextjs`, `agent:e2e-runner`, `agent:planner` (entre outros)

## Backup pré-instalação

Cópia das regras originais do projeto: `docs/ai-engineering/_backup-cursor-pre-ecc/` (arquivos `01`–`07`).

## Arquivos gerenciados vs. regras próprias

| Tipo | Local | Notas |
|------|-------|--------|
| ECC (gerenciado) | `.cursor/rules/common-*.mdc`, `typescript-*.mdc`, … | Prefixos/planos ECC; **reparar** com `ecc repair`, não editar à mão em massa |
| ECC agents | `.cursor/agents/ecc-*.md` | ex.: `ecc-code-reviewer.md`, `ecc-e2e-runner.md`, `ecc-planner.md` |
| ECC commands | `.cursor/commands/*.md` | ex.: `plan.md`, `quality-gate.md`, `security-scan.md` |
| ECC skills | `.cursor/skills/**/SKILL.md` | Catálogo amplo (incl. security, tdd, browser-qa, …) |
| ECC estado | `.cursor/ecc-install-state.json` | Fonte de verdade para `doctor` / `repair` |
| **BusinessOS (próprio)** | `.cursor/rules/01`–`07`, **`businessos-odonto.mdc`** | Preservadas / adicionadas; **alwaysApply** |

**Não alterados pelo ECC:** `package.json`, lockfile, `prisma/schema.prisma`, `src/**` de produção.

## Manutenção

| Ação | Comando |
|------|---------|
| Diagnóstico | `npx ecc-universal@2.2.3 doctor --target cursor` |
| Listar instalação | `npx ecc-universal list-installed --json` |
| Reparar drift | `npx ecc-universal repair --target cursor` (preferir `--dry-run` antes) |
| Atualizar ECC | `npx ecc-universal auto-update --dry-run` depois aplicar com critério |
| Desinstalar | `npx ecc-universal uninstall --target cursor --dry-run` (cuidado: remove gerenciados) |

**Não** instalar perfil `full` nem duplicar instalação manual a partir do clone Git do ECC dentro da raiz do app.

## Verificação pós-instalação

- `ecc doctor --target cursor`: **OK** (22/10/2026)
- `tsc --noEmit`: **OK** após instalação

## Reinício do Cursor

Recomendado **recarregar a janela** (Reload Window) ou abrir nova sessão de chat para o Cursor indexar novas rules/skills/commands em `.cursor/`.
