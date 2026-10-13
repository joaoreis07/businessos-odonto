# PROMPT MESTRE (CURSOR) — Reconstrução total do BusinessOS Odonto

> Documento de trabalho **obrigatório**. Leia **inteiro** antes de tocar em qualquer arquivo. Ele define o que construir, em que ordem, com que qualidade e como provar que está pronto.

---

## PARTE 0 — REGRAS DE ENGAJAMENTO (valem para TODAS as etapas)

1. **Visual IDÊNTICO às imagens.** As 26 imagens em `docs/referencia/telas/` **não são referência: são a especificação**. Mesma estrutura, textos, ícones, cores, tamanhos, espaçamentos, estados vazios e modais. É proibido "interpretar", "modernizar", trocar componentes ou simplificar.
2. **A AGENDA TEM O VISUAL CONGELADO.** O visual atual da Agenda (grade, cards, sobreposição lado a lado, cabeçalhos, sidebar, toolbar, linha do horário, painel de detalhes) foi aprovado. **Não altere um pixel dele.** Na Agenda só se **adiciona funcionalidade** (Etapa 6), sem mudar a aparência do que já existe. Novos diálogos/popovers da agenda seguem o padrão visual das imagens.
3. **Nada de inventar.** Onde houver imagem, siga a imagem. Onde **não** houver (listas, relatórios, configurações, etc.), crie **no mesmo design system** (tokens, componentes, estados vazios) e marque no inventário como "sem referência — padrão derivado". Se algo for ambíguo, **pergunte antes**.
4. **Etapas com portão.** Trabalhe **uma etapa por vez**. Ao terminar cada etapa: testes passando, build passando, screenshots comparados, `docs/referencia/STATUS-TELAS.md` atualizado e **pare para validação**. Não avance sem aprovação.
5. **Nunca diga "pronto/idêntico" sem prova** (testes + screenshots lado a lado). Se algo não pôde ser verificado, diga claramente.
6. **Não quebre o que funciona.** Não altere Auth, middleware de segurança, multi-tenant, RBAC, Finance e Billing existentes sem necessidade explícita e sem testes de regressão. Preferir evoluir a reescrever.
7. **Um commit por subetapa**, mensagens claras (`feat(paciente): aba Orçamentos (S08)`), branch por etapa (`etapa-1-fundacao`). Nada de commits gigantes.
8. **Honestidade operacional.** Registre em `docs/BUGS.md` tudo que encontrar quebrado; não esconda erros com `any`, `// @ts-ignore`, `eslint-disable` ou `try/catch` vazio.

### Documentos-fonte (devem estar no repositório; leia todos)
- `docs/referencia/telas/tela_1.png … tela_26.png` — as 26 telas.
- `docs/referencia/agenda.html` — protótipo exato da Agenda.
- `docs/referencia/prompt-codex-agenda.md` e `prompt-codex-agenda-identica.md` — especificação da Agenda.
- `docs/referencia/prompt-codex-visual-completo.md` — especificação detalhada tela a tela (S01–S23).
- `docs/RELATORIO-COMPLETO-PROJETO.md` — relatório do estado atual do projeto.
- Este documento (visão de produto + etapas).

### Mapeamento `tela_N.png → tela` (deduzido pela ordem de envio; **confirme abrindo cada PNG** e corrija o inventário se divergir)
| Arquivo | Conteúdo |
|---|---|
| tela_1 | Home ("Olá …, Bom dia!" + cards Agenda/Pacientes/Financeiro) |
| tela_2 | Agenda — visão **Dia** (uma coluna por profissional) |
| tela_3 | Agenda — visão **Semana** (referência antiga, ver nota abaixo) |
| tela_4 | Agenda — popover de detalhes da consulta (Catarina Silva de Lima) |
| tela_5 | Agenda — popover **Configurações** (engrenagem) |
| tela_6 | Paciente — Visão Geral |
| tela_7 | Paciente — Visão Geral rolada (Notas Gerais) |
| tela_8 | Modal "Informações do paciente" (editar) |
| tela_9 | Paciente — Orçamentos (lista) |
| tela_10 | Modal "Orçamento" vazio |
| tela_11 | Modal "Orçamento" com item + "Aprovar" |
| tela_12 | Paciente — Financeiro (lista) |
| tela_13 | Financeiro — menu ⋮ (Excluir Lançamento / Cancelar Pagamento / Recibo / Parcelas) |
| tela_14 | Modal "Parcelas" |
| tela_15 | Modal "Confirmar Recebimento" |
| tela_16 | Modal "Editar Parcela" |
| tela_17 | Paciente — Fotos |
| tela_18 | Paciente — Plano e Ficha Clínica |
| tela_19 | Paciente — Fichas Especialidades |
| tela_20 | Modal "Nova Ficha de Especialidade" |
| tela_21 | Paciente — Odontograma |
| tela_22 | Paciente — Anamnese |
| tela_23 | Modal "Nova Anamnese" |
| tela_24 | Paciente — Documentos |
| tela_25 | Paciente — Recibos |
| tela_26 | Paciente — Agendamentos (histórico) |

> **Nota sobre tela_3:** a referência antiga mostrava cada dia dividido entre profissionais. **Nós NÃO queremos isso.** A visão Semana do produto é a do protótipo (**um dia → um profissional**). A tela_3 serve só para o cromo (toolbar, sidebar, cores gerais).
> **Aba Exames:** não há imagem; derive do padrão de Fotos/Recibos (Etapa 5).

---

## PARTE 1 — O PRODUTO (visão de dono)

