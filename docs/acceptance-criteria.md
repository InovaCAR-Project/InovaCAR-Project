# Critérios de aceite do MVP — CAR Fácil

Plano de verificação proposto na Issue #2, em 14/12/2026. Não é um relatório de testes executados. Os requisitos e seus critérios individuais estão em [requirements.md](requirements.md); prioridades, fontes e decisões pendentes estão em [mvp-scope.md](mvp-scope.md).

## Regras de aceite e preparação

Os critérios CA-RF-001 a CA-RF-020 e CA-RNF-001 a CA-RNF-014 formam o catálogo individual. As matrizes abaixo os agrupam por módulo e integração sem substituir suas condições. Os critérios detalhados são propostas para revisão, e suas dependências pendentes devem ser resolvidas antes da aprovação de um resultado.

- O aceite obrigatório cobre as capacidades P0 e as condições de qualidade aplicáveis ao que for entregue. P1/P2 são verificados separadamente, sem serem apresentados como implementados se ausentes.
- RF-009 mantém P2 da Issue #27, mas a divergência DEC-005 impede declarar o aceite consolidado aprovado sem revisão da equipe. RF-019 é P2 proposto, com prioridade ainda pendente em DEC-006.
- Aprovar fontes/contratos/recorte e regras geoespaciais em DEC-001 a DEC-004; definir ambiente, dispositivos, rede, acessibilidade e metas mensuráveis em DEC-007; revisar privacidade em DEC-008 e complementos em DEC-009.
- Preparar dados autorizados ou sintéticos aprovados, com resultados de referência revisados pela área ambiental. Dados pessoais reais não são necessários para o roteiro. Os casos abaixo são cenários a preparar, não arquivos ou bases já existentes.
- Não usar dados oficiais ou profissionais restritos sem autorização. Quando a base for sintética, rotular toda a demonstração e não inferir cobertura real.

## Casos de referência a preparar

| Caso | Preparação e resultado de referência |
| --- | --- |
| CASO-01 | Cadastro conhecido, metadados e geometria válidos; nenhum indício de sobreposição na base de teste. |
| CASO-02 | Cadastros e geometrias com interseção previamente conhecida e revisada, distinguindo o imóvel selecionado dos demais. |
| CASO-03 | Apenas contato de borda, para verificar a distinção aprovada em DEC-004, sem inventar área de sobreposição. |
| CASO-04 | Contenção entre geometrias, para evitar testar somente cruzamento parcial. |
| CASO-05 | Identificador ausente da base e situação comprovadamente fora do recorte, quando distinguíveis pelo contrato; cobertura desconhecida deve continuar desconhecida. |
| CASO-06 | Campos e datas ausentes, com fonte conhecida e lacunas explicitamente esperadas. |
| CASO-07 | Geometria ausente, inválida ou incompatível com a referência aprovada; análise não realizada, com explicação. |
| CASO-08 | Falhas controladas de rede/API, resposta inválida e demora, sem alterar a interface artificialmente para produzir aparência de sucesso. |
| CASO-09 | Navegador sem espaço/permissão de armazenamento, dados locais removidos e falha durante salvamento. |

Regras, valores e tolerâncias esperados devem ser registrados antes de executar análises. Não escolher geometrias, medidas ou identificadores reais arbitrariamente para contornar decisões pendentes.

## Matriz por módulo e rastreabilidade

Os números de Issue apontam à tabela de fontes em [mvp-scope.md](mvp-scope.md). As áreas representam dependências técnicas, não atribuições pessoais ou novos serviços.

