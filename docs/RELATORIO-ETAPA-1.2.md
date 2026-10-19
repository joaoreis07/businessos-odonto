# Fechamento da Etapa 1.2 — 19/10/2026

A Etapa 1.2 fecha a fundação. Não inicia a Etapa 2. Nenhuma tela foi marcada como idêntica.

## O que entrou

- Agenda encaixada na viewport (`AgendaFrame`), sem margem negativa. Commit anterior `f2420bc`.
- Conteúdo dos blocos longos só por altura útil (`agendaCardPieces`). Cores, top, height e faixas 62/36 não mudaram.
- Avatar autenticado: foto em `avatarUrl` ou `image`; senão desenho pelo gênero cadastrado; senão desenho neutro. O nome não escolhe o gênero. A home de demonstração (S01) mantém a ilustração já aprovada.
- Teste de tenant novo sem dados de demonstração e teste de fronteira que impede `src/app` e os outros módulos de importar `src/modules/demo`.
- Quatro baselines da agenda regravadas depois da inspeção do diff. As imagens anteriores continuam no histórico do Git e, nesta máquina, em `tests/visual/output/baselines-antes-1.2/`.

## Altura dos blocos

A função usa a altura em pixels do card. Inês Pinheiro (11:00–13:00) mede 158 px, então fica na faixa 100–159: nome, horário, status e procedimento. O rodapé com telefone e duração só entra em 160 px ou mais. Jose Carlos e Catarina Silva medem 118 px e recebem a mesma faixa, sem rodapé. Faixa de 36% mostra só nome, horário e chips em ícone.

## Validação

| Comando | Resultado |
|---------|-----------|
| `pnpm typecheck` | passou |
| `pnpm lint` | passou, sem warnings novos |
| `pnpm test` | 38/38 |
| `pnpm build` | passou, com o `next dev` deste repositório encerrado |
| `pnpm test:visual:agenda` | 5/5 depois da regravação justificada |
| `pnpm test:crawler` | primeira execução falhou no login de teste (filtro largo); depois do ajuste do script, 15/15 |
| `pnpm test:app` | 17/17, com Postgres local. Uma tentativa anterior falhou porque o Docker estava parado; não é falha de código |

## O que não foi feito

- Não houve push.
- A pasta do Dropbox não foi apagada.
- `AUTH_SECRET` e `VERCEL_OIDC_TOKEN` não foram rotacionados. Passos em `docs/SEGURANCA.md`. Isso bloqueia produção, não o trabalho local.
- `prompt-codex-agenda.md` e `prompt-codex-agenda-identica.md` continuam ausentes. Não foram inventados.
- Q1, Q7 e Q8 em `docs/DECISOES.md` continuam pendentes.
