# CAR Fácil

**Nome provisório. Fundação técnica inicial, versão 0.1.0, em desenvolvimento.**

Aplicação acessível de consulta, visualização territorial, orientação e apoio à retificação do Cadastro Ambiental Rural (CAR), voltada a pequenos produtores rurais com pouca familiaridade tecnológica e conectividade limitada.

A estrutura inicial contém uma aplicação Flask com Application Factory, entrada e validação local do código CAR, apresentação cadastral e componente de mapa Leaflet preparados para integração, um endpoint de saúde, a base de uma PWA e testes automatizados. Cadastro e mapa foram verificados com registros sintéticos em testes isolados; os serviços de consulta continuam indisponíveis, sem resultados fictícios no fluxo normal. A consulta cadastral/geométrica real e as análises ainda não estão implementadas. As fontes de dados e o licenciamento do projeto permanecem pendentes de decisão da equipe.

Na validação da Issue #32, em 14/12/2026, o `.venv` preparado manualmente foi identificado com Python 3.12.0 e Flask 3.1.3. Os 62 testes automatizados passaram, sem falhas ou testes ignorados. A inicialização do Flask, a API e os recursos públicos foram verificados por HTTP real; o funcionamento online/offline também foi exercitado no Chrome headless 158 no Windows. A instalação da PWA pelo usuário e a validação em outros navegadores permanecem pendentes. Consulte o [relatório de validação](docs/validation-issue32.md) para evidências, limites e verificações manuais.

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

## Documentação dos requisitos e do escopo

- [Requisitos funcionais e não funcionais](docs/requirements.md): catálogo com identificadores, prioridades e critérios de aceite propostos.
- [Escopo e prioridades do MVP](docs/mvp-scope.md): fontes consultadas, limites, abrangência territorial, vínculos com Issues e decisões pendentes.
- [Critérios de aceite](docs/acceptance-criteria.md): matriz por módulo, dependências, fluxo integrado online/offline e cenários de falha.
- [Fontes públicas de dados](docs/data-sources.md): catálogo, evidências de acesso, condições de uso e bloqueios da investigação da Issue #5.
- [Dicionário preliminar de dados](docs/data-dictionary.md): atributos da pequena amostra inspecionada e lacunas, sem definir o esquema do banco.
- [Abrangência territorial](docs/territorial-coverage.md): comparação de candidatos e recomendação condicionada à revisão da equipe.
- [Identidade visual e componentes](docs/design-system.md): tokens CSS, padrões reutilizáveis, exemplos documentais, validação da Issue #11 e roteiro manual.
- [Interface de consulta cadastral](docs/cadastral-search.md): formulário da Issue #12, regras/fontes, estados testáveis, integração futura e evidências.
- [Apresentação cadastral](docs/cadastral-result.md): área de resultados da Issue #13, modelo interno proposto, formatação, origem, limites e evidências com dados sintéticos.
- [Visualização territorial](docs/cadastral-map.md): componente da Issue #14, formatos e limites, controles, integração futura e evidências isoladas online/offline.
- [Distribuição local do Leaflet](frontend/assets/vendor/leaflet/README.md): versão 1.9.4, procedência, licença original e distinção entre hashes oficiais e locais.

A lista de funcionalidades acima descreve o planejamento geral; as prioridades e pendências estão detalhadas nesses documentos. Checklist e cálculo quantitativo são complementares conforme as Issues consultadas. A consolidação da Issue #2 não representa implementação nem aprovação automática das propostas: a abrangência inicial, as fontes e outras decisões obrigatórias continuam pendentes de revisão da equipe.

Na Issue #5, a investigação de 17/12/2026 foi complementada em 21/12 pela inspeção do GeoPackage DF disponibilizado pelo desenvolvedor, que confirmou download direto da Consulta Pública, sem alterações. Foram lidos 20.833 registros e geometrias MultiPolygon individualmente válidas em GEOS. Há 511 datas de atualização nulas, 50 grupos de blobs geométricos iguais envolvendo 101 registros com códigos distintos e divergência entre EPSG:4326 nas tabelas GeoPackage e 4674 no dicionário interno. O DF é tecnicamente viável para preparação controlada, mas direitos de uso, CRS e aprovação ambiental/territorial continuam pendentes; a Issue #5 não está concluída. O arquivo bruto já estava não rastreado na árvore local e não foi incluído no versionamento pelo agente; deve permanecer fora da publicação.

