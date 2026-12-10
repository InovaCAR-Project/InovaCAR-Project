# CAR Fácil

**Nome provisório. Fundação técnica inicial, versão 0.1.0, em desenvolvimento.**

Aplicação acessível de consulta, visualização territorial, orientação e apoio à retificação do Cadastro Ambiental Rural (CAR), voltada a pequenos produtores rurais com pouca familiaridade tecnológica e conectividade limitada.

A estrutura inicial contém uma aplicação Flask com Application Factory, uma interface informativa, um endpoint de saúde, a base de uma PWA e testes automatizados. Nenhuma funcionalidade de negócio do CAR está implementada. As fontes de dados e o licenciamento permanecem pendentes de decisão da equipe.

No ambiente utilizado nesta etapa, Python 3.12.0, pytest e python-dotenv estavam disponíveis, mas Flask não estava instalado. Não foram feitas instalações. Os testes HTTP, a execução do servidor Flask e a validação da PWA em navegador permanecem pendentes; os comandos abaixo permitem à equipe preparar o ambiente manualmente.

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

## Tecnologias atuais e planejadas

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

Nesta fundação são utilizados HTML, CSS, JavaScript, Python, Flask, REST/JSON, manifesto web e Service Worker. PostgreSQL/PostGIS têm apenas uma configuração reservada e um script SQL manual. Leaflet, Dexie.js, IndexedDB para dados de imóveis, GeoJSON, Shapely e GeoPandas serão integrados nas próximas etapas; não foram instalados nem utilizados prematuramente.

As dependências de execução são Flask e python-dotenv. pytest é separado como dependência de desenvolvimento em `backend/requirements-dev.txt`. As versões de python-dotenv (1.2.2) e pytest (9.0.3) foram identificadas no ambiente disponível. A versão exata de Flask ainda precisa ser instalada, validada e fixada pela equipe; por isso, a instalação ainda não é totalmente reprodutível.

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
backend/
  __init__.py
  app/
    __init__.py
    config.py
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
    icons/
      icon.svg
      icon-192.png
      icon-512.png
    vendor/.gitkeep
database/
  init/001_enable_postgis.sql
  migrations/.gitkeep
data/
  samples/.gitkeep
tests/
  backend/
    conftest.py
    test_app.py
    test_config.py
  test_frontend_assets.py
docs/
  architecture.md
scripts/
  generate_icons.py
.env.example
.gitignore
pytest.ini
README.md
```

## Instalação e execução local

### Pré-requisitos

- Python 3.10 ou superior com suporte a `venv` e pip. O interpretador identificado nesta etapa foi o Python 3.12.0 no Windows.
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
| `DATABASE_URL` | Vazio | Reservada; não abre conexões nesta etapa |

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

### Preparação futura do banco

`database/init/001_enable_postgis.sql` contém apenas `CREATE EXTENSION IF NOT EXISTS postgis;`. Sua execução é manual, idempotente e depende de um banco previamente criado, da extensão instalada no servidor e de permissões apropriadas. A aplicação não executa esse script, não cria bancos ou tabelas e não aplica migrações.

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

Na execução realizada nesta etapa com `py -m pytest -q`: **25 testes passaram e 37 foram pulados pela ausência de Flask**. A sintaxe JavaScript foi verificada com o Node.js já disponível, apenas como ferramenta local opcional; Node.js não é dependência do projeto.

Verificações adicionais em DOM e cache simulados exercitaram falhas de rede, JSON inválido, separação entre conectividade e API, exclusões do cache, fallback offline e falhas de armazenamento. Elas não equivalem a testes em navegador.

### Verificação manual da PWA e da interface

1. Inicie o servidor e abra a página em `http://localhost:5000/`.
2. Confira a resposta real da API, o aviso de desenvolvimento e a navegação por teclado.
3. Aguarde a mensagem de ativação do suporte offline e verifique o manifesto e o Service Worker nas ferramentas do navegador.
4. Recarregue a página após a ativação. Simule ausência de rede e reabra a raiz; a interface deve aparecer, e a API deve indicar falha de acesso.
5. Sem conexão, navegue para um caminho não armazenado para verificar a página offline. Restabeleça a conexão e use o botão de verificação para consultar o serviço novamente.

O cache usa o prefixo `car-facil-shell-` e remove apenas suas próprias versões antigas. Não há armazenamento de dados de imóveis no IndexedDB. Atualizações da interface exigem atualizar a versão do cache. Os ícones provisórios são locais e originais; seus PNGs podem ser regenerados com `py scripts/generate_icons.py` no Windows ou `python3 scripts/generate_icons.py` no Linux/macOS, sem bibliotecas adicionais.

### Limites da validação atual

Permanecem pendentes a instalação e validação de Flask, os testes HTTP, a execução real do servidor, a revisão visual em navegador, a navegação com teclado e leitor de tela, a instalação da PWA e os ciclos reais online/offline. Linux e macOS têm comandos documentados, sem execução nesses sistemas. Não se declara conformidade de acessibilidade, instalabilidade universal da PWA ou funcionamento offline validado em todos os navegadores.

A tentativa de validação automatizada em navegador não pôde ser concluída neste ambiente: Chrome não disponibilizou a sessão de depuração, e a execução do Edge retornou `EPERM`. Não foi obtida validação visual ou offline real.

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
