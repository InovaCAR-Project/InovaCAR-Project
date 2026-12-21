# Escopo, prioridades e decisões do MVP — CAR Fácil

Consolidação documental da Issue #2, em 14/12/2026, na branch existente `gestao-projeto`. O produto é uma aplicação de consulta, visualização territorial e orientação para pequenos produtores rurais, em apoio ao Desafio 1 do InovaCAR. Não substitui o SICAR, não realiza retificação oficial e não é apresentado como produto oficial do governo.

Este documento centraliza fontes, limites, prioridades e decisões pendentes. O catálogo detalhado está em [requirements.md](requirements.md); a verificação por módulo e fluxo está em [acceptance-criteria.md](acceptance-criteria.md).

## Fontes consultadas e alcance

| Referência | Fonte e conteúdo utilizado | Limite da evidência |
| --- | --- | --- |
| S1 | `InovaCAR.pdf`, Edital ENAP nº 299, de 04/11/2026, nove páginas. Item 2.2.1, p. 2: apoio ao pequeno produtor, acessibilidade da retificação e sensibilização para atualização. Itens 2.3–2.4 e 13.10: necessidade de consultar os complementos. | Cópia local lida fora do repositório; não confirma atualizações posteriores ou a documentação complementar vigente. Não é fonte de uma lista técnica pronta de funcionalidades da aplicação. |
| S2 | `InovaCAR_Resumo_do_Projeto.pdf`, planejamento v1.0 de 08/12/2026, cinco páginas. P. 2: módulos, fluxo, complementos e exclusões; p. 3: stack e limites offline; p. 5: aceite interno e pendências. | Documento de planejamento, não substitui edital nem aprovação posterior da equipe. Dados e acordos internos não são reproduzidos aqui. |
| S3 | [README](../README.md). | Distingue fundação atual e MVP futuro; sua lista de funcionalidades não estabelece sozinha prioridades numéricas. |
| S4 | [Arquitetura](architecture.md) e estrutura local existente. | Só a fundação Flask/PWA está implementada; há diretórios reservados, sem consultas cadastrais, banco conectado, mapas ou armazenamento de imóveis. |
| S5 | [Validação da Issue #32](validation-issue32.md). | Evidências históricas de 62 testes e de interface offline no Windows/Chrome; não são validação dos RF de negócio nem prova de conformidade integral. Não foram repetidos testes de aplicação nesta tarefa documental. |
| S6 | Issues do repositório `InovaCAR-Project/InovaCAR-Project`, consultadas em modo somente leitura em 14/12/2026. Os vínculos e prioridades relevantes constam abaixo. | Fotografia do planejamento consultado; prioridade da Issue não equivale a entrega, revisão ambiental ou aprovação formal de cada critério detalhado. |

Os dois PDFs foram encontrados localmente e não foram copiados para o repositório. Briefing dos Desafios, Manual do Participante, cronograma e formulário não foram consultados; sua verificação e eventuais alterações do regulamento permanecem em DEC-009. Não se adota prazo de submissão com base apenas no resumo interno.

## Estado atual e alvo do MVP

**Atual:** interface informativa, saúde do processo, manifesto e cache dos recursos essenciais. A fundação foi validada no recorte descrito em S5. O fato de a Issue #32 constar fechada no GitHub consultado não amplia a evidência para funcionalidades de negócio.

**Alvo:** consultar uma base autorizada por código CAR, apresentar dados e limites com metadados, apontar possíveis sobreposições e suas limitações, orientar a preparação para retificação e permitir salvar/reabrir informações anteriores sem rede. Os contratos, dados e critérios ambientais ainda exigem decisões. Não há compromisso de cobertura nacional.

A arquitetura é preservada: interface → API Flask → PostgreSQL/PostGIS, com JSON/GeoJSON; processamento complementar conforme a arquitetura existente. Offline: Service Worker para a interface e bibliotecas locais, IndexedDB/Dexie para dados anteriores. Novas consultas e análises dependentes do servidor exigem conexão. Este documento não implementa essas integrações.

## Prioridades preservadas

P0 é essencial para o MVP; P1 é importante, mas não impeditiva; P2 é complementar, condicionada ao tempo e à validação técnica. Excluir um P0 da entrega exige decisão explícita, sem substituí-lo por uma demonstração de complemento. P1/P2 só podem ser apresentados como entregues quando testados.

| Prioridade | Capacidade | Requisitos | Evidência do planejamento |
| --- | --- | --- | --- |
| P0 | Consulta e apresentação cadastral, origem e datas | RF-001 a RF-004 | #12, #13, #19, #22 e #31 |
| P0 | Geometria utilizável e tratamento de ausência/invalidez | RF-005 e RF-006 | #14, #20 e #26 |
| P0 | Identificação de indícios e interpretação responsável | RF-007 e RF-008 | #7, #10, #15, #21 e #27 |
| P0 | Guia de preparação para retificação, inclusive salvo offline | RF-010 | #6, #8 e #16 |
| P0 | Salvar, reabrir e excluir dados anteriores no dispositivo | RF-014 a RF-016 | #29 e #30 |
| P0 | Estados de conexão/API/dados e limites offline | RF-017 e RF-018 | #31 e #36 |
| P0 | Evolução da base PWA e cache da interface | RF-020 | #28 e #32 |
| P1 | Conteúdo educativo e catálogo de canais oficiais verificados | RF-011 e RF-012 | #9 |
| P2 | Checklist, documentos e progresso local | RF-013 | #17 |
| P2 | Área e percentual de sobreposição | RF-009 | Parte complementar expressa de #27; divergência com S2 em DEC-005 |
| P2 **proposto** | Atualização manual de item salvo | RF-019 | S2 a chama de complementar; #31 condiciona à viabilidade. Prioridade numérica ainda depende de DEC-006. |

As condições de qualidade RNF-001 a RNF-014 devem acompanhar as capacidades entregues. Não se altera a prioridade P1 da ampliação de testes da API (#33), da documentação (#38) ou do refinamento visual (#11); isso não dispensa verificar o fluxo P0 e registrar seus limites no aceite.

## Fora do MVP

- Autenticação e cadastro de usuários.
- Integração operacional com SICAR/MIR, submissão ou execução de retificação oficial e emissão de protocolo oficial.
- Edição de limites territoriais pelo usuário.
- Cobertura nacional ou expansão automática da base.
- Imagens de satélite, classificação de uso/cobertura do solo e inteligência artificial integrada.
- Sincronização avançada, resolução automática de conflitos e processamento novo de análises dependentes do servidor sem conexão.
- Conclusões automáticas sobre invasão, titularidade, regularidade fundiária ou conformidade ambiental a partir de uma interseção.

A retificação é apenas orientada. Checklist e atualização manual, se entregues, não modificam o cadastro oficial. A ausência de sobreposição numa base limitada não comprova regularidade ou ausência de conflitos no território real.

As entregas de submissão são tratadas separadamente nas Issues #39 a #42: não se confundem com funcionalidades do aplicativo ou com a conclusão desta consolidação. Não são produzidos vídeos, estimativas financeiras ou submissões nesta tarefa.

## Abrangência territorial e dados

**A região inicial permanece indefinida.** Nenhum município, estado, bioma ou região foi escolhido nesta consolidação. A equipe deverá delimitar um recorte controlado somente após conhecer cobertura, autorização de uso, qualidade e viabilidade dos dados em DEC-001 e DEC-002.

Antes de adotar uma base, registrar responsável pela fonte, forma autorizada de obtenção, licença/condições de uso, referência temporal, campos permitidos, cobertura, referência espacial, limitações e possibilidade de reprodução para teste. O projeto não presume acesso a uma base oficial do SICAR nem autorização por simples disponibilidade pública.

A investigação da Issue #5 está em [fontes públicas](data-sources.md), [dicionário preliminar](data-dictionary.md) e [abrangência territorial](territorial-coverage.md). Em 21/12/2026, a amostra DF de download direto informado pelo desenvolvedor foi integralmente inspecionada: 20.833 registros/códigos distintos e MultiPolygon, com dados cadastrais e datas, 511 atualizações nulas e 50 grupos de blobs geométricos iguais. A validade individual GEOS não resolve a divergência 4326/4674 do arquivo nem comprova precisão ou correção ambiental. O DF é recomendado condicionalmente para preparação controlada; direitos de uso, procedência temporal completa, revisão e aprovação territorial continuam pendentes. DEC-001/002/003/004/008 permanecem abertas; não se alteram prioridades nem se estabelece esquema definitivo do banco.

Dados sintéticos podem sustentar testes e demonstrações, desde que identificados na origem, na interface e nos resultados salvos, sem dados pessoais reais ou correspondência afirmada com imóveis reais. Um recorte sintético não deve ser anunciado como município/estado atendido. Sua preparação é prevista na Issue #25; não há fixtures de negócio prontas declaradas aqui.

O aceite demonstrativo pode usar dados sintéticos aprovados, mas não comprova cobertura real. Para anunciar atendimento territorial, é obrigatório aprovar a base autorizada e seu recorte. Nas duas modalidades, casos de consulta e análise ficam limitados ao conjunto efetivamente carregado.

## Inconsistências e lacunas identificadas

1. **Cálculo quantitativo:** S2, p. 2, apresenta área/percentual como complemento; p. 5 inclui área validada no aceite interno sem condicionar. A Issue #27 explicita interseção P0 e cálculo quantitativo P2. Mantém-se essa prioridade existente, com conflito de aceite pendente em DEC-005; não se presume que o texto anterior foi formalmente revogado.
2. **Atualização manual:** a Issue #31 é P0 para indicadores e inclui atualização apenas se viável; S2 a descreve como complementar. RF-019 recebe P2 proposto, sem alterar o P0 dos indicadores e sem aprovação numérica presumida.
3. **Lista sem prioridades no README:** checklist e cálculos aparecem como planejamento geral. A classificação acima esclarece sua condição complementar, sem promovê-los a bloqueadores do fluxo obrigatório.
4. **Offline atual versus alvo:** S5 comprova cache da interface; dados, análises e guia de imóveis salvos ainda dependem de #29/#30/#36. A evidência atual não satisfaz o fluxo integrado futuro.
5. **Dados e território:** não há fonte autorizada nem recorte inicial aprovado nas fontes consultadas. Não é possível certificar cobertura, formatos de entrada ou precisão antes dessas decisões.
6. **Complementos e qualidade:** documentos complementares, orçamento de desempenho e matriz completa de testes não foram confirmados. Não há fundamento para alegar prazos vigentes, metas numéricas atingidas, pesquisa com produtores ou conformidade integral de acessibilidade/LGPD.

## Decisões pendentes e propostas para revisão

Todos os itens abaixo estão **pendentes**. As áreas indicadas descrevem competências necessárias, sem atribuir nomes, acordos internos ou aprovações não fornecidas.

| ID | Decisão ou proposta a revisar | Dependências e efeito no aceite |
| --- | --- | --- |
| DEC-001 | Aprovar fontes, acesso autorizado, campos permitidos, cobertura disponível e condições de uso; distinguir demonstração sintética de base real. | Ambiental, dados e privacidade; #5, #24 e #25. Bloqueia adoção de dados reais e alegações de atendimento. |
| DEC-002 | Delimitar abrangência inicial controlada e explicitar o que fica fora dela. | Depende de DEC-001; #2 e #5. Bloqueia definição de cobertura real e suas mensagens. |
| DEC-003 | Aprovar contrato cadastral: identificador aceito, campos, situação quando disponível, ausência, datas e significado de não encontrado/fora da cobertura. | Frontend, backend e ambiental; #12, #13, #19, #20 e #22. Bloqueia aceite dos casos dependentes de contrato. |
| DEC-004 | Aprovar regras geoespaciais: referências, normalização, validação, contato de borda, limites de precisão, tolerâncias e método quantitativo se aplicável. | Dados, geoprocessamento e ambiental; #7, #10, #23, #26, #27 e #34. Bloqueia aceite de análises como tecnicamente corretas. |
| DEC-005 | Harmonizar o aceite quantitativo de S2, p. 5, com o P2 explícito da Issue #27. Proposta: condicionar esse aceite à entrega de RF-009, preservando a detecção P0. | Revisão da equipe na #2/#27; não aplicar a harmonização como decisão já aprovada. |
| DEC-006 | Aprovar ou ajustar o P2 proposto para atualização manual de RF-019, mantendo indicadores P0. | #31; não introduzir sincronização avançada nem alterar prioridades sem registro. |
| DEC-007 | Aprovar navegadores/dispositivos, perfis de rede, orçamento de transferência/tempo, roteiro de acessibilidade e evidências mínimas de usabilidade. | Frontend e testes; #35, #36 e #37. Sem parâmetros, não se atestam metas de desempenho ou compatibilidade ampla. |
| DEC-008 | Aprovar finalidade, minimização, tratamento de dados pessoais quando aplicável, retenção/descarte, armazenamento compartilhado e condições de distribuição/licença. | Revisões de privacidade e fontes; #4, #5 e #37. Não registrar aqui acordos internos; não adotar licença por presunção. |
| DEC-009 | Conferir Briefing, Manual, cronograma e formulário vigentes, bem como aprovar os critérios detalhados propostos nesta consolidação. | #2 e #42. Pode exigir revisão dos documentos; nenhum complemento é declarado atendido sem leitura. |

## Issues consultadas e vínculos

Os números, títulos e prioridades abaixo foram obtidos das Issues existentes. Não foram criadas, editadas ou encerradas Issues. Links apontam ao repositório consultado; mudanças futuras devem ser avaliadas antes de atualizar esta fotografia.

| Issue existente | Prioridade registrada | Relação com esta consolidação |
| --- | --- | --- |
| [#2 — Consolidar requisitos e critérios de aceite do MVP](https://github.com/InovaCAR-Project/InovaCAR-Project/issues/2) | P0 | Esta tarefa documental; decisões e rastreabilidade |
| [#3 — Definir fluxo de desenvolvimento e contribuição no GitHub](https://github.com/InovaCAR-Project/InovaCAR-Project/issues/3) | P1 | Manutenibilidade e revisão, sem impor estratégia de branches |
| [#4 — Formalizar decisões de organização da equipe](https://github.com/InovaCAR-Project/InovaCAR-Project/issues/4) | P0 | Decisões públicas necessárias de licenciamento; acordos internos excluídos |
| [#5 — Levantar e validar fontes públicas de dados do CAR](https://github.com/InovaCAR-Project/InovaCAR-Project/issues/5) | P0 | Autorização, abrangência, formatos e qualidade |
| [#6 — Documentar o processo de retificação do CAR](https://github.com/InovaCAR-Project/InovaCAR-Project/issues/6) | P0 | Procedimentos e conteúdo do guia |
| [#7 — Identificar inconsistências cadastrais relevantes ao MVP](https://github.com/InovaCAR-Project/InovaCAR-Project/issues/7) | P0 | Regras e interpretação |
| [#8 — Elaborar guia de orientação para retificação](https://github.com/InovaCAR-Project/InovaCAR-Project/issues/8) | P0 | Linguagem e orientação mínima |
| [#9 — Produzir conteúdos educativos e reunir canais oficiais](https://github.com/InovaCAR-Project/InovaCAR-Project/issues/9) | P1 | Conteúdos e canais complementares |
| [#10 — Validar resultados e interpretações ambientais do sistema](https://github.com/InovaCAR-Project/InovaCAR-Project/issues/10) | P0 | Revisão ambiental dos resultados e mensagens |
| [#11 — Refinar identidade visual e componentes reutilizáveis](https://github.com/InovaCAR-Project/InovaCAR-Project/issues/11) | P1 | Refinamento visual separado do aceite da fundação |
| [#12 — Implementar página inicial e consulta por código CAR](https://github.com/InovaCAR-Project/InovaCAR-Project/issues/12) | P0 | Entrada e estados da consulta |
| [#13 — Implementar visualização de informações cadastrais](https://github.com/InovaCAR-Project/InovaCAR-Project/issues/13) | P0 | Dados, fonte e datas |
| [#14 — Integrar mapa interativo utilizando Leaflet](https://github.com/InovaCAR-Project/InovaCAR-Project/issues/14) | P0 | Geometria e navegação territorial futuras |
| [#15 — Implementar visualização de sobreposições cadastrais](https://github.com/InovaCAR-Project/InovaCAR-Project/issues/15) | P0 | Indícios no mapa e explicações |
| [#16 — Desenvolver interface do guia de retificação](https://github.com/InovaCAR-Project/InovaCAR-Project/issues/16) | P0 | Guia e disponibilidade offline |
| [#17 — Implementar checklist de ações, documentos e progresso](https://github.com/InovaCAR-Project/InovaCAR-Project/issues/17) | P2 | Checklist complementar |
| [#19 — Implementar endpoint de consulta por código CAR](https://github.com/InovaCAR-Project/InovaCAR-Project/issues/19) | P0 | Contrato e consulta no backend |
| [#20 — Implementar endpoint de consulta de geometrias](https://github.com/InovaCAR-Project/InovaCAR-Project/issues/20) | P0 | GeoJSON e tratamento de ausência |
| [#21 — Implementar endpoint de análise de sobreposições](https://github.com/InovaCAR-Project/InovaCAR-Project/issues/21) | P0 | Integração de análise e API |
| [#22 — Completar validação de entradas e tratamento de erros](https://github.com/InovaCAR-Project/InovaCAR-Project/issues/22) | P0 | Validação e não exposição de informações internas |
| [#23 — Desenvolver modelagem do banco PostgreSQL/PostGIS](https://github.com/InovaCAR-Project/InovaCAR-Project/issues/23) | P0 | Modelo e referência espacial futuros |
| [#24 — Desenvolver processo de importação dos dados do CAR](https://github.com/InovaCAR-Project/InovaCAR-Project/issues/24) | P0 | Importação reproduzível e metadados |
| [#25 — Preparar base de dados demonstrativa](https://github.com/InovaCAR-Project/InovaCAR-Project/issues/25) | P0 | Casos de teste claramente identificados |
| [#26 — Implementar validação e processamento de geometrias](https://github.com/InovaCAR-Project/InovaCAR-Project/issues/26) | P0 | Qualidade geométrica |
| [#27 — Implementar detecção de interseções espaciais](https://github.com/InovaCAR-Project/InovaCAR-Project/issues/27) | P0; cálculo complementar P2 no corpo | Detecção e distinção do complemento quantitativo |
| [#28 — Evoluir manifesto PWA e Service Worker](https://github.com/InovaCAR-Project/InovaCAR-Project/issues/28) | P0 | Recursos locais e versões do cache |
| [#29 — Implementar armazenamento local com IndexedDB e Dexie.js](https://github.com/InovaCAR-Project/InovaCAR-Project/issues/29) | P0 | Persistência de dados anteriores |
| [#30 — Implementar salvamento, consulta e exclusão de imóveis offline](https://github.com/InovaCAR-Project/InovaCAR-Project/issues/30) | P0 | Ciclo de vida dos dados no dispositivo |
| [#31 — Refinar indicadores de conexão e atualização dos dados](https://github.com/InovaCAR-Project/InovaCAR-Project/issues/31) | P0; atualização manual se viável | Estados e complemento pendente |
| [#32 — Validar ambiente e fundação Flask/PWA](https://github.com/InovaCAR-Project/InovaCAR-Project/issues/32) | P0; fechada na consulta | Evidência limitada à fundação |
| [#33 — Ampliar testes automatizados da API](https://github.com/InovaCAR-Project/InovaCAR-Project/issues/33) | P1 | Ampliação da automação, sem reclassificação |
| [#34 — Validar operações geoespaciais](https://github.com/InovaCAR-Project/InovaCAR-Project/issues/34) | P0 | Casos e precisão das análises |
| [#35 — Validar acessibilidade, responsividade e usabilidade](https://github.com/InovaCAR-Project/InovaCAR-Project/issues/35) | P0 | Qualidade da interação |
| [#36 — Testar funcionamento offline e conexões instáveis](https://github.com/InovaCAR-Project/InovaCAR-Project/issues/36) | P0 | Fluxo offline dos dados de negócio |
| [#37 — Revisar segurança, privacidade e realizar testes de integração](https://github.com/InovaCAR-Project/InovaCAR-Project/issues/37) | P0 | Proteção e integração |
| [#38 — Atualizar documentação técnica e manual de instalação](https://github.com/InovaCAR-Project/InovaCAR-Project/issues/38) | P1 | Evolução documental posterior |
| [#39 — Elaborar proposta de escalabilidade e viabilidade financeira](https://github.com/InovaCAR-Project/InovaCAR-Project/issues/39) | P0 | Entrega de submissão separada |
| [#40 — Produzir vídeo demonstrativo do protótipo](https://github.com/InovaCAR-Project/InovaCAR-Project/issues/40) | P0 | Demonstração da entrega separada da implementação |
| [#41 — Elaborar roteiro e produzir vídeo do pitch](https://github.com/InovaCAR-Project/InovaCAR-Project/issues/41) | P0 | Apresentação separada |
| [#42 — Revisar requisitos, preencher formulário e submeter proposta](https://github.com/InovaCAR-Project/InovaCAR-Project/issues/42) | P0 | Conferência dos complementos e submissão futura |

Não há associação presumida com outros números de Issue. A revisão documental foi produzida, mas a Issue #2 não deve ser considerada integralmente concluída enquanto permanecerem decisões obrigatórias, divergências de aceite ou parâmetros essenciais sem aprovação.
