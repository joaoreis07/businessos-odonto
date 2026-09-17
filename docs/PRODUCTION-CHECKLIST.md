# Production Checklist — BusinessOS Odonto

Documento da **ETAPA 23.2 — Preparação técnica da infraestrutura de produção**.

Não inventa provedor, domínio, credencial ou URL. Itens externos permanecem em aberto até existirem de fato.

**Última validação local:** 2026-09-14

---

## A) Código já preparado

* [x] `next build` / `next start` (pré-produção local)
* [x] `GET /api/health` — app + PostgreSQL; 200 OK / 503 se o banco falhar; sem secrets
* [x] Auth.js — login, logout, sessão, proteção de `/app` e `/platform`
* [x] Cookie de sessão alinhado a HTTPS (`AUTH_URL` / `NEXT_PUBLIC_APP_URL`)
* [x] Demonstração pública em `/demonstracao` (dados fictícios, sem sessão). `/demo` legado apenas redireciona — não cria sessão
* [x] Seed demo recusado quando `NODE_ENV=production`
* [x] `vercel.json` executa `prisma migrate deploy` + `prisma generate` + `next build` — **sem seed**
* [x] Script `db:migrate:deploy` → `prisma migrate deploy` (produção). Desenvolvimento continua com `db:migrate` (`prisma migrate dev`)
* [x] `prisma db push` **não** faz parte de nenhum script de produção
* [x] Validação central de ambiente no boot (`instrumentation.ts` + `src/shared/lib/env.ts`)
* [x] Stripe opcional: ausência completa desabilita checkout com erro amigável; webhook rejeita assinatura ausente/inválida
* [x] Storage abstrato (`STORAGE_DRIVER=local`); `companyId` no caminho; `LOCAL_STORAGE_ROOT` respeitado
* [x] Headers: `X-Frame-Options`, `X-Content-Type-Options`, `Referrer-Policy`, `Permissions-Policy`
* [x] Tenant isolation e RBAC (ADMIN / MANAGER / EMPLOYEE / `isPlatformAdmin`)
* [x] Rotas de arquivo não devolvem mensagens internas de erro

---

## B) Configuração externa ainda necessária

Ainda **não definidos** (bloqueios de go-live, não bugs de código):

* Domínio oficial
* HTTPS no domínio público
* Provedor de hospedagem
* PostgreSQL de produção (instância dedicada)
* Volume persistente ou provider de arquivos (quando o disco local do host for efêmero)
* Backups (banco + arquivos)
* Stripe Live + Price IDs Live + webhook Live + Customer Portal Live
* Observabilidade (logs centralizados, alertas)

Variáveis de produção (preencher no host, nunca no código):

| Variável | Obrigatória | Sensível |
|----------|-------------|----------|
| `DATABASE_URL` | sim | sim |
| `AUTH_SECRET` | sim (novo, não reutilizar o de desenvolvimento) | sim |
| `AUTH_URL` | sim (HTTPS público) | não |
| `NEXT_PUBLIC_APP_URL` | sim (mesmo origin que `AUTH_URL`) | não |
| `NODE_ENV` | sim (`production`) | não |
| `STORAGE_DRIVER` | não (default `local`) | não |
| `LOCAL_STORAGE_ROOT` | recomendada se o driver for `local` em disco persistente | não |
| `STRIPE_SECRET_KEY` | somente se billing Live estiver ativo | sim |
| `STRIPE_WEBHOOK_SECRET` | somente se Stripe estiver ativo | sim |
| `STRIPE_PRICE_PROFESSIONAL` | somente se Stripe estiver ativo | não |
| `STRIPE_PRICE_BUSINESS` | somente se Stripe estiver ativo | não |
| `ALLOW_DEMO_LOGIN` | **não definir** em produção | não |
| `RESEND_API_KEY` / `EMAIL_FROM` | opcional | sim / não |

---

## C) Passos de deploy

