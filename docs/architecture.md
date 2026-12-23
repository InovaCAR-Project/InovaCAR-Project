# Arquitetura da fundação técnica

A versão 0.1.0 mantém frontend e backend separados no repositório e utiliza um único servidor Flask na mesma origem. A fundação inclui um esquema PostgreSQL/PostGIS e suporte a conexão sob demanda.

## Responsabilidades

| Local | Responsabilidade atual |
| --- | --- |
| `backend/app/__init__.py` | Factory `create_app()`, configuração e registro dos Blueprints e handlers |
| `backend/app/config.py` | Padrões locais, leitura do `.env` da raiz e precedência das variáveis do processo |
| `backend/app/extensions.py` | Configuração do provedor JSON e registro da limpeza do contexto Flask |
| `backend/app/database.py` | Abertura sob demanda e encerramento da conexão PostgreSQL por contexto |
| `backend/app/routes/api.py` | Exclusivamente o endpoint de saúde do processo |
| `backend/app/routes/frontend.py` | Páginas explícitas e arquivos dentro de `frontend/assets`, com bloqueio de caminhos ocultos e travessia de diretórios |
| `backend/app/utils/http.py` | Erros JSON da API e cabeçalhos HTTP comuns |
| `backend/app/services` | Reservado à futura lógica de aplicação, sem implementação nesta etapa |
| `backend/app/repositories` | Reservado ao futuro acesso a dados, sem implementação nesta etapa |
| `backend/app/models` | Reservado às futuras representações de dados, sem implementação nesta etapa |
| `backend/run.py` | Ponto de entrada local, como módulo ou script |
| `frontend/index.html` e `offline.html` | Formulário de código, área de resultados inicialmente oculta, conteúdo informativo e fallback, sem serviço cadastral |
| `frontend/assets/js/cadastral-search.js` | Validação, controlador testável e vínculo do formulário; adaptador padrão sem requisição cadastral |
| `frontend/assets/js/cadastral-result.js` | Modelo de apresentação proposto, formatação, validação e renderização/limpeza de resultados; sem acesso a dados ou persistência |
| `frontend/assets/js/cadastral-map.js` | Validação mínima, apresentação vetorial e ciclo/tickets geométricos, sem aquisição ou persistência |
| `frontend/assets/js/app.js` | Composição dos módulos da interface, indicadores independentes de saúde/conexão e registro do worker |
| `frontend/assets/css` e `js` | Apresentação e comportamento separados do HTML |
| `frontend/assets/vendor/leaflet` | Distribuição local oficial do Leaflet 1.9.4, licença e rastreabilidade; sem CDN em execução |
| `frontend/manifest.webmanifest` e `service-worker.js` | Identificação da PWA e cache exclusivo dos recursos essenciais da interface |
| `database/init` | Script manual para habilitar PostGIS, sem execução automática |
| `database/migrations` | Migração inicial versionada para cadastros, geometrias e proveniência |
| `data/samples` | Base demonstrativa sintética da #25 |
| `tests` | Testes de configuração, recursos locais e HTTP via test client |
| `scripts/generate_icons.py` | Geração reproduzível dos dois ícones PNG, usando a biblioteca padrão |

Os diretórios reservados contêm `.gitkeep`. Não são pacotes Python enquanto não houver módulos que justifiquem isso. `backend/__init__.py` permite a execução `python -m backend.run`. Não há código vazio para simular serviços.

## Inicialização e configuração

Importar os pacotes não inicia o servidor nem abre conexões. A factory lê opções conhecidas, cria instâncias independentes e admite um mapeamento de configuração para testes. O JSON conserva caracteres em português.

O `.env` é procurado apenas na raiz do projeto, com caminho absoluto calculado a partir de `config.py`. `dotenv_values()` não altera o ambiente do processo e não interpola valores. As variáveis do processo prevalecem. `APP_ENV` é apenas uma identificação; não escolhe automaticamente perfis de configuração.

O servidor usa `localhost:5000` e debug desativado por padrão. `run.py` desativa o carregamento implícito de outros arquivos dotenv pelo Flask. `PROPAGATE_EXCEPTIONS` permanece falso para que erros internos sejam tratados, inclusive com debug local habilitado. O servidor pode registrar exceções no terminal do desenvolvedor; os detalhes não integram as respostas JSON.

`get_db()` lê `DATABASE_URL` na primeira solicitação de conexão. O Psycopg abre a conexão, que é reutilizada até o fim do contexto de aplicação. A factory registra o fechamento. As migrações são aplicadas manualmente e a saúde verifica apenas o processo Flask.

## Contrato HTTP atual

