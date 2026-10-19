# BUGS — registro honesto do que está quebrado

**Atualizado:** 19/10/2026 (fechamento da Etapa 1.2). O histórico abaixo não apaga o que já foi corrigido.
**Severidade:** 🔴 bloqueador · 🟠 alto · 🟡 médio · 🟢 baixo
**Status:** aberto · em andamento · corrigido · não reproduz · aguardando decisão

Regra: tudo que estiver quebrado ou incompleto entra aqui, mesmo que descoberto no meio de outra tarefa. Nenhum item sai sem evidência (teste ou screenshot).

| ID | Tela/Área | Passos | Esperado | Atual | Sev. | Status |
|----|-----------|--------|----------|-------|------|--------|
| BUG-001 | `/app/*` (todas) | Abrir qualquer rota autenticada | Página carrega | Banco desligado na Etapa 0. **Resolvido na 0.5**: container `businessos-odonto-postgres` (localhost:5433) no ar, schema atualizado; 15 rotas auditadas sem erro (ver seção "Resultado do crawler"). | 🔴 | corrigido |
| BUG-002 | Infra / repositório | `next build`, `pnpm install` | Concluem sem erro | Dropbox travava arquivos (`EBUSY`). **Resolvido**: repo movido para `C:\dev\businessos-odonto` (D1); Chromium em `C:\dev\.playwright-browsers`. Pasta antiga no Dropbox mantida até o dono confirmar a remoção. | 🟠 | corrigido |
| BUG-003 | Dev server | `npm run dev`, aguardar ~30 min, requisitar `/api/health` | Resposta 200 | Em 12/10 o `start-server.js` ficou pendurado. Não reproduzido em 19/10 no clone `C:\dev`. Procedimento: encerrar só o `next dev` deste repositório (processo cujo comando contém `businessos-odonto\node_modules\next`). Não usar `taskkill` amplo. Se o processo não for deste repositório, não encerrar. `pnpm build` avisa e falha com EPERM no Windows se o dev estiver aberto. | 🟡 | aberto (ambiental) |
| BUG-004 | Agenda `/app/agenda` | Comparar com `/demonstracao/agenda` em 1917×1030 | Mesma grade, diferenças de contexto permitidas | Comparado em 19/10. Demo: header 54 px, botão "Exemplo: 2 profissionais no dia", semana de referência com Beatriz Lemos. App: header 64 px (Q1), sem o botão Exemplo, dados do tenant seed (profissionais reais, semana corrente, pacientes 0 na grade). As duas usam `AgendaFrame`. Não há divergência acidental de estrutura para unificar. Capturas locais: `tests/visual/output/agenda-demo-1917.png` e `agenda-app-1917.png`. | 🟠 | fechado (diferenças intencionais) |
| BUG-005 | Demo agenda | Abrir `/demonstracao/agenda` com `:root` em laranja | Agenda em navy/azul | Tokens globais vazavam para a agenda (`text-muted-foreground`, bordas, fonte Roboto). Corrigido com escopo `.bos-agenda-chrome` + `FrozenAgendaHeader`. Validado por `tests/visual/agenda-freeze.spec.ts` (asserção de cores passou). | 🟠 | corrigido |
| BUG-006 | Lint | `next lint` | 0 warnings | `src/modules/demo/dialogs.tsx:138` variável `appointments` não usada. Removida. | 🟢 | corrigido |
| BUG-007 | Testes unitários | `pnpm test` | Suíte vitest | Migrado para vitest 2.1.8 (`vitest.config.mts`, 16 testes). | 🟡 | corrigido |
| BUG-008 | Next config | `next dev` acessado por `127.0.0.1` | Sem aviso | `allowedDevOrigins: ["127.0.0.1"]` em `next.config.ts`. O aviso não reapareceu nos logs desta sessão. Não afeta produção. | 🟢 | corrigido |
| BUG-009 | `/demonstracao/pacientes/[id]` e abas | Comparar com S05–S22 | Visual idêntico | Todas as abas divergem (abas, cores, estados vazios sem ilustração). Ver `STATUS-TELAS.md`. Trabalho das Etapas 2–5, não bug de regressão. | 🟠 | aberto (planejado) |
| BUG-010 | `/demonstracao/pacientes` | Abrir listagem | Dados de referência | Pacientes ROSANGELA BARBOSA OLIVEIRA DE LIMA e ANA MARIA SILVA ROCHA não existem no seed demo. | 🟡 | aberto (Etapa 2) |
| BUG-011 | Playwright no `next dev` | `pnpm test:visual` com 3 workers | Testes passam | Timeouts de 30 s por compilação sob demanda (~30 s/rota no Dropbox). Config ajustada: 1 worker, timeout 120 s, navegação 90 s. Para CI usar `next build && next start`. | 🟡 | corrigido |
| BUG-012 | Docs de referência | Abrir os prompts Codex da agenda | Arquivos copiados pelo dono | Em 19/10: `prompt-codex-visual-completo.md` está no repo. Continuam ausentes `prompt-codex-agenda.md` e `prompt-codex-agenda-identica.md`. Não foram inventados. A referência da agenda segue `docs/referencia/agenda.html` e o visual congelado. | 🟢 | aguardando dono |
| BUG-013 | Todas as rotas | Provocar erro de runtime ou abrir URL inexistente | Mensagem pt-BR + "Tentar novamente" / página 404 própria | Só existia `app/app/loading.tsx`; nenhum `error.tsx` nem `not-found.tsx` (viola regra 05). Criados `src/app/error.tsx`, `src/app/app/error.tsx`, `src/app/not-found.tsx` e `RouteError`. | 🟠 | corrigido |
| BUG-014 | Rotas `/app/*` | Abrir cada rota | `loading.tsx` por rota (skeleton com dimensões finais) | Só há um `loading.tsx` genérico em `/app`. | 🟡 | aberto (Etapas 1–5) |
| BUG-015 | Repositório | `git remote -v` e varredura de segredos | Remote privado; segredos rotacionados pelo dono; Dropbox só sai com confirmação | `origin` privado `github.com/joaoreis07/businessos-odonto`. Nenhum `.env` versionado; só `.env.example`. A pasta Dropbox **não foi apagada**. `AUTH_SECRET` e `VERCEL_OIDC_TOKEN` **não foram rotacionados nesta sessão** — o dono faz isso, passos em `docs/SEGURANCA.md`. Não impede o desenvolvimento local. Impede publicar em produção até a rotação. O remoto não recebeu os commits locais desta etapa. | 🟠 | em andamento (ação do dono) |
| BUG-016 | S01 Home `/demonstracao` | Comparar 1917×1030 com `tela_1.png` | Aprovada como melhorada, não como idêntica | Medição vigente: não-texto 0,070% (1.356 px); total 16.376 px (0,829%). O total inclui raster de texto (~37% da máscara de texto), que não conta como divergência de layout. O Pixelmatch usa threshold 0,1 e `includeAA` falso. Ausência de erro no teste de componente não torna a tela idêntica. O dono aceitou o título em 694 px e o peso 400. A ilustração da home de demonstração permanece; o avatar autenticado é outro componente. | 🟡 | fechado (aprovada como divergente melhorada) |

