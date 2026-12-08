# CAR Fácil

**Nome provisório. Projeto em fase inicial de planejamento e desenvolvimento.**

Aplicação acessível de consulta, visualização territorial, orientação e apoio à retificação do Cadastro Ambiental Rural (CAR), voltada a pequenos produtores rurais com pouca familiaridade tecnológica e conectividade limitada.

As funcionalidades descritas neste documento compõem o MVP planejado. Sua descrição não indica que estejam implementadas ou disponíveis para uso. Instalação, execução, fontes de dados e licenciamento ainda dependem de definição da equipe.

## Contexto e objetivo

O projeto está sendo iniciado para o Desafio 1 do InovaCAR, no contexto do Edital ENAP nº 299/2026. O CAR Fácil não é apresentado como produto oficial do governo, não substitui o SICAR e não executa retificação oficial.

O objetivo é facilitar a compreensão das informações do CAR e do território, explicar possíveis sobreposições e ajudar o produtor a organizar os próximos passos e documentos necessários para buscar os canais oficiais de atendimento e retificação.

## Público-alvo

Pequenos produtores rurais, especialmente pessoas com pouca experiência no uso de ferramentas digitais, que acessam a internet por dispositivos móveis ou em condições de conectividade limitada.

## Funcionalidades planejadas para o MVP

- **Consulta por código CAR:** localizar informações do cadastro a partir do código informado pelo usuário.
- **Dados cadastrais com contexto:** apresentar a fonte e a data dos dados consultados, deixando clara sua atualidade e suas limitações.
- **Visualização territorial:** exibir mapas dos limites e de possíveis sobreposições, com explicações em linguagem simples.
- **Cálculo complementar de interseção:** apoiar a análise geométrica entre limites, com registro da origem dos dados e do momento da análise.
- **Orientação para retificação:** oferecer um guia explicativo, checklist de preparação e indicação de canais oficiais, a serem definidos e verificados.
- **Armazenamento local:** permitir a consulta offline de dados e análises anteriores que tenham sido salvos no dispositivo.

As fontes de dados, a área de abrangência inicial e os critérios das análises ainda serão definidos. Não há integração operacional com sistemas oficiais prevista no MVP.

## Tecnologias planejadas

| Camada ou finalidade | Tecnologias |
| --- | --- |
| Interface | HTML5, CSS3 convencional e JavaScript |
| Aplicação web instalável e recursos offline | PWA e Service Worker |
| Armazenamento no navegador | IndexedDB e Dexie.js |
| Mapas e representação geográfica | Leaflet e GeoJSON |
| Servidor e comunicação | Python, Flask e REST, com respostas JSON/GeoJSON |
| Banco de dados e consultas espaciais | PostgreSQL e PostGIS |
| Processamento geoespacial complementar | Shapely e GeoPandas |
| Versionamento e colaboração | Git e GitHub |

Versões, dependências e procedimentos de configuração ainda serão definidos. Esta lista descreve a stack prevista, sem afirmar que já esteja instalada ou configurada.

## Arquitetura planejada

### Funcionamento online

Fluxo principal: **interface → Flask → PostgreSQL/PostGIS → Flask → interface**.

A interface enviará solicitações ao servidor Flask por uma API REST. O servidor consultará os dados no PostgreSQL/PostGIS e retornará respostas JSON ou GeoJSON. Shapely e GeoPandas apoiarão o processamento geoespacial complementar conforme a implementação das análises.

Contratos da API, endereços de serviços e mecanismos de obtenção dos dados ainda não foram definidos.

### Funcionamento offline

O Service Worker apoiará a disponibilidade dos recursos da aplicação sem conexão. O IndexedDB, acessado por meio do Dexie.js, armazenará os dados e as análises anteriores disponibilizados para consulta local.

- A consulta offline dependerá de acesso prévio e do salvamento dos recursos e dados necessários no dispositivo.
- Novas consultas e análises que dependam do servidor exigirão conexão com a internet.
- Os dados locais poderão estar desatualizados; sua fonte e data deverão permanecer visíveis.
- O armazenamento estará sujeito ao espaço disponível, às políticas do navegador e à limpeza dos dados do dispositivo.
- A disponibilidade offline de mapas dependerá dos recursos efetivamente armazenados e das permissões das fontes a serem escolhidas; não há garantia de mapas completos sem conexão.

