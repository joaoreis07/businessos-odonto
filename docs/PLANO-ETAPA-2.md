# Plano da Etapa 2 — REVISADO em 19/10/2026

Este documento **substitui** o plano S05–S08 anterior. Se algo aqui divergir do texto antigo, **vale esta revisão**.

**Regra:** construir cada tela a partir da imagem em `docs/referencia/telas/`. É proibido reaproveitar o visual das páginas antigas. Reaproveitar só a lógica (serviço, Prisma, permissão).

**Cromo:** laranja/chumbo (`--primary #F26A21`, `--header #1F242C`, Roboto). A Agenda permanece congelada.

**Ordem:** uma subtarefa por vez; um commit por subtarefa; `typecheck + lint + vitest + agenda-freeze`. Ao fim de cada bloco (2.0–2.3, 2.4–2.8, 2.9–2.12, 2.13–2.16) parar para aprovação do dono.

## Subtarefas

| # | O quê | Telas | Status |
|---|-------|-------|--------|
| 2.0 | Header, banners, abas, cabeçalho (seção 3) | faixa de cima de tela_6 | em andamento |
| 2.1 | 12 rotas de abas com loading/vazio/erro/permissão | — | pendente |
| 2.2 | Visão Geral do zero | tela_6, tela_7 | pendente |
| 2.3 | Modal Informações do paciente | tela_8 | pendente |
| 2.4 | Agendamentos, Recibos, Documentos, Exames | tela_24, 25, 26 | pendente |
| 2.5 | Fotos, Fichas + modal Nova Ficha | tela_17, 19, 20 | pendente |
| 2.6 | Plano e Ficha Clínica | tela_18 | pendente |
| 2.7 | Anamnese + modal | tela_22, 23 | implementado (27/10; revisão visual pendente) |
| 2.8 | Odontograma | tela_21 | **aprovado** (27/10/2026; refinamento visual futuro) |
| 2.9 | Orçamentos lista | tela_9 | pendente |
| 2.10 | Modal Orçamento | tela_10, 11 | pendente |
| 2.11 | Checkout visual (sem imagem) — **parar** | derivado de tela_15/16 | pendente |
| 2.12 | Aprovar → checkout → lançamento/parcelas/plano | — | pendente |
| 2.13 | Financeiro lista + menu ⋮ | tela_12, 13 | pendente |
| 2.14 | Parcelas, Recebimento, Editar Parcela | tela_14, 15, 16 | pendente |
| 2.15 | Adicionar Lançamento / Mensalidades / Crédito — **parar** | derivado | pendente |
| 2.16 | E2E orçamento → checkout → financeiro → recibo | — | pendente |
| 2.17 | Gates, STATUS-TELAS, BUGS | todas | pendente |

## 2.0 — o que entra

- Busca do header ≤ 615 px; em largura estreita a busca encolhe, os 4 ícones não. Em ≥ 1775 px a busca permanece centralizada (S01).
- Sem faixa “Demonstração com dados fictícios…” e sem barra “Gostou do que viu?” nas telas de paciente e na agenda.
- Abas em faixa de largura total, 18 px / 500 / `#555`, sublinhado 3 px só no texto, 12 nomes da referência.
- Cabeçalho: avatar 130 px `#F0F0EF` sem borda; nome 34 px maiúsculas; celular + WhatsApp preenchido `#25D366`; “Não informado” sem ícone verde; badge Ativo `#1FA24A`.
- Seis ícones com ação: excluir (nome + `patients:delete`), inativar (`patients:manage`), imprimir, copiar link; monitor e globo “Em breve”.

## O que não entra na 2.0

Corpo da Visão Geral, modal tela_8, orçamentos, financeiro, migração (`unitId`, consentimento), rotas por aba (isso é 2.1).
