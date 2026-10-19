# Plano da Etapa 2 — Paciente (S05 a S08, lista e cadastro)

Aguardando aprovação do plano. Nenhum código desta etapa será editado antes disso. A Etapa 1.2 foi fechada em 19/10/2026 (`docs/RELATORIO-ETAPA-1.2.md`). Isso não autoriza começar este plano.

Numeração usada aqui, como pedida:

| Item | Imagem | O que é | No inventário |
|------|--------|---------|----------------|
| S05 | `tela_6.png` (faixa de cima) | Cabeçalho + 12 abas | S05 |
| S06 | `tela_6.png` (corpo) | Visão Geral, parte de cima | S06 |
| S07 | `tela_7.png` | Visão Geral rolada, cartões vazios e Notas Gerais | ainda descrito como S06 |
| S08 | `tela_8.png` | Modal Informações do paciente, 3 abas | chamado de S07 |

A aba Orçamentos (`tela_9.png`, S08 do inventário) não entra nesta etapa.

Cromo: laranja/chumbo (`--primary #F26A21`, `--header #1F242C`, Roboto). A agenda não é alterada.

## Ordem

1. S05 cabeçalho e abas
2. S06 Visão Geral (topo)
3. S07 Visão Geral (Notas Gerais e vazios)
4. S08 modal Informações do paciente
5. Lista, busca e cadastro
6. Duplicados e mesclagem
7. Importação CSV

Cada sub-etapa: teste que falha primeiro, um commit, `pnpm typecheck`, `pnpm lint`, `pnpm test` e o congelamento da agenda 5/5. Sem `any`, sem enfraquecer teste existente.

## S05 — Cabeçalho

- Rotas: `/demonstracao/pacientes/[id]` e `/app/patients/[id]`.
- Componentes: o cabeçalho que já existe na ficha (`PatientRecord` / equivalente da demo). Evoluir, não reescrever a ficha inteira.
- Referência: `docs/referencia/telas/tela_6.png`.
- Conteúdo: avatar com iniciais (foto só na etapa em que o upload existir), nome em maiúsculas, telefone com WhatsApp ou "Não informado", badge Ativo, 6 ícones à direita (lixeira, bloquear, impressora, monitor, globo, link), 12 abas: Visão Geral, Orçamentos, Financeiro, Fotos, Plano e Ficha Clínica, Fichas Especialidades, Odontograma, Anamnese, Documentos, Exames, Recibos, Agendamentos. Aba ativa com texto laranja e sublinhado de 3 px.
- Estados: loading com skeleton da mesma altura; paciente inexistente no tenant mostra "Dados não encontrados."; sem `patients:view`, "Você não tem permissão para acessar este módulo".
- As abas que ainda não são desta etapa abrem o que já existe, sem redesenhar Orçamentos nem Financeiro.

## S06 e S07 — Visão Geral

- Rota: aba Visão Geral nas duas fichas acima.
- Componente: `PatientOverviewTab` (e o equivalente da demo, se a demo precisar mostrar o mesmo layout).
- Referências: `tela_6.png` e `tela_7.png`.
- Cartões: Informações do paciente (Cadastro, Contato, Complemento), Próximo agendamento, Alerta de retorno, Anamnese, Orçamentos em aberto, Notas Gerais.
- Vazios com o texto da referência, quando existir: "Sem próximo agendamento", "Nenhuma foto adicionada" não é desta aba; os cartões vazios usam a ilustração já prevista e a frase da imagem.
- Notas Gerais: criar, listar e arquivar nota do paciente, com `tenantId`. Nota clínica não se apaga de verdade: soft delete e `AuditLog`.
- Alertas de saúde (alergia e condições marcadas) aparecem na ficha. Levar o mesmo alerta para o card da agenda fica registrado como dependência, sem mudar o visual congelado nesta etapa.
- Estados: loading, vazio, erro com "Tentar novamente", sem permissão.

## S08 — Modal Informações do paciente

