# BUGS — registro honesto do que está quebrado

**Atualizado:** 12/10/2026 (Etapa 0)
**Severidade:** 🔴 bloqueador · 🟠 alto · 🟡 médio · 🟢 baixo
**Status:** aberto · em andamento · corrigido · não reproduz · aguardando decisão

Regra: tudo que estiver quebrado ou incompleto entra aqui, mesmo que descoberto no meio de outra tarefa. Nenhum item sai sem evidência (teste ou screenshot).

| ID | Tela/Área | Passos | Esperado | Atual | Sev. | Status |
|----|-----------|--------|----------|-------|------|--------|
| BUG-001 | `/app/*` (todas) | Abrir qualquer rota autenticada | Página carrega | `PrismaClientInitializationError: Can't reach database server at localhost:5433`. Docker Desktop não está rodando. Nenhuma rota `/app/*` pôde ser auditada. | 🔴 | aguardando decisão (D2 em DECISOES) |
| BUG-002 | Infra / repositório | `next build`, `pnpm install` | Concluem sem erro | Dropbox trava arquivos (`EBUSY`) em `.next`/`node_modules`; já contornado com `.npmrc` hoisted e `CODEX_BUILD_DIST_DIR`, mas é frágil. | 🟠 | aguardando decisão (D1) |
| BUG-003 | Dev server | `npm run dev`, aguardar ~30 min, requisitar `/api/health` | Resposta 200 | Processo `start-server.js` ficou pendurado sem responder (socket aceito, sem resposta). Reiniciado em 12/10 23:00. Causa não identificada (suspeita: watcher do Dropbox + HMR). | 🟡 | aberto |
| BUG-004 | Agenda `/app/agenda` | Comparar com `/demonstracao/agenda` | Mesmo visual congelado | `/app/agenda` não pôde ser verificado (BUG-001). Header do app (`app-header.tsx`) ainda é o antigo, diferente tanto do navy congelado quanto do cromo laranja. | 🟠 | aberto |
| BUG-005 | Demo agenda | Abrir `/demonstracao/agenda` com `:root` em laranja | Agenda em navy/azul | Tokens globais vazavam para a agenda (`text-muted-foreground`, bordas, fonte Roboto). Corrigido com escopo `.bos-agenda-chrome` + `FrozenAgendaHeader`. Validado por `tests/visual/agenda-freeze.spec.ts` (asserção de cores passou). | 🟠 | corrigido |
| BUG-006 | Lint | `next lint` | 0 warnings | `src/modules/demo/dialogs.tsx:138` variável `appointments` não usada. Removida. | 🟢 | corrigido |
| BUG-007 | Testes unitários | `pnpm test` | Suíte roda | Não existia script `test`; os dois arquivos `.test.ts` são scripts com `node:assert` (não são suítes vitest). Adicionado `test` via `tsx`. Migrar para vitest na Etapa 1. | 🟡 | corrigido (parcial) |
| BUG-008 | Next config | `next dev` acessado por `127.0.0.1` | Sem aviso | Aviso "Cross origin request detected… configure allowedDevOrigins". Não afeta produção. | 🟢 | aberto |
| BUG-009 | `/demonstracao/pacientes/[id]` e abas | Comparar com S05–S22 | Visual idêntico | Todas as abas divergem (abas, cores, estados vazios sem ilustração). Ver `STATUS-TELAS.md`. Trabalho das Etapas 2–5, não bug de regressão. | 🟠 | aberto (planejado) |
| BUG-010 | `/demonstracao/pacientes` | Abrir listagem | Dados de referência | Pacientes ROSANGELA BARBOSA OLIVEIRA DE LIMA e ANA MARIA SILVA ROCHA não existem no seed demo. | 🟡 | aberto (Etapa 2) |
| BUG-011 | Playwright no `next dev` | `pnpm test:visual` com 3 workers | Testes passam | Timeouts de 30 s por compilação sob demanda (~30 s/rota no Dropbox). Config ajustada: 1 worker, timeout 120 s, navegação 90 s. Para CI usar `next build && next start`. | 🟡 | corrigido |
| BUG-012 | Docs de referência | Abrir `docs/referencia/prompt-codex-agenda*.md` | Arquivos existem | Não existem no OneDrive. Ver Q0. | 🟢 | aguardando decisão |

## Resultado do crawler (Etapa 0)

Ver seção "Testes" em `docs/RELATORIO-ETAPA-0.md`. Rotas cobertas: `/`, `/login`, `/register`, `/demonstracao`, `/demonstracao/agenda`, `/demonstracao/pacientes`, `/demonstracao/pacientes/pedro-lima`, `/demonstracao/relatorios`, `/demonstracao/comunicacoes`, `/demonstracao/configuracoes`, `/demonstracao/odontograma`, `/demonstracao/tratamentos`, `/demonstracao/orcamentos`, `/demonstracao/financeiro`. Rotas `/app/*` e `/platform`: **não auditadas** (BUG-001).
