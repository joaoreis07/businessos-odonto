# Relatório completo — trabalho no frontend Nivora Odonto

**Data:** 03/11/2026
**Repositório:** `C:\dev\businessos-odonto`
**Branch:** `etapa-1-fundacao`
**Commit do código:** `7267287` — `feat: improve Nivora frontend pilot screens`
**Push:** enviado para `origin/etapa-1-fundacao`

## Resumo

Foram ajustados o shell compartilhado e partes visuais do Dashboard, Pacientes, Financeiro, Central de Inteligência, Relatórios e Configurações. Também foram acrescentados casos Playwright para capturas autenticadas em `1536×1024`, a dimensão das imagens fornecidas.

A Agenda foi capturada em múltiplas dimensões, mas seu componente não foi reconstruído nesta etapa. A clínica demonstrativa isolada, as validações completas de interação e a regressão global também não foram concluídas. Portanto, este trabalho é um avanço parcial e as telas não foram declaradas idênticas às referências.

## Alterações por área

### Shell compartilhado

- Ajustada a altura global do cabeçalho para 70 px via `--nivora-header-height`.
- Ligado o botão desktop de menu ao estado de recolhimento da sidebar.
- Ajustadas dimensões e espaçamentos da navegação lateral, com a marca visível na sidebar.
- Ajustada a largura máxima da busca no cabeçalho.
- Mantida a estrutura do shell compartilhado para as rotas autenticadas e demonstração.
- O componente `Brand` passou a usar o ícone dental azul claro na variante sobre fundo escuro.

Arquivos: `src/modules/app-shell/components/app-frame.tsx`, `app-header.tsx`, `app-sidebar.tsx`, `nivora-app-header.tsx`, `src/modules/demo/components/demo-app-frame.tsx`, `src/shared/components/brand.tsx`, `src/styles/theme.css`.

### Dashboard

- Substituída a composição anterior por uma página com indicadores, agenda do dia, atividade recente, alertas de inteligência, resumos de pacientes e tratamentos e ações rápidas.
- Os indicadores usam o DTO e as regras já existentes; receita recebida não é confundida com orçamento.
- A atividade semanal usa as séries documentadas de agendamentos e novos pacientes.
- O botão de atualização evita chamadas concorrentes e apresenta erro de carregamento sem simular sucesso.
- Incluído teste de captura em `1536×1024`, além dos tamanhos desktop, tablet e celular já cobertos.

Arquivo principal: `src/modules/dashboard/components/nivora-dashboard-view.tsx`.

### Agenda

- Não houve reconstrução direta de `agenda-view.tsx` ou das regras de agendamento.
- Acrescentado teste de captura autenticada em `1536×1024`.
- Também foram geradas capturas desktop, tablet e mobile pela suíte já existente.
- A captura atual mostra zero consultas na data corrente e três profissionais cadastrados. A imagem de referência tem outra data e conjunto de dados; não foram criados agendamentos artificiais.

### Pacientes

- No desktop, a primeira linha real passa a ser selecionada uma única vez, abrindo o painel lateral de detalhes.
- Ajustada a largura do painel para aproximar a proporção da referência.
- Acrescentada captura em `1536×1024` da listagem com painel aberto.
- Nenhum paciente foi criado, editado ou excluído por essa alteração.

Arquivos: `src/modules/patients/components/patients-view.tsx`, `patient-list-detail-panel.tsx`.

### Central de Inteligência

- Reduzidos espaçamentos verticais e metadados repetidos das oportunidades em desktop para mostrar mais registros por tela.
- Fonte e prioridade redundantes foram ocultadas em desktop; permanecem os badges e metadados úteis, e o conteúdo detalhado continua disponível em telas menores.
- Pesquisa, filtros, paginação e ações existentes foram mantidos.
- Adicionada captura de referência em `1536×1024`.

Arquivo: `src/modules/intelligence/components/intelligence-opportunity-list.tsx`.

### Financeiro

- Reduzidos de seis para quatro os indicadores principais: recebido, despesas pagas, saldo do período e valores a receber.
- Vencidos e percentual de inadimplência continuam no resumo de Contas a receber; valores pendentes continuam no resumo de Contas a pagar.
- Ajustadas as cores do gráfico de fluxo para verde em recebimentos e vermelho em pagamentos.
- As operações de pagamento, recebimento e consulta continuam usando componentes e ações existentes.
- Adicionada captura de referência em `1536×1024`.

Arquivos: `src/modules/finance/components/global-finance-view.tsx`, `global-finance-charts.tsx`.

### Relatórios

