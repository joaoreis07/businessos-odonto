# FUNCIONALIDADES — checklist do software odontológico completo

**Atualizado:** 13/10/2026 (Etapa 1 — fundação)
**Legenda:** ✅ feito · 🟡 parcial · ⬜ pendente · 🚫 fora de escopo
**Fonte:** `docs/referencia/prompt-cursor-reconstrucao-total.md` Parte 5. "Feito" exige: funciona no `/app/*` com dados reais, tenantId + RBAC, estados de tela, testes, visual conforme STATUS-TELAS.

> Estado atual em uma frase: a demo tem Home S01 melhorada (ainda não idêntica), UI kit em `/demonstracao/ui` e header laranja/chumbo em `/app/*` (exceto agenda congelada). Finance e Billing não foram tocados.

## M1. Home e navegação (Etapa 1)

| Item | Demo | App | Status |
|------|------|-----|--------|
| Saudação por horário + 3 cards (S01) | 🟡 visual alinhado à referência (não idêntico) | 🟡 header novo; corpo ainda é o dashboard antigo | 🟡 |
| Atalhos configuráveis | ⬜ | ⬜ | ⬜ |
| Widgets opcionais do dia (consultas, aniversariantes, retornos, contas) | ⬜ | 🟡 `dashboard-overview` tem alertas | 🟡 |
| Busca global (⌘K) | ✅ paleta demo | 🟡 `command-palette` | 🟡 |
| Menu lateral | ✅ | ✅ | ✅ |
| Notificações (sino) | 🟡 lista fixa, sem badge | 🟡 alerts do dashboard, sem badge | 🟡 |
| Header 64px cromo chumbo (`#292d36`) | ✅ demo | ✅ `/app/*` exceto agenda (`AgendaAppHeader`) | 🟡 |
| UI kit (`src/ui`) + `/demonstracao/ui` | ✅ | — | ✅ |

## M2. Pacientes (Etapa 2)

| Item | Status |
|------|--------|
| Lista com busca (nome, CPF, telefone, prontuário) | 🟡 busca por nome |
| Filtros (ativo/inativo, profissional, tag, aniversário, inadimplente, sem retorno) | ⬜ |
| Ordenação e paginação | ⬜ |
| Cadastro rápido (nome + telefone) | ⬜ |
| Cadastro completo (modal S07, 3 abas) | 🟡 form simples |
| Foto do paciente | ⬜ |
| Detecção de duplicados + mesclagem | ⬜ |
| Responsável legal/financeiro, familiares | ⬜ |
| Tags/marcadores, origem "Como conheceu?" | ⬜ |
| Consentimento LGPD | ⬜ |
| Importação CSV / exportação | ⬜ |
| Histórico de alterações (AuditLog) | 🟡 modelo existe, UI não |
| Aniversariantes | ⬜ |
| Inativar/reativar/excluir (soft) | 🟡 soft delete parcial |
| Ficha imprimível | ⬜ |
| Cabeçalho (avatar, nome, telefone + WhatsApp, Ativo, 6 ícones, 12 abas) | ⬜ (abas atuais diferem) |
| Visão Geral — 6 cartões + Notas Gerais com estados vazios ilustrados | ⬜ |
| Alertas de saúde na ficha e na agenda | ⬜ |

## M3. Agenda — funcionalidades (Etapa 6; visual congelado)

| Item | Demo | App | Status |
|------|------|-----|--------|
| Criar por clique em horário vazio (tooltip) | ✅ | ✅ | ✅ |
| Novo ▾: Agendamento / Bloqueio / Lista de espera / Encaixe | 🟡 só Agendamento | 🟡 | 🟡 |
| Editar / cancelar com motivo / excluir (soft) / desfazer | 🟡 editar e cancelar | 🟡 | 🟡 |
| Remarcar arrastando (dnd-kit) | ⬜ | 🟡 drag existe em `AgendaView` | 🟡 |
| Redimensionar duração | ⬜ | ⬜ | ⬜ |
| Copiar/duplicar | ⬜ | ⬜ | ⬜ |
| Validação de conflito + encaixe consciente | ⬜ | 🟡 `agenda.service` checa conflito | 🟡 |
| Ciclo de status completo + histórico | 🟡 5 status | 🟡 | 🟡 |
| Sala de espera / "Chegou" | ⬜ | ⬜ | ⬜ |
| Procedimentos múltiplos, duração calculada, categoria/marcador | ⬜ | ⬜ | ⬜ |
| Paciente novo inline | ⬜ | ⬜ | ⬜ |
| Recorrência e retornos | ⬜ | ⬜ | ⬜ |
| Lista de espera / desmarcações (toggles do popover) | 🟡 toggles sem dados | ⬜ | ⬜ |
| Almoço/bloqueios/escalas/exceções | 🟡 hachura fixa | ⬜ | ⬜ |
| Configurações (9 opções) com persistência por usuário | 🟡 4 opções, sem persistência | ⬜ | 🟡 |
| Visão Dia (colunas por profissional) | ✅ | ⬜ | 🟡 |
| Visão Semana (um dia → um profissional) | ✅ | ✅ | ✅ |
| Visão Mês (opcional) | ⬜ | ⬜ | ⬜ |
| Imprimir / exportar | 🟡 `window.print` | ⬜ | 🟡 |
| Confirmação automática, lembretes, pós-atendimento | ⬜ | ⬜ | ⬜ |
| Link de agendamento online | ⬜ | ⬜ | ⬜ |
| Alertas de retorno na sidebar | ⬜ | ⬜ | ⬜ |
| Tempo real / bloqueio otimista | ⬜ | ⬜ | ⬜ |
| Permissões por profissional | ⬜ | 🟡 RBAC por módulo | 🟡 |

