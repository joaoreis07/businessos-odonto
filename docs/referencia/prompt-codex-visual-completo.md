# Especificação visual tela a tela (S01–S23)

> Transcrição do prompt "Deixar o BusinessOS Odonto VISUALMENTE IDÊNTICO às telas de referência" entregue pelo dono do produto em 12/10/2026. Onde este texto e a imagem divergirem, **a imagem vence**. Onde a Agenda for citada, prevalece a regra do prompt mestre (`prompt-cursor-reconstrucao-total.md`): **visual da Agenda congelado** — este documento serve, para a Agenda, apenas como descrição de comportamento (Etapa 6).

## Tipografia e estilo geral

- Fonte **Roboto** 400/500/700.
- Títulos 700 `#111`; texto secundário `#5c5c5c`/`#6b6b6b`; rótulos em tabelas de informação 700, valores 400 cinza.
- Raios: cards 14px, botões 8–10px, modais 12px, chips 6–8px, avatares circulares.
- Fundo das páginas de paciente ≈ `#F6F6F4`; home `#EFEFEF`; cards brancos, borda 1px `#ECEAE6`, sombra quase imperceptível.
- Sem gradientes (exceto cabeçalhos de acordeão em S15).

## Tokens

| Token | Valor aprox. | Uso |
|---|---|---|
| `--primary` | `#F26A21` | Novo, Hoje, abas ativas, links, radios/checkbox marcados, Salvar/Criar/Ok |
| `--primary-hover` | `#E05A12` | hover |
| `--primary-tint` | `#FDE9DD` | ícones da home, semana selecionada, "Câmera Intraoral" |
| `--header` | `#1F242C` | barra superior |
| `--header-search` | `#1A1512` | busca do header |
| `--success` / `--success-dark` | `#1FA24A` / `#137A3A` | badge Ativo / barra Financeiro OK |
| `--info-blue` / `--info-blue-dark` | `#129BE5` / `#1976D2` | botão vertical Adicionar / Aprovar |
| `--danger` | `#D32F2F` (vídeo `#E5484D`) | pílula contrato, lixeira, ícone vídeo |
| `--table-dark` | `#22262E` | cabeçalho Financeiro / Próximas Parcelas |
| `--step-blue` | `#1AAEF5` | bolinhas 1-2-3-4 |
| `--warn-chip` | `#F9C100` | chip Em aberto |

Cores por profissional (agenda) **não mudam**.

## Header global (todas as telas, exceto agenda congelada)

64px, fundo `--header`, texto branco: hambúrguer; **"← Voltar para Agenda"** nas telas de paciente; busca central ≈615×40, raio 10, fundo `--header-search`, placeholder **"Encontre pacientes ou funções do sistema"**; 4 ícones de linha ≈26px (vídeo vermelho `#E5484D`, fone, chat, sino) espaçados ≈50px; separador; bloco do usuário (foto 46px, **JOÃO GABRIEL SILVA REIS** 700 maiúsculas, **Auxiliar Técnico**, chevron).

## S01 — Home

Fundo `#EFEFEF`. Título **"Olá JOÃO GABRIEL SILVA REIS, Bom dia!"** (nome e "Olá" 700, saudação 400, ≈38px; muda por horário). Três cards brancos ≈284×250, raio ≈20, sem borda, sombra suave, centralizados: quadrado de ícone 60×60 `--primary-tint` raio 12 com ícone laranja; título 700 ≈24px; descrição ≈18px cinza.

1. **Agenda** — calendário em grade — "Agende, remarque e crie alertas de retorno."
2. **Pacientes** — usuário em quadrado arredondado — "Acesse prontuários e detalhes dos tratamentos."
3. **Financeiro** — cifrão — "Controle entradas e saídas da sua clínica."

Cards clicáveis (Agenda, Pacientes, Financeiro).

## S02 — Agenda / Semana (shell)

> **Visual congelado.** Mantido aqui só como registro do que as imagens mostram; qualquer mudança exige decisão do dono (ver `docs/DECISOES.md` Q1).

Toolbar ≈64px branca: **Novo ⌄** laranja ≈136×45; toggle sidebar; ‹ **Hoje** (pílula laranja) ›; período 700 ≈26px "De 4 a 10 de Outubro de 2026"; atualizar; seletor "Semana ⌄" (Dia/Semana); impressora; engrenagem.