**BusinessOS Odonto** é um SaaS multi-tenant de gestão de clínicas odontológicas. Deve cobrir o ciclo completo do paciente e da clínica:

```
Captação → Agendamento → Confirmação → Atendimento clínico → Orçamento → Aprovação/Contrato
→ Execução do tratamento → Cobrança/Recebimento → Recibo/NFSe → Retorno/Relacionamento → Indicadores
```

Perfis de uso: **Dono/Sócio**, **Gerente**, **Dentista**, **Recepção/Auxiliar**, **Financeiro**, **Auxiliar Técnico** (perfil do usuário das imagens), **Paciente** (portal).

Princípios: **rápido** (poucos cliques na recepção), **seguro** (dados de saúde = dados sensíveis, LGPD), **auditável** (quem fez o quê e quando), **confiável** (sem dupla marcação, sem perda de dinheiro, sem edição silenciosa de prontuário), **identificável** (visual consistente com as imagens).

---

## PARTE 2 — FUNDAÇÃO TÉCNICA E QUALIDADE (evita dores futuras)

### 2.1 Stack e convenções
Next.js 15 (App Router), React 19, TypeScript **strict**, Prisma + PostgreSQL, Auth.js, Tailwind, shadcn/ui (customizado), pnpm. Zod em todas as fronteiras (forms, server actions, APIs). TanStack Query/Server Actions conforme o padrão já existente. Datas com `date-fns`/`Temporal`-like utilitário único. Ícones **lucide-react**.
- Domínio e rotas em **pt-BR** (`/pacientes/[id]/orcamentos`), código em inglês técnico, textos de UI centralizados (`messages/pt-BR.ts`).
- Estrutura por **módulos de domínio**: `src/modules/{agenda,pacientes,orcamentos,financeiro,clinico,documentos,comunicacao,estoque,relatorios,admin}/{ui,server,schema,tests}`.
- **Não** classes CSS globais genéricas. Tailwind + CSS Modules por componente.
- Windows + Dropbox: o `EBUSY` no build vem do Dropbox. **Mover o repositório para fora do Dropbox** (ou excluir `.next`, `node_modules`, `.turbo` da sincronização).

### 2.2 Regras de dados (críticas)
- **Dinheiro:** `Decimal`/inteiro em **centavos**, nunca `float`. Formatação `R$ 1.234,56` num único helper.
- **Fuso e datas:** guardar em UTC; exibir em **America/Sao_Paulo**; agendamento = `startsAt/endsAt` + `timezone` da unidade; testes de virada de dia/horário de verão.
- **Multi-tenant:** `tenantId` em **toda** tabela de negócio; toda consulta filtrada; guardas centralizadas (middleware/Prisma extension ou RLS no Postgres). Testes que provam que o tenant A **não enxerga** o tenant B.
- **RBAC:** permissões granulares verificadas **no servidor** (server actions/rotas), nunca só na UI.
- **Soft delete + auditoria:** exclusões lógicas; `AuditLog` (quem, quando, o quê, antes/depois, IP) para paciente, agendamento, orçamento, financeiro, prontuário, documentos.
- **Prontuário imutável:** registros clínicos não são editados silenciosamente; edição gera **nova versão** com histórico e justificativa; assinatura do paciente/profissional vinculada à versão.
- **Concorrência:** controle otimista (`version`) em agendamento, orçamento e parcelas; **sem dupla marcação** (verificar conflito no servidor dentro de transação; considerar `EXCLUDE USING gist` no Postgres por profissional/sala).
- **Idempotência** em pagamentos/baixas e webhooks (chave idempotente).
- **Arquivos** (fotos, exames, documentos): storage S3-compatível, URLs assinadas, limite de tamanho/tipo, varredura de malware, miniaturas, nomes sanitizados.
- **PII/LGPD:** CPF/RG/telefone com máscara na UI; criptografia em repouso para campos sensíveis; consentimento registrado; exportação e anonimização do paciente; logs sem dados sensíveis.
- **Paginação, índices e N+1:** toda lista paginada no servidor; índices por `(tenantId, …)`; sem `findMany` sem limite.
- **Migrações seguras** (expand/contract), **seed** determinístico (inclusive demonstração), variáveis de ambiente validadas (zod) no boot.

### 2.3 Estados de UI (obrigatórios em TODA tela)
**Carregando** (skeleton), **vazio** (ilustração + título + descrição + ação, como nas imagens), **erro** (mensagem + tentar de novo), **sem permissão**, **offline/lento**. Modais: foco preso, **ESC** fecha, clique fora (quando seguro), confirmação ao descartar alterações. Formulários: validação inline, máscara (CPF, telefone, CEP, moeda, data), mensagens em pt-BR, `Enter` envia quando fizer sentido.

### 2.4 Acessibilidade e responsividade
Teclado completo, `aria-*` corretos, contraste AA, foco visível. Desktop-first (as imagens são 1917 px), **responsivo** até tablet (a recepção usa tablet); mobile para consulta rápida (agenda do dia, ficha, WhatsApp).

### 2.5 Observabilidade e segurança
Logs estruturados, rastreio de erro (Sentry ou equivalente), métricas, `healthcheck`. Rate limit, CSRF, CSP, cookies seguros, 2FA opcional, bloqueio por tentativas, sessões revogáveis, headers de segurança, validação de upload.

