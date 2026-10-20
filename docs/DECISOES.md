# DECISÕES — perguntas ao dono do produto e premissas adotadas

**Atualizado:** 13/10/2026 (noite — Etapa 1.1, respostas do dono)

Formato: cada item tem **Pergunta**, **Premissa/Decisão** e **Impacto**. Itens respondidos pelo dono em 13/10/2026 estão marcados com **Resposta**. A equipe só altera uma premissa com a resposta registrada aqui.

---

## Q0 — Documentos de referência da agenda

**Resposta (dono, 13/10):** `prompt-codex-agenda.md` e `prompt-codex-agenda-identica.md` existem; o dono vai copiá-los para `docs/referencia/` (em `C:\dev\businessos-odonto`). **Usar `prompt-codex-agenda-identica.md` como referência da agenda** (escrito a partir das capturas do dono).
**Reforço (dono, 13/10 noite):** o dono copia os dois arquivos. A equipe **não gera nem recria** esses prompts. Enquanto não estiverem em `docs/referencia/`, a referência da agenda é `docs/referencia/agenda.html` + o visual atual congelado (BUG-012, aguardando dono).

## Q1 — Unificar o cromo (agenda navy × resto laranja)?

**Resposta (dono, 13/10, reforçada à noite):** **(c) manter os dois.** Agenda navy/azul; resto laranja/chumbo. A agenda não muda. Reavaliar quando houver telas de paciente e agenda lado a lado; se unificar, o caminho mais barato é (a): trocar os tokens em `.bos-agenda-chrome` sem mexer na grade. Ver `docs/DESIGN.md`.

## Q2 — Os 4 ícones do header (vídeo vermelho, fone, chat, sino)

**Premissa aprovada:** sino abre alertas reais; vídeo, fone e chat abrem um popover "Em breve" sem erro de console. Sugestão de significado: vídeo = teleconsulta/tutoriais; fone = suporte; chat = mensagens internas/WhatsApp.

## Q3 — Os 6 ícones do cabeçalho do paciente

**Premissa aprovada:** excluir (soft delete), inativar/bloquear, imprimir ficha, modo apresentação, portal do paciente, copiar link do prontuário. Lixeira e ban exigem confirmação + permissão no servidor.

## Q4 — Passos 1-2-3-4 do status do lançamento financeiro (S10)

**Premissa aprovada:** 1 Lançado, 2 Contrato/Aprovado, 3 Pago (n/m parcelas), 4 Recibo/compensado (n/m). Finance só é tocado na Etapa 4.

## Q5 — Provedores externos (WhatsApp, boleto/Pix, NFSe, e-mail, storage, assinatura eletrônica)

**Decisão aprovada:** tudo atrás de interfaces (`ports`) com implementação `fake`/`dev`. Nenhuma integração real até o dono escolher os provedores.

## Q6 — Escopo TISS

**Premissa aprovada:** fora de escopo nas Etapas 1–6; "Plano / Nº Plano" apenas informativos.

## Q7 — Múltiplas unidades por tenant

**Decisão (dono, 13/10):** adicionar **`unitId` opcional (nullable) já na próxima migração**, nas tabelas operacionais. Comportamento continua 1 tenant = 1 unidade; a coluna só evita migração cara depois.
**Status:** ⬜ somente na Etapa 2, **depois do OK do dono ao plano** (`docs/PLANO-ETAPA-2.md`). Nenhuma migração na Etapa 1.1.

## Q8 — Política de retenção e exclusão (LGPD)

**Decisão (dono, 13/10):** soft delete sempre, sem purga automática. **Prazo de retenção de prontuário: A VALIDAR COM JURÍDICO** — não registrar "20 anos" nem outro número como regra do produto. Exportação JSON/PDF do prontuário na Etapa 5.

## Q9 — Relatórios prioritários

**Premissa aprovada:** produção por profissional, faturamento/recebimento, inadimplência, agendamentos × faltas, orçamentos aprovados × convertidos, aniversariantes/retornos (nessa ordem).

## Q10 — Migração de dados e ambiente de deploy

**Decisão:** Vercel + Postgres gerenciado serve no início, **com três riscos registrados a confirmar antes da produção**:
1. **Pool de conexões do Prisma** em serverless: usar pooler (PgBouncer/Prisma Accelerate/pooler do provedor) e `connection_limit` baixo; separar `DATABASE_URL` (pooler) de `DIRECT_URL` (migrações).
2. **Jobs e webhooks (WhatsApp, cobrança, lembretes)** podem exigir um **worker fora do serverless** (fila persistente, retentativas, timeouts maiores que o limite da função).
3. **Uploads grandes** (fotos intraorais, radiografias, DICOM): usar upload direto ao storage com URL assinada, não passar pelo corpo da função.
Sem migração de dados inicial.

