# Mapa técnico — reconstrução visual do prontuário

Auditoria somente de leitura em 21/10/2026. Nenhum componente, estilo, teste, schema ou dado foi alterado para produzir este arquivo.

A especificação oficial continua sendo `docs/PLANO-ETAPA-2.md` (revisão de 19/10/2026) e as imagens `docs/referencia/telas/tela_6.png` a `tela_26.png`. Este mapa não aprova a subtarefa 2.0 e não inicia a 2.1.

Classificação usada abaixo:

- **Implementada** — há serviço, action e chamada de interface no produto autenticado. A execução de ponta a ponta não foi repetida nesta auditoria, salvo quando a evidência está citada.
- **Parcial** — parte do fluxo existe e outra falta, ou a interface não corresponde à referência.
- **Ausente** — não há modelo, serviço ou tela.
- **Não verificada** — o código sugere o comportamento, mas não há teste nem execução observada nesta auditoria.

A presença de um botão não conta como funcionalidade.

## 1. Estado do repositório

| Item | Valor |
|---|---|
| Diretório | `C:\dev\businessos-odonto` |
| Branch | `etapa-1-fundacao` |
| HEAD | `fc63738` `feat(paciente): chrome da ficha na subtarefa 2.0` |
| Remoto | `origin/etapa-1-fundacao`, 9 commits à frente. Sem push nesta tarefa. |
| `main` | `87fb223` |

Arquivos já modificados e preservados (working tree da 2.0, não commitados):

- `src/modules/demo/components/demo-patient-record.tsx`
- `src/modules/demo/components/demo-shell.tsx`
- `src/modules/patients/actions/patient.actions.ts`
- `src/modules/patients/components/patient-chart-header.tsx`
- `src/modules/patients/components/patient-chart-tabs.tsx`
- `src/modules/patients/components/patient-profile-sheet.tsx`
- `src/modules/patients/components/patient-record.tsx`
- `src/modules/patients/repositories/patient.repository.ts`
- `src/modules/patients/repositories/prisma-patient.repository.ts`
- `src/modules/patients/schemas/patient.schemas.ts`
- `src/modules/patients/services/patient.service.ts`
- `src/modules/patients/utils/patient-chart.test.ts`
- `src/modules/patients/utils/patient-chart.ts`

Fora do Git, preservados: scripts `scripts/check-s05-*.mjs`, `scripts/compare-s05-strip.mjs`, `scripts/measure-*.mjs`, `scripts/shot-*.mjs`, `scripts/debug-*.mjs`, `scripts/s01-side-by-side.mjs` e o teste novo `tests/visual/demo-cta.spec.ts`.

A comparação visual já registrada da faixa da 2.0 (não refeita aqui) continua valendo: overlay direto com `tela_6.png` em 2,62% na área não textual. A altura do header (49 px nessa imagem, 65 px em `tela_7.png`, 64 px na especificação e na `tela_1.png`) segue em aberto.

## 2. Mapa das 12 abas

Não existem rotas por aba. A ficha autenticada é uma página e a aba é `?tab=`. A 2.1 (rotas, `loading`, `error`, permissão por rota) não foi feita.

| Aba | `?tab=` | App | Demonstração | Componente autenticado |
|---|---|---|---|---|
| Visão Geral | `resumo` | `/app/patients/[id]` | `/demonstracao/pacientes/[id]` | `patient-tabs/overview.tsx` |
| Orçamentos | `orcamentos` | a mesma página | a mesma página, `DemoBudgets` | `patient-tabs/budgets.tsx` |
| Financeiro | `financeiro` | a mesma | `DemoFinance` | `patient-tabs/financial.tsx` |
| Fotos | `fotos` | a mesma | cartão genérico | `EmptyState` dentro de `patient-record.tsx` |
| Plano e Ficha Clínica | `tratamentos` | a mesma | cartão genérico | `patient-tabs/treatment-plan.tsx` |
| Fichas Especialidades | `especialidades` | a mesma | cartão genérico | `EmptyState` dentro de `patient-record.tsx` |
| Odontograma | `odontograma` | a mesma | store em memória | `odontogram-placeholder.tsx` → `OdontogramView` |
| Anamnese | `anamnese` | a mesma | store em memória | `patient-tabs/anamnesis.tsx` |
| Documentos | `documentos` | a mesma | store em memória | `patient-tabs/documents.tsx` |
| Exames | `exames` | a mesma | store em memória | `patient-tabs/exams.tsx` reexporta Documentos com tipo exame |
| Recibos | `recibos` | a mesma | cartão genérico | `patient-tabs/receipts.tsx` |
| Agendamentos | `agenda` | a mesma | cartão genérico | `patient-tabs/appointments.tsx` |