Sidebar ≈318px branca: calendário (‹ outubro 2026 ›, rótulos dom seg ter qua qui sex sab minúsculos, semana selecionada em `--primary-tint`, dia em laranja sólido, linhas ≈51px); **Profissionais** com "Todos" e chevron, checkbox arredondado na cor do profissional + nome MAIÚSCULO (≈30px/linha); **Alertas de Retorno** com lupa e chevron: nome MAIÚSCULO truncado + data `dd/mm` (CARLOS ALBERTO F… 20/09 · ROSIANE ROCHA LO… 07/10 · WILSON MATOZINHO 07/10 · CLEUSELINA DA SILV… 05/09 · OSVALDO VITOR DE … 11/07 · DIOGO SILVA LOPES … 11/07 · PEDRO GEOVANI PO… 11/06).

Tooltip preto "Clique para criar um agendamento" sobre horário vazio. Popover de detalhes: telefone pode vir sem +55; linha Observações só quando existir; select de status só texto quando Agendado.

## S03 — Agenda / Popover Configurações

Cartão ≈400px, raio 12. Título "Configurações". Checkboxes laranja ≈22px: Mostrar desmarcações (off) · Mostrar lista de espera (off) · Mostrar horário de almoço (on, ⓘ) · Mostrar Sábado (on) · Mostrar Domingo (on) · Mostrar cor de fundo do profissional (on) · Reduzir brilho de eventos passados (on) · Visualização detalhada na semana (off, ⓘ) · Modo Conforto (off). Divisor, "Outras opções": **Configurar categorias** (paleta), **Imprimir agenda** (impressora). Efeito real + persistência por usuário.

## S04 — Agenda / Dia

Título "Segunda-feira, 05 de Outubro de 2026"; calendário só com o dia em laranja. Cada coluna = profissional (EVERSON JUNIOR / GUSTAVO MIRANDA / LEONARDO MOREIRA DA ROSA / RHAISSA/MARIANE / VITOR BAGGIO) com "Pacientes: N" e faixa inferior 4px na cor. Fundo suave da cor do profissional; sem expediente = hachura; almoço = bloco translúcido. Semana continua um dia → um profissional.

## S05 — Paciente / Cabeçalho

Fundo branco. Avatar ≈130px `#F0F0EF` iniciais ≈52px (RL, AR). Nome MAIÚSCULO 700 ≈34px. Telefone: ícone celular + "+55 (43) 99678-9952" + WhatsApp verde `#25D366`; sem telefone: "Não informado". Badge **Ativo** verde ≈61×27 raio 6. Direita: 6 ícones ≈24px (lixeira vermelha, ban, impressora, monitor, globo, link). Barra de abas ≈55px: **Visão Geral · Orçamentos · Financeiro · Fotos · Plano e Ficha Clínica · Fichas Especialidades · Odontograma · Anamnese · Documentos · Exames · Recibos · Agendamentos**; ativa = texto laranja + sublinhado 3px.

## S06 — Paciente / Visão Geral

3 colunas de cards (raio 14, padding ≈20, gap ≈14).

**Informações do paciente:** segmentado Cadastro | Contato | Complemento; linhas rótulo 700 / valor cinza: Data de Nascimento `09/10/1980` + chip "45 anos" · CPF `060.687.939-07` · RG `-` · Email `-` · Telefone `+55 (43) 99678-9952` · Como conheceu? `-` · Plano `-` · Nº Plano `-` · Cadastrado em `24/08/2026` · Observações `-`; botão "✎ Editar" (abre S07).

**Próximo agendamento:** caixa cinza + ilustração calendário dormindo; "Sem próximo agendamento" / "Realize o agendamento de uma nova consulta para este paciente."; botão "Ver Todos".
**Alerta de retorno:** sino; "Sem alerta de retorno" / "Defina um alerta de retorno para lembrar o retorno do paciente."; "Novo alerta".
**Anamnese:** prancheta/lupa; "Sem anamnese" / "Preencha a anamnese para iniciar o atendimento do paciente."; "Preencher anamnese".
**Orçamentos em aberto:** orçamento R$ + lupa; "Sem orçamentos em aberto" / "Nenhum orçamento em aberto para acompanhar ou converter em proposta."; "Ver orçamentos".