`GET /api/v1/health` retorna somente `status`, `service` e `version`, em JSON, com HTTP 200. A semântica é de disponibilidade do processo, sem comprovação de prontidão de dependências futuras.

Erros HTTP sob `/api/v1` ou `/api/v1/` usam `{"error": {"code": ..., "message": ...}}`. Descrições internas de exceções são substituídas por mensagens genéricas em português; cabeçalhos relevantes, como `Allow` em 405, são preservados. Rotas inexistentes fora desse prefixo mantêm as respostas padrão do Flask. Não há endpoint de dados cadastrais.

As respostas da API recebem `Cache-Control: no-store`. O frontend também solicita a saúde com `cache: "no-store"`, limite de espera de cinco segundos e validação do tipo de conteúdo e da estrutura do JSON. O estado do navegador é exibido separadamente e nunca é tratado como comprovação de disponibilidade da API. Não há consultas periódicas automáticas: a verificação ocorre na abertura, nas mudanças de conectividade e por ação do usuário.

## Entrega da interface e proteção de arquivos

O Flask não registra a rota estática padrão. São expostos apenas `/`, `/offline.html`, `/manifest.webmanifest`, `/service-worker.js` e arquivos públicos sob `/assets/`. `send_from_directory()` restringe a entrega aos diretórios definidos no código; caminhos com componentes ocultos e barras invertidas também são recusados. Arquivos Python, `.env`, SQL, testes e documentação da raiz não têm rotas públicas.

Os arquivos colocados futuramente em `frontend/assets` serão públicos e nunca devem conter segredos. A política CSP permite os recursos locais necessários e bloqueia recursos de terceiros, scripts e estilos inline, plugins e enquadramento por outras páginas. São definidos também `X-Content-Type-Options: nosniff` e `Referrer-Policy: no-referrer`. Esses cuidados não representam uma auditoria de segurança completa.

## Política de cache e atualização

O worker está em `/service-worker.js`, com escopo `/`, e exige HTTPS ou uma origem local reconhecida como segura pelo navegador. O arquivo do worker usa `Cache-Control: no-cache`; o registro usa `updateViaCache: "none"`.

Na instalação, o cache `car-facil-shell-v0.1.0-ui.4` recebe apenas a raiz, página offline, CSS, JavaScript, manifesto e ícones listados explicitamente. São 18 recursos: dez da #13, módulo do mapa, JS/CSS Leaflet e cinco PNGs locais; valores digitados, cadastros e geometrias não são armazenados. Falhas nessa preparação impedem a conclusão da instalação. A ativação remove versões antigas somente do prefixo `car-facil-shell-` e assume o controle dos clientes. Não há `skipWaiting`: atualizações aguardam o ciclo normal do navegador para reduzir a troca de recursos durante uma sessão aberta.

Navegações usam a rede primeiro. Somente a raiz, sem parâmetros, pode atualizar sua cópia no cache. Na falta de rede, a raiz usa sua cópia salva; outras navegações usam a página offline. Um erro HTTP recebido da rede é devolvido sem ser armazenado. Os recursos essenciais locais usam cache primeiro; recursos ausentes podem ser obtidos da rede e armazenados apenas se a resposta for bem-sucedida, da mesma origem e sem redirecionamento.

Requisições da API, métodos diferentes de GET, outras origens e recursos fora da lista não são interceptados para armazenamento. Parâmetros de consulta não geram novas entradas. Não há cache de tiles, respostas cadastrais, dados de imóveis ou erros HTTP. Falhas de leitura ou gravação do cache não devem bloquear respostas online disponíveis.

Ao alterar recursos da interface, a equipe deve incrementar a identificação do cache. Na Issue #11, o sufixo `ui.1` identifica a revisão visual da aplicação 0.1.0; a versão da API e do HTML permanece 0.1.0, sem alteração de contrato ou backend. Tokens, componentes e evidências estão em [design-system.md](design-system.md). Cache local pode ser apagado ou removido pelo navegador; não é garantia de persistência.

Na Issue #12, `ui.2` acrescentou a interface de entrada/validação e um adaptador interno que informa indisponibilidade sem fetch. Na #13, `ui.3` acrescenta a apresentação por meio do callback síncrono `onResult(record, { code })`. O vínculo do formulário exige confirmação explícita `true` do consumidor antes de anunciar sucesso. Falhas de apresentação são resposta inesperada; não viram falha de comunicação. Estados diferentes de sucesso limpam os cards, e o código atual deve corresponder ao resultado. A montagem usa fragmento e `textContent`, sem persistência ou links recebidos.