### 2.6 Testes
- **Unitários (Vitest):** regras puras (layout da agenda, juros/multa, parcelamento, comissões, conflitos de horário).
- **Integração:** server actions com banco de teste; **isolamento de tenant**; RBAC.
- **E2E (Playwright):** fluxos críticos (agendar → atender → orçar → aprovar → cobrar → receber → recibo).
- **Regressão visual:** screenshots **1917×1030** de cada tela vs. as imagens (pixelmatch/odiff). Se o Chromium não abrir: `npx playwright install chromium`, `PLAYWRIGHT_BROWSERS_PATH` fora do Dropbox, ou `channel:'chrome'/'msedge'`.
- CI: `typecheck + lint + test + build` obrigatórios antes de merge.

---

## PARTE 3 — DESIGN SYSTEM EXTRAÍDO DAS 26 IMAGENS

> Amostre as cores **reais dos pixels** das imagens (script Pillow/sharp) e grave em `tokens`. Valores abaixo são aproximados e servem de ponto de partida. Px medidos em capturas de 1917 px (zoom 100 %).

### 3.1 Cores
| Token | Valor | Uso |
|---|---|---|
| `primary` | **#F26A21** (laranja) | Novo, Hoje, abas ativas, links de ação, radios/checkbox marcados, Salvar/Criar/Ok |
| `primary-hover` | #E05A12 | hover |
| `primary-tint` | #FDE9DD | ícones da home, semana selecionada, "Câmera Intraoral" |
| `header` | #1F242C | barra superior (telas de paciente/home) |
| `header-search` | #1A1512 | busca do header |
| `success` / `success-dark` | #1FA24A / #137A3A | badge "Ativo" / barra "Financeiro OK" |
| `info-blue` / `info-blue-dark` | #129BE5 / #1976D2 | botão vertical "Adicionar" / "Aprovar" |
| `danger` | #D32F2F (vídeo #E5484D) | pílula de contrato, lixeira, ícone vídeo |
| `table-dark` | #22262E | cabeçalho Financeiro / Próximas Parcelas |
| `step-blue` | #1AAEF5 | bolinhas 1-2-3-4 |
| `warn-chip` | #F9C100 | chip "Em aberto" |
| `bg-page` / `bg-home` | #F6F6F4 / #EFEFEF | fundos |
| Cores por profissional (Agenda) | azul `#0066FF`, verde `#16a34a`, âmbar `#d99a00`, rosa `#db2777`, violeta `#7c3aed` (4 tons cada) | **não mudar** |

> **Agenda:** mantém cromo azul/navy já aprovado (header navy `#0b1a33`, "BUSINESSOS ODONTO"). As telas de paciente/home seguem o cromo laranja/chumbo das imagens. Documente essa convivência em `docs/DESIGN.md` e **pergunte ao dono** se deseja unificar depois (não unifique por conta própria).

### 3.2 Tipografia, formas, elevação
**Roboto** (400/500/700). Títulos 700 (28–34 px nas páginas; 20–24 px em cards). Rótulos de tabela de informação em 700; valores em cinza. Raios: card 14, botão 8–10, modal 12, chip 6–999, avatar 100 %. Sombras quase imperceptíveis; sem gradientes (exceto acordeões da aba Plano e Ficha).

### 3.3 Componentes base (criar em `src/ui/` e usar em tudo)
`Button` (primário laranja, contorno, ghost, ícone quadrado 40×40, desabilitado), `IconButton`, `Input` (**outlined**, 45 px, raio 6) e `MaterialField` (**linha inferior** com rótulo flutuante — usado nos modais de Orçamento/Parcelas), `Select`, `DateField` (ícone calendário), `MoneyField`, `Textarea`, `Radio`/`Checkbox` (laranja; os da agenda coloridos), `SegmentedControl` (Cadastro|Contato|Complemento), `Tabs` (abas do paciente com sublinhado laranja), `Badge/Chip` (Ativo, Aprovado, Em aberto, "45 anos", "Arcada Superior"), `Avatar` (iniciais), `Card`, `DataTable` (cabeçalho cinza/escuro, linhas zebradas, paginação "Anterior | Página 1 de 1 | 8 linhas | Próxima"), `Modal` (sobre overlay ≈60 %), `Popover`, `Menu` (⋮), `Tooltip` (preto), `EmptyState` (ilustração + título + texto + ação), `Accordion` (gradiente cinza), `Stepper` (1-2-3-4), `Toast`, `Skeleton`, `ConfirmDialog`.
Ilustrações de estado vazio: **SVGs próprios** (traço laranja, preenchimento laranja claro, círculo cinza, carinha dormindo "z z") para: calendário, sino, prancheta/lupa, orçamento "R$", foto, fichas com dente, recibo "R$", nota, documento, exame.

### 3.3.1 Shell global
Header 64 px (hambúrguer, "← Voltar para Agenda" nas telas de paciente, busca central, ícones **vídeo (vermelho) / fone / chat / sino**, usuário). Menu hambúrguer abre **navegação lateral** com todos os módulos (Agenda, Pacientes, Financeiro, Orçamentos, Estoque, Relatórios, Comunicação, Configurações). Busca global: pacientes (nome/CPF/telefone/prontuário), funções do sistema, atalhos de teclado (`Ctrl+K`).
Ícones do header (assumir e confirmar): vídeo = **teleatendimento/sala de vídeo**; fone = **suporte/ajuda**; chat = **mensagens (internas/WhatsApp)**; sino = **notificações**. Ícones do cabeçalho do paciente (assumir e confirmar): lixeira = excluir paciente (soft delete, permissão); círculo cortado = inativar/bloquear; impressora = imprimir ficha; monitor = **Modo Tela do Paciente** (espelho para mostrar odontograma/orçamento); globo = **Portal do paciente/link público**; corrente = **vincular familiares/mesclar duplicados**.