- Abre da Visão Geral e do cadastro. Três abas, como em `tela_8.png`: Dados cadastrais, Contato, Complemento.
- Componente: evoluir `PatientFormDialog`.
- Validação Zod no servidor: CPF válido, telefone com máscara, data de nascimento como data civil (`YYYY-MM-DD`) sem deslocar fuso.
- Salvar gera `AuditLog` (quem, quando, antes, depois).
- Estados do modal: pendente no botão, erro de validação em pt-BR, erro de rede com nova tentativa.

## Lista, busca e cadastro

- Rotas: `/app/patients` e `/demonstracao/pacientes`.
- Busca por nome, CPF e telefone, paginada. Nada de renderizar a lista inteira.
- Cadastro rápido (nome + telefone) e cadastro completo (o modal S08).
- CPF e telefone mascarados na borda da UI. Valor guardado sem máscara inconsistente: CPF só dígitos, telefone só dígitos.
- Estados: loading, "Nenhum paciente encontrado" (ou o texto exato da referência, se a imagem tiver outro), erro, sem permissão.

## Duplicados e mesclagem

- Duplicata: mesmo CPF no tenant, ou mesmo nome + data de nascimento.
- Avisar antes de gravar. Mesclar: um registro permanece, o outro fica com `deletedAt`, vínculos (consultas, orçamentos) passam para o que permanece, `AuditLog` com o antes/depois.
- Não mesclar entre tenants.

## Importação CSV

- Por último. Arquivo do tenant, pré-visualização, linhas inválidas não entram, duplicata segue a regra acima.
- Sem upload de foto. Sem planilha de exemplo com dado real.

## Prisma

Reaproveitar `Patient` (`companyId` é o tenant). Já tem `deletedAt`, `createdById`, `updatedById`, CPF, telefone, nascimento, notas.

Não existe hoje: `unitId`, consentimento LGPD. A migração desta etapa, se aprovada, só adiciona:

- `Patient.unitId` opcional (nulo). Nenhuma linha antiga quebra. Não tornar obrigatório.
- Registro de consentimento LGPD (quem consentiu, quando, versão do texto), ligado ao paciente e ao `companyId`. O texto jurídico continua "a validar com jurídico": não gravar prazo de 20 anos nem outro número.

Nada de `Float` para dinheiro. Esta etapa não mexe em Finance nem Billing.

## Servidor

- Toda leitura e escrita filtra `companyId` da sessão. `findFirst({ where: { id, companyId } })`.
- Permissão no servidor: `patients:view` para ler, `patients:manage` para criar, editar, mesclar, importar e soft delete.
- Zod em toda action. Soft delete. `AuditLog` em criar, editar, excluir, mesclar e importar.
- Seed demo não roda em produção (já recusado se `NODE_ENV=production`) e não roda ao criar clínica.

## Testes escritos antes do código

- Isolamento: tenant A não lê, edita nem mescla paciente do tenant B.
- Permissão: papel sem `patients:manage` não grava.
- CPF inválido recusado; CPF válido aceito.
- Duplicata por CPF e por nome + nascimento.
- Paginação não devolve a página seguinte misturada.
- AuditLog com ator, instante e o antes/depois.
- Agenda congelada continua 5/5 em todo commit.

## Riscos e perguntas

- Q7: `unitId` nulo nesta migração. Confirmar se a coluna entra agora ou só quando existir a tela de unidade.
- Consentimento: qual texto e qual versão mostrar. Prazo de prontuário continua a validar com jurídico.
- Os 6 ícones do cabeçalho (excluir, bloquear, imprimir, abrir em monitor, globo, copiar link) têm ação nesta etapa ou só o desenho, com a ação na etapa da aba correspondente?
- Mesclagem com parcela financeira: esta etapa não altera Finance. Se o paciente tiver parcela, a mesclagem espera a Etapa 4 ou só reaponta `patientId`?
- CSV: tamanho máximo e se a importação roda na hora ou em job. Em serverless, arquivo grande não deve segurar o request.

Aguardando aprovação do plano.