Cabeçalho, compartilhado pelas 12 abas:

- App: `patient-chart-header.tsx`, `patient-chart-tabs.tsx`, `patient-chart.ts`, página `src/app/app/patients/[id]/page.tsx`.
- Demo: os mesmos componentes de cabeçalho, com `demo-patient-record.tsx` e `demo/store.tsx`. A demo não grava no Postgres.

Há ainda peças fora das 12 abas, que a referência não usa como tela principal:

- `patient-profile-sheet.tsx` — painel lateral antigo da listagem.
- `patient-form-dialog.tsx` — sheet “Editar paciente”, não o modal da `tela_8.png`.
- `patient-tabs/notes.tsx` e `patient-tabs/history.tsx` — existem e não estão montados na barra. `anotacoes` e `historico` caem em Visão Geral (`resolveChartTab`).
- Módulos globais, fora da ficha: `/app/budgets`, `/app/finance`, `/app/treatment-plans`, `/app/odontogram`, `/app/clinical-records`, `/app/agenda`.

Permissões aplicadas na página da ficha: `patients:view` para entrar; as flags `canManage`, `canDelete`, `canApprove`, `canViewFinance`, `canReceiveFinance`, `canManageClinical`, `canManageOdontogram`, `canManageAnamnesis`, `canViewDocuments` e `canManageDocuments` só escondem pedaços. O controle real está nas actions. `EMPLOYEE` vê pacientes, orçamentos, documentos, anamnese e odontograma, e não gerencia nenhum deles. `MANAGER` e `ADMIN` gerenciam.

## 3. Matriz de funcionalidades