| Critério de módulo | Prioridade e requisitos | Evidência necessária para aceite | Dependências e Issues existentes |
| --- | --- | --- | --- |
| AC-MOD-01 — Consulta | P0; RF-001 e RF-002; RNF-003, RNF-006 e RNF-011 | Executar CA-RF-001/002 com entrada válida/inválida e CASO-05/08; comparar estados, respostas e mensagens, sem confundir falha com ausência. | Frontend ↔ backend ↔ base autorizada; DEC-001/002/003; #12, #19, #22 e #24. |
| AC-MOD-02 — Dados cadastrais | P0; RF-003 e RF-004; RNF-007 e RNF-008 | Conferir CA-RF-003/004 contra o registro de referência, incluindo CASO-06 e identificação sintética. | Fontes, importação e contrato ↔ frontend; DEC-001/003/008; #5, #13, #19 e #31. |
| AC-MOD-03 — Território | P0; RF-005 e RF-006; RNF-001, RNF-002 e RNF-009 | Conferir geometria, enquadramento, legenda e alternativa textual; executar CASO-07 sem resultado inventado. | Frontend ↔ backend ↔ dados/geoprocessamento; DEC-001/004/007; #14, #20, #23 e #26. |
| AC-MOD-04 — Indícios e explicações | P0; RF-007 e RF-008; RNF-004, RNF-008, RNF-009 e RNF-014 | Executar CASO-01 a CASO-04 e CASO-07; comparar com a referência, registrar revisão ambiental e conferir avisos também nos resultados salvos. | PostGIS/processamento ↔ API ↔ interface ↔ revisão ambiental; DEC-004; #7, #10, #15, #21, #27 e #34. |
| AC-MOD-05 — Guia | P0; RF-010; RNF-001, RNF-004 e RNF-014 | Conferir revisão, fonte/data e próximos passos; reabrir o guia salvo sem rede. Não executar ou sugerir que se executou retificação oficial. | Conteúdo ambiental ↔ interface ↔ persistência local; #6, #8, #16 e #29. |
| AC-MOD-06 — Educação e canais | P1; RF-011 e RF-012; RNF-001 e RNF-004 | Se entregues, conferir revisão, fonte, data e destino dos canais; informar dependência de rede para serviços externos. | Conteúdo ambiental ↔ interface; #9. Não bloqueia o fluxo P0 por ausência desse complemento. |
| AC-MOD-07 — Checklist | P2; RF-013; RNF-003, RNF-012 e RNF-014 | Se entregue, marcar/desmarcar, reabrir e conferir progresso local e ausência de afirmação de situação oficial. | Conteúdo ambiental ↔ interface ↔ persistência; #17. |
| AC-MOD-08 — Salvar e excluir | P0; RF-014 e RF-016; RNF-006, RNF-007 e RNF-012 | Conferir pacote completo, confirmação de salvamento, falha CASO-09, exclusão e reabertura sem o item; nenhuma alteração na fonte oficial. | Interface ↔ IndexedDB/Dexie ↔ revisão de privacidade; DEC-008; #29, #30 e #37. |
| AC-MOD-09 — Consulta offline e PWA | P0; RF-015, RF-018 e RF-020; RNF-005, RNF-011, RNF-012 e RNF-013 | Fechar/reabrir sem rede e sem servidor; conferir dados, geometria, análise e guia anteriores; testar cache, versão, ausência de itens salvos e limites de operações novas. | Recursos locais ↔ worker ↔ IndexedDB/Dexie ↔ navegador; DEC-007; #28, #29, #30 e #36. |
| AC-MOD-10 — Estados e datas | P0; RF-017; RNF-003, RNF-008 e RNF-011 | Executar navegador online/API indisponível, sem rede/item salvo e retorno da rede; conferir rótulos e datas sem resposta antiga de saúde no cache. | Frontend ↔ disponibilidade real da API ↔ metadados locais; #31 e #36. |
| AC-MOD-11 — Quantificação | P2; RF-009; RNF-008 e RNF-009 | Se entregue e após DEC-004/005, conferir áreas, unidades, denominador e tolerâncias contra resultados de referência; não omitir falhas com valor zero. | Geoprocessamento ↔ ambiental ↔ interface; #27 e #34. |
| AC-MOD-12 — Atualização manual | P2 proposto; RF-019; RNF-008, RNF-011 e RNF-012 | Após DEC-006, se entregue, atualizar online e interromper uma tentativa; conferir datas e preservação da cópia anterior. | Interface ↔ API ↔ dados locais; #31 e #36. |

