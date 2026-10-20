# Inventário visual — referência × implementação

**Atualizado:** 12/10/2026  
**Imagens:** `docs/referencia/telas/tela_1.png` … `tela_26.png` (copiadas de `OneDrive/Imagens/VISUAL DESEJADO`).  
**Importante:** os nomes `tela_N.png` **não seguem** a ordem lógica S01–S23. Cada arquivo deve ser aberto e associado ao código **S##** pelo conteúdo.

**Hierarquia de verdade** (conforme `prompt-cursor-reconstrucao-total.md`, que prevalece sobre `prompt-codex-visual-completo.md`)

1. **Agenda (S02–S04): VISUAL CONGELADO.** Grade e cromo atuais (navy `#0b1a33`, Novo `#0066ff`) são o visual aprovado; `docs/referencia/agenda.html` é a referência da grade. As imagens `tela_2…5` servem apenas para **comportamento** (popover de detalhes, configurações, visão Dia). Não alterar pixel sem decisão do dono (Q1 em `docs/DECISOES.md`).
2. **Demais telas (S01, S05–S23):** as imagens vencem qualquer texto. Cromo laranja/chumbo.

**Rotas alvo**

| Ambiente | Base |
|----------|------|
| Demonstração (validação visual) | `/demonstracao/*` |
| Produto autenticado | `/app/*` (mesmo visual; dados reais) |

---

## Mapa S## → rota → componentes

| Código | Especificação | Rota demo | Rota app | Componente(s) principal(is) | O que falta (12/10/2026) |
|--------|---------------|-----------|----------|-------------------------------|---------------------------|
| **S01** | Home saudação + 3 cards | `/demonstracao` | `/app` | `DemoDashboard`, `dashboard-overview` | App real ainda não espelha S01; cards/ tipografia parcialmente alinhados na demo |
| **S02** | Agenda semana (shell) | `/demonstracao/agenda` | `/app/agenda` | `DemoAgenda`, `AgendaView`, `AgendaToolbar`, `AgendaSidebar`, `TimeGrid` | **Visual congelado.** Só funcionalidade (Etapa 6): alertas de retorno, persistência de filtros, tooltip slot vazio |
| **S03** | Popover Configurações agenda | `/demonstracao/agenda` | `/app/agenda` | Dropdown em toolbar | Funcional: 9 opções com efeito real + persistência por usuário + “Configurar categorias” / “Imprimir” |
| **S04** | Agenda visão Dia (coluna = profissional) | select "Dia" | `view=day` | `TimeGrid` + colunas profissionais | Funcional: dia multi-profissional no `/app/agenda` real (demo já tem) |
| **S05** | Cabeçalho paciente + 12 abas | `/demonstracao/pacientes/[id]` | `/app/patients/[id]` | `PatientChartHeader`, `DemoPatientRecord`, `PatientRecord` | 2.0: chrome da faixa de cima. Visão Geral (corpo) continua na S06/2.2. |
| **S06** | Visão Geral paciente | aba Visão Geral | `overview` | `PatientOverviewTab` / demo | Grid 3 colunas, segmentado Cadastro/Contato/Complemento, **ilustrações** estados vazios, Notas Gerais |
| **S07** | Modal Informações do paciente (`tela_8.png`) | modal editar | `PatientFormDialog` | No plano da Etapa 2 este modal é chamado de S08. A imagem não muda. |
| **S08** | Orçamentos lista (`tela_9.png`) | aba Orçamentos | `budgets` tab | Fora da Etapa 2. O plano chama de S08 a `tela_8.png` (modal), não esta aba. |
| **S09** | Modal Orçamento (Material) | editor | `budget-editor-screen`, `DemoBudgets` | Layout quase full-screen, painel direito escuro, botão Adicionar azul vertical |
| **S10** | Financeiro lista | aba Financeiro | `financial`, `FinanceView` | Cabeçalho tabela `--table-dark`, passos 1-2-3-4, ações topo |
| **S11** | Menu ⋮ financeiro | contexto linha | idem | Dropdown Excluir/Cancelar/Recibo/Parcelas |
| **S12** | Modal Parcelas | modal | demo / finance | Tabela larga, coluna Recebimento sublinhada |
| **S13** | Modal Confirmar Recebimento | modal | idem | Fieldset checkout, radios Sem recibo/Recibo |
| **S14** | Modal Editar Parcela | modal | idem | Forma pagamento radios, tabela Próximas Parcelas |
| **S15** | Plano e Ficha Clínica | aba | `treatment-plan` | Acordeões gradiente, chip Em aberto |
| **S16** | Fotos | aba Fotos | **ausente** | Nova aba + layout pastas + Câmera Intraoral |
| **S17** | Fichas Especialidades + modal Nova Ficha | aba | **ausente** | Layout pastas + modal Criar |
| **S18** | Odontograma + procedimentos | aba / rota | `odontogram` | Dentes realistas, legenda A/E/E, painel procedimentos |
| **S19** | Anamnese vazia + modal Nova Anamnese | aba | `anamnesis` | Estado vazio ilustrado; modal Paciente vs Profissional |
| **S20** | Documentos | aba | `documents` | Paginação “8 linhas”, “Dados não encontrados.” |
| **S21** | Recibos vazio | aba | `receipts` | Ilustração + textos exatos |
| **S22** | Agendamentos tabela histórico | aba | `appointments` | Tabela 7 colunas, status com bolinha, paginação « ‹ › » |
| **S23** | Exames (sem PNG) | aba Exames | `exams` | Igual padrão S16/S21 |