| Área | Estado | O que o código faz | Evidência | Lacuna |
|---|---|---|---|---|
| Cabeçalho e 12 nomes de aba | Parcial | Avatar, telefone, WhatsApp, badge, seis ícones, abas por query | Testes de `patient-chart.test.ts`. Ícones da demo e diálogo de exclusão autenticado observados em 20/10, sem exclusão real concluída | Overlay visual 2,62%. Monitor e globo desabilitados de propósito (E2.4) |
| Excluir paciente | Implementada no working tree | Soft delete, `patients:delete`, nome conferido no servidor, auditoria com antes/depois | Código em `deletePatient` / `deletePatientAction`. Execução completa não verificada | Sem teste de integração |
| Inativar paciente | Implementada no working tree | `updatePatient` com `patients:manage` e auditoria antes/depois | Código. Demo só muda a sessão | Sem teste de integração |
| Imprimir / copiar link | Implementada | `window.print` e clipboard | Observado na demo em 20/10 | Não verificada no `/app` |
| Visão Geral | Parcial | Lê paciente, consultas, planos, orçamentos, saldo e anexos | `PatientOverviewTab` chama actions existentes | Layout inventado. Não é a grade da `tela_6`/`tela_7`. Notas Gerais e alerta de retorno não estão nessa tela |
| Notas do paciente | Parcial | CRUD com soft delete em `PatientNote` | `patient-note.service.ts` e `notes.tsx` | Componente não montado na ficha |
| Alerta de retorno | Parcial | Modelo `ReturnAlert` e `createReturnAlert` na agenda | `agenda.service.ts` | Cartão da Visão Geral ausente |
| Orçamento salvar / listar | Implementada | `TreatmentBudget` + itens + dentes, transação, `companyId` | `budget.service.ts`, `budgets.tsx` | UI não é a `tela_9`–`tela_11`. Sem teste |
| Enviar orçamento | Implementada | Transição `DRAFT → SENT` com `expectedUpdatedAt` | `changeBudgetStatus` | Não verificada em execução |
| Aprovar total | Implementada | `SENT → APPROVED`, marca itens pendentes, sincroniza plano e recebível | `syncApprovedBudget` | Não passa por checkout. Não verificada em execução |
| Aprovar parcial | Implementada | Itens aprovados ou recusados; status parcial | `partiallyApproveBudget` | Premissa E2.2 fala em item “em aberto”; o código usa `REJECTED`. Não verificada |
| Excluir orçamento | Implementada | Só rascunho, soft delete | `deleteBudget` | Não verificada |
| Desconto com permissão própria | Ausente | Desconto é campo do item | E2.7 pede `budgets:discount` | Essa permissão não existe em `rbac.ts` |
| Checkout da aprovação | Ausente na ficha | A aprovação já cria 1 parcela à vista, vencimento no dia, sem forma de pagamento | `ensureReceivableFromBudget` | E2.6 manda desenhar o checkout só na 2.11 e parar |
| Gerar parcelas com entrada | Parcial | `generateFromBudget` parcela e recusa se já existe recebível | `finance.service.ts` | A aprovação já criou o recebível, então este caminho tende a falhar depois. Sem teste do resto em centavos |
| Financeiro do paciente | Parcial | Lista recebíveis e registra pagamento | `PatientFinancialTab` + `registerPayment` | Não é a tabela da `tela_12` nem o menu da `tela_13` |
| Parcelas / editar / boleto / Pix | Ausente na forma da referência | Pagamento existe; não há os modais `tela_14`–`tela_16` | Leitura de `financial.tsx` | `finance:cancel` está no RBAC e não é usada por nenhuma action |
| Recibo | Parcial | Lista `Payment` e há página `/recibo/[paymentId]` | `listPatientReceipts`, `getPaymentReceipt` | Aba não é o vazio ilustrado da `tela_25`. Emissão visual não verificada |
| Plano de tratamento | Implementada | CRUD, itens, status, dentes, eventos | `treatment-plan.service.ts` | Aba não é o acordeão da `tela_18` |
| Ficha clínica (evolução) | Implementada no módulo | `ClinicalEvolution` com dentes e eventos | `clinical-record.service.ts` | Não está composta como a ficha da `tela_18` |
| Fotos | Ausente na aba | `ClinicalAttachment.category = photo` existe no serviço de anexos | Schema e `attachmentCategorySchema` | A aba da ficha é estado vazio, sem upload |
| Fichas de especialidade | Ausente | Nenhum modelo | Schema | Só o texto do estado vazio. Modal da `tela_20` não existe |
| Odontograma | Implementada | Chart por paciente, condições, procedimentos, eventos, transação | `odontogram.service.ts` | Visual não é o das seis vistas da `tela_21`. Sem teste |
| Anamnese | Parcial | Upsert versionado em `AnamnesisRevision` | `upsertAnamnesis` | Formulário antigo. Não há o modal Paciente × Profissional da `tela_23` |
| Documentos | Parcial | Upload `DOCUMENT` com categoria | `uploadPatientAttachment` | Não é a tabela “Dados não encontrados.” da `tela_24` |
| Exames | Parcial | O mesmo upload com tipo `EXAM` | `exams.tsx` | Sem imagem própria. Não segue ainda o procedimento de derivação da 2.4 |
| Agendamentos do paciente | Parcial | Lista o histórico e abre criação/remarcação da agenda | `appointments.tsx`, `agenda.service.ts` | Não é a tabela da `tela_26` |
| Contrato na aprovação | Ausente | Premissa E2.3 | `DECISOES.md` | Nenhum documento de contrato é gerado em `syncApprovedBudget` |
| Rotas de aba, loading e erro por aba | Ausente | A página tem `Suspense` | `page.tsx` | 2.1 não feita. Várias abas carregam no cliente sem `error.tsx` próprio |