**Notas Gerais** (largura total): "＋ Adicionar nota"; vazio: "Sem notas gerais" / "Registre aqui observações importantes sobre o paciente para manter todas as informações organizadas em um só lugar."

Ilustrações: SVGs próprios, traço laranja, preenchimento laranja claro, círculo `#ECECEA`, carinha dormindo.

## S07 — Modal Informações do paciente

Overlay ~60%. Modal ≈850px raio 12. Título 700 ≈24px + ✕. Segmentado **Dados cadastrais | Contato | Dados complementares**. 2 colunas, inputs outlined 45px raio 6 borda `#E2E2E2`: Nome | Apelido; Nascimento (9 · Out · 1980) | Gênero (Masc./Fem./Outro, Fem. marcado); CPF | RG; Estado Civil (Solteiro(a)) | Escolaridade (Selecione...); Como conheceu? (Selecione...); Observações (textarea "Digite ou fale suas anotações"). Rodapé: Cancelar (contorno) · Salvar (laranja).

## S08 — Paciente / Orçamentos

Fundo `#F4F4F2`. Título "Orçamentos" 700 ≈28px; "Agrupar Oportunidades" (contorno) e "＋ Novo Orçamento" (laranja). Cabeçalho MAIÚSCULO 700 ≈15px: STATUS · DATA · TRATAMENTO · RESPONSÁVEL · CONTRATO · VALOR. Linha cartão ≈90px: chip "Aprovado" verde claro; `02/10/2026`; "· OUTROS" itálico; avatar "LR" laranja-claro; círculo rosa com documento vermelho; **R$ 250,00** verde 700 ≈22px; botão abrir-em-nova-janela; ⋮.

## S09 — Modal Orçamento (Material)

≈1845px. Título "Orçamento" + ✕. Esquerda: Tratamento | Orçamento criado por (EVERSON JUNIOR); Observações; Tabela (Particular). Cartão do procedimento "0960 - Rest. Resina Fotopolimerizável - Clas I, V ou VI" + ✕: Dentes/Região, Dentista (EVERSON JUNIOR), $ Valor Unitário `112,90`; Dentição (Permanente); odontograma de seleção 18…11|21…28 / 48…41|31…38. Botão vertical azul "Adicionar" (↗ topo/base). Vazio: "Inserir Procedimento...".
Direita: cabeçalho `#454545` "Orçamento" + ícones (⇅ 👁 🖨 ✉ ⋮); item com checkbox laranja, "▸ 0960 - Rest. Resina…", "Particular", "EVERSON JUNIOR", "38,28", bloco verde `#4CAF50` **R$ 225,80**; "Total Particular" **R$ 0,00 / R$ 225,80**; "✎ Definir Forma de Pagamento"; **Aprovar** (`--info-blue-dark`, ≈36px) só com itens. Rodapé: Cancelar (contorno laranja) · Salvar (laranja).

## S10 — Paciente / Financeiro

Ações à direita (700 laranja ≈20px): "Crédito do Paciente" (cinza desabilitado), "Adicionar Mensalidades", "Adicionar Lançamento". Tabela cabeçalho `--table-dark`: $ · Lançamento · Hora · Descrição · Contrato · Valor a Pagar · Valor Pago ⓘ · Saldo · Forma Pagto. · Parcelas · Pagamento · Status. Linha: ⋮ | 02/10/2026 | 14:37 ↗ | Lançamento de Tratamento | pílula vermelha (documento + ✕) | R$ 250,00 | R$ 250,00 | **R$ 0,00** azul | ícone forma | 1 | 17/09/2026 | passos 1–2–3–4 `--step-blue` ≈38px com "1/1" sob 3 e 4. Zebra; rodapé "Saldo a pagar R$ 0,00" 700 ≈24px.

## S11 — Menu ⋮ financeiro

Linha cinza; menu ≈337px: Excluir Lançamento (lixeira, desabilitado) · Cancelar Pagamento (cifrão cortado, ativo) · Recibo (linhas, desabilitado) · Parcelas (duplo check, ativo).