## Resultado do crawler

**Etapa 0 (público + demo, 14 rotas):** 14/14 sem 4xx/5xx, erro de console, hydration mismatch, página em branco ou link morto.

**Etapa 0.5 (`/app/*`, login de teste com o usuário seed `admin@odonto.demo`, banco local):** 15/15 OK — `/app`, `/agenda`, `/patients`, `/patients/[id]`, `/budgets`, `/treatment-plans`, `/odontogram`, `/clinical-records`, `/finance`, `/communications`, `/inventory`, `/reports`, `/settings`, `/profile`; `/platform` responde sem 5xx para admin comum. Nenhum bloqueante encontrado; achados estáticos: BUG-013 (corrigido) e BUG-014.

**Limites do crawler:** não exercita estados vazio nem sem permissão (perfis MANAGER/EMPLOYEE não foram usados), não detecta colisões visuais de CSS, e não cobre `/recibo/[paymentId]`.

**19/10/2026:** `pnpm test:app` 17/17, incluindo o tenant novo sem nomes da demonstração. `pnpm test:crawler` 15/15 no projeto Chromium. A primeira execução de `test:crawler` falhou porque o filtro `crawler` também abria o login de teste sem `NODE_ENV=test`; o script passou a limitar o projeto Chromium e a segunda execução passou. O limite de “não exercita estado vazio” foi coberto à parte pelo teste do tenant novo, não pelo crawler das rotas seed.
