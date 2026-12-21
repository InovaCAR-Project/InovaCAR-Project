# Dicionário preliminar de dados — Issue #5

Registro inicial de **17/12/2026**, complementado em **21/12/2026** pela inspeção integral do GeoPackage do DF descrito em [fontes públicas](data-sources.md). Não é o modelo definitivo do PostgreSQL/PostGIS, reservado à Issue #23, nem contrato implementado da API. A amostra CATI/SP continua documentada separadamente e não define o schema federal ou de Goiás.

## Amostra federal do DF — observação de 21/12/2026

`DF_AREA_IMOVEL.gpkg`: tabela `AREA_IMOVEL`, 20.833 registros. O desenvolvedor informou download direto, sem alterações, da Consulta Pública; a procedência não foi autenticada independentemente. A tabela embutida `DICIONARIO` contém 13 descrições, resumidas abaixo: são **documentação observada no arquivo**, não definições criadas pelo projeto. `id` não tem entrada nessa tabela. Não são reproduzidos registros individuais.

| Campo original | Tipo SQLite declarado / armazenamento observado | Nulos observados | Descrição do dicionário embutido e relevância |
| --- | --- | --- | --- |
| `id` | INTEGER / integer; PK, NOT NULL | 0 | ID técnico do GeoPackage; não é código CAR. |
| `the_geom` | MULTIPOLYGON / blob | 0 | Geometria declarada do imóvel. Todos os 20.833 objetos lidos são MultiPolygon; referência espacial conflitante nos metadados. |
| `cod_imovel` | TEXT / text | 0 | Inscrição no CAR; 20.833 valores distintos nesta fotografia, sem garantia de unicidade universal entre fontes/versões. |
| `cod_estado` | TEXT / text | 0 | UF do cadastro; DF em todos os registros. |
| `municipio` | TEXT / text | 0 | Município do cadastro; Brasília em todos os registros. Não existe coluna própria de código IBGE nesta camada. |
| `nom_tema` | TEXT / text | 0 | Tema cadastral; Área do imóvel em todos os registros. Não fornece por si APP/RL ou outros temas. |
| `des_condic` | TEXT / text | 0 | Condição no fluxo de análise do órgão; sete valores distintos. Não confundir com situação, nem inferir situação fundiária. |
| `ind_status` | TEXT / text | 0 | Situação; dicionário descreve AT/PE/SU/CA. Observados AT 20.231, PE 136, SU 466; nenhum CA. Domínios não aprovam filtros de análise. |
| `num_area` | REAL / real | 0 | Área bruta do imóvel ou tema, em hectares, segundo o dicionário. Não é medição de interseção do CAR Fácil nem prova de área certificada. |
| `dat_criaca` | TEXT / text | 0 | Submissão do arquivo `.car`, segundo o dicionário. Datas ISO, não instantes com fuso. |
| `dat_atuali` | TEXT / text ou null | 511 | Última atualização do cadastro, segundo o dicionário; lacunas devem permanecer desconhecidas. |
| `num_retific` | INTEGER / integer | 0 | Quantidade de retificações; 16.415 valores zero, nenhum negativo. Não comprova conclusão de retificação atual. |
| `mod_fiscal` | REAL / real | 0 | Número de módulos fiscais, não área de um módulo. Nenhum valor zero ou negativo observado. |
| `ind_tipo` | TEXT / text | 0 | Dicionário descreve IRU/AST/PCT; observados IRU 20.825 e AST 8. Não aplicar regras de IRU automaticamente aos assentamentos. |

Somente `id` possui restrição NOT NULL no schema; os demais campos permitem nulos mesmo quando nenhum foi observado. Nenhum texto vazio foi encontrado. `num_area` é positiva em todos os registros; isso não valida sua exatidão nem sua equivalência à área geométrica.

Datas presentes foram parseadas como `AAAA-MM-DD`: `dat_criaca`, 20.833 válidas, entre 2014-05-09 e 2026-12-16; `dat_atuali`, 20.322 válidas, entre 2016-11-28 e 2026-12-16. Não houve erro de parsing ISO, data futura em relação à inspeção ou atualização anterior à criação. O teste preliminar com formato dia/mês/ano não correspondeu aos dados; não foi usado para classificá-los como inválidos.

**CRS:** tabelas GeoPackage, WKT e todos os 20.833 cabeçalhos de geometria declaram EPSG:4326, sem Z/M. O campo `srid` das 13 linhas do dicionário declara 4674. São metadados divergentes, sem conclusão sobre qual referência corresponde à aquisição original das coordenadas. Não escolher uma delas pela aparência dos números, nem aplicar `ST_SetSRID`/transformação como correção presumida.