## 4. O que preservar

Preservar a lógica e trocar a composição visual quando a subtarefa correspondente for autorizada.

| Peça | Onde | Por que preservar |
|---|---|---|
| Paciente, soft delete, CPF único por clínica | `Patient`, `patient.service.ts` | Isolado por `companyId`. Exclusão não apaga a linha |
| Conferência do nome na exclusão e auditoria antes/depois | working tree de `deletePatient` / `updatePatient` | Ainda não commitado. Não reverter sem querer |
| Orçamento, itens, dentes, eventos, concorrência por `updatedAt` | `budget.service.ts` | Transições explícitas e conflito de edição |
| Sincronização da aprovação | `budget-approval-sync.ts` | Numa transação cria ou reusa plano e recebível. Não duplicar isso na UI nova |
| Recebível, parcela, pagamento | `Receivable`, `Installment`, `Payment` | Dinheiro em `Decimal(12, 2)`. Pagamento trava a parcela com `FOR UPDATE` |
| Cancelamento do recebível sem pagamento | `cancelReceivableIfUnpaid` | Impede cancelar orçamento já pago |
| Plano, evolução, anamnese versionada, odontograma | serviços citados | Eventos e revisão. A regra do projeto é versionar registro clínico, não sobrescrever |
| Anexos | `ClinicalAttachment` | Categorias `photo`, `exam`, `document`, `contract` já existem. A aba Fotos pode passar a usá-las |
| Notas | `PatientNote` | Serve de base para Notas Gerais, se o dono aceitar esse modelo |
| Alertas de retorno | `ReturnAlert` | Servem ao cartão da Visão Geral |
| Agenda | `agenda.service.ts` | A grade visual permanece congelada. A aba Agendamentos só consome os dados |
| RBAC e `assertTenantId` | `rbac.ts`, `tenant.ts` | Esconder botão não é permissão |
| Fronteira da demo | `demo-import-boundary.test.ts` | `/app` não importa `src/modules/demo` |
| Billing Stripe | `billing.service.ts` | Fora do prontuário. Não reutilizar esse checkout |

Dinheiro: não há `Float` nesses modelos. O parcelamento de `generateFromBudget` converte o total para centavos inteiros, põe o resto na última parcela e volta para `Decimal`. Não há teste unitário desse resto. A aprovação automática não usa essa função: grava uma parcela única com o total.

Concorrência: orçamento e plano usam `expectedUpdatedAt`. Pagamento usa `SELECT … FOR UPDATE`. Os códigos `REC-` e `PLN-` são `count + 1` dentro da transação, sem trava da sequência. Duas aprovações simultâneas podem colidir. Não verificado em execução.

Idempotência: `ensureReceivableFromBudget` devolve o recebível existente do orçamento, inclusive cancelado, porque a busca não filtra `deletedAt`. `generateFromBudget` recusa se houver recebível não excluído. Os dois caminhos não foram desenhados para o checkout da referência.

Auditoria: `AuditLog` no paciente (working tree, com antes/depois), `BudgetEvent`, `FinanceEvent`, `TreatmentPlanEvent`, `OdontogramEvent`, `ClinicalEvolutionEvent`, `AnamnesisRevision`. Vários `writeAudit` antigos de outros módulos não carregam o snapshot. Não padronizar isso nesta reconstrução visual sem uma subtarefa própria.

## 5. Divergências visuais por referência

Não corrigir agora. A imagem manda na hora de reconstruir. O texto do plano e a imagem do sublinhado continuam em conflito (imagem: barra da aba inteira; plano: “só no texto”).