Comandos reais do repositório. Substitua o processo de publicação pelo que o hosting exigir quando ele existir.

```bash
npx pnpm@9.15.9 install
npx pnpm@9.15.9 db:migrate:deploy
npx pnpm@9.15.9 build
npx pnpm@9.15.9 start
```

Equivalentes:

```bash
npx pnpm@9.15.9 exec prisma migrate deploy
npx pnpm@9.15.9 exec prisma generate
npx pnpm@9.15.9 exec next build
npx pnpm@9.15.9 exec next start
```

Regras:

1. Configurar variáveis de ambiente **antes** do start (e preferencialmente antes do build).
2. Nunca executar `prisma db seed` nem `prisma db push` em produção.
3. Nunca apontar `DATABASE_URL` de produção para o PostgreSQL de desenvolvimento (porta 5433 / Docker local).
4. `AUTH_SECRET` de produção deve ser gerado de novo (`openssl rand -base64 32`).
5. Se o build no host usar `vercel.json`, o `buildCommand` já é: `prisma migrate deploy && prisma generate && next build`.

---

## D) Passos pós-deploy

1. `GET /api/health` — esperado `200` com `{ "status": "ok", "checks": { "app": "ok", "database": "ok" } }`.
2. Login com um usuário **real** da clínica (não usar contas `*.odonto.demo`).
3. Logout e tentativa de acesso a `/app` — deve redirecionar para `/login`.
4. Confirmar sessão (cookie HttpOnly; `__Secure-` somente em HTTPS).
5. `GET /demo` — deve ir para `/login?error=DemoDisabled`.
6. Percorrer: painel, pacientes, ficha, agenda, odontograma, tratamento, orçamento, financeiro, documentos, recibo, configurações, planos.
7. Se Stripe Live estiver configurado: um checkout de teste controlado + um evento de webhook assinado. Se não estiver: checkout deve falhar com mensagem clara, sem derrubar o app.
8. Upload de um documento de exame e abertura (preview/download) após novo start — valida persistência do storage.

---

## E) Rollback

Sem provedor definido, o rollback é operacional:

1. Recolocar a revisão anterior da aplicação (artefato / diretório anterior).
2. **Não** reexecutar seed.
3. Migrações Prisma são aditivas; não há script de down automático neste repositório. Se uma migration nova falhar, o `migrate deploy` interrompe antes de concluir — corrija a URL/permissão e rode de novo. Não use `db push` para “consertar”.
4. Arquivos no driver `local` ficam no volume (`LOCAL_STORAGE_ROOT`). Restaurar o volume junto com o banco se o rollback de dados for necessário.

---

## F) Backups

Ainda não há política externa definida. Quando existir:

* PostgreSQL: dump periódico + teste de restore.
* Arquivos: cópia do volume de `LOCAL_STORAGE_ROOT` (ou do provider futuro, quando implementado).
* Guardar backups **fora** do mesmo disco do aplicativo.
* Não versionar dumps nem `storage/` no git (já ignorado).

---

## G) Stripe Live

Implementação de billing **pronta**. Go-live Stripe **não** está feito.

Quando o domínio e o banco de produção existirem:

1. Criar chaves **Live** (`sk_live_...`) — nunca misturar com Test.
2. Criar Price IDs **Live** para Profissional e Business; gravar em `STRIPE_PRICE_PROFESSIONAL` e `STRIPE_PRICE_BUSINESS`.
3. Endpoint de webhook: `https://<DOMINIO>/api/stripe/webhook` (domínio ainda não definido).
4. Eventos: `checkout.session.completed`, `customer.subscription.*`, `invoice.paid`, `invoice.payment_failed`.
5. `STRIPE_WEBHOOK_SECRET` Live.
6. Ativar Customer Portal no Dashboard Stripe (Live).
7. Confirmar que `NODE_ENV=production` rejeita `sk_test_`.

