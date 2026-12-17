# Organização da equipe — CAR Fácil

Proposta documental da Issue #4, em 16/12/2026. A composição prevista é de cinco integrantes, sendo três da programação e dois da engenharia ambiental. A confirmação dos integrantes, a distribuição das funções e a disponibilidade dependem de deliberação da equipe; nenhuma pessoa é designada por este documento.

O [registro de decisões](team-decisions.md) concentra fontes, situação do licenciamento e pendências ORG-001 a ORG-014. A proposta segue o [guia de contribuição](../CONTRIBUTING.md) e preserva os [requisitos](requirements.md), o [escopo](mvp-scope.md) e os [critérios de aceite](acceptance-criteria.md). As decisões DEC-001 a DEC-009 da Issue #2 continuam com o estado registrado nos documentos próprios.

## Estrutura funcional proposta

Os códigos abaixo representam funções, sem equivalência automática a integrantes ou cargos. Uma pessoa poderá acumular funções compatíveis com sua competência e disponibilidade, desde que haja aceite explícito e que as revisões necessárias sejam planejadas. As dez áreas não exigem dez pessoas nem uma hierarquia adicional.

| Função | Área e responsabilidade proposta | Limite da atribuição |
| --- | --- | --- |
| COO | **Coordenação do projeto:** organizar prioridades já estabelecidas, dependências, acompanhamento e deliberações; facilitar redistribuição de tarefas. | Não decide sozinha representação, licença ou compromissos privados; decisões coletivas precisam de registro. |
| REP | **Representação oficial:** exercer o ponto focal formal perante a organização do desafio após escolha e formalização pela equipe. | Não é automaticamente coordenação do projeto, liderança técnica, titular de todas as contribuições ou aprovador de toda alteração. |
| TEC | **Coordenação técnica:** alinhar contratos, arquitetura existente, integração, revisão técnica e dependências entre módulos. | Não substitui revisão ambiental nem autoriza mudanças de escopo ou de licença por iniciativa própria. |
| FRO | **Frontend e acessibilidade:** executar interfaces, estados de interação, recursos locais da interface e verificações de acessibilidade pertinentes à entrega. | Metas de acessibilidade dependem de testes; não há conformidade presumida. |
| BAC | **Backend e integração:** executar contratos HTTP, validação de entradas, respostas e integração com os módulos previstos no escopo. | Não pressupõe acesso operacional ao SICAR/MIR nem implementa funcionalidades fora do MVP. |
| DGE | **Banco de dados e geoprocessamento:** preparar modelo, importação autorizada e processamento geométrico conforme decisões técnicas e ambientais aprovadas. | Fonte disponível não equivale a fonte autorizada; referências espaciais e interpretações dependem da revisão competente. |
| PAM | **Pesquisa e validação ambiental:** avaliar fontes, processos de retificação, critérios e interpretação dos resultados e limitações. | Não apresenta uma interseção como prova de invasão, titularidade ou irregularidade; não declara pesquisa de campo inexistente. |
| COA | **Conteúdo educativo e orientação:** preparar explicações, guia, conteúdos e canais oficiais para revisão ambiental. | Conteúdo proposto só é apresentado como validado após revisão; nenhum procedimento oficial é executado pela aplicação. |
| QUA | **Testes e qualidade:** organizar cenários, evidências, regressões e verificações proporcionais, incluindo os fluxos integrados e offline. | Teste ignorado ou não executado não é aprovação; evidências da fundação não validam funcionalidades futuras. |
| DOC | **Documentação e submissão:** manter instruções, referências, evidências e materiais de apresentação; preparar a conferência da submissão. | Publicação de conteúdo, envio oficial e declarações sobre a equipe dependem de autorização e das revisões aplicáveis. |

**EQP** identifica a equipe em deliberação coletiva. É uma instância de decisão usada na matriz, sem designação de pessoas, quórum ou regra de votação por presunção. A forma de aprovação precisa ser acordada em ORG-005.

O enquadramento técnico ou ambiental de uma função indica a competência necessária, sem distribuir os três integrantes de programação ou os dois de engenharia ambiental por posição. A equipe deverá avaliar acúmulo de tarefas, continuidade e capacidade de revisão em ORG-002.

## Matriz RACI simplificada — proposta

- **R:** função responsável pela execução da entrega.
- **A:** função ou instância responsável pela aprovação da entrega.
- **C:** funções consultadas antes da decisão ou entrega.
- **I:** funções informadas sobre o resultado.

Cada linha tem um ponto de execução e um ponto de aprovação, podendo consultar várias competências. R/A iguais representam a mesma função em atividades distintas; isso não comprova revisão independente por outra pessoa. A distribuição real e a revisão humana seguem o CONTRIBUTING, inclusive o registro de limitações e de eventuais exceções a aprovar pela equipe.