## S12 — Modal Parcelas

≈1580px. Colunas: Parcela · Vencimento · Pagamento · Recebimento (sublinhada) · Status · Transação · Forma de Pagamento · Valor · Obs · Recibo/NFSe · ações. Linhas ≈50px zebradas; Recebido: ícone recibo+ e ✕ vermelho; A Vencer: balão, download verde, lápis, lixeira rosa. Valores `475,00`, Boleto, parcelas 11–25 (dia 10). Rodapé "Fechar" (contorno laranja). Atrás: "Saldo a pagar R$ 3.800,00".

## S13 — Modal Confirmar Recebimento

≈1125px. Fieldset "Informações de checkout": Nosso Número (vazio), Sacado `ANA MARIA SILVA ROCHA`. Data de Vencimento `10/10/2026` (desab., calendário) | $ Valor da Parcela `475,00` (desab.); Data de Recebimento `05/10/2026`. Radios "Sem recibo" (marcado) / "Recibo". Cancelar (contorno laranja) · Ok (laranja).

## S14 — Modal Editar Parcela

≈1475px. "Parcela": "N° da Parcela: 18 Vencimento: 10/10/2026 Valor: 475,00" + "$ Desconto" (laranja). "Forma de Pagamento": Boleto (marcado) · Cartão de Crédito · Cartão de Débito · Cheque · Dinheiro · Pix · Transferência · Múltiplas. Caixa: Parcela(s) `1` | Sacado `ANA MARIA SILVA ROCHA`; Nosso Número | Data de Vencimento `10/10/2026`; $ Valor `475,00`. Direita "Próximas Parcelas" (cabeçalho escuro Parcela · Data · Valor; 19–23, `475,00` editável). Cancelar · Ok (cinza até alterar).

## S15 — Plano e Ficha Clínica

Acordeões com cabeçalho gradiente cinza e chevron. **Planos de Tratamento Aprovados:** `05/05/2025` | Profissional: **EVERSON JUNIOR** (laranja) | Valor Total: `R$ 16.400,00` | Status: chip amarelo "Em aberto". **Ficha Clínica:** select "Listar Procedimentos ▾"; "🖨 Imprimir" e "⊕ Novo" laranja; tabela Ações · Data (sublinhada) · Dente · Procedimentos Executados · Profissional · Detalhes Próx. Consulta · Obs · Assinatura Paciente, zebra vazia.

## S16 — Fotos

Lateral ≈310px: "Pastas" + ‹; "＋ Nova Pasta"; "📁 Todas as Fotos e Pastas 0" (borda laranja). Principal: "Câmera Intraoral" (tint) e "Adicionar Foto" (laranja); cartão vazio: ilustração foto/lupa, "Nenhuma foto adicionada", "Adicione fotos, exames ou radiografias para visualizá-los aqui."

## S17 — Fichas Especialidades

Lateral "Fichas Especialidades" + ‹; "📁 Todas as Fichas 0". Principal "Todas as Fichas" 700 ≈28px; "＋ Nova Ficha"; vazio: fichas com dentes + lupa, "Nenhuma ficha cadastrada", "Crie uma nova ficha para começar o acompanhamento do paciente."
**Modal Nova Ficha de Especialidade** ≈600px: select com prancheta "Selecione uma ficha de especialidade..."; campo "Descrição"; Cancelar · Criar.

## S18 — Odontograma

Esquerda ≈1130px "Odontograma": select "Permanente ▾", "🦷 Dentição mista", expandir ⤢. Dentes realistas; rótulos Vestibular/Oclusal/Palatina; numeração 18…11 | 21…28; pontilhado; 48…41 | 31…38 com Lingual/Oclusal/Vestibular; pontilhado vertical. Legenda: ● A realizar (vermelho) · ● Executado (verde) · ● Existente (azul).
Direita "Procedimentos" + "🖨 Imprimir": "＋ Adicionar procedimento" (laranja); tabela Data · Dente · Procedimento: `05/05/2025` chip "Arcada Superior" `4300 - Prótese Total` ⋮; `05/05/2025` "Arcada Inferior" `PROTOCOLO ALL ON FOUR` ⋮; rodapé chip "2" + "procedimentos".