## Tecnologias atuais e planejadas

Na Issue #12, em 22/12/2026, a consulta por código passou a ser a ação principal da interface. O formulário confere formato e normaliza a entrada, mas informa que o serviço cadastral ainda está indisponível, sem chamar endpoint inexistente. A #13 acrescentou cinco grupos de informações, origem e datas distintas, validação do resultado e limpeza em novas consultas, edição, erro ou cancelamento. A #14 incorpora Leaflet 1.9.4 local, sem tiles ou provedor externo, para Polygon/MultiPolygon fornecidos ao componente interno. Encontrado/não encontrado, cadastro e mapa foram exercitados somente com serviços/registros sintéticos isolados. A saúde continua independente. O cache atual `car-facil-shell-v0.1.0-ui.4` inclui 18 recursos locais; não armazena códigos, cadastros ou geometrias. A consulta real depende das #19/#20 e do acordo sobre os contratos HTTP.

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

Nesta fundação são utilizados HTML, CSS, JavaScript, Leaflet 1.9.4 local, Python, Flask, REST/JSON, manifesto web e Service Worker. PostgreSQL/PostGIS têm um esquema inicial, migração manual e conexão sob demanda no Flask. O GeoJSON da #25 fornece a base demonstrativa sintética, usada apenas em testes isolados do mapa. Dexie.js/IndexedDB, Shapely e GeoPandas permanecem planejados. O mapa não utiliza nem exige banco para executar.

As dependências de execução estão fixadas em `backend/requirements.txt`, incluindo o Psycopg para conexões PostgreSQL. pytest 9.0.3 é uma dependência de desenvolvimento em `backend/requirements-dev.txt`.

## Arquitetura

### Fundação atual

Um único servidor Flask entrega a interface e a API na mesma origem. `create_app()` carrega as configurações, configura o provedor JSON e registra os Blueprints de frontend e API. As rotas de arquivos entregam somente páginas explícitas e recursos dentro de `frontend/assets`, sem publicar a raiz do repositório.

O único endpoint da API é `GET /api/v1/health`. Ele verifica a disponibilidade do processo, sem testar nem abrir conexão com o banco. A aplicação não depende de PostgreSQL para iniciar. Serviços, repositórios e modelos têm diretórios reservados com `.gitkeep`, sem implementações fictícias.

Detalhes das responsabilidades, tratamento de erros e política de cache estão em [docs/architecture.md](docs/architecture.md).

### Funcionamento online planejado para o MVP

Fluxo principal: **interface → Flask → PostgreSQL/PostGIS → Flask → interface**.

A interface enviará solicitações ao servidor Flask por uma API REST. O servidor consultará os dados no PostgreSQL/PostGIS e retornará respostas JSON ou GeoJSON. Shapely e GeoPandas apoiarão o processamento geoespacial complementar conforme a implementação das análises.

Além do endpoint de saúde desta fundação, os contratos da API e os mecanismos de obtenção dos dados ainda não foram definidos.

### Funcionamento offline atual e planejado

**Nesta etapa:** o Service Worker armazena somente os recursos essenciais da interface em um cache versionado. Após um primeiro acesso bem-sucedido e a ativação do recurso, a página inicial pode ser reaberta sem conexão. Uma página offline é usada quando outra navegação não pode ser atendida. A API, erros HTTP, dados cadastrais e recursos de terceiros não são armazenados. A verificação de saúde sempre tenta uma requisição real, com cache desabilitado.

**Nas próximas etapas:**

O Service Worker apoiará a disponibilidade dos recursos da aplicação sem conexão. O IndexedDB, acessado por meio do Dexie.js, armazenará os dados e as análises anteriores disponibilizados para consulta local.

- A consulta offline dependerá de acesso prévio e do salvamento dos recursos e dados necessários no dispositivo.
- Novas consultas e análises que dependam do servidor exigirão conexão com a internet.
- Os dados locais poderão estar desatualizados; sua fonte e data deverão permanecer visíveis.
- O armazenamento estará sujeito ao espaço disponível, às políticas do navegador e à limpeza dos dados do dispositivo.
- A disponibilidade offline de mapas dependerá dos recursos efetivamente armazenados e das permissões das fontes a serem escolhidas; não há garantia de mapas completos sem conexão.