Ser A na matriz não concede permissão no GitHub, representação formal ou autorização financeira. Decisões coletivas e revisão especializada continuam necessárias onde indicadas. A matriz inteira está **proposta**, vinculada a ORG-001, e só passa a orientar atribuições efetivas após aprovação e aceite das funções.

| Entrega ou atividade | R | A | C | I | Vínculos existentes |
| --- | --- | --- | --- | --- | --- |
| Organização, distribuição de funções e proposta de disponibilidade | COO | EQP | TEC, PAM, DOC | Demais funções | Issue #4; ORG-001/002/005 |
| Formalização da representação e organização do ponto focal | REP | EQP | COO, DOC | Demais funções | #4 e #42; ORG-003/011 |
| Contratos e plano de integração técnica dentro do escopo | TEC | TEC | FRO, BAC, DGE, PAM, QUA | COO, DOC | #2, #19, #20, #21 e #23 |
| Interface, mapas e acessibilidade da interação | FRO | TEC | PAM, COA, QUA | BAC, DOC | #11 a #16 e #35 |
| API, validação de entradas e integração do backend | BAC | TEC | FRO, DGE, QUA | PAM, DOC | #19 a #22 |
| Base demonstrativa, modelo e processamento geoespacial | DGE | TEC | PAM, BAC, QUA | FRO, DOC | #23 a #27 e #34 |
| Pesquisa de fontes e validação de interpretações ambientais | PAM | PAM | DGE, TEC, COA | COO, DOC, QUA | #5, #6, #7 e #10 |
| Conteúdo educativo, guia e canais oficiais | COA | PAM | FRO, DOC | COO, QUA | #8, #9 e #16 |
| Recursos PWA, armazenamento local e estados de conexão | FRO | TEC | BAC, DGE, QUA, PAM | DOC | #28 a #31 e #36 |
| Plano de testes, qualidade e evidências de integração | QUA | TEC | FRO, BAC, DGE, PAM | COO, DOC | #32 a #37 |
| Documentação técnica e organização de evidências públicas | DOC | TEC | QUA, PAM, FRO, BAC, DGE | COO, REP | #38; documentação dos requisitos |
| Preparação dos materiais de apresentação e submissão | DOC | EQP | REP, TEC, PAM, QUA | COO | #39 a #42 |
| Encaminhamento da submissão já revisada e autorizada | REP | EQP | DOC, COO, TEC, PAM | QUA | #42; ORG-003/011 |
| Preparação da deliberação sobre licenças e direitos | COO | EQP | TEC, DGE, PAM, COA, DOC | REP, FRO, BAC, QUA | #4, #5 e #37; ORG-006 a ORG-011 |

Nas entregas geoespaciais, a aprovação técnica da implementação exige a evidência de revisão ambiental quando a interpretação a requerer. Na submissão, a aprovação coletiva dos materiais antecede o envio. A existência de uma linha na matriz não atribui a função a uma pessoa nem autoriza executar essas entregas nesta tarefa documental.

## Representação formal e coordenações

A cópia local do Edital ENAP nº 299/2026 foi consultada nos trechos abaixo. Os documentos complementares vigentes ainda precisam de conferência, registrada em ORG-011. A síntese orienta a preparação da decisão e não substitui a leitura do edital ou uma avaliação jurídica quando necessária.

| Referência da cópia local | Responsabilidade ou condição identificada | Encaminhamento organizacional proposto |
| --- | --- | --- |
| Item 4.3, p. 3 | O grupo indica representante na inscrição; a pessoa atua como ponto focal para comunicações e pagamento de eventual prêmio. | Escolher e obter aceite em decisão coletiva; guardar identificação e trâmites pessoais em ambiente privado. ORG-003 permanece pendente. |
| Item 3.7, p. 2 | Há regra específica sobre o recebimento de eventual premiação pelo representante ou pessoa indicada. | Conferir procedimento e responsabilidades em privado; não publicar dados de recebimento ou presumir acordo de distribuição. |
| Item 9.2, p. 6 | Na aceleração, se a iniciativa participar dessa fase, ao menos uma pessoa participante deve estar presente nas atividades previstas. | Conferir a condição nos complementos e acordar cobertura compatível com disponibilidade real. Não presumir que essa pessoa será sempre o representante nem fixar compromisso individual. |
| Item 13.10, p. 8, e itens 2.3–2.4, p. 2 | Participantes devem acompanhar o edital, documentos complementares e comunicações oficiais. | Propor que REP acompanhe comunicações e DOC organize a conferência, mantendo a responsabilidade coletiva pela revisão. |