| Referência | Subtarefa | O que a imagem mostra | O que a tela faz hoje |
|---|---|---|---|
| `tela_6` faixa superior | 2.0 | Header, avatar, seis ícones, 12 abas | Chrome da 2.0. Medição direta ainda em 2,62% não textual |
| `tela_6` e `tela_7` | 2.2 | Seis cartões e Notas Gerais, com ilustração no vazio | App: painéis Dados, Contato, Responsável, consultas, tratamentos, financeiro, linha do tempo. Demo: quatro indicadores inventados |
| `tela_8` | 2.3 | Modal Informações do paciente | Sheet “Editar paciente” |
| `tela_9` | 2.9 | Lista com status, responsável, contrato e valor | Tabela antiga de orçamentos |
| `tela_10` e `tela_11` | 2.10 | Modal largo, dentes, Adicionar azul, painel Aprovar | Editor antigo em `/app/budgets` e painel na ficha |
| `tela_12` e `tela_13` | 2.13 | Tabela escura, passos 1–4, menu ⋮ | Lista de recebíveis com diálogo de recebimento |
| `tela_14`, `tela_15`, `tela_16` | 2.14 | Parcelas, confirmar recebimento, editar parcela | Não existem esses três modais |
| `tela_17` | 2.5 | Pastas, câmera intraoral, “Nenhuma foto adicionada” | Estado vazio sem pastas nem câmera |
| `tela_18` | 2.6 | Acordeões de plano aprovado e ficha clínica | Lista de planos |
| `tela_19` e `tela_20` | 2.5 | Lista de fichas e modal Nova Ficha | Estado vazio sem modal |
| `tela_21` | 2.8 | Seis vistas e painel Procedimentos | `OdontogramView` embutido |
| `tela_22` e `tela_23` | 2.7 | Vazio ilustrado e modal Nova / Última, Paciente × Profissional | Formulário de anamnese |
| `tela_24` | 2.4 | Tabela e “Dados não encontrados.” | Grade de anexos |
| `tela_25` | 2.4 | “Ainda não existem recibos gerados” | Lista “Nenhum recibo emitido” |
| `tela_26` | 2.4 | Tabela de agendamentos, 11 registros | Blocos de próximas e passadas |
| Exames, sem PNG | 2.4 | Derivar de Fotos/Recibos e mostrar antes de fechar | Reusa Documentos |

## 6. Testes existentes e necessários

Existem hoje 8 arquivos Vitest. Nenhum cobre orçamento, financeiro, odontograma, anamnese, anexo ou plano. Os únicos testes do prontuário são `patient-chart.test.ts` (nomes das abas, iniciais, WhatsApp, nome da exclusão, `patients:delete`).

Já executados em 20/10, não repetidos nesta auditoria: `typecheck`, `lint`, Vitest 47/47, agenda congelada 5/5, crawler da demo 15/15, `test:app` 17/17. O crawler autenticado só abre as rotas, inclusive `/app/patients/[id]`. Não aprova orçamento, não recebe parcela e não emite recibo.

Testes a escrever na subtarefa de cada fluxo, sem enfraquecer os atuais:

- Resto de centavos na última parcela e saldo que não fecha com `Float`.
- Aprovar duas vezes não cria dois recebíveis.
- Aprovar com recebível cancelado: definir se reabre ou cria outro.
- Pagamento maior que o saldo recusado; dois pagamentos concorrentes não estouram o saldo (`FOR UPDATE`).
- Cancelar orçamento com pagamento confirmado recusado.
- `EMPLOYEE` não aprova, não recebe e não exclui, mesmo chamando a action.
- Outra `companyId` não lê o paciente, o orçamento nem a parcela.
- Demo não dispara POST de persistência.
- Depois da reconstrução visual, pixelmatch por tela, sem mascarar layout.

## 7. Dependências e riscos

```text
Paciente
  → Orçamento (itens, dentes, desconto, profissional)
    → Aprovação total ou parcial
      → syncTreatmentPlanFromBudget   (plano ACTIVE, itens não duplicados)
      → ensureReceivableFromBudget    (1 parcela, sem checkout)
        → registerPayment              (FOR UPDATE, recibo derivado do Payment)
          → /recibo/[paymentId]
```

O que já persiste no Postgres: paciente, orçamento, aprovação, plano automático, recebível de uma parcela, pagamento, recibo lido do pagamento, odontograma, anamnese, evolução, anexo, nota, consulta.