---

## PARTE 4 — MODELO DE DOMÍNIO (Prisma) — entidades mínimas

> Revise o schema existente: **não recrie o que já existe**; estenda. Todas com `tenantId`, `createdAt/updatedAt`, `deletedAt`, `createdById`.

- **Organização:** `Tenant`, `Unit` (filial/clínica), `Room` (cadeira/sala), `User`, `Role`, `Permission`, `Membership`, `Session`, `AuditLog`, `Setting` (por tenant/unidade/usuário).
- **Profissionais:** `Professional` (CRO, especialidades, **cor**, comissão), `ProfessionalSchedule` (dia da semana, início/fim, almoço, unidade), `ScheduleException` (férias, folgas), `Specialty`.
- **Pacientes:** `Patient` (nome, apelido, nascimento, gênero, CPF, RG, estado civil, escolaridade, como conheceu, plano, nº plano, status Ativo/Inativo, observações, nota geral), `PatientContact` (telefones, WhatsApp, e-mail, endereço), `Guardian/Responsible` (responsável financeiro/legal), `FamilyLink`, `PatientTag`/`Marker`, `PatientConsent` (LGPD), `PatientNote` (Notas Gerais).
- **Agenda:** `Appointment` (paciente, profissional, sala, início/fim, status, categoria, observação, origem, criado por/em), `AppointmentProcedure`, `AppointmentStatusHistory`, `AppointmentCategory`, `WaitingListEntry`, `TimeBlock` (bloqueio/almoço/reunião), `ReturnAlert` (retorno), `Reminder`, `RecurrenceRule`.
- **Catálogo:** `Procedure` (código interno/TUSS, nome, especialidade, duração padrão, materiais), `PriceTable` (Particular, convênios, campanhas), `PriceTableItem`, `InsurancePlan`.
- **Orçamento/Plano:** `Budget` (status Rascunho/Aberto/Aprovado/Reprovado/Expirado, validade, tabela, desconto, forma de pagamento, criado por, **contrato**), `BudgetItem` (procedimento, dente/região/face/arcada, dentista, valor unitário, quantidade, desconto, status), `TreatmentPlan` (aprovado, etapas/sessões, profissional, valor total, status Em aberto/Em andamento/Concluído), `TreatmentPlanItem`, `Opportunity` (funil de vendas, "Agrupar Oportunidades").
- **Clínico:** `ToothRecord` (dente, face, condição: a realizar/executado/existente, procedimento, data, profissional), `Odontogram` (dentição permanente/decídua/mista), `PerioChart` (periograma), `ClinicalEvolution` (ficha clínica: data, dente, procedimento, profissional, detalhes próx. consulta, observação, **assinatura do paciente**), `AnamnesisTemplate`/`AnamnesisAnswer` (preenchida por paciente ou profissional; **alertas de saúde**), `SpecialtyFormTemplate`/`SpecialtyForm` (endodontia, ortodontia, implantodontia, periodontia, pediatria etc.), `Prescription`, `MedicalCertificate` (atestado), `ConsentTerm`.
- **Documentos/Mídia:** `DocumentTemplate` (variáveis `{{paciente.nome}}`), `Document` (gerado, assinatura eletrônica, status), `FileAsset`, `PhotoFolder`, `Photo`, `Exam` (tipo, data, solicitante, arquivo, laudo), `ExamRequest`.
- **Financeiro:** `FinancialEntry` (**Lançamento**: tipo, descrição, contrato, valor a pagar, pago, saldo, forma, nº parcelas, data), `Installment` (parcela: vencimento, **pagamento**, **recebimento**, status A Vencer/Recebido/Atrasado/Cancelado, forma, nosso número, sacado, valor, obs, recibo/NFSe), `Payment`, `PaymentMethod` (Boleto, Cartão de Crédito/Débito, Cheque, Dinheiro, Pix, Transferência, Múltiplas), `Receipt`, `Invoice/NFSe`, `PatientCredit` (crédito do paciente), `Contract`, `CashRegister`/`CashMovement`, `Payable` (contas a pagar), `Supplier`, `Category/CostCenter`, `BankAccount`, `Reconciliation`, `Commission`, `Payout` (repasse).
- **Comunicação:** `MessageTemplate`, `Message` (WhatsApp/SMS/e-mail), `Automation` (regras), `Notification`, `Campaign`.
- **Estoque/Laboratório:** `StockItem`, `StockMovement`, `StockBatch`, `PurchaseOrder`, `Laboratory`, `LabOrder` (OS protética).
- **Convênios (opcional/fase final):** `TissGuide`, `Glosa`.
- **SaaS:** `Plan`, `Subscription`, `Invoice` do SaaS (**Billing existente — não alterar**).

---

## PARTE 5 — ESTUDO FUNCIONAL: o software odontológico completo (checklist de funcionalidades)

> Marque cada item no `docs/FUNCIONALIDADES.md` como: ✅ feito · 🟡 parcial · ⬜ pendente · 🚫 fora de escopo. **Todos os itens abaixo devem existir ao final**, nas etapas indicadas.

### M1. Home e navegação (Etapa 1)
Saudação por horário (Bom dia/Boa tarde/Boa noite), cards Agenda/Pacientes/Financeiro; atalhos configuráveis; resumo do dia (consultas, aniversariantes, retornos, contas vencendo) em **widgets opcionais** abaixo, sem alterar a home da imagem; busca global; menu lateral; notificações.

