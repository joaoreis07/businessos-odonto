# Prontuário BusinessOS Odonto

## Entrega

Aplicação React/Vite, sem dependências adicionais. Interface em português, azul
`#0066FF`, 12 abas, componentes reutilizáveis e layouts adaptáveis.

| Aba | Implementação |
| --- | --- |
| Visão Geral | Grade de três colunas, dados cadastrais, contato, complemento, alertas e notas locais. |
| Orçamentos | Lista, busca demonstrativa, seleção de dentes, inclusão explícita, remoção, totais, salvamento e confirmação de aprovação. |
| Financeiro | Lançamento de referência de Rosangela, menu contextual, cancelamento local de pagamento, formulários de lançamento e mensalidades. |
| Fotos | Pastas locais, validação de tipo/tamanho e pré-visualização de imagens. |
| Plano e Ficha Clínica | Acordeões, plano de Ana Maria com status “Em aberto”, tabela clínica e inclusão de registro livre. |
| Fichas de Especialidades | Estado vazio, seleção de modelo vazio demonstrativo e criação local. |
| Odontograma | SVGs com morfologias distintas, seis vistas, numeração FDI, seleção sincronizada por dente, dentição mista e procedimentos locais. |
| Anamnese | Estado vazio, escolha do responsável, criação inicialmente desabilitada e rascunho demonstrativo. |
| Documentos | Tabela vazia, arquivos locais, registros textuais e remoção confirmada. |
| Exames | Tela derivada mínima, arquivo local e visualização. |
| Recibos | Estado vazio; recibos demonstrativos somente quando solicitados ao receber uma parcela. |
| Agendamentos | Oito linhas legíveis de Ana Maria, paginação demonstrativa, exportação CSV dos dados disponíveis e impressão pelo navegador. |

## Referências e dados

O ZIP foi extraído; LEIA-ME e INVENTARIO foram lidos e as 21 imagens
06–26 foram abertas individualmente.

Rosangela é o contexto inicial. O menu de opções do paciente permite trocar
explicitamente para Ana Maria. Também é possível abrir `/?paciente=ana`.
Trocar de contexto reinicia a demonstração, conforme indicado no próprio modal.
Trocar de aba não muda o paciente.

Não foram criadas linhas ausentes do histórico de agendamentos. As parcelas
11–24 de Ana Maria são um contexto financeiro de referência separado, acessível
por “Parcelas da referência”; não estão vinculadas ao lançamento de Rosangela.

## Verificações executadas

- `pnpm build`.
- `pnpm exec tsc --noEmit`.
- Chromium via Chrome DevTools Protocol, navegando pelas 12 abas sem exceções
  JavaScript e mantendo o paciente.
- Criação de nota; edição e cancelamento de cadastro.
- Procedimento preparado sem alterar o total; inclusão dos dentes 28/38
  resultando em R$ 225,80; salvamento na lista.
- Anamnese inicialmente desabilitada, seleção de dente e recebimento local
  da parcela 18 sem emitir recibo quando “Sem recibo” está selecionado.
- Capturas desktop das 12 abas e captura móvel da Visão Geral.
  Revisão visual direta da Visão Geral, Fotos, Odontograma e Agendamentos.
  Visão Geral a 390 px sem transbordamento horizontal.

O formatador prescrito `pnpm format` foi executado nos arquivos de interface.
Ele removeu separadores de três tipos inline; esses tipos foram expandidos e
a verificação TypeScript foi executada novamente com sucesso.

## Limitações e diferenças

- **Nenhum backend real:** estado exclusivamente em memória. Recarregar perde
  alterações. Não são utilizados localStorage, autenticação, autorização,
  trilha de auditoria ou armazenamento clínico seguro.
- Não há integração bancária, fiscal, assinatura digital ou câmera intraoral.
  A impressão usa o navegador e não constitui documento oficial.
- Novos lançamentos/mensalidades são resumidos localmente; a abertura e edição
  de suas parcelas ainda não estão implementadas. A ação informa essa limitação,
  sem mostrar parcelas de outro lançamento.
- Aprovar orçamento não gera recebíveis, planos ou contratos automaticamente.
  O catálogo contém somente o procedimento demonstrado nas referências.
- Anamnese e fichas não inventam questionários oficiais. Contato usa telefone e
  email; dados complementares usam observações. Esses interiores são derivados.
- O odontograma é vetorial simplificado e não tem precisão clínica validada.
  As ilustrações dos estados vazios são novas interpretações vetoriais azuis,
  não os ativos gráficos originais.
- A interface conserva as principais composições, mas não é pixel-perfect:
  cabeçalho adaptado, breadcrumb, tipografia, espaçamentos, ícones e proporções
  diferem das capturas. Não houve comparação automatizada pixel a pixel nem
  revisão visual individual de todos os modais.
- Nem todos os fluxos foram exercitados: seletor de arquivo, impressão,
  download CSV, geração com recibo e todas as larguras intermediárias exigem
  validação adicional.
- Agenda geral e BusinessOS Finance **não foram modificados**.

## Arquivos

`src/App.tsx`, `src/ui.tsx`, `src/Odontogram.tsx`, `src/index.css`,
`index.html` e este relatório.