Sincronização avançada está fora do MVP. As políticas de atualização e descarte dos dados locais ainda serão detalhadas.

## Requisitos de qualidade

Na Issue #11, em 21/12/2026, a página inicial e o fallback receberam identidade visual em verde, superfícies claras e componentes CSS compartilhados, sem dependências adicionais. No Chrome headless 159/Windows foram verificadas seis larguras entre 320 e 1440 pixels, ampliação de texto a 200%, foco/salto para conteúdo, estados de saúde e funcionamento offline com o servidor desligado. Os 62 testes existentes passaram com `-W error`. O cache visual passou a `car-facil-shell-v0.1.0-ui.1`, mantendo oito recursos e a API 0.1.0. Leitor de tela, zoom real do navegador, dispositivos físicos, instalação e navegadores adicionais continuam pendentes; os detalhes estão no design system.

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

## Estrutura atual

```text
.github/
  ISSUE_TEMPLATE/
    task.md
    bug_report.md
  pull_request_template.md
backend/
  __init__.py
  app/
    __init__.py
    config.py
    database.py
    extensions.py
    routes/
      __init__.py
      api.py
      frontend.py
    services/.gitkeep
    repositories/.gitkeep
    models/.gitkeep
    utils/
      __init__.py
      http.py
  run.py
  requirements.txt
  requirements-dev.txt
frontend/
  index.html
  offline.html
  manifest.webmanifest
  service-worker.js
  assets/
    css/main.css
    js/app.js
    js/cadastral-search.js
    js/cadastral-result.js
    js/cadastral-map.js
    icons/
      icon.svg
      icon-192.png
      icon-512.png
    vendor/
      .gitkeep
      leaflet/
        README.md
        LICENSE
        SHA256SUMS
        leaflet.js
        leaflet.css
        images/
          layers.png
          layers-2x.png
          marker-icon.png
          marker-icon-2x.png
          marker-shadow.png
database/
  init/001_enable_postgis.sql
  migrations/001_create_imoveis.sql
data/
  samples/
    README.md
    imoveis-demonstrativos.geojson
tests/
  backend/
    conftest.py
    test_app.py
    test_config.py
    test_database.py
  test_frontend_assets.py
  frontend/
    cadastral-search.test.cjs
    cadastral-result.test.cjs
    cadastral-map.test.cjs
    leaflet-vendor.test.cjs
docs/
  acceptance-criteria.md
  architecture.md
  database.md
  mvp-scope.md
  requirements.md
  team-organization.md
  team-decisions.md
  validation-issue32.md
scripts/
  generate_icons.py
.env.example
.gitignore
pytest.ini
CONTRIBUTING.md
README.md
```

## Instalação e execução local

### Pré-requisitos

- Python 3.10 ou superior com suporte a `venv` e pip. A validação executada utilizou Python 3.12.0 no Windows, por meio de `.venv/Scripts/python.exe`; outras versões não foram executadas nesta etapa.
- Um navegador atual. Service Workers dependem de contexto seguro: HTTPS ou a exceção local de desenvolvimento em `localhost`.
- Acesso à internet apenas para instalar as dependências, caso ainda não estejam disponíveis.

Node.js, PostgreSQL, PostGIS e serviços externos não são requisitos de execução desta fundação. O servidor de desenvolvimento do Flask destina-se ao uso local; publicação em produção não foi configurada.

Os comandos a seguir são **manuais** e partem da raiz `InovaCAR-Project`. O ambiente virtual não é criado pela aplicação, e sua ativação no terminal é opcional.

### Windows — PowerShell

```powershell
py -m venv .venv
.\.venv\Scripts\python.exe -m pip install -r backend/requirements-dev.txt
.\.venv\Scripts\python.exe -m backend.run
```

### Linux e macOS

```sh
python3 -m venv .venv
.venv/bin/python -m pip install -r backend/requirements-dev.txt
.venv/bin/python -m backend.run
```

Para instalar somente as dependências de execução, use `backend/requirements.txt` no lugar de `backend/requirements-dev.txt`.