### M2. Pacientes (Etapa 2)
Lista com busca (nome, CPF, telefone, prontuário), filtros (ativo/inativo, profissional, tag, aniversário, inadimplente, sem retorno), ordenação, paginação; **cadastro rápido** (nome + telefone) e completo; foto do paciente; **detecção de duplicados** (CPF/nome+nascimento) e **mesclagem**; responsável legal/financeiro (menores); familiares vinculados; tags/marcadores; origem ("Como conheceu?"); consentimento LGPD; importação CSV (migração de outros sistemas, ex.: Clinicorp); exportação; histórico de alterações; aniversariantes; inativar/reativar/excluir (soft); ficha imprimível.
**Cabeçalho:** avatar com iniciais, nome em maiúsculas, telefone + atalho WhatsApp, badge Ativo, 6 ícones de ação, 12 abas.
**Visão Geral:** cartões Informações do paciente (Cadastro/Contato/Complemento), Próximo agendamento, Alerta de retorno, Anamnese, Orçamentos em aberto, Notas Gerais. **Alertas de saúde** (alergia, gestante, anticoagulante, diabetes etc.) aparecem em destaque na ficha **e no card/painel da agenda**.

### M3. Agenda — funcionalidades (Etapa 6; visual congelado)
- **Criar** (clique em horário vazio com tooltip "Clique para criar um agendamento"; botão Novo ▾: Agendamento, Bloqueio, Lista de espera, Encaixe), **editar**, **remarcar** (arrastar e soltar entre horários/dias/profissionais), **redimensionar** duração (arrastar a borda inferior), **copiar/duplicar**, **cancelar/desmarcar** (motivo), **excluir** (soft), **desfazer**.
- **Validação de conflito** em tempo real (profissional e sala), com aviso e permissão de **encaixe** (sobreposição consciente) para quem tiver permissão — alimenta a regra visual de sobreposição lado a lado já existente.
- **Status** com ciclo e cores/bolinhas: Agendado → Confirmado → Chegou/Em espera → Em atendimento → Atendido; + Faltou, Cancelado, Remarcado, Desmarcado, Excluído. Histórico de mudanças. Atalho "Chegou" na recepção; **sala de espera** (fila de chegada).
- **Procedimentos no agendamento** (múltiplos, duração calculada pela soma, sugestão por tipo), **categoria/marcador** colorido, observação, **alertas de saúde** do paciente, financeiro (OK/pendente) no painel.
- **Paciente novo no agendamento** (cadastro rápido inline).
- **Recorrência** (semanal/mensal — ex.: ortodontia) e **retornos** (criar Alerta de Retorno a partir do agendamento).
- **Lista de espera** (encaixar quando abrir vaga, notificar por WhatsApp) — "Mostrar lista de espera".
- **Desmarcações** (histórico visível/ocultável) — "Mostrar desmarcações".
- **Horário de almoço/bloqueios** por profissional e unidade, **escalas** e **exceções** (férias/feriados), cálculo de horários livres — "Mostrar horário de almoço".
- **Configurações da agenda** (popover da engrenagem, 9 opções + Configurar categorias + Imprimir agenda) **com persistência por usuário** e efeito real: sábado/domingo, cor de fundo do profissional, reduzir brilho de eventos passados, visualização detalhada na semana, modo conforto.
- **Visão Dia** (colunas por profissional marcado) e **visão Semana** (um dia → um profissional) e, opcionalmente, **Mês**; navegação anterior/próximo/Hoje; seletor de profissionais; calendário lateral.
- **Imprimir agenda** (dia/semana, por profissional), **exportar**.
- **Confirmação automática** (WhatsApp/SMS/e-mail, ex.: 24 h antes, com link "Confirmar/Remarcar"), **lembretes**, **pós-atendimento** (agradecimento/NPS).
- **Link de agendamento online** (portal) com horários livres por profissional/procedimento.
- **Alertas de retorno** na sidebar (lista, busca, marcar contatado/agendado), **aniversariantes**.
- **Tempo real** (SSE/WebSocket ou polling) para vários usuários na recepção; bloqueio otimista.
- **Permissões:** dentista vê só a própria agenda (configurável), recepção vê todas; ações sensíveis (excluir, encaixe) com permissão e auditoria.