**Qualidade observada:** integridade SQLite aprovada; sem códigos duplicados nesta fotografia; 50 grupos de blobs geométricos idênticos, envolvendo 101 registros com códigos distintos. Zero geometrias nulas, vazias ou inválidas em GEOS 3.14.1 via GDAL 3.12.3. Isso não testa igualdade topológica entre blobs diferentes, sobreposição entre imóveis, precisão de área ou correção ambiental. Nada foi corrigido ou excluído.

**Proveniência/privacidade:** `DICIONARIO` declara UTF-8 e criação em `2026-12-17 02:28:51`, sem fuso; `gpkg_contents.last_change` registra `2026-12-17T05:28:51.088Z`. Não substituir por essas datas a atualização de cada cadastro ou a data desconhecida de download. Não há licença explícita ou campos próprios de titular/documentos/contato; a varredura de padrões não detectou CPF/CNPJ/e-mail nas colunas textuais, sem comprovar anonimização.

### Subsídios para a Issue #23, sujeitos a decisão

- Separar ID técnico, código CAR e identidade/versão da fonte. A unicidade observada não justifica uma regra universal de deduplicação.
- Preservar origem, hash do arquivo, data de referência conhecida e momento de obtenção quando confirmado; não atribuir ao registro uma data que a fonte omitiu.
- Avaliar representação de datas sem hora e nulos; distinguir situação de condição e tratar domínios/versionamento sem valores padrão inventados.
- Preservar a unidade hectares de `num_area` e distingui-la de cálculos geométricos futuros; registrar a referência espacial efetivamente aprovada antes de medir.
- Resolver o conflito 4326/4674 com o publicador antes de aprovar SRID, reprojeção ou análises. A geometria do arquivo é MultiPolygon; não reduzi-la a Polygon para caber em modelo presumido.
- Planejar revisão dos 50 grupos geométricos e dos tipos IRU/AST; não descartar registros por geometria igual, status ou tipo sem critério ambiental aprovado.
- Avaliar índices de código e espaciais na etapa própria. Não foi encontrado RTree da camada no GeoPackage; não foram criados índices, tabelas, migrações ou banco.

## Níveis de evidência

- **Observado em amostra:** estrutura efetivamente lida no GeoPackage DF (E10–E17) ou nas três feições CATI/SP (F09/E04), sem divulgar valores individuais e sem misturar os conjuntos.
- **Declarado em metadados:** nome, tipo ou descrição publicados pelo serviço/catálogo; não significa inspeção de registros nem confirmação semântica pela equipe ambiental.
- **Desejado:** informação necessária ao MVP; não implica que a fonte a forneça ou que um nome de coluna esteja aprovado.

No quadro abaixo, “inteiro” e “decimal” descrevem números recebidos no JSON, não tipos SQL escolhidos. Metadados ArcGIS podem declarar Double e a serialização apresentar um número sem parte fracionária. Não reduzir o tipo de origem a partir de três exemplos. Ausência de nulos na amostra não comprova obrigatoriedade no conjunto.

## Atributos efetivamente inspecionados — CATI/SP, F09