---

## D1 — Repositório fora do Dropbox

**Decisão (dono, 13/10): AUTORIZADO. Executado.**
- Repositório movido para **`C:\dev\businessos-odonto`** (clone limpo; `node_modules`/`.next` não copiados; `pnpm install --frozen-lockfile` refeito; `.env`/`.env.local` copiados à mão).
- Chromium do Playwright em `C:\dev\.playwright-browsers` (`PLAYWRIGHT_BROWSERS_PATH` definido no usuário).
- **Remote privado:** o `origin` antigo (`joaoreis07/buniseSOS-Odonto`) é **público** — por isso **não recebeu push**. Foi criado o repo **privado** `joaoreis07/businessos-odonto` (`origin` no novo local) com todas as branches. O repo público segue como estava (BUG-015); decisão do dono se vira privado/arquivado, e se a Vercel deve apontar para o novo.
- Regressão visual da agenda: 5/5 passando no novo local.
- **Pasta antiga no Dropbox: NÃO apagar** até o dono confirmar, e só depois das três verificações da Etapa 1.1.5 (remote privado, varredura de segredos, clone limpo com install/typecheck/vitest/build).
- **O repositório de trabalho NUNCA vira público.** O `origin` atual (`joaoreis07/businessos-odonto`) permanece privado. O repo público antigo não recebe push (BUG-015, em andamento).

## D2 — Docker/Postgres local

**Decisão (dono, 13/10): AUTORIZADO**, somente banco local de desenvolvimento; nunca produção; sem `db reset`, `migrate reset`, `db push --force-reset` nem delete de dados sem perguntar.
**Executado:** Docker Desktop iniciado; o container existente `businessos-odonto-postgres` (volume `businessos-odonto_businessos_odonto_pg_data`, porta 5433) subiu com os dados; `prisma migrate status`: "Database schema is up to date". Nenhum comando destrutivo foi rodado; seed não foi executado (usuários seed já existiam).
**Nota:** o crawler autenticado (`npm run test:app`) recusa rodar se `DATABASE_URL` não for `localhost`/`127.0.0.1`.

---

## Respostas do dono — 13/10/2026 (noite), Etapa 1.1

Valem a partir de agora. Q0, Q1, Q7, Q8, Q10, D1 e D2 acima já incorporam o reforço.

| # | Decisão |
|---|---------|
| Modelo | Seguir com Grok (limite dos outros modelos). Execução em subtarefas pequenas, um commit por subtarefa, gates (typecheck, lint, vitest, agenda 5/5) antes do próximo passo. |
| S01 | **Aprovada com ajuste fino** (Etapa 1.1.3–1.1.4). Manter o avatar placeholder atual; **não inventar foto**. Rasterização da Roboto: **ignorar**; tolerância no teste visual, sem tentar igualar a fonte. |
| Home `/app` | Copiar o corpo da demo **agora**, com **um** componente compartilhado entre `/demonstracao` e `/app`. Sem duplicar o markup. |
| Finance / Billing | Não tocar. |

---

## E2 — Premissas da Etapa 2 revisada (19/10/2026)

O dono substituiu o plano S05–S08. Enquanto não houver resposta, valem estas premissas (seção 10 do prompt revisado):

| # | Tema | Premissa |
|---|------|----------|
| E2.1 | Passos 1–2–3–4 do Financeiro | 1 Lançado · 2 Contrato/Aprovado · 3 Pago (n/m) · 4 Recebido (n/m) |
| E2.2 | Aprovação parcial | Itens desmarcados ficam *Em aberto*; o orçamento fica *Parcialmente aprovado* |
| E2.3 | Contrato | Gerado na aprovação, assinatura pendente (ícone vermelho). Modelo e provedor ainda fake (Q5) |
| E2.4 | Ícones Monitor e Globo | Presentes, desabilitados, tooltip **Em breve** |
| E2.5 | Agrupar Oportunidades | Botão presente, desabilitado, tooltip **Em breve** |
| E2.6 | Checkout | Campos (entrada, múltiplas formas, taxa, juros) só depois da subtarefa 2.11 e aprovação do visual |
| E2.7 | Quem aprova / dá desconto | Permissões de servidor `budgets:approve` e `budgets:discount`; perfis a confirmar |

**Impacto 2.0:** E2.4 já entra no cabeçalho da ficha. As demais só nas subtarefas 2.9+.
**unitId / consentimento LGPD:** continuam na migração posterior, com SQL mostrado antes. Nenhuma migração na 2.0.