O que é só interface, ou só memória da demo: fotos na ficha, fichas de especialidade, checkout, contrato, menu de parcelas da referência, Visão Geral da referência, os seis cartões e Notas Gerais. A demo (`store.tsx`) repete orçamento, pagamento, anamnese, anexo e odontograma em memória e não pode ser ligada ao `/app`.

Riscos se a tela nova chamar o serviço antigo sem ler este mapa:

- Um botão “Aprovar” que também chame `generateFromBudget` vai esbarrar no recebível que a aprovação já criou.
- Um checkout futuro que crie outro recebível duplica o saldo.
- Reconstruir o Financeiro do paciente não pode passar pelo Billing Stripe nem pelo módulo SaaS.
- Trocar `Decimal` por número com casa decimal quebra o saldo.
- A busca do recebível existente inclui cancelados. Uma segunda aprovação pode parecer “já gerado” e não abrir parcela nova.
- Códigos `REC-` / `PLN-` por contagem podem colidir sob concorrência.
- A aba Fotos vazia não significa que o arquivo de foto não exista no serviço de anexos. Não criar um segundo armazenamento.
- `PatientNotesTab` e `PatientHistoryTab` órfãos podem ser apagados por engano. Eles têm serviço próprio.

## 8. Ordem com menos retrabalho

Seguir a ordem já escrita no plano. Motivo técnico, não visual:

1. Fechar a 2.0 só com a decisão do header. Não reconstruir corpo.
2. 2.1 — rotas das 12 abas, com loading, vazio, erro e permissão, ainda com o corpo antigo por trás. Evita refazer navegação dentro de cada tela nova.
3. 2.2 e 2.3 — Visão Geral e modal de dados. Só leem paciente, consulta, alerta e nota. Não dependem de dinheiro.
4. 2.4 — Agendamentos, Recibos, Documentos e Exames. Leitura e anexo. Exames param para a derivação visual.
5. 2.5 e 2.6 — Fotos reusando `ClinicalAttachment`; fichas de especialidade são modelo novo, deixar o schema para uma migração aprovada. Plano e ficha leem `TreatmentPlan` e `ClinicalEvolution`.
6. 2.7 e 2.8 — Anamnese e odontograma. Serviços prontos; a tela é que é outra.
7. 2.9 e 2.10 — lista e modal de orçamento por cima de `saveBudget`, sem mudar a aprovação.
8. Parar na 2.11. O checkout visual precisa decidir o que acontece com a parcela única que a aprovação já grava hoje.
9. Só então 2.12–2.16, ligando a aprovação ao lançamento, às parcelas e ao recibo sem duplicar `ensureReceivableFromBudget`.

## 9. Decisões do proprietário

1. Altura do header: 64 px da especificação e da `tela_1`, ou alguma das alturas divergentes das fotos do prontuário. Não alterar o header compartilhado até lá.
2. Sublinhado da aba: largura do texto, como o plano escreve, ou largura da aba, como `tela_6`, `tela_9` e `tela_12`.
3. Aprovação parcial: item recusado (`REJECTED`, código atual) ou item que permanece em aberto (E2.2).
4. Checkout: a aprovação deve continuar criando uma parcela sozinha, ou passar a esperar o checkout da 2.11 antes de existir recebível.
5. Recebível cancelado: uma nova aprovação reabre o mesmo ou cria outro.
6. `budgets:discount`: criar a permissão ou aceitar que quem tem `budgets:manage` dá desconto.
7. Contrato da E2.3: qual arquivo, e a assinatura continua falsa até haver provedor.
8. Notas Gerais: reusar `PatientNote` ou criar outro registro.
9. Fotos: reusar `ClinicalAttachment` categoria `photo`, ou um álbum separado.
10. Fichas de especialidade: não há modelo. A migração só depois do SQL aprovado.
11. Exames sem imagem: qual tela irmã copiar (Fotos ou Recibos), na hora da 2.4.
12. Códigos `REC-` e `PLN-` por contagem: aceitar o risco ou trocar por sequência. Isso é mudança de regra, não de tela.