Também é possível iniciar por script a partir da raiz, passando `backend/run.py` ao Python do ambiente virtual. Se o terminal estiver dentro de `backend`, use `..\.venv\Scripts\python.exe run.py` no Windows ou `../.venv/bin/python run.py` no Linux/macOS. Os caminhos do frontend e do `.env` são resolvidos a partir do código, independentemente do diretório de trabalho nesses modos.

O endereço padrão é **http://localhost:5000/**. Encerre o servidor com `Ctrl+C`.

### Configuração do ambiente

Não é necessário criar `.env` para usar os padrões locais. Se desejar personalizar a configuração, copie manualmente `.env.example` para `.env` na raiz do projeto: `Copy-Item .env.example .env` no PowerShell ou `cp .env.example .env` no Linux/macOS. Não use credenciais reais em arquivos versionados.

| Variável | Padrão | Uso nesta etapa |
| --- | --- | --- |
| `APP_ENV` | `development` | Identificação do ambiente; não ativa configurações de produção automaticamente |
| `APP_HOST` | `localhost` | Endereço de escuta do servidor local |
| `APP_PORT` | `5000` | Porta de 1 a 65535 |
| `APP_DEBUG` | `false` | Modo de depuração local, desabilitado por padrão |
| `DATABASE_URL` | Vazio | URL PostgreSQL usada ao solicitar uma conexão |

Variáveis do processo prevalecem sobre o `.env`. Booleanos aceitam `true/false`, `1/0`, `yes/no` e `on/off`, sem distinção de maiúsculas. Valor vazio equivale a falso; outros valores são rejeitados. Debug deve ser ativado somente de forma deliberada no desenvolvimento local. Exceções não são propagadas ao cliente, inclusive na API com debug habilitado.

### Endpoint de saúde

`GET http://localhost:5000/api/v1/health` retorna HTTP 200:

```json
{
  "status": "ok",
  "service": "car-facil-api",
  "version": "0.1.0"
}
```

Esse retorno não comprova conexão com internet, disponibilidade de PostgreSQL ou acesso a qualquer fonte de dados. Erros da API usam JSON no formato `{"error": {"code": 404, "message": "Recurso da API não encontrado."}}`, com código HTTP correspondente e sem detalhes internos.

### Preparação do banco

Para habilitar PostGIS, aplicar a migração inicial e verificar a conexão em um banco descartável, siga o [guia do banco](docs/database.md). A preparação é manual e opcional para iniciar o Flask e usar o endpoint de saúde.

## Testes e verificações

Depois da instalação manual das dependências de desenvolvimento, execute a partir da raiz:

```powershell
# Windows
.\.venv\Scripts\python.exe -m pytest -q
```

```sh
# Linux e macOS
.venv/bin/python -m pytest -q
```

Os testes usam o test client do Flask e verificam a factory, saúde sem banco, JSON e erros HTTP, entrega da interface, recursos da PWA, configuração e bloqueio de arquivos internos. Há também verificações locais das referências HTML, do manifesto e dos ícones. Não usam internet, banco real ou dados oficiais do CAR.

Se Flask não estiver instalado, os testes HTTP serão marcados como `skipped`, com motivo explícito. Isso representa validação pendente, não aprovação do backend. Sem python-dotenv, os testes de configuração também serão pulados.

Na validação inicial, 25 testes passaram e 37 foram pulados pela ausência de Flask. Na validação da Issue #32, com `.\.venv\Scripts\python.exe -m pytest -q`, **62 testes passaram, nenhum falhou e nenhum foi ignorado**. A execução adicional com `-W error` revelou respostas de arquivos não fechadas pelo test client em dez casos. Os testes foram corrigidos para fechar essas respostas com gerenciadores de contexto, preservando todas as asserções e sem suprimir avisos. A execução final com `-W error` também passou nos 62 casos. Use o interpretador do ambiente virtual para evitar testar acidentalmente com um Python sem as dependências do projeto.

Foram verificados por HTTP real os três modos documentados de inicialização, a resposta da API, os nove recursos públicos e o bloqueio de arquivos internos. No Chrome headless foram exercitados a API online, a reabertura da interface com o servidor desligado, o fallback offline, a recuperação após reiniciar o servidor e a limpeza seletiva de caches. Falhas controladas de HTTP, JSON, contrato, tipo de conteúdo e timeout também foram exercitadas no navegador; a API permaneceu fora do cache.