## S19 — Anamnese

"Anamnese" 700 ≈28px; botão ⟳ e "＋ Nova Anamnese". Vazio: prancheta com checks e ⊕ laranja; "Paciente sem anamnese preenchida"; "Registre o histórico de saúde do paciente, receba alertas importantes e agilize a emissão de documentos com assinatura eletrônica."
**Modal Nova Anamnese** ≈1050px: "Selecione o tipo de anamnese" radios Nova (marcado) / Última preenchida; "Escolha o responsável pelo preenchimento da anamnese"; cartões **Paciente** (relógio "Otimização de tempo de consulta e agenda.", pessoa "Engajamento e protagonismo do paciente.", prancheta "Padronização e qualidade dos dados.") e **Profissional** (raio "Precisão técnica imediata.", coração "Atendimento personalizado.", balão "Flexibilidade para adaptar perguntas."). Cancelar · "Criar anamnese" (desabilitado até escolher).

## S20 — Documentos

"Adicionar Arquivo" e "Adicionar Documento" (laranja). Tabela Opções · Data (sublinhada) · Nome · Obs · Assinatura; zebra; "Dados não encontrados."; paginação Anterior | "Página 1 de 1" | "8 linhas ▾" | Próxima.

## S21 — Recibos

"Recibos" 700 ≈28px. Vazio: recibo "R$" com lupa dormindo; "Ainda não existem recibos gerados"; "Emita recibos para documentar os pagamentos realizados pelos pacientes na clínica."

## S22 — Agendamentos (histórico)

"Agendamentos" 700 ≈28px + download + impressora. Tabela Data · Horário · Status · Profissional · Procedimentos · Observação · Marcador / Categoria (≈56px/linha). Status bolinha + texto: 4-Atendido (verde), Agendado (cinza), Excluído (claro), 1-Confirmado (verde-azulado). Linhas: 28/09/2026 17:00 às 17:30 4-Atendido EVERSON JUNIOR · 21/09/2026 14:00 às 14:30 4-Atendido EVERSON JUNIOR · 12/05/2026 14:00 às 15:00 Agendado VITOR BAGGIO · 11/02/2026 10:30 às 11:30 Excluído VITOR BAGGIO · 10/02/2026 10:30 às 11:00 Agendado VITOR BAGGIO · 26/11/2025 16:00 às 17:00 1-Confirmado VITOR BAGGIO · 10/09/2025 15:30 às 16:00 Agendado VITOR BAGGIO ACOMPANHAMENTO · 10/09/2025 14:30 às 15:00 4-Atendido EVERSON JUNIOR. Vazios = "-". Rodapé "11 Registros"; "Linhas por página [10 ▾]"; "Página 1 de 2"; « ‹ › ».

## S23 — Exames

Sem imagem. Padrão S16/S21: título, ação laranja, cartão vazio "Nenhum exame adicionado".

## Dados de demonstração

- Agenda: profissionais do protótipo (Marina, Thiago, Leonardo, Raissa, Vitor; 16/7/6/4/10).
- Ficha: **ROSANGELA BARBOSA OLIVEIRA DE LIMA** (RL) — Visão Geral, Orçamentos, Financeiro; **ANA MARIA SILVA ROCHA** (AR) — demais abas.
- Usuário: **JOÃO GABRIEL SILVA REIS**, Auxiliar Técnico.

## Critérios de aceite

1. Header 64px cinza-chumbo, ícones de linha, usuário idêntico; "Voltar para Agenda" nas telas de paciente.
2. Laranja em botões/abas/links/radios/checkboxes; azul só em Adicionar/Aprovar do orçamento.
3. Home idêntica (S01).
4. Agenda: grade conforme protótipo (congelada).
5. Cabeçalho do paciente idêntico (12 abas).
6. Cada aba idêntica, com estados vazios ilustrados.
7. Modais: Informações do paciente, Orçamento, Parcelas, Confirmar Recebimento, Editar Parcela, Nova Ficha de Especialidade, Nova Anamnese.
8. Textos exatos.
9. Screenshot 1917×1030 vs referência sem divergência além de dados dinâmicos.
10. Sem erros TS/ESLint; testes passando; multi-tenant e RBAC intactos.