- Reorganizada a Visão geral em quatro indicadores e uma grade com evolução de atendimentos, procedimentos, cadastros, situação de orçamentos, tratamentos, horários e equipe.
- Os gráficos são compostos apenas com dados presentes no DTO de relatórios.
- Gráficos sem registros mostram uma mensagem compacta, reduzindo grandes áreas vazias.
- Comparação com período anterior permanece disponível.
- Adicionada captura de referência em `1536×1024`.

Arquivo: `src/modules/reports/components/nivora-reports-view.tsx`.

### Configurações

- A aba Geral passou a exibir resumo da clínica, plano, contato, endereço, CNPJ quando disponível, identidade visual, dias e horário de atendimento, preferências e acesso.
- Os botões do resumo levam às telas existentes de Clínica, Agenda ou permissões; a edição continua nos formulários originais.
- Foram usados somente valores já carregados para a clínica e configurações.
- Adicionada captura de referência em `1536×1024`.

Arquivo: `src/modules/settings/components/settings-view.tsx`.

### Testes de captura

Foram adicionados casos em `1536×1024` nos arquivos:

- `tests/visual/nivora-agenda-final-capture.spec.ts`
- `tests/visual/nivora-dashboard-capture.spec.ts`
- `tests/visual/nivora-finance-capture.spec.ts`
- `tests/visual/nivora-intelligence-capture.spec.ts`
- `tests/visual/nivora-pacientes-capture.spec.ts`
- `tests/visual/nivora-reports-capture.spec.ts`
- `tests/visual/nivora-settings-capture.spec.ts`

## Capturas geradas

As imagens são artefatos locais ignorados pelo Git, em `tests/visual/output/`:

- Dashboard: `nivora-dashboard/app-dashboard-reference-1536x1024.png`
- Agenda: `nivora-agenda-final/app-agenda-reference-1536x1024.png`
- Pacientes: `nivora-pacientes/app-pacientes-reference-1536x1024.png`
- Central: `nivora-intelligence/app-intelligence-reference-1536x1024.png`
- Financeiro: `nivora-finance/app-finance-reference-1536x1024.png`
- Relatórios: `nivora-reports/app-reports-reference-1536x1024.png`
- Configurações: `nivora-settings/app-settings-geral-reference-1536x1024.png`

As capturas foram feitas com login de teste na clínica local atual. O PostgreSQL local estava saudável em `localhost:5433`. Os registros existentes, inclusive registros de teste já persistidos, foram preservados.

## Validação realizada

- `npm run typecheck --ignore-scripts`: passou após as alterações de Relatórios e Configurações.
- `npm run lint --ignore-scripts`: passou anteriormente nesta sessão, com avisos do projeto; não foi repetido após todos os últimos ajustes.
- Agenda e Pacientes: 8 testes Playwright passaram (capturas desktop/tablet/mobile e referência).
- Agenda, Inteligência, Financeiro e Relatórios: 16 testes Playwright passaram antes dos ajustes visuais finais nesses módulos.
- Financeiro após seu ajuste: 5 testes passaram.
- Relatórios após a reorganização: captura final da referência passou. Uma execução anterior expirou aguardando o título durante uma sessão de autenticação instável; repetida com novo login, passou.
- Inteligência após compactar as linhas: 4 testes passaram.
- Configurações após a nova visão Geral: 2 testes passaram.
- O teste da barra lateral mediu cerca de 486 ms até estabilizar a largura, incluindo a transição CSS de 200 ms; a ação é local no cliente, sem chamada ao servidor.

Os testes acima são principalmente de renderização e captura. Não equivalem a uma validação completa de todos os botões, formulários, permissões ou fluxos de negócio.

## Integridade e escopo

- Não foram alterados backend, DTOs, serviços, banco, schema Prisma, migrações, permissões ou dados persistidos.
- Não foi executado reset do banco nem remoção de volumes Docker.
- Os arquivos não rastreados preexistentes em `.cursor/` ficaram fora do commit.
- Sem commits adicionais de código além do identificado no cabeçalho deste relatório até esta atualização documental.

## Pendências

1. Comparar visualmente cada captura com sua imagem de referência e iterar até corrigir divergências reais.
2. Reconstruir a Agenda de forma completa; neste trabalho foi acrescentada apenas a captura de referência.
3. Executar testes funcionais para criação/edição, filtros, paginação, exportação, modais e permissões.
4. Executar suítes unitária, integração e regressão global.
5. Investigar e validar o ambiente demonstrativo: tenant isolado, dados coerentes, acesso e bloqueio contra outras clínicas.
6. Investigar os dados de teste persistidos na clínica local sem apagá-los.

A referência usa dados de julho/2026, enquanto o ambiente capturado está em novembro/2026 e possui poucos ou nenhum registro em certos períodos. Essa diferença explica estados vazios e limita a comparação visual; nenhum dado fictício foi introduzido para preencher os componentes.