## M4. Orçamentos e Planos (Etapa 3)

| Item | Status |
|------|--------|
| Lista S08 (STATUS, DATA, TRATAMENTO, RESPONSÁVEL, CONTRATO, VALOR) | 🟡 lista existe, visual diferente |
| Modal Orçamento Material (S09) com odontograma de seleção | 🟡 `budget-editor-screen` parcial |
| Tabelas de preço, busca por código/nome | ⬜ |
| Dentição, dentista por item, desconto item/total | 🟡 |
| Aprovar total/parcial, reprovar, expirar, duplicar, agrupar | 🟡 aprovar simples |
| Versões/histórico | ⬜ |
| PDF / WhatsApp / e-mail | ⬜ |
| Contrato + assinatura eletrônica | ⬜ |
| Geração automática de lançamento financeiro + plano ao aprovar | 🟡 lançamento sim, plano não |
| Link público de aprovação | ⬜ |
| Funil/alertas de orçamentos parados | ⬜ |

## M5. Financeiro (Etapa 4)

| Item | Status |
|------|--------|
| Aba Financeiro do paciente (S10) com status 1-2-3-4 | ⬜ (ver Q4 em DECISOES) |
| Menu ⋮ (S11) | ⬜ |
| Modal Parcelas (S12) | ⬜ — hoje parcelas em Contas a Receber |
| Confirmar Recebimento (S13) | 🟡 baixa existe, modal diferente |
| Editar Parcela (S14) | ⬜ |
| Boleto / Pix / cartão / cheque / múltiplas | ⬜ (ver Q5) |
| Mensalidades e crédito do paciente | ⬜ |
| Recibos (numeração, PDF) | 🟡 `/recibo/[paymentId]` |
| NFSe | ⬜ |
| Régua de cobrança / inadimplentes | ⬜ |
| Caixa, contas a pagar, fluxo, DRE, conciliação OFX, centros de custo | 🟡 contas a pagar/receber básicos |
| Comissões/repasse, taxas de cartão, metas | ⬜ |
| Centavos + arredondamento testado | 🟡 revisar `finance.service` |
| Estornos com auditoria | ⬜ |

> Pendência registrada pelo dono (regra de memória): UX de "Nova venda"/parcelas no CRM — **não implementar até autorização explícita**.

## M6. Prontuário e clínico (Etapa 5)

| Item | Status |
|------|--------|
| Odontograma (S18) realista, FDI, legenda, histórico, procedimentos | 🟡 `odontogram-canvas` existe, visual diferente |
| Plano e Ficha Clínica (S15) | 🟡 `treatment-plans` básico |
| Evolução com ditado por voz, assinatura, versionamento | ⬜ |
| Anamnese (S19) Nova/Última, Paciente × Profissional, modelos, alertas | 🟡 `clinical-records` básico |
| Fichas Especialidades (S17) + modal | ⬜ |
| Periograma, ortodontia, implantes, prescrições, atestados, termos | ⬜ |
| Fotos (S16), pastas, Câmera Intraoral, comparativo | ⬜ |
| Exames (S23) | ⬜ |
| Documentos (S20), modelos, PDF, assinatura | ⬜ |
| Recibos aba (S21) | ⬜ |
| Agendamentos aba (S22) | ⬜ |

## M7. Comunicação (Etapa 7)

Tudo ⬜ (há `communications` com modelos de mensagem, sem integração).

## M8. Estoque, laboratório, compras (Etapa 8)

🟡 `inventory` básico (itens e movimentações); lotes/validade, baixa por procedimento, compras, laboratório ⬜.

## M9. Relatórios (Etapa 8)

🟡 `reports` com alguns indicadores; exportação, agendamento, auditoria de acesso ⬜. Prioridades em Q9.

## M10. Convênios/TISS (Etapa 8, opcional)

🚫 até aprovação (Q6).

## M11. Administração, segurança, SaaS (Etapa 9)

🟡 usuários/perfis fixos (RBAC por enum), Billing Stripe existente (não alterar), auditoria modelo; permissões granulares, LGPD, 2FA, backup/exportação, onboarding, API pública ⬜.

## M12. Portal do paciente (Etapa 9)

⬜.