Camada [CAR, FeatureServer/0](https://geo.cati.sp.gov.br/server/rest/services/Hosted/CAR/FeatureServer/0), item público CAR_SJRP. Amostra com três feições, nove atributos em `properties`, sem nulos nos nove campos. A seleção foi limitada aos três primeiros registros por `fid`, não a um município; os códigos recebidos contêm três segmentos municipais diferentes. A contagem separada do serviço retornou 16.146 feições; não foi verificada unicidade em todo o conjunto. As descrições/aliases do serviço não oferecem um dicionário de significado completo.

| Nome original | Tipo recebido / declarado pelo serviço | Nulos | Descrição disponível e limite de interpretação | Relevância para o MVP |
| --- | --- | --- | --- | --- |
| `fid` | Inteiro / esriFieldTypeOID | 0/3; metadados não permitem nulo | Identificador de objeto do serviço; não é código CAR nem identidade nacional persistente. | Rastreabilidade técnica, sem usá-lo como identificador cadastral. |
| `objectid_1` | Inteiro / esriFieldTypeInteger | 0/3; nullable | Alias `OBJECTID_1`; sem definição oficial adicional localizada. | Potencial controle de origem; relação com outros IDs pendente. |
| `objectid` | Inteiro / esriFieldTypeDouble | 0/3; nullable | Alias homônimo; a semântica e a necessidade no projeto não foram informadas. | Não adotar como chave por inferência. |
| `idt_imovel` | Inteiro / esriFieldTypeDouble | 0/3; nullable | Nome sugere ID interno de imóvel; significado e estabilidade não confirmados. | Relação com versões/cadastros depende do publicador. |
| `cod_imovel` | Texto / esriFieldTypeString, limite 100 | 0/3; nullable | Campo de exibição do serviço. Os três valores têm prefixo SP, sete dígitos e segmento hexadecimal de 32 caracteres. Padrão observado, não especificação universal ou prova de unicidade do CAR. | Candidato ao vínculo cadastral RF-001/RF-003, após validação de origem/versões. |
| `shape_leng` | Decimal / esriFieldTypeDouble | 0/3; nullable | Alias `Shape_Leng`; fórmula, unidade, projeção de cálculo e atualização não documentadas no item. | Não apresentar como perímetro validado. |
| `area_ha_t` | Decimal / esriFieldTypeDouble | 0/3; nullable | Nome sugere área em hectares; não foi confirmado se é área declarada, calculada, total ou derivada. | Não rotular como área declarada RF-003 sem confirmação. |
| `SHAPE__Length` | Decimal / esriFieldTypeDouble, virtual | 0/3; nullable | Campo virtual conforme metadados; regra/unidade não descritas no item. | Informação técnica; não substituir cálculo apropriado de comprimento. |
| `SHAPE__Area` | Decimal / esriFieldTypeDouble, virtual | 0/3; nullable | Campo virtual conforme metadados; não equivale automaticamente à área declarada ou à área de interseção. | Não usar para RF-009 sem método/referência aprovados. |

O serviço também retornou `id` no objeto de cada feição, além de `properties` e `geometry`. Esse ID é estrutural da resposta e não foi adotado como chave cadastral. Não foram publicados valores individuais, códigos CAR completos ou coordenadas.

### Geometria e referência espacial observadas

| Elemento | Evidência e limite |
| --- | --- |
| Formato | GeoJSON, `application/geo+json`, FeatureCollection, 3.882 bytes, obtido via Query com limite de três registros. Não é pacote ZIP/Shapefile. |
| Geometria | Três Polygon, nenhum `geometry` nulo, um anel por polígono; 14, 13 e 41 posições de coordenadas. Não foram executadas validação topológica, análise de interseção, simplificação ou cálculo de áreas. |
| CRS nativo | Metadados: Web Mercator, WKID 102100 / latestWKID 3857; referência de origem também informa 3857. Não confundir com CRS da resposta solicitada. |
| CRS da amostra | Requisição explícita `outSR=4326`; retorno GeoJSON sem membro `crs`. A referência da resposta é sustentada pelo parâmetro e formato do serviço, não por um arquivo `.prj`. Não é evidência de que o dado original tenha sido levantado em WGS84. |
| Datas | Nenhum campo de data nas nove colunas; edição do serviço em 20/12/2024 é metadado, sem data cadastral individual. Obtenção registrada em 17/12/2026. |
| Dados pessoais | Nenhum campo de nome, CPF, CNPJ, contato ou documento nas nove colunas; código e geometria continuam potencialmente vinculáveis a pessoas. Não se afirma anonimização. |

3857 e 4326 observados não definem o SRID definitivo do banco ou método para medir área. Escolha de referência, precisão e tolerâncias depende de DEC-004 e das Issues #23/#26/#34. O tipo Polygon na pequena amostra não exclui MultiPolygon ou geometrias inválidas em outras feições.

## Informações oficiais documentadas, sem amostra individual equivalente

O [PDF do Painel da Regularização Ambiental Rural](https://dados.florestal.gov.br/pt_BR/dataset/3fa81553-cd43-48c3-bce1-8a2a132b0063/resource/37f946d9-c3b8-4b2b-9195-52f16139c112/download/metadados_painel_regularizacao-3.pdf), F04/E05, contém um dicionário de **indicadores e filtros**. Os exemplos abaixo são rótulos documentais, não nomes de colunas observadas em um arquivo de imóveis. O PDF foi obtido, mas a exportação de dados do painel não foi inspecionada.

| Nome original no documento | Tipo documentado; observado em dados | Descrição resumida | Nulos | Relevância / limite |
| --- | --- | --- | --- | --- |
| Imóveis rurais cadastrados – Quantidade | Numérico; não observado | Contagem de inscrições no CAR. | Não especificados | Contexto agregado; não identifica imóvel nem substitui contagem de códigos distintos em uma amostra. |
| Área total | Numérico; não observado | Soma bruta de áreas dos cadastros, em hectares. | Não especificados | Não equivale à área territorial sem duplicidades ou sobreposições. |
| Data de extração | Texto; não observado | Filtro temporal da obtenção no SICAR. | Não especificados | Não substitui atualização individual nem data de salvamento pelo CAR Fácil. |

A [API institucional Conecta — Imóvel](https://www.gov.br/conecta/catalogo/apis/sicar-imovel) documenta dados cadastrais e campos pessoais. Nenhuma resposta dessa API foi obtida; seus nomes, tipos e domínios não foram transpostos ao dicionário de dados abertos. A existência de campo em um contrato restrito não confirma disponibilidade pública. O mesmo cuidado vale para o tutorial histórico de shapefiles SEMA/RS: seus campos não foram inspecionados em um pacote federal atual.

## Metadados técnicos efetivamente lidos

| Nome original / origem | Tipo observado | Significado e limites | Nulos / uso |
| --- | --- | --- | --- |
| `editingInfo.lastEditDate`, camada CATI | Inteiro em milissegundos Unix | Edição do serviço, convertida para 20/12/2024 UTC; não data de cada cadastro. | Presente no metadado consultado; rastreabilidade técnica. |
| `licenseInfo`, item CATI | Nulo | Nenhum termo explícito no item consultado. | Lacuna impeditiva de presumir redistribuição. |
| `accessInformation`, item CATI | Nulo | Créditos/proveniência não detalhados no item. | Solicitar confirmação da origem e atribuição. |
| `license_id`, resultados CKAN SFB | Texto, `cc-by` nos cinco resultados CAR | Rótulo de licença do catálogo; não licencia automaticamente outra base ou o CAR Fácil. | Não nulo nesses cinco resultados; versão/alcance por recurso a conferir. |
| `metadata_modified`, resultados CKAN SFB | Texto de data/hora | Alteração do registro no catálogo, distinta da referência dos dados. | Presente nos cinco resultados; não inferir atualização cadastral. |
| `size`, recursos CKAN | Inteiro ou nulo | Tamanho declarado de recurso; alguns links de mapas não informam tamanho. | Conferir tamanho efetivo antes do download, respeitando o limite de autorização. |

Esses nomes pertencem aos serviços externos; não são tabelas nem campos aprovados do banco do projeto.

## Informações desejadas e lacunas para o MVP

| Informação desejada, sem nome de coluna proposto | Situação da evidência e decisão necessária |
| --- | --- |
| Código CAR e eventuais versões | Observado no DF e em F09; código federal versus SIGCAR anunciado em GO. DF sem códigos duplicados nesta fotografia; equivalência/versionamento entre bases permanecem em DEC-003. |
| Município e UF | Campos próprios observados no DF; ausentes da amostra F09. Não houve validação de localização contra malha territorial. |
| Situação e condição cadastral | Observadas separadamente no DF; ausentes da amostra F09. Domínios exigem revisão ambiental; não implicam regularidade fundiária. |
| Área declarada | DF contém `num_area`, descrita no dicionário embutido como área bruta em hectares; exatidão não verificada. `area_ha_t` da CATI continua sem semântica confirmada. |
| Limites utilizáveis | MultiPolygon DF lidos e individualmente válidos em GEOS, com conflito de CRS e blobs repetidos a revisar; amostra GO ainda ausente. |
| Temas ambientais | Catálogos temáticos encontrados; não confirmada relação com cada cadastro. Ausência de tema não significa inexistência ambiental. |
| Data de referência e atualização do registro | DF possui datas cadastrais, com 511 atualizações nulas; data exata do download ainda não informada. As três feições CATI não possuem datas individuais. |
| Fonte, obtenção, versão da amostra e transformações | Proveniência a conservar futuramente no servidor e offline; não inventar atualização da origem a partir da hora de consulta. |
| Indício, área ou percentual de sobreposição | São resultados futuros de análise do projeto, sujeitos a DEC-004/005; não foram campos observados nem cálculos executados nesta tarefa. |

Antes da modelagem/importação, obter o dicionário e uma amostra da fonte/recorte aprovados, confrontar tipos, nulos, datas, códigos, unidades e campos pessoais; atualizar este documento sem apagar o nível de evidência. Schema incompleto, valor nulo, data ausente e falha de acesso não devem ser convertidos em zero, regularidade ou cadastro inexistente.