As verificações anteriores em DOM/cache simulados continuam sendo evidência complementar. A automação do Chrome utilizou o Node.js já disponível, apenas como ferramenta local opcional e sem instalar pacotes; Node.js não é dependência de execução da aplicação.

Na verificação da #13 em 22/12/2026, os testes Python com `-W error` tiveram **62 aprovados, zero falhas e um módulo ignorado** por ausência de Psycopg (`tests/backend/test_database.py`). Não houve uso do banco nem instalação. Com Node 24.18.0, o comando abaixo executou **117 testes JavaScript aprovados, zero falhas/ignorados**, incluindo os 45 existentes da #12:

```powershell
node --test --test-isolation=none tests/frontend/cadastral-search.test.cjs tests/frontend/cadastral-result.test.cjs
```

No Chrome headless 159.0.8154.113, foram verificados o fluxo padrão sem resultado, a apresentação sintética isolada, rejeição de incompatibilidades, limpeza, foco, segurança de texto, ausência de persistência e cache/offline. Larguras de 320 a 1440 px e ampliação da fonte raiz a 200% não apresentaram overflow. Isso não comprova integração cadastral nem conformidade integral de acessibilidade; roteiro, evidências e pendências estão em [cadastral-result.md](docs/cadastral-result.md).

Na #14, em 23/12/2026, foram executados **185 testes JavaScript aprovados, zero falhas/ignorados**, incluindo os 117 anteriores; Python manteve **62 aprovados e dois módulos ignorados** por ausência de Psycopg (banco e importador). Comando JavaScript completo:

```powershell
node --test --test-isolation=none tests/frontend/cadastral-search.test.cjs tests/frontend/cadastral-result.test.cjs tests/frontend/cadastral-map.test.cjs tests/frontend/leaflet-vendor.test.cjs
```

O Chrome headless 159.0.8154.113 verificou os três polígonos da #25 individualmente, MultiPolygon/furo sintético adicional, zoom, teclado, arraste, reenquadramento, resize e ausência de requisições externas. Biblioteca e desenho de geometria reinjetada em memória funcionaram com rede/servidor desligados; isso não implementa imóveis salvos offline. Detalhes, evidências e roteiro manual estão em [cadastral-map.md](docs/cadastral-map.md).

### Verificação manual da PWA e da interface

1. Inicie o servidor e abra a página em `http://localhost:5000/`, mantendo essa mesma origem durante todo o roteiro: `localhost` e `127.0.0.1` têm registros e caches distintos.
2. Confira a resposta real da API, o aviso de desenvolvimento e a navegação por teclado.
3. Aguarde a mensagem de ativação do suporte offline e verifique o manifesto, o Service Worker ativo e os 18 recursos do cache `car-facil-shell-v0.1.0-ui.4`, incluindo os módulos cadastrais, Leaflet local e seus PNGs. Nenhum cadastro/GeoJSON é salvo.
4. Recarregue a página após a ativação. Pare o servidor com `Ctrl+C`, ative o modo offline nas ferramentas do navegador e reabra a raiz; a interface deve aparecer, e a API deve indicar falha de acesso.
5. Sem conexão, navegue para `/verificacao-offline`, um caminho não armazenado, para verificar a página offline e o link de retorno à raiz. Desative o modo offline, reinicie o servidor e use o botão de verificação para consultar o serviço novamente.
6. Para as verificações ainda pendentes de instalação, leitores de tela e navegadores adicionais, siga o roteiro detalhado em [docs/validation-issue32.md](docs/validation-issue32.md).

O cache usa o prefixo `car-facil-shell-` e remove apenas suas próprias versões antigas. Não há armazenamento de dados de imóveis no IndexedDB. Atualizações da interface exigem atualizar a versão do cache. Os ícones provisórios são locais e originais; seus PNGs podem ser regenerados com `py scripts/generate_icons.py` no Windows ou `python3 scripts/generate_icons.py` no Linux/macOS, sem bibliotecas adicionais.

### Limites da validação atual

O Chrome headless 158.0.8127.109 foi testado em perfil temporário isolado no Windows, com o servidor Flask real. Foram revisadas capturas em 1280 × 900 e 390 × 844, sem rolagem horizontal identificada, além do foco visível e do atalho para o conteúdo. Isso não equivale a validação completa de responsividade ou acessibilidade.