### M4. Orçamentos e Planos de tratamento (Etapa 3)
Lista (STATUS, DATA, TRATAMENTO, RESPONSÁVEL, CONTRATO, VALOR); **Novo Orçamento** (modal Material): tratamento, criado por, observações, **tabela de preços** (Particular, convênios, campanhas), procedimentos buscáveis por **código/nome** ("0960 - Rest. Resina Fotopolimerizável…"), dente/região/face/**arcada** com **seleção no odontograma**, dentição (permanente/decídua), dentista por item, valor unitário editável (com permissão), desconto por item/total, painel lateral com itens e **Total Particular**, **forma de pagamento**, **Aprovar** (total ou **parcial**: marcar itens), reprovar, expirar (validade), **duplicar**, **agrupar oportunidades**, versões e histórico, **visualizar/imprimir/enviar** (PDF, WhatsApp, e-mail), **contrato** gerado (modelo com variáveis) e **assinatura eletrônica**, geração automática de **Lançamento financeiro** e **Plano de tratamento** ao aprovar, **link público** do orçamento para o paciente aprovar. Funil: orçamentos em aberto > X dias entram em **alertas** e campanhas de recuperação.

### M5. Financeiro do paciente e da clínica (Etapa 4)
**Aba Financeiro do paciente:** ações Crédito do Paciente, Adicionar Mensalidades, Adicionar Lançamento; tabela (Lançamento, Hora, Descrição, Contrato, Valor a Pagar, Valor Pago, Saldo, Forma Pagto., Parcelas, Pagamento, Status 1-2-3-4); **Saldo a pagar**; menu ⋮ (Excluir Lançamento, Cancelar Pagamento, Recibo, Parcelas).
- **Status 1-2-3-4 (assumir e confirmar):** 1 Lançado · 2 Contrato/Aprovado · 3 Pago (n/m parcelas) · 4 Recebido/compensado (n/m).
- **Parcelas** (modal): editar, desconto, forma de pagamento, nº de parcelas, sacado, nosso número, vencimento, valor; **Confirmar Recebimento** (data, com/sem recibo); desfazer; renegociar; antecipar; juros e multa por atraso configuráveis; **boleto** (geração/registro via PSP), **Pix** (QR/copia e cola), **cartão** (link/maquininha), cheque (com data/compensação), dinheiro, transferência, **múltiplas** formas no mesmo pagamento; **mensalidades** recorrentes (ortodontia) e **crédito do paciente** (usar saldo).
- **Recibos** (numeração, PDF, envio) e **NFSe** (integração com emissor municipal/provedor).
- **Cobrança:** régua automática (lembrete antes/depois do vencimento), lista de inadimplentes, contato por WhatsApp, acordo/renegociação.
- **Financeiro da clínica (módulo geral):** **caixa** (abertura/fechamento, sangria/suprimento), **contas a receber**, **contas a pagar** (fornecedores, recorrentes, anexos), **fluxo de caixa**, **DRE**, **conciliação bancária** (OFX), **centros de custo/categorias**, **comissões e repasse** por profissional (regras por procedimento/percentual/tabela, descontos de taxa de cartão/laboratório), **taxas de cartão**, **metas** e **projeções**.
- Cálculos em centavos, arredondamento definido e testado; **estornos** com auditoria; permissões separadas (ver, lançar, baixar, estornar, excluir).

### M6. Prontuário e módulos clínicos (Etapa 5)
- **Odontograma** (permanente/decídua/mista; vistas vestibular/oclusal/palatina e lingual/oclusal/vestibular; numeração FDI; legenda A realizar vermelho / Executado verde / Existente azul; marcar por dente/face/arcada; ferramentas: cárie, restauração, endodontia, coroa, implante, ausência, extração, lesão, mobilidade etc.; **histórico por data**; expandir/tela cheia; imprimir; painel **Procedimentos** com "Adicionar procedimento" e menu ⋮; integração com orçamento: ao executar, o procedimento muda de "a realizar" para "executado" e vira registro na ficha clínica).
- **Plano e Ficha Clínica:** Planos de Tratamento Aprovados (acordeão com data, profissional, valor total, status); **Ficha Clínica** (Ações, Data, Dente, Procedimentos Executados, Profissional, Detalhes Próx. Consulta, Obs, Assinatura Paciente), filtro "Listar Procedimentos", Imprimir, Novo; **evolução clínica** textual com **ditado por voz** ("Digite ou fale suas anotações"); **assinatura do paciente** (tablet/QR); versionamento e imutabilidade.
- **Anamnese:** tipos Nova/Última preenchida; responsável **Paciente** (link/QR/tablet, assinatura eletrônica) ou **Profissional**; modelos configuráveis (adulto, infantil, ortodontia etc.); **alertas** automáticos de saúde; histórico de versões; reenvio/atualização periódica.
- **Fichas Especialidades:** pastas por tipo ("Todas as Fichas"), **Nova Ficha** a partir de modelo (select) + descrição; editor de modelos; preenchimento, impressão e assinatura.
- **Periograma, ortodontia** (fotos/medidas/planejamento), **implantodontia** (rastreio de implantes), **prescrições** e **atestados** (modelos, assinatura, impressão), **receituário** com medicamentos favoritos, **termos de consentimento**.
- **Fotos:** pastas ("Nova Pasta", "Todas as Fotos e Pastas"), upload múltiplo, **Câmera Intraoral** (captura via webcam/dispositivo), visualizador com zoom/rotação/anotações, **comparativo antes/depois**, vínculo a dente/procedimento/consulta.
- **Exames:** pedidos de exame, upload (radiografia, tomografia, laudo PDF), visualizador de imagem (e DICOM básico se viável), vínculo a dente, compartilhamento seguro com o paciente.
- **Documentos:** Adicionar Arquivo / Adicionar Documento; tabela (Opções, Data, Nome, Obs, Assinatura) com busca/paginação; **modelos com variáveis**, geração PDF, **assinatura eletrônica** (paciente e profissional), status (pendente/assinado), reenvio, trilha de auditoria.
- **Recibos** (aba): lista de recibos do paciente, reemissão, cancelamento.
- **Agendamentos** (aba): histórico paginado (Data, Horário, Status, Profissional, Procedimentos, Observação, Marcador/Categoria), exportar e imprimir.

### M7. Comunicação e relacionamento (Etapa 7)
Integração **WhatsApp** (API oficial/provedor): conversas por paciente, modelos aprovados, envio de orçamento/recibo/documento, confirmação de consulta, respostas automáticas; SMS e e-mail; **automações** (confirmação 24h, lembrete 2h, pós-atendimento, aniversário, retorno, cobrança, reativação); **campanhas** segmentadas; **NPS/avaliações**; chat interno entre usuários; central de **notificações** (sino) com preferências; **teleatendimento** (sala de vídeo) vinculado à consulta; histórico de contatos por paciente.

### M8. Estoque, laboratório e compras (Etapa 8)
Cadastro de materiais (categoria, unidade, mínimo), entradas/saídas, **lotes e validade**, **baixa automática por procedimento** (ficha técnica), inventário, alertas de estoque mínimo/vencimento, fornecedores, **pedidos de compra**, custos por procedimento (margem), **laboratório de prótese** (ordem de serviço, envio/retorno, prazo, custo, rastreio, vínculo ao paciente/dente).

### M9. Relatórios e indicadores (Etapa 8)
Painel (BI): faturamento, produção por profissional/procedimento, ticket médio, **taxa de conversão de orçamentos**, ocupação de cadeira, **faltas (no-show)**, cancelamentos, novos pacientes, **origem dos pacientes**, retornos realizados, inadimplência, aging de recebíveis, comissões, metas (previsto × realizado), retenção, procedimentos mais realizados; filtros por período/unidade/profissional; **exportar CSV/PDF/Excel**; relatórios agendados por e-mail; **auditoria de acesso ao prontuário**.

### M10. Convênios e TISS (Etapa 8 — opcional/fase final)
Tabelas de convênio, TUSS, guias, lote de faturamento, retorno/glosa, conciliação. **Só implemente após aprovação do dono** (escopo grande).

### M11. Administração, segurança e SaaS (Etapa 9)
Clínica/unidades/salas; **profissionais** (CRO, especialidades, cor, escala, comissão); usuários, **perfis e permissões granulares** (Dono, Gerente, Dentista, Recepção, Financeiro, Auxiliar Técnico, personalizados); tabelas de preços e procedimentos (importar/exportar); categorias e marcadores da agenda; **modelos** (anamnese, fichas, documentos, contratos, mensagens); integrações (WhatsApp, pagamento, NFSe, e-mail); **auditoria**; **LGPD** (consentimentos, solicitação do titular, exportação/anonimização, retenção); 2FA; sessões; backup/restauração e **exportação completa dos dados**; **onboarding guiado** (assistente de configuração); **importação** de dados de outros sistemas; webhooks/API pública (tokens, escopos); Billing SaaS existente (planos, trial, limites) — **não alterar sem pedido**.

### M12. Portal do paciente / agendamento online (Etapa 9)
Link público da clínica: agendar/remarcar/cancelar, ver orçamentos e aprovar, ver/pagar parcelas, assinar documentos/anamnese, receber documentos e exames; login por link mágico/código; tudo auditado; layout leve com a identidade da clínica.

---

## PARTE 6 — ETAPAS DE EXECUÇÃO (portões)

> Em cada etapa: **(a)** liste o que será feito; **(b)** implemente; **(c)** rode `typecheck + lint + test + build`; **(d)** gere screenshots 1917×1030 vs. imagens; **(e)** atualize `STATUS-TELAS.md` e `FUNCIONALIDADES.md`; **(f)** entregue relatório curto e **PARE**.

### ETAPA 0 — Diagnóstico e congelamento (o site está "todo bugado")
1. **Mover o repo para fora do Dropbox**; confirmar que `pnpm install`, `pnpm dev`, `pnpm build` rodam sem `EBUSY`.
2. **Auditoria completa**: `tsc --noEmit`, lint, build, testes; **rastrear todas as rotas** (crawler Playwright) registrando: erros 4xx/5xx, erros de console, **hydration mismatch**, imports quebrados, links mortos, páginas em branco, estados sem loading/erro/vazio, **classes CSS colidindo**, estilos globais conflitantes, componentes duplicados, dados fictícios espalhados.
3. Criar `docs/BUGS.md` (id, tela, passos, esperado, atual, severidade, status) e classificar. **Corrigir primeiro** os bloqueantes (crash, rota quebrada, build quebrado).
4. **Congelar a Agenda**: criar teste de regressão visual da agenda (screenshot de referência do estado atual: semana, sidebar fechada/aberta, painel aberto, visão Dia) para garantir que nada mude por acidente.
5. Criar `.cursor/rules/` com regras permanentes: (i) "visual idêntico às imagens; agenda congelada"; (ii) "sem classes globais genéricas"; (iii) "dinheiro em centavos, datas em UTC"; (iv) "tenantId em toda query + RBAC no servidor"; (v) "toda tela com loading/vazio/erro"; (vi) "sem any/ts-ignore"; (vii) "pt-BR".
6. Preencher `docs/referencia/INVENTARIO.md` com o **mapeamento tela_N → S##** (tabela da Parte 0, corrigida pela conferência real).
7. **Saída:** relatório de saúde do projeto + plano ajustado. **Pare.**

### ETAPA 1 — Fundação visual e shell
Tokens (cores amostradas), Roboto, **UI kit** completo (Parte 3.3), ilustrações de vazio, **Header global 64 px**, menu lateral, busca global (`Ctrl+K`), **Home (tela_1)**, layout de página de paciente (header + abas) com rotas vazias. **Páginas de demonstração** (Storybook ou `/demonstracao/ui`) com todos os componentes. **Critério:** Home e shell idênticos a tela_1; componentes aprovados.

### ETAPA 2 — Pacientes
Lista/busca/filtros; cadastro rápido e completo; **cabeçalho do paciente** e as 12 abas (rotas); **Visão Geral** (tela_6, tela_7) com todos os cartões e estados vazios; **modal Informações do paciente** (tela_8, 3 abas); duplicados/mesclagem; tags; responsáveis; LGPD; histórico; importação CSV. **Critério:** tela_6, 7, 8 idênticas; CRUD com permissões e auditoria; testes de isolamento de tenant.

### ETAPA 3 — Orçamentos e planos
Lista (tela_9); modal Orçamento Material (tela_10, 11) com seleção no odontograma, tabelas de preço, painel lateral, **Aprovar**; contrato; envio; geração de lançamento e plano de tratamento; versões; funil/oportunidades. **Critério:** fluxo orçar → aprovar → gera financeiro e plano, com testes.

### ETAPA 4 — Financeiro
Aba Financeiro (tela_12, 13); modais Parcelas, Confirmar Recebimento, Editar Parcela (tela_14, 15, 16); recibos (tela_25); boleto/Pix/cartão (sandbox), mensalidades, crédito do paciente, cobrança; **módulo Financeiro da clínica** (caixa, contas a pagar/receber, fluxo, DRE, comissões). **Critério:** testes de cálculo (juros, multa, desconto, arredondamento), idempotência de baixas, estornos auditados.

### ETAPA 5 — Clínico
Odontograma (tela_21) completo; Plano e Ficha Clínica (tela_18); Anamnese + modal (tela_22, 23); Fichas Especialidades + modal (tela_19, 20); Fotos (tela_17) com câmera intraoral; **Exames** (sem imagem — padrão derivado); Documentos (tela_24); Agendamentos do paciente (tela_26); prescrições/atestados; assinatura eletrônica; versionamento e imutabilidade. **Critério:** telas idênticas; prontuário auditável e sem edição silenciosa.

### ETAPA 6 — Agenda: funcionalidades (visual congelado)
Tudo do **M3**. A cada entrega rodar o teste de regressão visual da Etapa 0 (**nada pode mudar** no que já existe). Popover Configurações (tela_5) com persistência, tooltip preto, **visão Dia** (tela_2), drag-and-drop, conflitos, recorrência, lista de espera, bloqueios, confirmações, impressão. **Critério:** conflitos e encaixes testados; regressão visual da agenda sem diferenças.

### ETAPA 7 — Comunicação e automações
M7 completo. **Critério:** envio/recebimento em sandbox, filas com retry, opt-out, auditoria de mensagens.

### ETAPA 8 — Estoque, laboratório, relatórios (e TISS se aprovado)
M8, M9 (e M10). **Critério:** relatórios batem com os dados (testes com fixtures), exportações corretas.

### ETAPA 9 — Administração, segurança, portal do paciente e SaaS
M11 e M12; onboarding; importação; API/webhooks; LGPD completo; backup/exportação. **Critério:** checklist de segurança (OWASP) e LGPD aprovado.

### ETAPA 10 — Endurecimento e entrega
E2E completo dos fluxos críticos; performance (Lighthouse, queries lentas), acessibilidade, revisão de segurança, observabilidade, documentação (`README`, `docs/ARQUITETURA.md`, `docs/OPERACAO.md`), seed de demonstração, plano de deploy e rollback. **Critério:** `STATUS-TELAS.md` com todas as 26 telas **idênticas** (ou divergência justificada e aprovada).

---

## PARTE 7 — DEFINIÇÃO DE PRONTO (por tela e por etapa)

**Por tela:** (1) idêntica à imagem (screenshot vs. referência, diferença só em dados); (2) estados loading/vazio/erro/sem permissão; (3) funcionalidades do item correspondente da Parte 5; (4) teclado e foco; (5) permissões no servidor; (6) auditoria quando aplicável; (7) testes (unit/integração/E2E) passando; (8) sem erros no console; (9) responsiva até tablet; (10) documentada no inventário.
**Por etapa:** CI verde, relatório de divergências (item · esperado · atual · corrigido), `STATUS-TELAS.md` e `FUNCIONALIDADES.md` atualizados, demonstração gravada/screenshots, **aprovação do dono**.

## PARTE 8 — PROIBIDO
Reescrever do zero o que funciona sem necessidade · alterar o visual da Agenda · usar `float` para dinheiro · query sem `tenantId` · checagem de permissão só no front · editar prontuário sem versionamento · deixar tela sem estado vazio/erro · usar o visual padrão do shadcn sem customizar · trocar textos/ícones/cores das imagens · declarar "idêntico" sem prova · avançar de etapa sem aprovação · tocar em Finance/Billing do SaaS sem pedido explícito.

## PARTE 9 — PERGUNTAS QUE VOCÊ DEVE FAZER AO DONO ANTES DE CODAR (responda em `docs/DECISOES.md`)
1. Convivência de cromos (agenda azul/navy × paciente laranja): manter assim ou unificar?
2. Significado exato dos 4 ícones do header e dos 6 ícones do cabeçalho do paciente (assumi os da Parte 3.3.1).
3. Significado dos passos 1-2-3-4 do Financeiro (assumi os da M5).
4. Provedores: WhatsApp, boleto/Pix/cartão, NFSe, e-mail, storage, assinatura eletrônica.
5. Convênios/TISS entram no escopo agora ou depois?
6. Quantas unidades/clínicas por tenant e se haverá franquia/rede.
7. Prazo e política de retenção de prontuário/documentos (validar com jurídico/CFO/LGPD).
8. Quais relatórios são prioridade para o dono.
9. Migração de dados (de qual sistema, formato, volume).
10. Ambiente de deploy (Vercel/VPS/Docker), banco gerenciado, backups.

## ENTREGA FINAL DE CADA ETAPA
Resumo do que foi feito · arquivos alterados · como rodar · resultado dos testes · tabela de divergências · screenshots · pendências · **pergunta de aprovação para a próxima etapa**.
