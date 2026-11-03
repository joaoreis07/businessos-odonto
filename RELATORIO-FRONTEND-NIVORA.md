# Relatório de trabalho — Nivora Odonto

Data: 03/11/2026  
Branch: `etapa-1-fundacao`

## Alterações

- Dashboard reorganizado com indicadores e dados vindos do DTO existente; estados vazios continuam refletindo os dados reais da clínica.
- Shell compartilhado ajustado para a marca, cabeçalho e navegação recolhível.
- Pacientes abre o painel do primeiro registro real em desktop; painel dimensionado para a referência.
- Financeiro reorganizado em quatro indicadores principais; valores de vencidos e contas a pagar permanecem visíveis. Cores do fluxo aproximadas à referência.
- Central de Inteligência com linhas mais compactas.
- Relatórios com visão geral em grade usando séries já fornecidas pelo DTO e estados vazios compactos.
- Configurações com visão geral de clínica, logo, horário, preferências e acesso, usando valores existentes.
- Casos Playwright de captura adicionados em 1536×1024 para comparação com as imagens.

## Validação executada

- `npm run typecheck --ignore-scripts`: passou após as alterações de Relatórios e Configurações.
- Playwright autenticado: Agenda/Pacientes 8 passaram; Agenda/Inteligência/Financeiro/Relatórios 16 passaram antes do ajuste de Relatórios; Financeiro 5 passaram após ajuste; Relatórios 2 passaram na captura final 1536×1024; Inteligência 4 passaram; Configurações 2 passaram na captura final 1536×1024.
- PostgreSQL Docker em `localhost:5433`: container saudável.
- Capturas recentes em `tests/visual/output/` para Dashboard, Agenda, Pacientes, Central de Inteligência, Financeiro, Relatórios e Configurações.

## Limitações e pendências

As referências contêm dados de julho/2026; a clínica local está em novembro/2026 e não possui consultas no período atual. As capturas preservam essa diferença real, sem inserir dados artificiais. As telas não foram aprovadas como visualmente idênticas. A clínica demonstrativa isolada e os fluxos completos de interação/regressão ainda não foram concluídos.

Não houve alteração de backend, DTO, schema, migrações ou dados do banco. Os arquivos preexistentes e não rastreados em `.cursor/` foram deixados fora do commit.