Permanecem pendentes a instalação/desinstalação da PWA pela interface do navegador/sistema, testes com leitor de tela, outros navegadores, dispositivos físicos e execução em Linux/macOS. Não se declara conformidade eMAG/WCAG, instalabilidade universal, preparação de produção ou funcionamento offline em todos os navegadores. Não foi identificada regressão nas verificações executadas; os limites e a matriz de aceite estão no relatório da Issue #32.

## Organização da equipe

- [Organização, responsabilidades e referência RACI](docs/team-organization.md): modelo horizontal confirmado, funções consultivas e orientações propostas de acompanhamento.
- [Decisões organizacionais e pendências](docs/team-decisions.md): registro público, avaliação de licenciamento e categorias de assuntos a tratar em privado.

Na consolidação da Issue #4, foram registrados o modelo horizontal, colaborativo e flexível, a representação oficial, a escolha livre de Issues, a disponibilidade virtual e a RACI consultiva. A participação presencial será avaliada conforme a necessidade. O objetivo principal é participar do InovaCAR, sem planejamento comercial atual; a continuidade após o desafio é facultativa e a administração futura poderá ser transferida consensualmente a integrantes interessados. Representação e administração não implicam titularidade exclusiva da propriedade intelectual. A formalização dos acordos privados aguarda confirmação do desenvolvedor, sem publicação de seu conteúdo.

## Contribuição

As contribuições devem respeitar o escopo do MVP e distinguir funcionalidades planejadas de recursos efetivamente implementados e validados.

O [guia de contribuição](CONTRIBUTING.md) documenta o fluxo com `main` como principal, branches por área/finalidade, commits descritivos e Pull Requests revisáveis, preservando os nomes existentes e as prioridades das Issues. Preparação do ambiente e da branch, commit e push são realizados manualmente pelo desenvolvedor.

O guia também identifica decisões ainda sujeitas à aprovação da equipe e configurações futuras no GitHub. Os [modelos de PR](.github/pull_request_template.md), [tarefa](.github/ISSUE_TEMPLATE/task.md) e [relato de problema](.github/ISSUE_TEMPLATE/bug_report.md) foram preparados como apoio ao preenchimento; os checklists não impõem revisão, proteção ou testes automaticamente.

Alterações devem manter a documentação coerente, incluir verificações proporcionais ao impacto e considerar acessibilidade, privacidade, consumo de dados e rastreabilidade. Dados usados em exemplos e testes devem ser sintéticos ou ter uso autorizado, sem expor informações pessoais ou restritas.

## Segurança e privacidade

O projeto deverá minimizar os dados tratados e explicar ao usuário o que será salvo no dispositivo, para qual finalidade e como remover essas informações. Em dispositivos compartilhados, o armazenamento local pode permitir que outras pessoas com acesso ao mesmo navegador consultem dados anteriores. Controles de descarte e orientações de uso ainda precisam ser implementados e validados.

Credenciais, segredos, dados privados e cópias de bancos de dados não devem ser versionados. Arquivos de exemplo de configuração devem conter apenas valores fictícios. Não devem ser utilizados dados, códigos ou credenciais de ambientes profissionais restritos.

O `.gitignore` organiza exclusões de artefatos locais e diretórios destinados a dados sensíveis ou temporários; ele não remove arquivos já rastreados e não substitui revisão de conteúdo ou controles de acesso. Os caminhos específicos nele indicados são convenções de exclusão e não afirmam a existência desses diretórios no projeto.

O MVP não inclui autenticação. Outras medidas de segurança, políticas de retenção e procedimentos de comunicação de vulnerabilidades ainda dependem de definição da equipe. Não há garantias de segurança ou privacidade validadas declaradas neste estágio.

## Licenciamento

**Pendente de decisão da equipe.** Este documento não atribui uma licença ao projeto. As condições de uso de dados e dependências também deverão ser verificadas antes de sua adoção e distribuição.

A equipe pretende disponibilizar o projeto conforme as exigências de código aberto aplicáveis do InovaCAR, ainda sujeitas à conferência. MIT poderá ser avaliada como opção, condicionada à compatibilidade com o edital e à aprovação coletiva; não há licença específica aprovada. A avaliação e suas pendências estão em [decisões organizacionais](docs/team-decisions.md). A visibilidade pública do repositório não define, por si, uma licença de código aberto.
