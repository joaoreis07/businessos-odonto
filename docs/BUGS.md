# BUGS — registro honesto do que está quebrado

**Atualizado:** 13/10/2026 (noite — Etapa 1.1)
**Severidade:** 🔴 bloqueador · 🟠 alto · 🟡 médio · 🟢 baixo
**Status:** aberto · em andamento · corrigido · não reproduz · aguardando decisão

Regra: tudo que estiver quebrado ou incompleto entra aqui, mesmo que descoberto no meio de outra tarefa. Nenhum item sai sem evidência (teste ou screenshot).

| ID | Tela/Área | Passos | Esperado | Atual | Sev. | Status |
|----|-----------|--------|----------|-------|------|--------|
| BUG-001 | `/app/*` (todas) | Abrir qualquer rota autenticada | Página carrega | Banco desligado na Etapa 0. **Resolvido na 0.5**: container `businessos-odonto-postgres` (localhost:5433) no ar, schema atualizado; 15 rotas auditadas sem erro (ver seção "Resultado do crawler"). | 🔴 | corrigido |
| BUG-002 | Infra / repositório | `next build`, `pnpm install` | Concluem sem erro | Dropbox travava arquivos (`EBUSY`). **Resolvido**: repo movido para `C:\dev\businessos-odonto` (D1); Chromium em `C:\dev\.playwright-browsers`. Pasta antiga no Dropbox mantida até o dono confirmar a remoção. | 🟠 | corrigido |
| BUG-003 | Dev server | `npm run dev`, aguardar ~30 min, requisitar `/api/health` | Resposta 200 | Processo `start-server.js` ficou pendurado sem responder (socket aceito, sem resposta). Reiniciado em 12/10 23:00. Causa não identificada (suspeita: watcher do Dropbox + HMR). | 🟡 | aberto |
| BUG-004 | Agenda `/app/agenda` | Comparar com `/demonstracao/agenda` | Mesmo visual congelado | `/app/agenda` carrega (0.5) e mantém o header anterior (`AgendaAppHeader`) de propósito (Q1). Ainda não há screenshot lado a lado com a demo. | 🟠 | aberto |
| BUG-005 | Demo agenda | Abrir `/demonstracao/agenda` com `:root` em laranja | Agenda em navy/azul | Tokens globais vazavam para a agenda (`text-muted-foreground`, bordas, fonte Roboto). Corrigido com escopo `.bos-agenda-chrome` + `FrozenAgendaHeader`. Validado por `tests/visual/agenda-freeze.spec.ts` (asserção de cores passou). | 🟠 | corrigido |
| BUG-006 | Lint | `next lint` | 0 warnings | `src/modules/demo/dialogs.tsx:138` variável `appointments` não usada. Removida. | 🟢 | corrigido |
| BUG-007 | Testes unitários | `pnpm test` | Suíte vitest | Migrado para vitest 2.1.8 (`vitest.config.mts`, 16 testes). | 🟡 | corrigido |
| BUG-008 | Next config | `next dev` acessado por `127.0.0.1` | Sem aviso | Aviso "Cross origin request detected… configure allowedDevOrigins". Não afeta produção. | 🟢 | aberto |
| BUG-009 | `/demonstracao/pacientes/[id]` e abas | Comparar com S05–S22 | Visual idêntico | Todas as abas divergem (abas, cores, estados vazios sem ilustração). Ver `STATUS-TELAS.md`. Trabalho das Etapas 2–5, não bug de regressão. | 🟠 | aberto (planejado) |
| BUG-010 | `/demonstracao/pacientes` | Abrir listagem | Dados de referência | Pacientes ROSANGELA BARBOSA OLIVEIRA DE LIMA e ANA MARIA SILVA ROCHA não existem no seed demo. | 🟡 | aberto (Etapa 2) |
| BUG-011 | Playwright no `next dev` | `pnpm test:visual` com 3 workers | Testes passam | Timeouts de 30 s por compilação sob demanda (~30 s/rota no Dropbox). Config ajustada: 1 worker, timeout 120 s, navegação 90 s. Para CI usar `next build && next start`. | 🟡 | corrigido |
| BUG-012 | Docs de referência | Abrir `docs/referencia/prompt-codex-agenda*.md` | Arquivos copiados pelo dono | Ainda não estão no repo. A equipe **não gera** esses arquivos. Enquanto faltarem, a referência da agenda é `docs/referencia/agenda.html` + o visual congelado. | 🟢 | aguardando dono |
| BUG-013 | Todas as rotas | Provocar erro de runtime ou abrir URL inexistente | Mensagem pt-BR + "Tentar novamente" / página 404 própria | Só existia `app/app/loading.tsx`; nenhum `error.tsx` nem `not-found.tsx` (viola regra 05). Criados `src/app/error.tsx`, `src/app/app/error.tsx`, `src/app/not-found.tsx` e `RouteError`. | 🟠 | corrigido |
| BUG-014 | Rotas `/app/*` | Abrir cada rota | `loading.tsx` por rota (skeleton com dimensões finais) | Só há um `loading.tsx` genérico em `/app`. | 🟡 | aberto (Etapas 1–5) |
| BUG-015 | Repositório | `git remote -v` | Remote privado; pasta Dropbox só sai com confirmação | Verificado em 13/10 noite: `origin` = `github.com/joaoreis07/businessos-odonto`, **PRIVATE** (`gh repo view`). Histórico: só `.env.example` (placeholders `sk_live_...` / `whsec_...`), nenhum `.env` nem chave real. Clone local em `C:\dev\businessos-odonto-verify`: install, typecheck, vitest 19 e `next build` passaram. **O GitHub está 6 commits atrás** (não houve push). Pasta Dropbox **não apagada**. Nunca tornar público. | 🟠 | em andamento |
| BUG-016 | S01 Home `/demonstracao` | Comparar 1917×1030 com `tela_1.png` | Idêntica | 0,798% (15.759 px). Avatar é ilustração (não foto), ícones dos cards e do header são aproximações, título 1 px abaixo, rasterização da fonte. Folha: `tests/visual/output/s01-compare.png`. | 🟡 | aberto (aguardando aprovação) |

## Resultado do crawler

**Etapa 0 (público + demo, 14 rotas):** 14/14 sem 4xx/5xx, erro de console, hydration mismatch, página em branco ou link morto.

**Etapa 0.5 (`/app/*`, login de teste com o usuário seed `admin@odonto.demo`, banco local):** 15/15 OK — `/app`, `/agenda`, `/patients`, `/patients/[id]`, `/budgets`, `/treatment-plans`, `/odontogram`, `/clinical-records`, `/finance`, `/communications`, `/inventory`, `/reports`, `/settings`, `/profile`; `/platform` responde sem 5xx para admin comum. Nenhum bloqueante encontrado; achados estáticos: BUG-013 (corrigido) e BUG-014.

**Limites do crawler:** não exercita estados vazio nem sem permissão (perfis MANAGER/EMPLOYEE não foram usados), não detecta colisões visuais de CSS, e não cobre `/recibo/[paymentId]`.