RNF-010 aplica-se transversalmente: registrar contratos, arquitetura, revisão e testes apropriados, mantendo o P1 da ampliação de automação da #33. Os demais CA-RNF também devem ser verificados nas entregas pertinentes; a matriz não autoriza omitir critérios individuais. DEC-007 deve definir limites mensuráveis antes de aprovar desempenho ou compatibilidade.

## Fluxo integrado obrigatório proposto

Pré-condições: pacote de dados de teste aprovado e identificado, versões registradas, cópia local inicialmente vazia, conteúdo do guia revisado e aplicação acessível em origem segura compatível. Executar pelo menos as variantes com indício conhecido (CASO-02) e sem indício conhecido (CASO-01). Não interpretar esses cenários como validação com produtores reais.

| Etapa e critério | Ação de validação | Resultado verificável | Rastreabilidade |
| --- | --- | --- | --- |
| AC-INT-01 | Consultar online o imóvel pelo código de teste aprovado. | Localizar o registro correto ou exibir o estado apropriado, sem resultados inventados. | RF-001 e RF-002; AC-MOD-01 |
| AC-INT-02 | Examinar dados cadastrais e metadados. | Campos, situação disponível, fonte e datas correspondem à referência; lacunas e natureza sintética são explícitas. | RF-003 e RF-004; AC-MOD-02 |
| AC-INT-03 | Visualizar a geometria do imóvel. | Identificação, limites, legenda e informação textual correspondem ao registro e à referência aprovada. | RF-005 e RF-006; AC-MOD-03 |
| AC-INT-04 | Verificar possíveis sobreposições. | O caso positivo e o negativo seguem a referência; limites da base e do resultado estão visíveis, sem prova de invasão, titularidade ou irregularidade. Área/percentual ficam condicionados a RF-009 e DEC-005. | RF-007 e RF-008; AC-MOD-04 |
| AC-INT-05 | Acessar as orientações relacionadas ao resultado. | Guia revisado explica próximos passos e distingue preparação de execução oficial; nenhuma submissão é realizada. | RF-010; AC-MOD-05 |
| AC-INT-06 | Salvar o imóvel para consulta posterior. | Confirmar conjunto local necessário, incluindo dados, geometria utilizável, resultado anterior, metadados/limitações e guia, sem dados pessoais desnecessários. | RF-014; AC-MOD-08 |
| AC-INT-07 | Encerrar a aplicação, desligar a rede e indisponibilizar o servidor; reabrir na mesma origem. | Interface previamente preparada abre; os indicadores não apresentam API disponível com base em cache. | RF-017 e RF-020; AC-MOD-09/10 |
| AC-INT-08 | Selecionar o item salvo e examinar dados, geometria, análise e guia sem conexão. | O conteúdo anterior permanece disponível e identificado como salvo, com as mesmas referências; nenhuma nova análise de servidor é simulada. Operações novas dependentes de conexão são explicadas. | RF-004, RF-015, RF-017 e RF-018; AC-MOD-09/10 |

O fluxo P0 não exige checklist, cálculo quantitativo, catálogo educativo/canais ou atualização manual como substitutos das etapas acima. A divergência de cálculo quantitativo precisa de resolução formal em DEC-005 antes de aprovar a consolidação de escopo. Se algum complemento for exibido, aplicar também seu critério de módulo e os RNF pertinentes.

## Falhas e controles obrigatórios do roteiro

