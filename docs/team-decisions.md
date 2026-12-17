# Decisões organizacionais e pendências — CAR Fácil

Registro público preparado para a Issue #4, em 16/12/2026. Contém apenas assuntos organizacionais não sensíveis e categorias de decisões a tratar em privado. Não formaliza acordos financeiros, atribuições pessoais ou uma licença do projeto.

A [estrutura e a matriz RACI propostas](team-organization.md) definem os códigos funcionais utilizados aqui. O [CONTRIBUTING](../CONTRIBUTING.md) continua sendo a referência do fluxo de trabalho; os [requisitos](requirements.md), o [escopo](mvp-scope.md) e o [aceite](acceptance-criteria.md) permanecem nos documentos próprios.

## Fontes e limitações

| Fonte consultada | Utilização e limite |
| --- | --- |
| `InovaCAR.pdf`, cópia local do Edital ENAP nº 299, de 04/11/2026 | Consultados os itens de representação, recebimento, participação, propriedade intelectual e publicação, com páginas indicadas nos documentos. Não foi feita confirmação de retificações ou dos complementos vigentes. O PDF permanece fora do repositório. |
| `InovaCAR_Resumo_do_Projeto.pdf`, planejamento v1.0 de 08/12/2026 | P. 1 registra a composição prevista e decisões de funções/representação ainda a acordar; p. 5 aponta disponibilidade, direitos e acordos internos pendentes. Dados e acordos pessoais não são reproduzidos. O resumo não substitui o edital. |
| README, CONTRIBUTING e documentação da Issue #2 | Confirmam licença pendente, responsabilidade humana, revisão ambiental e decisões de produto ainda abertas. Sua existência não comprova aprovação coletiva das propostas organizacionais. |
| Issues existentes, em consulta somente leitura de 16/12/2026 | A [Issue #4](https://github.com/InovaCAR-Project/InovaCAR-Project/issues/4) está aberta, P0, sem responsável atribuído e sem comentários de formalização. Vínculos pertinentes incluem #2, #3, #5, #10, #35 a #42, preservando suas prioridades. Nenhuma Issue foi alterada. |
| Inspeção local e metadados do GitHub, em 16/12/2026 | Repositório público; nenhum arquivo de licença do projeto encontrado na estrutura inspecionada; a API do repositório retornou licença não identificada (`license: null`). Essa observação não resolve direitos ou acordos fora das fontes consultadas. |
| [Orientação do GitHub sobre licenciamento](https://docs.github.com/en/repositories/managing-your-repositorys-settings-and-features/customizing-your-repository/licensing-a-repository) | Referência sobre visibilidade pública, visualização/fork e declaração de licença. Não é parecer sobre a titularidade das contribuições deste projeto. |

Todos os documentos locais indicados estavam acessíveis. Briefing dos Desafios, Manual do Participante, cronograma e formulário não foram consultados; sua conferência integra ORG-011 e se relaciona a DEC-009 da Issue #2. Não foi apresentada evidência de escolha de representante, distribuição individual de funções, disponibilidade acordada ou aprovação de licença.

## Como interpretar o registro

- **Confirmada:** decisão com aprovação comprovada, data e evidência permitida para o registro público. Nenhuma nova decisão coletiva deste registro recebe esse estado nesta tarefa.
- **Proposta:** alternativa concreta preparada para discussão e aprovação, sem efeito de atribuição ou autorização presumida.
- **Pendente:** assunto sem definição/evidência suficiente; depende da deliberação ou conferência indicada.

Constatações como repositório público ou ausência de licença identificada são fatos da inspeção, não decisões coletivas confirmadas. ORG-001 a ORG-014 identificam somente decisões organizacionais deste registro; não substituem nem alteram DEC-001 a DEC-009 dos requisitos.

Para assuntos privados, pendente significa que não há confirmação pública autorizada suficiente neste registro. Esse estado não afirma a inexistência de conversas ou acordos fora das fontes consultadas, nem permite divulgar seu teor.

## Tabela de decisões

As funções responsáveis abaixo indicam quem deverá preparar ou deliberar sobre o assunto **se a estrutura for aprovada**. Não há atribuição a pessoas ou alteração de assignees. EQP representa a deliberação coletiva; COO facilita o registro e não recebe poder de aprovação individual das decisões coletivas.

| Identificador | Assunto | Descrição pública | Função responsável pela decisão | Dependências | Situação |
| --- | --- | --- | --- | --- | --- |
| ORG-001 | Estrutura e RACI | Revisar as funções e os pontos de execução/aprovação da matriz simplificada. | EQP; COO prepara, TEC e PAM consultados | Composição prevista, CONTRIBUTING e escopo | Proposta |
| ORG-002 | Atribuições e disponibilidade | Confirmar aceite, capacidade e acúmulo de funções; registrar somente o efeito funcional autorizado em público. | EQP e funções envolvidas; COO organiza | ORG-001; confirmação privada de participação/disponibilidade | Pendente |
| ORG-003 | Representação oficial | Escolher, obter aceite e formalizar a representação aplicável, com identificação e trâmites em ambiente privado. | EQP; COO prepara, REP exerce após confirmação | Edital, item 4.3; ORG-002 e ORG-011 | Pendente |
| ORG-004 | Acompanhamento e redistribuição | Avaliar o processo proposto de tarefas, bloqueios, revisão de progresso e repasse com aceite. | EQP; COO prepara, TEC/PAM/QUA consultados | CONTRIBUTING; ORG-001/002/005 | Proposta |
| ORG-005 | Forma de deliberação e cadência | Acordar como registrar aprovação coletiva e a periodicidade de revisão, sem presumir quórum, horários ou compromissos individuais. | EQP; COO facilita | Consulta à equipe prevista; CONTRIBUTING; limites de publicação | Pendente |
| ORG-006 | Licença do código do projeto | Avaliar e decidir eventual licença e condições de distribuição, com aprovação explícita antes de criar LICENSE. | EQP; TEC e DOC preparam a avaliação | ORG-007/008/009/010/011; DEC-008 | Pendente |
| ORG-007 | Licenças de bibliotecas e ferramentas | Completar inventário de componentes efetivamente usados, textos/avisos e condições pertinentes à distribuição. | EQP; TEC e DOC consolidam, funções técnicas consultadas | Versões efetivamente adotadas; inventário parcial abaixo | Pendente |
| ORG-008 | Condições de uso dos dados | Avaliar autorização, atribuição e redistribuição das bases antes de adoção ou demonstração. | EQP; PAM e DGE preparam | Issue #5; DEC-001 e DEC-008; fonte/recorte aprovados | Pendente |
| ORG-009 | Direitos sobre conteúdos e materiais | Verificar permissões de uso/adaptação e publicação de textos, imagens e materiais de apresentação, preservando autorizações pessoais em privado. | EQP; COA e DOC preparam, PAM consultado | Fontes e permissões; Issues #6 a #10, #40 e #41; ORG-011 | Pendente |
| ORG-010 | Contribuições e propriedade intelectual | Avaliar autoria, autorização de contribuições e direitos necessários à licença/distribuição; termos individuais permanecem privados. | EQP; COO organiza a consulta competente | Histórico e origem das contribuições; disposições do edital | Pendente |
| ORG-011 | Edital e complementos | Conferir documentos vigentes e compatibilidade da organização, representação, direitos e divulgação antes da formalização/submissão. | EQP; REP e DOC preparam, TEC/PAM consultados | Itens 2.3–2.4, 12 e 13 do edital; DEC-009 e Issue #42 | Pendente |
| ORG-012 | Ambiente privado e comunicação | Acordar canal, acesso e guarda de informações internas e comunicação de segurança, divulgando somente orientações não sensíveis autorizadas. | EQP; COO prepara | CONTRIBUTING e minimização de informações públicas | Pendente |
| ORG-013 | Assuntos financeiros internos | Tratar exclusivamente em privado as categorias financeiras listadas neste documento, sem publicar condições ou presumir acordo. | EQP; COO organiza, REP consultado quando confirmado | ORG-003/011/012 | Pendente — tratamento privado |
| ORG-014 | Participação e continuidade | Tratar em privado entrada/saída, continuidade e eventuais substituições; publicar apenas a atualização funcional autorizada. | EQP; COO facilita, REP/TEC/PAM consultados conforme o caso | ORG-002/003/010/011/012 | Pendente — tratamento privado |

Decisões sobre produto, como abrangência territorial ou regras de análise, continuam nos registros da Issue #2. A confirmação de ORG-001 não aprova automaticamente essas decisões, uma licença ou a representação oficial.

## Licenciamento: estado atual e avaliação necessária

**O licenciamento do projeto permanece pendente.** Não foi encontrado arquivo de licença do projeto, o README não atribui uma e o GitHub não identifica uma licença. Nenhum LICENSE foi criado ou proposto com texto de uma licença específica nesta tarefa.

A visibilidade pública torna o conteúdo acessível na plataforma, incluindo visualização e fork nos termos aplicáveis do GitHub. Ela não define, por si, as permissões de uma licença de código aberto para uso, modificação e distribuição. A escolha de termos deve considerar os direitos e materiais envolvidos, conforme a [orientação do GitHub](https://docs.github.com/en/repositories/managing-your-repositorys-settings-and-features/customizing-your-repository/licensing-a-repository). Não se conclui nesta documentação a titularidade ou a validade jurídica de um acordo.

| Objeto de avaliação | O que precisa ser conferido | Registro relacionado |
| --- | --- | --- |
| Código produzido para o projeto | Origem, autoria e autorizações das contribuições; permissões e condições desejadas para distribuição; decisão coletiva explícita. | ORG-006 e ORG-010 |
| Bibliotecas e ferramentas | Componentes diretos/transitivos e versões efetivamente distribuídas, licenças, avisos de atribuição e condições que precisam ser preservadas. Componentes futuros exigirão avaliação quando adotados. | ORG-007 |
| Bases de dados | Licença/condições da fonte, autorização de acesso e reutilização, atribuição, eventuais restrições e limites de publicação. Dado acessível publicamente não é tratado como autorização irrestrita. | ORG-008; DEC-001/008 |
| Textos, imagens e materiais de apresentação | Fonte, direitos de uso, adaptação e divulgação; autorizações individuais e materiais restritos ficam fora deste repositório. | ORG-009 |
| Propriedade intelectual das contribuições | Direitos necessários para incorporar e distribuir o trabalho, preservando em privado termos pessoais/contratuais. Uso de IA ou acesso ao histórico não substitui essa verificação. | ORG-010 |
| Disposições do desafio | Conferência do edital e complementos sobre direitos, sigilo, recursos de terceiros e publicação da proposta; avaliação competente quando necessária. | ORG-011 |

### Inventário parcial observado no ambiente

Na leitura dos metadados do `.venv`, sem instalar ou alterar pacotes, foram identificadas as declarações abaixo:

| Componente | Versão observada | Declaração de licença nos metadados |
| --- | --- | --- |
| Flask | 3.1.3 | BSD-3-Clause |
| python-dotenv | 1.2.2 | BSD-3-Clause |
| pytest, usado em desenvolvimento/testes | 9.0.3 | MIT |
| Werkzeug, dependência transitiva observada | 3.1.9 | BSD-3-Clause |

Este inventário é parcial: não verifica todos os componentes, seus textos de licença, a distribuição final ou a compatibilidade do conjunto. As declarações de bibliotecas não licenciam o código produzido pela equipe nem representam seleção de licença para o projeto. PostgreSQL/PostGIS, Leaflet, Dexie.js, Shapely e GeoPandas continuam sujeitos à avaliação correspondente quando forem efetivamente adotados; não são declarados integrados por aparecerem na stack planejada.

### Pontos do edital para conferência de direitos

A cópia local trata, na p. 7, da atuação das instituições promotoras quanto à titularidade (12.1), comunicação de novos processos de propriedade intelectual (12.2), sigilo (12.4), uma opção mediante termo de cessão de uso (12.5) e direitos/originalidade de terceiros e contribuições (12.6–12.7). Na p. 8, aborda condições de recursos de terceiros (13.1) e publicação de documentos da proposta (13.4).

Esses itens precisam ser avaliados no contexto da solução e dos complementos. Este registro não transforma a opção do item 12.5 em licença escolhida, nem toma a publicação prevista no item 13.4 como aprovação de termos de licença para todo o código. Não foi elaborado termo de cessão ou conclusão jurídica definitiva; dúvidas devem receber avaliação competente antes da decisão correspondente.

## Categorias de decisões privadas

O registro público limita-se à existência dos seguintes assuntos a tratar em ambiente privado:

- Divisão de eventual premiação.
- Responsabilidade por impostos e despesas.
- Distribuição de custos.
- Participação e desistência de integrantes.
- Propriedade intelectual e condições individuais sobre contribuições.
- Responsabilidades relacionadas ao recebimento de valores.

Não há valores individuais, percentuais, nomes, documentos, informações bancárias, condições de rateio ou termos contratuais neste registro. A definição do ambiente privado e de quem pode acessar seus registros permanece em ORG-012. Não criar anexos, modelos de acordo preenchidos ou referências públicas que exponham seu conteúdo. A escolha pública de uma licença, se aprovada, deve respeitar esse limite e as autorizações necessárias.

## Atualização do registro e evidência de aprovação

Para uma decisão pública passar de proposta/pendente a confirmada, registrar data, resultado não sensível, função/instância de aprovação, dependências atendidas e referência de evidência autorizada. Uma Issue aberta, um commit documental ou um PR integrado não comprovam, isoladamente, a escolha de representante, atribuições individuais ou acordo de licença.

Quando a deliberação tiver conteúdo privado, registrar em público somente o estado não sensível necessário e autorizado, sem copiar termos, assinaturas ou dados de acesso. A guarda da evidência completa deve respeitar ORG-012. Não registrar aprovação por silêncio ou presumir quórum enquanto ORG-005 estiver pendente.

Preservar o fluxo manual do CONTRIBUTING. Esta tarefa não altera a situação das Issues ou configurações do GitHub. Os registros da Issue #2 não são reclassificados, e suas pendências permanecem válidas.

## Atendimento documental e pendências da Issue #4

Foram preparados estrutura funcional, RACI, distinção da representação, processo de acompanhamento, avaliação de licenciamento e registro público sem acordos privados. Esses artefatos atendem à preparação documental para revisão, com funções e processo ainda propostos.

Continuam necessárias a aprovação coletiva, a confirmação de atribuições e disponibilidade, a escolha/formalização do representante, a definição de governança e ambiente privado e as decisões de direitos/licenciamento aplicáveis. Nenhuma nova decisão coletiva foi marcada como confirmada. A Issue #4 não deve ser considerada integralmente concluída enquanto suas decisões obrigatórias permanecerem pendentes.