Test Mode E2E continua pendente enquanto as variáveis `sk_test_` / `whsec_` / Price IDs de teste não existirem no ambiente local.

---

## H) Storage persistente

* Desenvolvimento: `STORAGE_DRIVER=local` (default), arquivos em `./storage` ou `LOCAL_STORAGE_ROOT`.
* Produção com o mesmo driver: o código está pronto, mas o **disco precisa ser persistente**. Sem volume, uploads somem no redeploy.
* Não há provider S3/GCS/etc. implementado. Não escolher um neste documento.
* Isolamento: pasta `${companyId}/...`; download exige sessão + `documents:view` + registro no banco da mesma company.
* Soft-delete de anexo é no banco (`deletedAt`); o binário pode permanecer até política de retenção existir.

---

## I) Domínio / HTTPS

Ainda não definidos.

Quando existirem:

* `NEXT_PUBLIC_APP_URL` e `AUTH_URL` = `https://<DOMINIO>` (mesmo origin).
* Cookie `__Secure-authjs.session-token` passa a ser usado automaticamente.
* A validação de boot recusa HTTP em hostname não-local.

---

## J) Observabilidade

* Health check público: `/api/health` (sem dados clínicos, sem secrets).
* Logs de aplicação: stdout do processo Node (erros Prisma em produção = `error` only).
* Alertas, APM e agregação de logs: **não configurados**.

---

# Infraestrutura (go-live)

* [ ] Domínio
* [ ] HTTPS
* [ ] Hosting
* [ ] PostgreSQL de produção
* [ ] Storage persistente
* [ ] Backups

# Aplicação (variáveis)

* [x] Código aceita `NODE_ENV=production`
* [ ] `AUTH_SECRET` de produção
* [ ] `AUTH_URL`
* [ ] `NEXT_PUBLIC_APP_URL`
* [ ] `DATABASE_URL` de produção

# Stripe

* [ ] Live Secret Key
* [ ] Live Price Professional
* [ ] Live Price Business
* [ ] Live Webhook Secret
* [ ] Customer Portal
* [ ] Webhook URL

# Segurança

* [x] Tenant isolation (código)
* [x] RBAC (código)
* [ ] Secrets de produção rotacionados
* [x] Headers básicos
* [x] Upload com autorização e isolamento
* [ ] Teste cross-company em ambiente controlado

# Dados

* [x] Seed não roda no build
* [x] Seed recusado em `NODE_ENV=production`
* [x] Demo desabilitada em produção
* [x] Migrations prontas para `prisma migrate deploy` (inclui `StripeEvent`)

# QA local (23.1 + 23.2)

* [x] Login / logout / sessão
* [x] Agenda, pacientes, ficha, odontograma, tratamentos, orçamentos, financeiro, documentos, recibos, configurações
* [x] Billing UI; checkout sem Stripe não derruba o app
* [x] Webhook sem/inválida assinatura → 400

---

# BLOQUEIOS PARA GO-LIVE

Não são bugs de código:

1. Domínio ainda não definido
2. Hosting ainda não definido
3. PostgreSQL de produção ainda não criado
4. Storage persistente de produção ainda não definido
5. Stripe Live ainda não configurado
6. Customer Portal Live ainda não configurado
7. Backups ainda não definidos
8. Monitoramento ainda não definido
9. Stripe Test Mode E2E pendente (variáveis Test ausentes)

---

# Estratégia de dados

| Ação | Produção | Desenvolvimento |
|------|----------|-----------------|
| Schema | `npx pnpm@9.15.9 db:migrate:deploy` | `npx pnpm@9.15.9 db:migrate` |
| Seed demo | **NUNCA** (recusado se `NODE_ENV=production`) | `npx pnpm@9.15.9 db:seed` |
| `prisma db push` | **NUNCA** | evitar |
| `/demo` | bloqueado | permitido |
| Contas `admin@odonto.demo` | não usar | somente seed local |