| Critério | Verificação e resultado esperado |
| --- | --- |
| AC-NEG-01 | Código vazio/inválido: mensagem acessível, sem consulta inválida tratada como sucesso e sem perda indevida da entrada. |
| AC-NEG-02 | Ausente/fora do recorte/cobertura desconhecida: aplicar o contrato aprovado; não confundir com erro de acesso nem declarar cobertura não conhecida. |
| AC-NEG-03 | Dados incompletos e geometria ausente/inválida: informar lacunas e análise não realizada, sem polígono inventado, zero automático ou conclusão ambiental indevida. |
| AC-NEG-04 | Navegador informa conexão com API desligada: indicar indisponibilidade real e permitir consultar dados anteriormente salvos; saúde não pode vir do cache. |
| AC-NEG-05 | Interromper/demorar uma solicitação e restabelecer a conexão: apresentar falha e nova tentativa compreensíveis, sem reescrever datas como se a atualização tivesse ocorrido. |
| AC-NEG-06 | Falta de espaço/permissão ou interrupção do salvamento: não anunciar sucesso parcial, não descartar cópia anterior válida e informar o limite. |
| AC-NEG-07 | Lista local vazia ou dados removidos pelo navegador: mostrar estado vazio sem inventar registros. Em primeiro acesso sem interface previamente armazenada, não prometer que a aplicação abrirá offline. |
| AC-NEG-08 | Excluir um item salvo e reabrir sem rede: o conteúdo excluído não reaparece e não há exclusão na fonte externa. Revisar comportamento em dispositivo compartilhado segundo DEC-008. |

Testar também as condições transversais CA-RNF: navegação por teclado/leitor de tela, tamanhos aprovados, mensagens, exposição de arquivos, rastreabilidade, falhas de armazenamento e perfis de rede. Não transformar testes ignorados, condições não exercitadas ou ausência de dados em aprovação.

## Dependências e sequência técnica

| Dependência | Entrega necessária e relação |
| --- | --- |
| Fontes e ambiental → dados | #5/#7 aprovam significado, cobertura e limitações; #23/#24/#25 estruturam e preparam dados autorizados/sintéticos com metadados. Sem isso, frontend e backend não podem presumir campos ou precisão. |
| Dados/geoprocessamento → backend → frontend | #26/#27 e revisão #10/#34 sustentam resultados de #20/#21 e sua representação em #14/#15. Contratos e casos devem ser acordados antes da integração. |
| Conteúdo ambiental → guia/interface | #6/#8/#10 alimentam #16 e sua cópia offline; #9 fornece o complemento educativo/canais. Nenhum conteúdo definitivo é inventado pela implementação. |
| API/interface → persistência local | Consulta e análise anteriores alimentam #29/#30; a persistência conserva metadados e limitações, sem nova análise no navegador. |
| PWA → offline de negócio → testes | #28 prepara os recursos da interface; #29/#30 acrescentam dados; #31 diferencia estados; #36 testa o conjunto. A evidência de #32 não conclui essa cadeia. |
| Qualidade → aceite integrado | #35 e #37 verificam interação, privacidade e integração; #33 amplia automação com prioridade P1; #38 atualiza documentação. O roteiro pode produzir evidência manual registrada sem alegar automação inexistente. |

Não há dependência presumida de uma integração operacional SICAR/MIR. Os vínculos acima descrevem trabalho futuro e não alteram arquitetura, prioridades ou situação das Issues.

## Registro de evidências e situação atual

Para cada execução futura, registrar versão/revisão do produto, origem e versão dos dados, natureza sintética ou autorizada, recorte, regras/tolerâncias aprovadas, navegador/sistema/dispositivo, condições de rede, passos, resultado esperado/obtido e evidência sem dados sensíveis. Identificar o critério e a revisão competente, sem publicar nomes ou acordos internos desnecessários.

Estados permitidos no registro: **não executado**, **bloqueado por decisão**, **aprovado no ambiente registrado**, **reprovado** e **complemento não entregue**. Um caso ignorado ou um critério sem parâmetro aprovado não recebe estado de aprovado. Não há novas execuções de aceite do MVP nesta tarefa.

A evidência existente da [Issue #32](validation-issue32.md) cobre fundação, saúde, entrega de arquivos e cache da interface no ambiente descrito. Consulta cadastral, mapas, análises e persistência de imóveis continuam planejados. Os critérios propostos de negócio não estão aprovados por teste, e as decisões obrigatórias em aberto impedem declarar a Issue #2 integralmente concluída.
