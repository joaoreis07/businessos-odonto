# DECISÕES — perguntas ao dono do produto e premissas adotadas

**Atualizado:** 12/10/2026 (Etapa 0)

Formato: cada item tem **Pergunta**, **Premissa adotada enquanto não há resposta** (para não travar) e **Impacto**. Marque a resposta diretamente aqui; a equipe só altera a premissa com a resposta registrada.

---

## Q0 — Documentos de referência ausentes

**Pergunta:** o prompt mestre cita `prompt-codex-agenda.md` e `prompt-codex-agenda-identica.md`, mas eles **não existem** em `OneDrive/Imagens/VISUAL DESEJADO`. Existem em outro lugar? Devem ser ignorados?
**Premissa:** `docs/referencia/agenda.html` + visual atual aprovado são a referência completa da agenda. O prompt S01–S23 foi transcrito em `docs/referencia/prompt-codex-visual-completo.md`.
**Impacto:** baixo, desde que a agenda permaneça congelada.
**Resposta:** _pendente_

## Q1 — Unificar o cromo (agenda navy × resto laranja)?

**Pergunta:** a agenda está congelada em navy/azul (`#0b1a33`/`#0066ff`), mas **as próprias imagens de referência da agenda (`tela_2…4`) mostram header cinza-chumbo `#1F242C` e botões laranja**, iguais às demais telas. Quando chegar a hora, qual direção?
- (a) Agenda recebe o cromo laranja/chumbo (fica como nas imagens; grade intocada).
- (b) Resto do produto adota o navy da agenda.
- (c) Mantém os dois cromos permanentemente.
**Premissa:** (c) até decisão. Ver `docs/DESIGN.md`.
**Impacto:** alto em identidade; técnico baixo (troca de tokens em `.bos-agenda-chrome`).
**Resposta:** _pendente_

## Q2 — Os 4 ícones do header (vídeo vermelho, fone, chat, sino)

**Pergunta:** o que cada um faz? Sugestão: vídeo = teleconsulta/tutoriais; fone = suporte; chat = mensagens internas/WhatsApp; sino = alertas. Qual destino de cada um e quais podem ficar como placeholder visual?
**Premissa:** sino abre alertas reais; os outros três abrem um popover "Em breve" sem erro de console.
**Resposta:** _pendente_

## Q3 — Os 6 ícones do cabeçalho do paciente (lixeira, ban, impressora, monitor, globo, link)

**Pergunta:** significado exato. Sugestão: excluir (soft delete), inativar/bloquear, imprimir ficha, modo apresentação/consultório, portal do paciente, copiar link do prontuário.
**Premissa:** a sugestão acima; lixeira e ban exigem confirmação + `finance:manage`/`patients:manage`.
**Resposta:** _pendente_

## Q4 — Passos 1-2-3-4 do status do lançamento financeiro (S10)

**Pergunta:** o que representam? Sugestão: 1 Lançado, 2 Faturado/Contrato, 3 Pago (1/1 parcelas), 4 Recibo emitido (1/1).
**Premissa:** a sugestão acima; "1/1" sob 3 e 4 = parcelas pagas/total e recibos/total.
**Resposta:** _pendente_

## Q5 — Provedores externos

**Pergunta:** quais provedores para WhatsApp (Meta Cloud API, Z-API, Twilio?), boleto/Pix (Asaas, Gerencianet/Efí, Stripe BR?), NFSe (município? ENotas, Focus NFe?), e-mail (Resend já previsto), storage de fotos/documentos (S3/R2/Supabase?), assinatura eletrônica (Clicksign, D4Sign, ZapSign?).
**Premissa:** tudo atrás de interfaces (`ports`) com implementação `fake`/`dev`; nenhuma integração real até resposta.
**Resposta:** _pendente_

## Q6 — Escopo TISS (convênios)

**Pergunta:** o produto precisa gerar guias TISS (ANS) nesta fase? Quais convênios/versão (4.01?)?
**Premissa:** fora de escopo nas Etapas 1–6; campos "Plano / Nº Plano" apenas informativos.
**Resposta:** _pendente_

## Q7 — Múltiplas unidades por tenant

**Pergunta:** uma clínica (tenant) pode ter várias unidades/filiais com agendas e caixas separados?
**Premissa:** não nesta fase; modelo permanece 1 tenant = 1 unidade. Reservar `unitId` opcional no schema futuro.
**Resposta:** _pendente_

## Q8 — Política de retenção e exclusão (LGPD)

**Pergunta:** prazo de retenção de prontuário (CFO recomenda ≥ 20 anos para papel; digital indefinido?), anonimização após exclusão de paciente, exportação a pedido do titular.
**Premissa:** soft delete sempre; nenhuma purga automática; exportação JSON/PDF do prontuário na Etapa 5.
**Resposta:** _pendente_

## Q9 — Relatórios prioritários

**Pergunta:** quais relatórios são indispensáveis no lançamento? (produção por profissional, faturamento/recebimento, inadimplência, agendamentos × faltas, orçamentos aprovados × convertidos, aniversariantes/retornos)
**Premissa:** os seis acima, nessa ordem.
**Resposta:** _pendente_

## Q10 — Migração de dados e ambiente de deploy

**Pergunta:** há dados a migrar de outro sistema (qual? CSV/SQL?) e onde o produto roda (Vercel + Neon/Supabase? VPS? Docker on-prem?). Isso define storage, cron e limites de execução.
**Premissa:** sem migração inicial; deploy Vercel + Postgres gerenciado; jobs via cron HTTP.
**Resposta:** _pendente_

---

## D1 — Decisão operacional pendente: repositório dentro do Dropbox

**Situação:** o repositório está em `C:\Users\jgrei\Dropbox\BUSINESSOS - ODONTO`. O Dropbox sincroniza `node_modules`/`.next` e causa `EBUSY`/locks em builds e instalação (já contornado com `.npmrc` hoisted e `CODEX_BUILD_DIST_DIR`). O prompt mestre pede mover para fora do Dropbox.
**Pergunta:** autoriza mover para `C:\dev\businessos-odonto` (ou outro caminho) e manter o Dropbox só como backup via git remote?
**Premissa:** **não movido** — é uma ação de sistema que exige sua confirmação. Enquanto isso, `node_modules` e `.next` devem ser marcados como "ignorar sincronização" no Dropbox.
**Resposta:** _pendente_

## D2 — Docker/Postgres desligado

**Situação:** `localhost:5433` não responde e o daemon do Docker Desktop não está rodando. Todas as rotas `/app/*` falham com "Can't reach database server". O crawler da Etapa 0 cobriu apenas `/`, `/login`, `/register` e `/demonstracao/*`.
**Pergunta:** posso iniciar o Docker Desktop / `pnpm db:up` nas próximas etapas sem perguntar?
**Premissa:** não iniciar serviços do sistema sem autorização.
**Resposta:** _pendente_