**Representação formal** trata da interlocução prevista no edital. **COO** organiza o trabalho e as decisões. **TEC** orienta a execução e a integração técnica. O acúmulo dessas funções é possível apenas se escolhido e aceito; uma função não gera automaticamente as outras.

Não há representante escolhido ou formalizado nas fontes consultadas. Publicamente, registrar apenas o estado da decisão e a existência de formalização quando houver evidência suficiente e autorização. Identificadores pessoais, documentos, contatos privados e condições de recebimento não pertencem a este repositório. Uma substituição futura exige avaliação do procedimento aplicável e decisão registrada, sem presumir que basta alterar uma Issue.

## Disponibilidade e acompanhamento — proposta

O processo deve aproveitar as Issues e PRs já previstos no CONTRIBUTING, com registros curtos e ligados à entrega. Não são criados agenda fixa, jornada, escala ou compromisso individual.

1. **Selecionar a próxima entrega:** considerar P0/P1/P2, critérios, dependências e decisões pendentes. A coordenação facilita a proposta de divisão; as funções envolvidas confirmam sua capacidade de assumir a atividade.
2. **Acordar disponibilidade:** tratar capacidade e limitações individuais no ambiente privado escolhido pela equipe. Na Issue pública, registrar somente impacto na entrega, função responsável e necessidade de redistribuição, sem motivos pessoais ou detalhes da agenda.
3. **Acompanhar execução:** manter objetivo, critérios, dependências e estado real da Issue conforme o CONTRIBUTING. Os estados e labels continuam sujeitos às decisões/configurações ali indicadas; esta proposta não os cria no GitHub.
4. **Comunicar bloqueio:** registrar o impedimento técnico ou decisório, a dependência, a função que pode ajudar e a condição de retomada. Se o motivo for privado, registrar apenas seu efeito no trabalho.
5. **Revisar periodicamente:** combinar uma cadência viável em ORG-005 e rever também o progresso nos marcos de entrega ou quando surgir bloqueio relevante. Examinar o concluído com evidência, o próximo trabalho e o que precisa de decisão, sem inventar prazos nesta proposta.
6. **Redistribuir quando necessário:** consultar as funções afetadas, obter aceite de quem receberá a atividade e registrar o repasse público sem razões pessoais. Preservar contexto, critérios e evidências; não atribuir tarefa automaticamente a alguém indisponível.
7. **Revisar e integrar:** aplicar as verificações e revisões técnicas/ambientais pertinentes. Commit, push, abertura de PR, merge e mudanças de configuração permanecem ações manuais do desenvolvedor, conforme o guia existente.

Para mudanças de participação ou desistência, discutir condições pessoais, contratuais e patrimoniais em privado. Publicar somente a atualização funcional necessária e autorizada para continuidade do projeto. Não presumir cessão de direitos ou exoneração de obrigações pela troca de responsável em uma Issue.

## Tomada de decisões e governança

Uma decisão deve indicar assunto, alternativas, dependências e competências consultadas. Propostas de escopo, representação, organização ou licença seguem para a deliberação coletiva aplicável; decisões técnicas e ambientais também precisam do parecer competente quando necessário.

Registrar o resultado não sensível em [team-decisions.md](team-decisions.md), com evidência de aprovação, data e referência permitida. Enquanto a forma de deliberação não estiver acordada em ORG-005, não presumir maioria, unanimidade, prazo de resposta ou aprovação pelo silêncio. Publicação de um PR ou criação de uma Issue não é, por si, aprovação coletiva.

Em caso de discordância ou ausência de informação essencial, manter a decisão pendente e registrar o bloqueio da entrega correspondente. Evitar que uma aprovação técnica seja apresentada como aprovação de licença, de acordo privado ou de conteúdo ambiental.

## Limite entre registro público e ambiente privado

Este documento contém funções, proposta de processo e responsabilidades genéricas. O registro público complementa a rastreabilidade do produto. O ambiente privado deverá guardar os detalhes pessoais e acordos internos, com acesso e forma de guarda a definir em ORG-012.

As categorias de assuntos privados são relacionadas somente em [team-decisions.md](team-decisions.md), sem valores, percentuais, dados pessoais, documentos ou termos de acordo. Não são criados modelos de contrato nem acordos financeiros nesta tarefa.

## Situação da proposta

Estrutura funcional, RACI e acompanhamento estão preparados para revisão. Aprovação coletiva, atribuições efetivas, representante e disponibilidade continuam pendentes. A documentação não concede permissões nem altera o funcionamento da aplicação ou o fluxo de contribuição. A Issue #4 permanece dependente dessas decisões obrigatórias para sua conclusão integral.