---

## Arquivos PNG (`tela_N`) — associação CONFIRMADA (12/10/2026, todas as 26 imagens abertas)

| Arquivo | S## | Conteúdo observado |
|---------|-----|--------------------|
| tela_1.png | S01 | Home: "Olá JOÃO GABRIEL SILVA REIS, Bom dia!" + 3 cards (Agenda, Pacientes, Financeiro) |
| tela_2.png | S04 | Agenda visão **Dia** (coluna por profissional, "Pacientes: N") |
| tela_3.png | S02 | Agenda visão **Semana** (header cinza-chumbo, Novo/Hoje laranja, cards teal) |
| tela_4.png | S02 (popover) | Popover de detalhes do agendamento (Catarina) |
| tela_5.png | S03 | Popover **Configurações** da agenda (9 checkboxes + Outras opções) |
| tela_6.png | S05+S06 | Cabeçalho do paciente (RL) + Visão Geral — parte superior |
| tela_7.png | S06 | Visão Geral — cards vazios ilustrados + Notas Gerais |
| tela_8.png | S07 | Modal **Informações do paciente** (Dados cadastrais) |
| tela_9.png | S08 | Aba **Orçamentos** (linha Aprovado R$ 250,00) |
| tela_10.png | S09 | Modal **Orçamento** — vazio ("Inserir Procedimento...") |
| tela_11.png | S09 | Modal **Orçamento** — com procedimento 0960 e painel direito |
| tela_12.png | S10 | Aba **Financeiro** (tabela escura, passos 1-2-3-4) |
| tela_13.png | S11 | Menu ⋮ do lançamento financeiro |
| tela_14.png | S12 | Modal **Parcelas** (11–25, Boleto, 475,00) |
| tela_15.png | S13 | Modal **Confirmar Recebimento** |
| tela_16.png | S14 | Modal **Editar Parcela** (formas de pagamento + Próximas Parcelas) |
| tela_17.png | S16 | Aba **Fotos** (Pastas + "Nenhuma foto adicionada") |
| tela_18.png | S15 | Aba **Plano e Ficha Clínica** (acordeões) |
| tela_19.png | S17 | Aba **Fichas Especialidades** (vazia) |
| tela_20.png | S17 (modal) | Modal **Nova Ficha de Especialidade** |
| tela_21.png | S18 | Aba **Odontograma** + painel Procedimentos |
| tela_22.png | S19 | Aba **Anamnese** (vazia) |
| tela_23.png | S19 (modal) | Modal **Nova Anamnese** (Paciente × Profissional) |
| tela_24.png | S20 | Aba **Documentos** ("Dados não encontrados.") |
| tela_25.png | S21 | Aba **Recibos** (vazia) |
| tela_26.png | S22 | Aba **Agendamentos** (histórico, 11 Registros) |
| — | S23 | Exames: **sem imagem**; seguir padrão S16/S21 |

**Observação registrada:** `tela_2…4` mostram a agenda com header cinza-chumbo e botões laranja — divergente do visual congelado (navy/azul). Decisão pendente do dono (Q1, `docs/DECISOES.md`).

---

## Dados de demonstração obrigatórios (spec)

| Entidade | Valor |
|----------|--------|
| Usuário header | JOÃO GABRIEL SILVA REIS · Auxiliar Técnico |
| Paciente A | ROSANGELA BARBOSA OLIVEIRA DE LIMA (RL) — Visão Geral, Orçamentos, Financeiro |
| Paciente B | ANA MARIA SILVA ROCHA (AR) — demais abas |
| Agenda | Profissionais Marina, Thiago, Leonardo, Raissa, Vitor + contagens 16/7/6/4/10 |

**Gap:** `clinic-seed.ts` ainda não expõe Rosangela/Ana Maria com IDs estáveis documentados aqui.

---

## Verificação automatizada (obrigatória no prompt)

- Viewport: **1917×1030**
- Base URL demo: `http://127.0.0.1:3001/demonstracao/...` (ou `:3000` se local)
- Ferramenta: Playwright + pixelmatch/odiff
- Relatório: `docs/referencia/STATUS-TELAS.md`

---

## Referências adicionais

- `docs/referencia/prompt-cursor-reconstrucao-total.md` — **prompt mestre** (etapas, gates, regras); prevalece sobre os demais
- `docs/referencia/prompt-codex-visual-completo.md` — especificação tela a tela S01–S23 (textos exatos, medidas)
- `docs/referencia/agenda.html` — protótipo HTML da grade da agenda (visual congelado)
- `docs/referencia/PROMPT-REFERENCIA-VISUAL.md` — índice do prompt visual
- `docs/referencia/STATUS-TELAS.md` — status por tela
- `docs/RELATORIO-COMPLETO-PROJETO.md` — estado do projeto antes da reconstrução
- **Ausentes** (citados no prompt mestre, não existem no OneDrive): `prompt-codex-agenda.md`, `prompt-codex-agenda-identica.md`. Ver `docs/DECISOES.md` Q0.
- `scripts/copy-reference-telas.mjs` — recopiar PNGs do OneDrive