O único endpoint de API continua sendo saúde. O modelo de apresentação é proposta interna, sujeita ao acordo com a #19; não define contrato HTTP nem integração oficial. [cadastral-search.md](cadastral-search.md) e [cadastral-result.md](cadastral-result.md) distinguem testes sintéticos de integração real. Nenhum banco foi usado na #13.

Na #14, `CarFacilMap` recebe geometria separada do retorno formatado de `CarFacilResult`. `app.js` seleciona o identificador após apresentação cadastral válida e informa indisponibilidade geométrica sem requisição. A view é responsável por Leaflet, grupo vetorial, enquadramento e descarte; o controlador mantém identidade/ticket e reconfere o imóvel atual antes de aceitar resposta. Edição, cancelamento, nova consulta e remoção cadastral limpam também o mapa. Falhas do mapa são contidas e preservam os dados cadastrais. Modelo, limites, testes e integração futura com a #20 estão em [cadastral-map.md](cadastral-map.md).

Não há mapa-base, serviço cartográfico externo, cálculo, sobreposição ou persistência geométrica. A validação mínima mantém longitude/latitude e não substitui a #26. A distribuição local é preservada byte a byte; `.gitattributes` impede conversão de finais de linha somente nesses recursos, conservando o SRI em checkouts Windows, sem alteração de configuração Git.

## Banco, mapas e próximas etapas

O script de inicialização habilita PostGIS no banco escolhido. A migração versionada cria `public.imoveis` e seus índices. O modelo, as dependências entre Issues e os comandos de instalação e verificação local estão no [guia do banco](database.md).

A consulta e a entrega de geometrias ao frontend serão implementadas nas Issues #19 e #20. Leaflet 1.9.4 já foi incorporado e validado com geometria sintética em memória; Dexie.js/IndexedDB, Shapely e GeoPandas permanecem planejados. Análises e novas consultas dependentes do servidor exigirão conexão. Fontes e área de abrangência continuam indefinidas.

Para colaboração entre três desenvolvedores, recomenda-se alinhar contratos antes de alterar as fronteiras entre interface, rotas e dados, trabalhar em alterações isoladas e revisar mudanças que atinjam arquivos compartilhados. Não foi imposta uma estratégia definitiva de branches.

## Validação e limites

Os testes HTTP não dependem de rede ou banco: usam o cliente do Flask, inclusive para tentativas de acesso a arquivos internos e erros 404, 405 e 500. Os testes de configuração e de recursos locais são independentes de um servidor em execução. Testes HTTP são explicitamente pulados quando Flask não está instalado; isso não valida o backend.

Em 14/12/2026, a validação da Issue #32 utilizou o `.venv` com Python 3.12.0, Flask 3.1.3 e Werkzeug 3.1.9. Os 62 testes passaram, sem falhas ou testes ignorados. A versão compatível observada de Flask foi fixada em `backend/requirements.txt`, sem instalar ou atualizar dependências durante a validação.

Os modos módulo/raiz, script/raiz e script/diretório backend foram iniciados em processos reais. Foram confirmados saúde HTTP 200, entrega das páginas e recursos com os tipos de conteúdo esperados e respostas 404 para tentativas de acesso aos arquivos internos. O banco permaneceu desconectado.

No Chrome headless 158 no Windows foram verificados o manifesto sem erros de análise, o worker ativo no escopo da aplicação, os oito recursos em cache, a remoção de um cache antigo da aplicação com preservação de um cache alheio, a raiz e o fallback com o servidor desligado e a recuperação da API após reiniciar o processo. As respostas de navegação offline foram identificadas como provenientes do Service Worker; respostas da API não apareceram no Cache Storage. Falhas controladas no navegador exercitaram HTTP 503, JSON inválido, contrato inválido, tipo de conteúdo incorreto e timeout de cinco segundos.

Não foi necessário alterar o backend, o frontend, o manifesto ou o worker para corrigir defeitos. A execução dos testes com `-W error` identificou respostas de arquivos não fechadas pelo test client; os testes agora usam gerenciadores de contexto para liberar esses recursos, sem alterar as asserções ou suprimir avisos. Os 62 casos passaram também nessa execução estrita. A arquitetura e a identidade visual foram preservadas. O diagnóstico de instalabilidade do Chrome não apontou erros, mas não foi executada a instalação da PWA pela interface do usuário.

Consulte o [relatório da Issue #32](validation-issue32.md) para versões, evidências e instruções manuais. Instalação da PWA, leitores de tela, outros navegadores, dispositivos físicos e Linux/macOS continuam pendentes. eMAG e WCAG 2.2 AA são metas; não há conformidade comprovada.