Sincronização avançada está fora do MVP. As políticas de atualização e descarte dos dados locais ainda serão detalhadas.

## Requisitos de qualidade

- **Responsividade:** permitir uso em telas pequenas e diferentes tamanhos de dispositivo.
- **Linguagem simples:** usar português brasileiro claro, instruções diretas e explicações dos termos técnicos.
- **Baixo consumo de dados:** reduzir transferências desnecessárias e reutilizar os recursos armazenados quando adequado.
- **Acessibilidade:** planejar navegação por teclado, compatibilidade com leitores de tela, foco visível, contraste e alternativas textuais às informações dos mapas.
- **Manutenibilidade:** desenvolver código modular e testável, com responsabilidades claras e verificações adequadas aos fluxos implementados.
- **Privacidade:** limitar a coleta e o armazenamento ao necessário e tornar compreensível o tratamento dos dados.
- **Rastreabilidade:** identificar fontes, datas e critérios das análises, permitindo compreender a origem dos resultados.

O eMAG e as WCAG 2.2 no nível AA são metas de acessibilidade. Não há conformidade comprovada nem validação de acessibilidade concluída declarada neste estágio.

## Limitações e itens fora do MVP

Uma sobreposição representa um **indício geométrico**, sujeito à qualidade e à atualização dos dados e aos critérios de cálculo. Não comprova invasão, irregularidade fundiária ou titularidade. Os resultados terão caráter informativo e de apoio à orientação; decisões e procedimentos oficiais devem seguir os canais competentes.

Estão fora do MVP:

- Autenticação de usuários.
- Edição de limites territoriais.
- Envio oficial de retificações.
- Integração operacional com SICAR/MIR.
- Cobertura nacional.
- Imagens de satélite.
- Inteligência artificial integrada.
- Sincronização avançada.

O funcionamento offline não inclui novas consultas ou análises dependentes do servidor. A abrangência territorial e as fontes ainda pendentes de definição também limitam o escopo a ser implementado.

## Instalação e execução

**Pendentes de definição e implementação.** Ainda não há procedimento validado de instalação ou execução para documentar.

A equipe deverá registrar os pré-requisitos e versões, a configuração do ambiente, as dependências, a preparação do banco de dados e os procedimentos de execução e testes conforme esses elementos forem implementados e verificados. Até lá, este documento não fornece comandos ou configurações presumidos.

## Contribuição

As contribuições devem respeitar o escopo do MVP e distinguir funcionalidades planejadas de recursos efetivamente implementados e validados.

Recomenda-se trabalhar em branches isoladas por alteração, escrever commits descritivos e submeter as mudanças à revisão de código. A estratégia definitiva de branches e o processo de contribuição serão acordados pela equipe.

Alterações devem manter a documentação coerente, incluir verificações proporcionais ao impacto e considerar acessibilidade, privacidade, consumo de dados e rastreabilidade. Dados usados em exemplos e testes devem ser sintéticos ou ter uso autorizado, sem expor informações pessoais ou restritas.

## Segurança e privacidade

O projeto deverá minimizar os dados tratados e explicar ao usuário o que será salvo no dispositivo, para qual finalidade e como remover essas informações. Em dispositivos compartilhados, o armazenamento local pode permitir que outras pessoas com acesso ao mesmo navegador consultem dados anteriores. Controles de descarte e orientações de uso ainda precisam ser implementados e validados.

Credenciais, segredos, dados privados e cópias de bancos de dados não devem ser versionados. Arquivos de exemplo de configuração devem conter apenas valores fictícios. Não devem ser utilizados dados, códigos ou credenciais de ambientes profissionais restritos.

O `.gitignore` organiza exclusões de artefatos locais e diretórios destinados a dados sensíveis ou temporários; ele não remove arquivos já rastreados e não substitui revisão de conteúdo ou controles de acesso. Os caminhos específicos nele indicados são convenções de exclusão e não afirmam a existência desses diretórios no projeto.

O MVP não inclui autenticação. Outras medidas de segurança, políticas de retenção e procedimentos de comunicação de vulnerabilidades ainda dependem de definição da equipe. Não há garantias de segurança ou privacidade validadas declaradas neste estágio.

## Licenciamento

**Pendente de decisão da equipe.** Este documento não atribui uma licença ao projeto. As condições de uso de dados e dependências também deverão ser verificadas antes de sua adoção e distribuição.
