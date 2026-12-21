# Fontes públicas de dados do CAR — investigação da Issue #5

Investigação inicial em **17/12/2026**, complementada por inspeção local em **21/12/2026**. Este levantamento não integra fontes à aplicação nem aprova seu uso. A amostra federal do DF agora foi inspecionada integralmente, mas **licenciamento, divergência de CRS e aprovação ambiental/territorial continuam pendentes; a Issue #5 não está concluída**.

O [dicionário preliminar](data-dictionary.md) separa atributos inspecionados de informações apenas documentadas ou desejadas. A [avaliação territorial](territorial-coverage.md) apresenta recomendações condicionais para revisão da equipe.

## Escopo, método e significado da validação

Foram lidos README, arquitetura, requisitos, escopo e critérios de aceite. Também foram conferidos o item 2.2.1, p. 2, da cópia local de `InovaCAR.pdf` e as páginas 2, 3 e 5 de `InovaCAR_Resumo_do_Projeto.pdf`. Os PDFs ficaram fora do repositório. O resumo interno é planejamento, não autorização para utilizar uma base. Briefing, Manual e eventuais alterações do edital não foram auditados nesta investigação.

As Issues [#5](https://github.com/InovaCAR-Project/InovaCAR-Project/issues/5), [#7](https://github.com/InovaCAR-Project/InovaCAR-Project/issues/7), [#23](https://github.com/InovaCAR-Project/InovaCAR-Project/issues/23), [#24](https://github.com/InovaCAR-Project/InovaCAR-Project/issues/24), [#25](https://github.com/InovaCAR-Project/InovaCAR-Project/issues/25) e [#34](https://github.com/InovaCAR-Project/InovaCAR-Project/issues/34) foram consultadas em modo somente leitura. Modelagem, importação, base demonstrativa e testes de operações espaciais permanecem nessas etapas futuras.

Na investigação online de 17/12 foram usadas pesquisa em páginas oficiais, consultas HTTP GET limitadas com Python 3.12 e biblioteca padrão, leitura de metadados e Chrome headless disponível no Windows. Nenhuma dependência foi instalada. Respostas técnicas foram limitadas a, no máximo, 2 MB; a amostra vetorial online foi limitada a três feições e 1 MB. Naquela etapa não houve coleta integral, processamento geoespacial, login, resolução de CAPTCHA ou tentativa de contornar bloqueios. A inspeção integral local de 21/12 está descrita separadamente abaixo.

| Classificação | Significado neste levantamento |
| --- | --- |
| Validada | Acesso e amostra adequados ao uso proposto, atributos, referência espacial, temporalidade e condições de utilização suficientemente verificados. Nenhuma fonte de imóveis alcançou este estado. |
| Parcialmente validada | Há evidência documental ou técnica verificável, mas faltam condições essenciais para adoção. |
| Pendente de validação | Acesso ao recurso ou metadados insuficientes para verificar a base. |
| Inadequada ao MVP | O canal não atende ao papel de base pública de imóveis neste MVP, mesmo que tenha utilidade institucional ou informativa. |

Origem institucional não garante completude, correção geométrica, atualidade ou regularidade do imóvel. Os estados abaixo dizem respeito ao papel indicado, não à qualidade geral do órgão.

## Complementação local — DF, 21/12/2026

O desenvolvedor confirmou que baixou o próprio arquivo de [Downloads/Geosserviços da Consulta Pública](https://consulta.car.gov.br/geoservices), sem alteração ou conversão posterior. Essa procedência é **informação do desenvolvedor**, não reprodução do download nesta sessão. A data exata de obtenção e os termos eventualmente apresentados não foram informados. A investigação online de 17/12 permanece histórica; os bloqueios daquele ambiente não significam ausência da amostra agora recebida.

Foi localizado somente `DF_AREA_IMOVEL.gpkg`, na pasta local `InovaCAR-Dados/SICAR-DF`. Não havia licença, termo, recibo, ZIP ou outro documento acompanhante nessa pasta. O arquivo já estava na árvore de trabalho como **não rastreado** antes desta complementação; não foi criado, copiado, movido ou incluído no versionamento pelo agente. Recomenda-se ao desenvolvedor mantê-lo fora da árvore destinada à publicação. Não há autorização de redistribuição presumida.

| Evidência | Resultado observado em todo o arquivo |
| --- | --- |
| E10 — arquivo e integridade | GeoPackage/SQLite, **15.421.440 bytes** (aproximadamente 14,71 MiB). SHA-256 antes e depois da inspeção: `43423bd2056c32c0b1536d2c81afdc20fef6e8e916eb5fb75c038349be54c464`. `PRAGMA integrity_check`: `ok`; `foreign_key_check`: sem violações. Isso não equivale a auditoria completa de conformidade GeoPackage. |
| E11 — conteúdo e atributos | `AREA_IMOVEL`: **20.833 registros**, 14 colunas incluindo ID e geometria; `DICIONARIO`: **13 registros** de descrição dos campos. 20.833 códigos CAR distintos; nenhum código nulo, vazio ou fora do padrão observado `DF-5300108-` seguido de 32 caracteres hexadecimais maiúsculos. Não é especificação universal do código CAR. |
| E12 — território e categorias | Todos os registros: UF DF, município Brasília, tema Área do imóvel. Situação: AT 20.231; PE 136; SU 466. Tipo: IRU 20.825; AST 8. Não há PCT nesta amostra. Existência de registro não comprova regularidade ou titularidade. |
| E13 — geometria e referência | GDAL leu **20.833 MULTIPOLYGON**; zero nulas, vazias ou inválidas em `IsValid()`/GEOS. `gpkg_contents`, `gpkg_geometry_columns`, WKT e todos os cabeçalhos binários indicam **EPSG:4326**. Entretanto, as 13 linhas do `DICIONARIO.srid` indicam **4674**: divergência não resolvida. Não reprojetar nem trocar rótulo automaticamente. |
| E14 — duplicidade geométrica | **50 grupos de blobs de geometria idênticos**, envolvendo **101 registros**, 51 ocorrências além da primeira por grupo; maior grupo: três registros. Os códigos são distintos. Comparação binária, sem teste de igualdade topológica entre blobs diferentes. Não deduplicar automaticamente nem tratar como comprovação de irregularidade. |
| E15 — nulos e datas | `dat_atuali`: **511 nulos**; demais 13 colunas: zero nulos. Nenhum texto vazio após remoção de espaços nas bordas. Datas presentes são ISO `AAAA-MM-DD`, todas parseáveis: criação de 09/05/2014 a 16/12/2026; atualização de 28/11/2016 a 16/12/2026. Nenhuma atualização anterior à criação ou data posterior à inspeção. |
| E16 — metadados temporais | `gpkg_contents.last_change`: **2026-12-17T05:28:51.088Z** nas duas tabelas; `DICIONARIO.created_date`: **2026-12-17 02:28:51**, sem fuso declarado. Não equivalem à data do download, à atualização de cada imóvel ou a prova de sincronização integral do SICAR. Limites espaciais de `gpkg_contents` são nulos; não há índice RTree da camada. |
| E17 — privacidade e condições | Não há colunas de titular, CPF/CNPJ, contato ou documento. Varredura das nove colunas textuais não encontrou CPF/CNPJ formatados, e-mails ou valores inteiramente numéricos de 11/14 dígitos. Isso não certifica anonimização: código e geometria podem permitir vinculação indireta. Nenhuma licença específica localizada no arquivo ou na pasta; não há tabelas `gpkg_metadata`/`gpkg_metadata_reference` ou termos explícitos no dicionário. |

As leituras SQLite usaram URI `mode=ro` e `query_only=ON`; OGR abriu o arquivo com acesso de atualização desativado. Foram usados Python 3.12 do `.venv`, SQLite 3.42.0 e o Python da instalação existente **QGIS 3.44.9**, com **GDAL 3.12.3 e GEOS 3.14.1**. Nenhuma dependência foi instalada. Não foram executadas interseções entre imóveis, cálculos de área, correções, importações ou transformações. A validade individual GEOS não resolve duplicidades, precisão posicional, consistência ambiental ou o conflito de CRS.

**Avaliação atual de F01: parcialmente validada**, agora com download manual informado pelo desenvolvedor e amostra distrital inspecionada. Há conteúdo para investigar RF-001/003/004/005/006; a licença e o CRS ainda impedem tratá-la como base pronta para adoção, análise ou redistribuição. O [dicionário](data-dictionary.md) e a [avaliação territorial](territorial-coverage.md) detalham os impactos para a Issue #23. A ausência de RTree não impediu a leitura e não é corrupção; índices futuros pertencem à modelagem/importação.

Para repetir a verificação de leitura com a ferramenta já instalada, executar no PowerShell, a partir da raiz do projeto:

```powershell
& 'C:\Program Files\QGIS 3.44.9\bin\ogrinfo.exe' -ro -so 'InovaCAR-Dados\SICAR-DF\DF_AREA_IMOVEL.gpkg' AREA_IMOVEL
```

Se a execução direta não encontrar DLLs, usar o OSGeo4W Shell dessa instalação. Para revisão visual, abrir no QGIS sem ativar edição e conferir Informação/Fonte/Campos e a tabela `DICIONARIO`; não salvar alterações nem executar correção/reprojeção sobre o original. Não faltam ferramentas para as verificações estruturais e de validade realizadas; a resolução do CRS depende da fonte, e não de instalar outra biblioteca.

## Catálogo das fontes

O catálogo online abaixo registra a investigação de 17/12/2026; a complementação E10–E17 atualiza F01 por arquivo local em 21/12, sem repetir testes dos portais. As demais fontes não foram novamente consultadas.

### F01 — Consulta Pública federal do CAR

**Atualização de 21/12:** o desenvolvedor confirmou obtenção direta do GeoPackage DF por este canal, sem conversão. Conteúdo e qualidade locais estão em E10–E17; as limitações de aquisição automática abaixo são históricas. O formato GeoPackage, atributos e CRS declarado já foram inspecionados nesta amostra; direitos de uso e conflito interno de CRS continuam pendentes.

- **Responsabilidade e finalidade:** canal federal de consulta e download do SICAR. O [catálogo institucional IND](https://www.gov.br/governodigital/pt-br/infraestrutura-nacional-de-dados/territoriais/bases-e-sistemas/sicar) identifica a Diretoria de Cadastro Ambiental Rural como responsável pelos dados; a atribuição operacional específica do portal não foi confirmada. URLs: [consulta](https://consulta.car.gov.br/), [downloads/geosserviços](https://consulta.car.gov.br/geoservices) e [sobre](https://consulta.car.gov.br/about).
- **Acesso, formato e território:** interface web para registros individuais e indicadores. A página Sobre, no conteúdo indexado, anuncia downloads estruturados, dicionário e geosserviços, com atualização mensal e alcance nacional. Nesta sessão, o HTTP retornou somente o HTML inicial da aplicação JavaScript; Chrome exibiu acesso negado. Formato do pacote atual, filtros efetivos, atributos, volume, CRS e datas dos arquivos não foram inspecionados. Shapefile consta no [tutorial oficial da SEMA/RS de 2024](https://sema.rs.gov.br/upload/arquivos/202408/02143526-tutorial-shapes-car-por-municipio.pdf), referência histórica que não comprova o formato atual deste portal.
- **Condições e adequação:** nenhum preço identificado; não se comprova gratuidade contratual ou disponibilidade contínua. O HTML carrega reCAPTCHA; não foi possível verificar a exigência por operação, login ou limites. Licença específica e direitos de armazenamento/redistribuição não confirmados. **Parcialmente validada**, candidata principal condicionada a amostra do recorte escolhido, termos e revisão ambiental. Atualização mensal anunciada não comprova atualização de cada imóvel nem execução pontual da publicação.

### F02 — GeoServer federal do CAR

- **Instituição e URL:** serviço historicamente indicado pelo SFB em documento oficial, [Decisão CMRI nº 217/2022, p. 1](https://www.gov.br/casacivil/pt-br/assuntos/colegiados/comissao-mista-de-reavaliacao-de-informacoes-cmri/decisoes-de-recurso-de-4a-instancia/2022/decisao-217-2022-nup-21210-007608-2022-83.pdf). Canal: [GeoServer CAR](https://geoserver.car.gov.br/geoserver/web/). A documentação histórica não confirma o operador atual nem condições atuais de acesso.
- **Acesso e dados:** a referência oficial identifica WMS e WFS para dados públicos. WFS pode fornecer feições vetoriais; WMS fornece representação cartográfica, insuficiente para calcular interseções. Tentativa limitada de `GetCapabilities` WFS 2.0.0 não retornou XML: falha TLS na consulta HTTP. Chrome exibiu acesso negado. Não se verificaram nomes de camadas, schema, formatos de saída, versões suportadas, CRS, identificadores, contagens ou atualização atual.
- **Condições e adequação:** cobertura nacional é documental/histórica, não cobertura atual comprovada. Autenticação, quotas, cobrança e licença atuais desconhecidas; nenhuma cobrança foi realizada. **Parcialmente validada documentalmente**, indisponível para validação técnica neste ambiente. Pode ser alternativa de aquisição da mesma base federal, não fonte independente de confirmação. Não há integração nem endpoint deste serviço adotado pelo projeto.

### F03 — Catálogo IND e APIs SICAR do Conecta gov.br

- **Instituição e finalidade:** Governo Digital/MGI; [página IND](https://www.gov.br/governodigital/pt-br/infraestrutura-nacional-de-dados/territoriais/bases-e-sistemas/sicar) e [documentação SICAR — Imóvel](https://www.gov.br/conecta/catalogo/apis/sicar-imovel). Descrevem dados individuais e APIs REST/JSON; a IND também aponta APIs de demonstrativo, temas e consulta por CPF/CNPJ. Não são prova de API pública anônima.
- **Acesso, cobertura e atualização:** documentação acessada; nenhuma API de dados foi chamada. O catálogo Imóvel orienta adesão de órgãos públicos, chaves e liberação de IP. Alcance nacional descrito; cadência e atualização dos registros não verificadas. A página documenta campos cadastrais e pessoais, sem confirmar sua presença nas bases abertas.
- **Condições e adequação:** acesso depende de habilitação institucional; não utilizar credenciais de órgãos ou terceiros. Não foi identificada tarifa aplicável à equipe; o valor de impacto de interoperabilidade da página não é preço de acesso. Condições de reutilização dos dados não verificadas. **Inadequada ao MVP como dependência operacional**, preservando a exclusão de integração SICAR/MIR. Útil apenas como referência institucional e de diferenças entre contratos.

### F04 — SFB: Painel da Regularização Ambiental Rural

- **Instituição e finalidade:** SFB/Diretoria de Regularização Ambiental Rural, conforme [registro oficial CKAN](https://dados.florestal.gov.br/dataset/painel-da-regularizacao-ambiental-rural). Dados consolidados/indicadores, não pacote de polígonos de imóveis. Recursos: painel Power BI e PDF de metadados, ambos referenciados no catálogo.
- **Acesso e atualização:** página e API pública de metadados CKAN acessadas sem autenticação; PDF de **322.170 bytes**, sete páginas, baixado para pasta temporária fora do repositório. Não foi inspecionada uma exportação dos dados do painel. O catálogo informa cobertura federal, granularidade municipal e periodicidade mensal; `metadata_modified` é de 07/10/2026, enquanto a versão indicada nos metadados é de dezembro/2025. Essas datas não são a data de atualização de um imóvel.
- **Condições e adequação:** o registro declara `cc-by` / Creative Commons Atribuição e aponta um endereço genérico de licença; versão e alcance sobre cada recurso ainda precisam de conferência. Nenhuma tarifa identificada; não foi utilizado serviço pago. **Parcialmente validada**, útil para contexto e vocabulário, **insuficiente como fonte principal** de RF-001/RF-005/RF-007. Não fornece nesta inspeção identificadores individuais ou geometrias para o MVP.

### F05 — SFB: bases de referência para regularização ambiental

- **Instituição e finalidade:** SFB. Conjuntos de [hidrografia](https://dados.florestal.gov.br/dataset/base-de-referencia-car-hidrografia), [relevo](https://dados.florestal.gov.br/dataset/base-de-referencia-car-relevo), [servidão administrativa](https://dados.florestal.gov.br/dataset/base-de-referencia-car-servidao-administrativa) e [uso do solo](https://dados.florestal.gov.br/dataset/base-de-referencia-car-uso-do-solo). São referências temáticas, não substitutos dos limites individuais do CAR.
- **Acesso e cobertura:** metadados CKAN e listagens acessados; recursos por UF apontam a itens de `mapas.florestal.gov.br` e PDFs. Foram observados links para Goiás e, em relevo/servidão, Distrito Federal. Não se presume cobertura uniforme das 27 UFs em todos os temas. Não foram baixados os arquivos geoespaciais; formatos, CRS, registros, identificadores, tamanho e exigências de autenticação dos itens de destino permanecem desconhecidos.
- **Atualização, condições e adequação:** catálogo alterado em 01/07/2026; não comprova a data dos dados nem uma cadência. Cada registro declara `cc-by`, com versão/termos dos recursos ainda a conferir. Consulta de metadados sem login e sem custo cobrado; custos das operações de destino não confirmados. **Parcialmente validada**, potencial apoio temático futuro, sem ampliar as análises do MVP ou exigir sua integração.

### F06 — Portal Brasileiro de Dados Abertos

- **Instituição e finalidade:** portal federal `dados.gov.br`, canal de descoberta/catalogação; a responsabilidade do conjunto depende do publicador. URLs: [portal](https://dados.gov.br/) e [registro CAR vinculado pela IND](https://dados.gov.br/dados/conjuntos-dados/metadados-dados-car).
- **Acesso e dados:** páginas acessadas pela ferramenta web, que retornou exigência de JavaScript. O conteúdo do conjunto, seus arquivos, licença, granularidade individual/agregada, cobertura efetiva e periodicidade não foram lidos. A descrição nacional na IND não valida os recursos deste registro.
- **Condições e adequação:** autenticação para download, custos, formatos e restrições não confirmados. **Pendente de validação**; não é tratada como uma base alternativa independente nem como autorização de uso. Nenhuma API interna do portal foi investigada como dependência.

### F07 — SIGCAR / CAR Transparência de Goiás

- **Instituição e URLs:** SEMAD/GO; [apresentação institucional](https://portal.meioambiente.go.gov.br/portal/pages/infoSistemaSIGCAR.mago?sistema=b3447b66-5a67-4827-a266-c8f61cb91953) e [CAR Transparência](https://web-car-transparencia.meioambiente.go.gov.br/). A apresentação informa a instituição do SIGCAR em 2025 e anuncia consulta individual, mapas, estatísticas e demonstrativos PDF.
- **Acesso, formato e cobertura:** Chrome carregou a interface e exibiu uma verificação humana para estatísticas, mapas e consultas; a interação protegida foi interrompida. A interface anuncia exportação shapefile e aceita código SIGCAR e federal, mas nenhum arquivo/registro foi obtido. Abrangência anunciada: Goiás, 246 municípios. Não há amostra, contagem auditada por município, CRS ou datas de referência verificadas. Números de painel renderizados não foram tratados como inventário da base.
- **Condições e adequação:** não foi confirmada uma API pública documentada, WFS ou WMS. Cadência, licença de exportação, permissão de armazenamento/redistribuição e custos de aquisição não confirmados; nenhuma cobrança identificada. Consulta pública não equivale ao módulo autenticado do proprietário. **Parcialmente validada**, alternativa regional a investigar manualmente, com conciliação dos identificadores e das versões federal/estadual antes de adoção.

### F08 — Brasília Ambiental e GeoPortal-DF

- **Instituição e URLs:** Brasília Ambiental/IBRAM e SEDUH/DF. [FAQ CAR](https://www.ibram.df.gov.br/cadastro-ambiental-rural-car-2), [orientação sobre dados vetoriais](https://www.ibram.df.gov.br/acesso-aos-dados-vetoriais-relacionados-ao-meio-ambiente/) e [GeoPortal-DF](https://www.geoportal.seduh.df.gov.br/).
- **Acesso e dados:** páginas de orientação acessadas; GeoPortal retornou HTML de aplicação JavaScript. A orientação indica temas ambientais no GeoPortal, sem demonstrar uma camada pública de perímetros CAR. O FAQ distingue consulta pública federal de solicitação dos arquivos do próprio CAR por canal autenticado. Não foram solicitados arquivos privados nem realizado login.
- **Cobertura e condições:** contexto distrital; formato, CRS, cadência, quantidade de imóveis, licença e custo de uma base CAR aberta no GeoPortal não confirmados. As datas das páginas não datam os cadastros. **Pendente de validação como base de imóveis**; a solicitação autenticada de arquivos particulares é inadequada para alimentar esta base pública. Útil para revisão ambiental local, sem presumir disponibilidade de dados individuais.

### F09 — CATI/SP: camada pública CAR / item CAR_SJRP

- **Instituição e URLs:** serviço no domínio oficial da CATI/SP. [Diretório REST da camada](https://geo.cati.sp.gov.br/server/rest/services/Hosted/CAR/FeatureServer/0) e [item público CAR_SJRP](https://geo.cati.sp.gov.br/portal/home/item.html?id=9a56cb5428444c09be65ec07f857d1c9). O item não informa descrição, créditos ou licença; a proveniência detalhada deve ser confirmada com o publicador.
- **Acesso e estrutura:** REST ArcGIS, operação pública `Query`, sem autenticação nas leituras executadas. Metadados anunciam JSON, GeoJSON e PBF, limite de 2.000 registros por resposta e geometria poligonal. Contagem respondeu **16.146 feições na camada**, não necessariamente imóveis distintos. Foram inspecionadas somente três feições: ver evidência E04. Não comprova cobertura de todo SP, de um município completo ou representatividade de pequenos produtores.
- **Temporalidade e condições:** `editingInfo.lastEditDate` corresponde a **20/12/2024, 12:49:14.170 UTC**; é metadado de edição do serviço, não atualização cadastral individual. Cadência não informada. `licenseInfo` e `accessInformation` do item são nulos; ausência de copyright não concede licença. Nenhuma cobrança ou token exigido nas consultas; não há garantia de disponibilidade futura. **Parcialmente validada tecnicamente**, amostra exploratória útil para o dicionário, mas incompleta para o MVP: faltam situação, data por registro, semântica da área e condições de reutilização. Não recomendada como substituição automática de DF/GO.

## Matriz comparativa

| Fonte | Disponibilidade e confiança institucional | Cobertura verificada ou anunciada | Formatos e geometrias | Identificadores cadastrais | Atualização | Facilidade / limitações | Licença e custos | Classificação para o papel descrito |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| F01 | Canal federal; download manual direto informado pelo desenvolvedor; leitura local executada | DF observado no arquivo; completude territorial não comprovada | GeoPackage; 20.833 MultiPolygon; 4326 declarado versus 4674 no dicionário | `cod_imovel`, 20.833 distintos na fotografia | Datas até 16/12/2026; 511 atualizações nulas; cadência não auditada | Bloqueios online históricos; duplicidade de blobs a revisar | Termos não confirmados; sem preço identificado | Parcialmente validada, com amostra local |
| F02 | Serviço oficial documentado historicamente; TLS/acesso bloqueados | Nacional histórica | WFS vetorial / WMS imagem documentados; sem capacidades atuais | Não inspecionados | Desconhecida atualmente | Sem XML de capacidades nem schema | Não confirmada; custos desconhecidos | Parcialmente validada |
| F03 | Documentação oficial MGI acessível | Nacional documental | REST/JSON; geometria não inspecionada | Documentados na API restrita | Não verificada | Habilitação institucional, chaves e IP | Termos institucionais; preço não verificado | Inadequada como integração do MVP |
| F04 | Catálogo SFB e metadados acessíveis | Federal / agregação municipal | Power BI + PDF; sem vetor individual inspecionado | Não disponíveis na inspeção | Mensal declarada | Simples para metadados; agregados não localizam imóvel | `cc-by`, versão/alcance pendentes; sem tarifa identificada | Parcialmente validada, apenas contexto |
| F05 | Catálogo SFB acessível | Listagens por UF; cobertura varia por tema | PDF e links temáticos; arquivos não inspecionados | Não verificados; não é cadastro de imóveis | Mudança do catálogo em 01/07/2026; cadência desconhecida | Exige validar cada item de destino | `cc-by`, termos por recurso pendentes; custos não confirmados | Parcialmente validada, apoio temático |
| F06 | Portal federal acessado; conteúdo depende de JavaScript | A conferir no recurso | A conferir | A conferir | A conferir | Metadados do conjunto não lidos | A conferir; sem contratação realizada | Pendente de validação |
| F07 | SEMAD/GO; interface acessada com desafio humano | GO / 246 municípios anunciados | PDF institucional; shapefile anunciado; vetor não inspecionado | Federal e SIGCAR anunciados | Cadência e datas não verificadas | Controle de acesso; conciliação de códigos | Não confirmada; sem preço identificado | Parcialmente validada |
| F08 | Orientações oficiais acessíveis | DF; base CAR aberta não identificada | Temas vetoriais indicados, sem camada CAR confirmada | Não inspecionados | Não verificada | GeoPortal requer navegador; arquivos particulares exigem solicitação | Não confirmada; custos da base desconhecidos | Pendente como base CAR |
| F09 | Serviço oficial público respondeu a metadados/Query | Extensão regional do item; sem garantia municipal completa | GeoJSON observado; três Polygon; camada nativa 3857 | `cod_imovel` observado | Edição do serviço em 2024; sem data cadastral | Consulta pequena simples; campos insuficientes | Sem licença explícita; leituras sem cobrança | Parcialmente validada |

## Acesso programático: o que foi e não foi demonstrado

| Método | Evidência e consequência |
| --- | --- |
| Download direto | PDF de metadados F04 obtido; não é uma base de imóveis. Downloads F01/F07 anunciados, ainda não exercitados. Não há ZIP federal validado. |
| API REST de dados | F09: `Query` documentada no diretório público e exercitada. F03: API institucional documentada, não chamada nem elegível como integração do MVP. Não foi estabelecida uma REST pública anônima do portal federal. |
| API REST de catálogo | CKAN SFB: `GET https://dados.florestal.gov.br/api/3/action/package_search?q=CAR&rows=10` retornou cinco conjuntos nesta busca. Resultado de busca não é inventário exaustivo nem download das bases. O próprio portal oferece link à documentação CKAN. |
| WFS | Canal F02 identificado em referência oficial; `GetCapabilities` não obtido. Sem `DescribeFeatureType`/`GetFeature`, sem camadas ou atributos presumidos. |
| WMS | Canal F02 documentado, não exercitado. Imagem de mapa não substitui polígonos para interseção; não foi validado uso offline de imagens. |
| Outros serviços | Referências SFB apontam itens de portal de mapas, ainda não inspecionados. Não foram usados endpoints internos descobertos em código JavaScript como contrato do projeto. |

## Evidências de execução

As evidências **E01–E09 abaixo são de 17/12/2026**; E10–E17, na complementação local acima, são de 21/12/2026. Conteúdo indexado em pesquisa é identificado como tal; não equivale a navegação interativa bem-sucedida. HTTP 200 com HTML inicial ou mensagem de bloqueio não valida os dados. Não se publicam IPs, tokens, códigos CAR reais, coordenadas dos imóveis ou respostas brutas.

| ID | Recurso, método e resultado |
| --- | --- |
| E01 | F01: GET às três páginas retornou HTTP 200, `text/html`, 770 bytes cada, apenas estrutura JavaScript. Chrome em `/about` e `/geoservices` exibiu acesso negado. A informação sobre periodicidade veio do conteúdo oficial indexado, sem confirmação de execução do download. |
| E02 | F02: GET da página e da requisição `https://geoserver.car.gov.br/geoserver/ows?service=WFS&version=2.0.0&request=GetCapabilities` falhou com `SSLV3_ALERT_HANDSHAKE_FAILURE`; Chrome exibiu acesso negado. Esta URL registra uma tentativa padrão OGC, não um endpoint validado para dependência do projeto. Nenhuma validação TLS foi desabilitada. |
| E03 | F09: [metadados da camada em JSON](https://geo.cati.sp.gov.br/server/rest/services/Hosted/CAR/FeatureServer/0?f=pjson), HTTP 200, 9.933 bytes. SHA-256: `98655689e2468fa94e54cceacc204e6526e0efd899d39cb032b70ceb774ef389`. [Item de catálogo em JSON](https://geo.cati.sp.gov.br/portal/sharing/rest/content/items/9a56cb5428444c09be65ec07f857d1c9?f=pjson), HTTP 200, 1.566 bytes; acesso público, licença/créditos nulos. |
| E04 | F09, `Query` em 14:52 UTC: contagem retornou 16.146 feições; amostra limitada a três retornou HTTP 200, `application/geo+json`, **3.882 bytes**, FeatureCollection com três Polygon, três códigos distintos e nove atributos. SHA-256: `6791fdb52d2b0f50585ca0d6e46bfd98f2d1bdaf63c6a295c429236bdb7f21b2`. Resposta inspecionada apenas em memória. Não foi salva nem adicionada ao repositório. |
| E05 | F04: [PDF de metadados](https://dados.florestal.gov.br/pt_BR/dataset/3fa81553-cd43-48c3-bce1-8a2a132b0063/resource/37f946d9-c3b8-4b2b-9195-52f16139c112/download/metadados_painel_regularizacao-3.pdf), HTTP 200, `application/pdf`, **322.170 bytes**, sete páginas. SHA-256: `3c9ccd98fd7e013b35a45324a19f3c1ff744083a81fa1cef3ce304cb7d5bb951`. Arquivo temporário fora do repositório; texto e páginas de metadados/dicionário examinados pela ferramenta web. |
| E06 | API CKAN SFB: busca CAR retornou HTTP 200, JSON, 71.414 bytes e cinco resultados: quatro bases de referência e o painel. Foram lidos recursos, formatos anunciados, tamanhos informados, licença e datas do catálogo. Não se inferiu inexistência de outros conjuntos a partir dessa busca. |
| E07 | F07: apresentação SEMAD lida; Chrome renderizou o portal e sua verificação humana. Não houve interação com o desafio, envio de código CAR ou exportação. Valores de estatísticas renderizados automaticamente não foram usados como inventário auditado. Termos de uso/privacidade são links da interface; seu conteúdo não foi validado nesta sessão. |
| E08 | F03: páginas IND e Conecta lidas; acesso a APIs de produção/homologação não tentado. F06: portal e registro CAR retornaram exigência de JavaScript pela ferramenta web. |
| E09 | F08: FAQ e orientação vetorial lidos; GET do GeoPortal retornou HTTP 200, HTML inicial de 5.031 bytes. Sem camada CAR ou pacote distrital inspecionado. |

O tamanho e o hash documentam a resposta obtida naquele momento. Não garantem permanência do arquivo remoto, uma fotografia transacional da base ou permissão de redistribuição. Os controles de tamanho foram limites locais de transferência, não limites oficiais dos provedores.

## Licenciamento, usos separados e privacidade

| Operação | Situação e condição para o projeto |
| --- | --- |
| Consulta pública | Páginas e metadados acessados; F09 respondeu às leituras públicas executadas. A existência de controles em outros canais foi respeitada. Isso não comprova direito irrestrito sobre o conteúdo. |
| Download | Em 17/12, PDF F04 e três feições F09. Na complementação, GeoPackage DF disponibilizado pelo desenvolvedor, que informou download direto de F01. Data de obtenção e termos ainda não informados; pacote GO não recebido. |
| Processamento | Inspeção integral, duplicidades e validade individual GEOS no arquivo DF; nenhuma interseção, cálculo de área, correção ou importação. Direitos de adoção e interpretação ambiental continuam pendentes. |
| Armazenamento local / offline | Não validado para dados individuais oficiais. Verificar separadamente armazenamento no servidor, no navegador, retenção e exclusão antes das Issues #24/#29/#30. |
| Redistribuição | Não autorizada por presunção. F01/F02/F07/F09 sem licença específica confirmada; F04/F05 declaram atribuição, com versão e alcance por recurso ainda a conferir. |
| Amostras no GitHub | Nenhuma base adicionada pelo agente. O arquivo DF já estava não rastreado na árvore local; mantê-lo fora da publicação. Apenas documentação e diagnósticos agregados foram alterados; eventual publicação da base exige direitos compatíveis e revisão de privacidade. |
| Atribuição | Preservar órgão, nome/item/camada, URL, referência temporal conhecida, obtenção, hash e transformações futuras. Atribuir fonte não substitui permissão nem sana sua ausência. |

Licença de código do CAR Fácil é decisão distinta da licença de cada base. O rodapé genérico de um portal gov.br, ou o rótulo de outro conjunto SFB, não licencia automaticamente o CAR federal. A [referência oficial CMRI](https://www.gov.br/casacivil/pt-br/assuntos/colegiados/comissao-mista-de-reavaliacao-de-informacoes-cmri/decisoes-de-recurso-de-4a-instancia/2022/decisao-217-2022-nup-21210-007608-2022-83.pdf) distingue informações públicas de informações restritas; é evidência histórica dessa distinção, não parecer de conformidade jurídica deste projeto.

Excluir nomes de titulares/cadastrantes, CPF, CNPJ, contatos, endereços particulares e documentos anexos quando desnecessários. As nove colunas da amostra F09 não continham esses campos; isso não atesta ausência de dados pessoais em outros serviços nem anonimização: código CAR e geometria podem permitir vinculação indireta. Não ampliar a coleta para identificar pessoas. Dados de cadastros de povos/comunidades tradicionais exigem revisão contextual adicional; não presumir segurança por serem geometrias públicas.

## Recomendação e estratégia demonstrativa

**Fonte principal candidata:** F01, com amostra DF agora disponível, código, dados cadastrais, datas e geometrias inspecionados. Recomendação técnica condicionada, **não autorização de adoção**: falta confirmar direitos, resolver a divergência de CRS, revisar geometrias idênticas e aprovar o recorte e a interpretação ambiental. A completude do DF e a frequência real de atualização não foram comprovadas. O projeto não deve depender de requisição ao portal durante cada consulta do produtor.

**Alternativas condicionais:** F02 pode ser outro canal documentado da mesma base, se acesso e condições forem confirmados; F07 é candidato regional independente para Goiás, sujeito à exportação manual autorizada, licença e conciliação de versões/códigos. Não há alternativa completa validada. F09 demonstra acesso vetorial, mas sua incompletude e licença desconhecida impedem recomendá-la como base pronta do MVP.

Após aprovação, uma fotografia oficial previamente obtida, de pequeno recorte, pode alimentar futuramente a importação no PostgreSQL/PostGIS (#24), com fonte, data e cobertura explícitas. Isso preserva a arquitetura interface → Flask → banco e evita dependência operacional SICAR/MIR. Não implementado aqui.

Enquanto a adoção de dados oficiais estiver bloqueada, recomendar casos sintéticos rotulados para a Issue #25, sem reproduzir titulares ou códigos reais. Eles poderão sustentar testes de consulta, ausência, contato de borda e sobreposição revisados pela área ambiental; não representam cobertura real. Nenhuma base sintética foi criada nesta tarefa.

## Verificações manuais restantes

**Prioridades após a complementação:** confirmar data do download e termos do mesmo pacote; consultar o publicador sobre 4326/4674 e os blobs iguais; submeter ao exame ambiental os tipos/situações e o recorte DF; definir minimização, retenção e distribuição. Não é necessário baixar novamente o arquivo para repetir a inspeção local. Os passos de aquisição abaixo permanecem como roteiro para comprovar procedência/termos ou avaliar outra versão/GO, não como afirmação de que a amostra DF esteja ausente.

1. Em navegador interativo, abrir F01 pelos links do catálogo. Se houver bloqueio, interromper e registrar URL, data, mensagem e ambiente sem publicar IPs/tokens; consultar o canal institucional indicado na IND. Não usar proxy, OCR de CAPTCHA, endpoint privado ou desativação de TLS para contornar o problema.
2. Abrir Downloads e Sobre; verificar se há recorte municipal ou somente UF e localizar os termos e o dicionário oficiais. Escolher **apenas um pacote pequeno**, preferencialmente perímetros no DF ou município goiano aprovado. Registrar nome, camada, URL final pública, referência temporal, formato e tamanho antes de baixar. **Acima de 50 MB, ou tamanho desconhecido relevante, pedir autorização antes do download.** Não presumir que o ZIP estadual seja pequeno.
3. Se a interface exigir CAPTCHA ou identificação, a interação deve ser feita manualmente pelo desenvolvedor apenas se aceitar as condições. Não registrar e-mail, sessão ou tokens no repositório. No portal GO, confirmar os termos antes de exportar; não confundir o módulo do proprietário com download público.
4. Para F02, acessar a página oficial e obter o endereço de serviço nela publicado. Se acessível sem controle adicional, abrir `GetCapabilities` no cliente SIG já disponível; registrar URL efetiva, versão, camadas, formatos, CRS, limites e termos. Antes de qualquer feição, ler `DescribeFeatureType`; só então pedir amostra mínima limitada. Não adivinhar nomes de camadas ou repetir consultas ilimitadas. WMS sozinho não satisfaz a necessidade vetorial.
5. Guardar arquivos oficiais fora da árvore do repositório. No PowerShell, usar `Get-Item -LiteralPath 'CAMINHO_DO_ARQUIVO' | Select-Object Name,Length` e `Get-FileHash -LiteralPath 'CAMINHO_DO_ARQUIVO' -Algorithm SHA256`, substituindo o marcador pelo caminho real. Para ZIP, listar primeiro os componentes e tamanho descompactado; preservar `.shp`, `.shx`, `.dbf`, `.prj` e codificação quando presentes, sem publicar o pacote.
6. Em QGIS **se já disponível**, abrir o arquivo por Camada → Adicionar camada → Adicionar camada vetorial; em Propriedades → Informação/Fonte/Campos/Metadados, registrar formato, quantidade, tipo de geometria, CRS declarado, campos/tipos, codificação, nulos e datas. Não atribuir um CRS por aparência. Se o programa ou bibliotecas faltarem, solicitar autorização para a ferramenta necessária; não instalar automaticamente. Inspeção não inclui executar interseções nesta Issue.
7. Comparar campos e significado com o dicionário oficial da **mesma versão/camada**, registrando ausência e diferenças. Não transferir o schema CATI ou Conecta ao pacote federal. Conferir duplicidades/versionamento, geometria ausente e campos pessoais; publicar só o diagnóstico sem registros brutos.
8. Confirmar com o publicador os direitos de processar, armazenar no servidor/navegador, redistribuir e publicar amostras, a atribuição exigida e os limites técnicos. Registrar referência aos termos ou situação da resposta, sem credenciais ou dados privados. A equipe ambiental deve revisar adequação dos campos e do recorte antes da decisão.

Para reproduzir **somente a inspeção técnica F09**, abrir a operação [Query](https://geo.cati.sp.gov.br/server/rest/services/Hosted/CAR/FeatureServer/0/query). Para contagem: `where=1=1`, `returnCountOnly=true`, `f=json`. Para amostra: `where=1=1`, `outFields=fid,objectid_1,objectid,idt_imovel,cod_imovel,shape_leng,area_ha_t,SHAPE__Length,SHAPE__Area`, `returnGeometry=true`, `outSR=4326`, `resultRecordCount=3`, `orderByFields=fid ASC`, `f=geojson`. Não remover o limite de registros nem publicar a resposta; verificar novamente o schema e as condições antes de executar. Esses parâmetros descrevem a consulta efetuada, não um importador nem contrato de API do CAR Fácil.

## Atendimento aos critérios da Issue #5

| Critério | Resultado desta etapa |
| --- | --- |
| Fontes oficiais e métodos de acesso | Documentados, com distinção entre conteúdo anunciado, acessado e inspecionado. |
| Formatos e atributos | GeoPackage DF integralmente inspecionado; dicionário embutido lido; amostra CATI e metadados SFB preservados separadamente. |
| Periodicidade e abrangência | DF/Brasília observado no arquivo, sem comprovar completude territorial ou atualização mensal; datas individuais e lacunas registradas. |
| Condições de utilização | Rótulos de licença e lacunas registrados; direitos de uso da base individual ainda não confirmados. |
| Fonte principal recomendada | F01 recomendada condicionalmente, com aquisição direta informada e validação técnica local; direitos, CRS e revisão ainda pendentes. |
| Recorte recomendado | DF tecnicamente viável para preparação controlada; cobertura e aprovação da equipe não presumidas. |
| Dicionário preliminar | Elaborado com campos observados, informações documentais e necessidades separadas. |
| Evidências e pendências | E01–E17, referências, hashes e ferramentas registradas; verificações locais distinguem-se de documentação e relato do desenvolvedor. |
| Validação suficiente para concluir | **Não atendida.** Licenciamento, divergência de CRS, revisão de qualidade e aprovação ambiental/territorial ainda pendentes. |

DEC-001, DEC-002, DEC-003, DEC-004 e DEC-008 do [escopo](mvp-scope.md) permanecem em aberto. Nenhuma recomendação altera requisitos, define esquema do banco ou comprova interpretação ambiental, conformidade jurídica ou cobertura operacional.
