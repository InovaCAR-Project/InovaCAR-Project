# Interface de consulta por código CAR — Issue #12

Implementação e verificação em **22/12/2026**, complementadas pela #13. A página inicial contém formulário, validação local, mensagens de estado e área de apresentação inicialmente oculta. **Não há consulta cadastral real:** a Issue #19 ainda precisa definir e implementar o serviço. A [apresentação da #13](cadastral-result.md) foi verificada somente com registros sintéticos em testes isolados. Saúde disponível não significa consulta cadastral disponível.

## Estrutura e comportamento entregue

`frontend/index.html` destaca a entrada de código, preservando marca, ícone, navegação interna, explicação do projeto, indicadores existentes e limites offline. O formulário usa os tokens e componentes da #11: label explícito, instruções e exemplo de formato identificados, botão nativo de submissão, erro associado e região de estado `role="status"`/`aria-live="polite"`/`aria-atomic="true"`.

É possível submeter por botão ou Enter. O erro marca `aria-invalid` e devolve foco ao campo; editar limpa o erro e o estado anterior. Durante carregamento, o campo fica somente leitura, o botão fica disabled/aria-busy e envios concorrentes são ignorados. Ao finalizar, os controles são liberados.

Sem JavaScript, campo e botão permanecem desabilitados e há aviso; a página informativa continua legível. Falha de carregamento do módulo de consulta não interrompe os indicadores de saúde/conexão. O campo não tem atributo `name`, nem action com código em URL. Não há submissão HTTP cadastral no funcionamento normal.

## Regras, fontes e limites da validação

Fontes oficiais consultadas em 22/12/2026:

| Referência | Evidência utilizada | Limite |
| --- | --- | --- |
| [Manual SiCAR-SP, 2019, p. 20](https://www.cati.sp.gov.br/portal/themes/unify/arquivos/produtos-e-servicos/Manual-sicar-sp-30-jan-2019.pdf#page=20) | Conteúdo oficial indexado descreve registro federal com sigla do estado, código municipal IBGE e sequência de 32 caracteres alfanuméricos; distingue identificação estadual da federal. | Referência documental histórica, não especificação técnica exaustiva de todos os sistemas estaduais. |
| [Consulta Pública federal](https://consulta.car.gov.br/) | Conteúdo oficial indexado apresenta a máscara com hífens e pontos em oito grupos de quatro caracteres no segmento final. | Página dinâmica não apresentou conteúdo legível no acesso direto pela ferramenta; não houve consulta a imóvel ou teste de aceitação no portal. Não reproduzimos o identificador do exemplo oficial. |
| [Tutorial SEMA/RS, 2024, p. 4](https://sema.rs.gov.br/upload/arquivos/202408/02143526-tutorial-shapes-car-por-municipio.pdf#page=4) | Explica a composição UF, código municipal e identificador. | Não estabelece sozinho todos os caracteres permitidos ou cobertura do CAR Fácil. |
| [IBGE, Padrão de Registro de Endereços, p. 50 impressa](https://www.ibge.gov.br/biblioteca/visualizacao/livros/liv101639.pdf#page=52) | Relação de 27 siglas de UFs, incluindo DF. | Não é validação de município nem de cadastro. |
| [FAQ oficial CAR — Inscrição](https://www.gov.br/car/pt-br/canais_atendimento/perguntas-frequentes/inscricao-no-car) | O Recibo de Inscrição inclui o Número de Registro no CAR; protocolo de preenchimento é outro documento. Fundamenta a orientação curta da interface. | Não foram implementadas recuperação de recibo, autenticação ou orientação completa de retificação. |

A [inspeção local da Issue #5](data-dictionary.md) observou códigos federais sem pontos no DF. Isso sustenta essa apresentação, sem converter o padrão observado na amostra em regra nacional exclusiva. Nenhum arquivo bruto foi usado pelo frontend nem copiado para testes.

Regras preparatórias implementadas, sujeitas à revisão conjunta em DEC-003:

1. Receber texto, retirar espaços somente das bordas e converter letras ASCII para maiúsculas. Caracteres não ASCII são rejeitados **antes** da conversão, evitando expansões como `ß` para `SS`.
2. Aceitar sigla de uma das 27 UFs, hífen ASCII, sete dígitos, hífen ASCII e segmento de 32 letras ASCII/números. Aceitar esse segmento contínuo ou oito grupos de quatro separados por pontos.
3. Remover os pontos apenas após validar a apresentação completa, gerando código normalizado com **43 caracteres**. A apresentação pontuada tem **50 caracteres**. Não remover hífens, corrigir caracteres ou completar partes ausentes silenciosamente.
4. Recusar vazio, espaços internos, acentos, outros separadores, grupos incompletos e comprimentos incompatíveis. O limite bruto de **128 caracteres** é proteção técnica do campo, não tamanho oficial do identificador; após trim, o máximo aceito é 50.
5. Não restringir o segmento final a hexadecimal: a fonte documental descreve caracteres alfanuméricos; a observação hexadecimal do DF não prova uma restrição universal. Não validar existência do município, correspondência UF/município, dígito verificador, inscrição, situação ou cobertura.

Máscaras ilustrativas, sem imóvel real: `UF-0000000-XXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXX` e `UF-0000000-XXXX.XXXX.XXXX.XXXX.XXXX.XXXX.XXXX.XXXX`. `UF` é marcador a substituir pela sigla verdadeira; não é uma sigla aceita. Protocolos e identificadores estaduais próprios não são convertidos automaticamente para o registro federal. Uma apresentação recusada não declara inválido o cadastro oficial. A aceitação sintática também não comprova sua existência ou regularidade.

## Organização do JavaScript e interface interna

`cadastral-search.js` é um script local carregado com defer antes de `cadastral-result.js` e `app.js`. O namespace lexical `CarFacilSearch` expõe funções puras `normalizeCarCode`/`validateCarCode`, a fábrica `createController` e `bindForm`. O módulo de consulta não acrescenta dependências ou configuração pública de mock. A #14 acrescenta Leaflet local e `cadastral-map.js`, separados da obtenção dos dados. `app.js` conecta formulário/apresentação e limpa também o mapa em estados diferentes de sucesso, mantendo saúde/offline independentes.

`normalizeCarCode` aplica trim, maiúsculas e remoção de pontos, sem comprovar formato. Sempre validar a entrada original com `validateCarCode`: ela confere caracteres e separadores antes de chamar a normalização, impedindo que pontos mal posicionados sejam aceitos por remoção prévia.

A fábrica recebe funções injetáveis para testes e integração futura. O serviço é uma função interna que recebe `{ code, signal }` e devolve uma Promise com um dos resultados abaixo. **Esse protocolo é interno ao frontend, não contrato HTTP aprovado.**

| Resultado interno | Tratamento |
| --- | --- |
| `{ kind: "unavailable" }` | Serviço cadastral indisponível; é o único retorno do adaptador padrão atual. Não usa fetch nem fabrica cadastro. |
| `{ kind: "not-found" }` | Ausência na base consultada, com aviso de que não comprova ausência no SICAR. Exercitado somente em testes. |
| `{ kind: "found", record: objeto }` | Entregue a `onResult(record, { code })`; o consumidor da #13 valida o modelo, confere o código atual e apresenta os cards. O vínculo do formulário exige retorno síncrono `true` para sucesso. Exercitado somente em testes. |
| Outra resposta | Resposta inesperada, sem exibir detalhes recebidos. |

O controlador fornece `submit` e `cancel`. Rejeições são convertidas em mensagens seguras. O prazo padrão de espera é 10 segundos, configurável internamente; aborta a operação e ignora respostas tardias. Cancelar invalida a operação anterior, permitindo nova submissão sem resultado fora de ordem. Cancelamento antes de iniciar o serviço nem sequer chama o adaptador. Isso não estabelece timeout HTTP definitivo.

O controlador exige `record` objeto não nulo e não array; o consumidor da #13 aplica a validação adicional descrita em [cadastral-result.md](cadastral-result.md). O futuro adaptador da #19 ainda deverá validar o contrato real antes de produzir `found`. Erro do callback, recusa explícita ou callback assíncrono fora do protocolo síncrono resultam em `unexpected-response`, sem expor detalhes ou anunciar falha de comunicação. No controlador desacoplado, consumidores legados sem retorno continuam aceitos; `bindForm` exige explicitamente `true`, impedindo sucesso visual sem confirmação de apresentação.

O hook `onState` da composição limpa a seção em qualquer estado diferente de `success`, incluindo validação/início, edição/cancelamento, erro e indisponibilidade. `pagehide` também cancela e esvazia o campo. A proteção de sequência ignora respostas tardias e cancelamento durante o callback. Não há evento global com dados cadastrais, estado de mock ativável por URL ou resultado sintético no fluxo normal.

## Estados e evidência disponível

| Estado interno | Comportamento | Disponibilidade atual |
| --- | --- | --- |
| `initial` | Instruções e limite da versão | Implementado na página |
| `validating` | Conferência de formato | Transição local imediata, coberta no teste de sequência |
| `invalid` | Erro associado e foco no campo | Implementado e verificado no navegador |
| `loading` | Controles protegidos e mensagem de espera | Mecanismo implementado; duração perceptível testada com serviço retido isolado, sem atraso artificial no produto |
| `unavailable` | Explica que nenhum cadastro foi consultado | Retorno padrão real da interface atual |
| `offline` | Explica necessidade de conexão | Implementado e verificado com navegador offline |
| `communication-error` | Orienta nova tentativa, sem exceção interna | Somente testes com serviço injetado |
| `timeout` | Informa demora e libera controles | Somente testes com serviço pendente e prazo reduzido |
| `unexpected-response` | Recusa resposta incompatível | Somente testes com respostas inválidas |
| `not-found` | Limita ausência à base consultada | Somente testes; depende da #19 para uso real |
| `success` | Resultado validado, cards apresentados e foco no título | Somente testes sintéticos; depende da #19 para uso real |

O serviço padrão não consulta o endpoint de saúde para decidir existência/ausência do cadastro. A única requisição de API continua sendo a verificação independente de saúde. Nenhum erro de rede vira automaticamente “não encontrado”.

## Segurança, privacidade e offline

Mensagens são definidas localmente e escritas por `textContent`. Não há `innerHTML`, logs de código, cookies, Local Storage, Session Storage, IndexedDB ou persistência cadastral. O código permanece apenas na memória da página durante a interação; `pagehide` limpa o campo e cancela operações para reduzir retenção no histórico. Preferências de preenchimento do próprio navegador/extensões não são garantidas pelo projeto.

O cache atual é **`car-facil-shell-v0.1.0-ui.4`**, com **18** recursos: dez da #13, módulo de mapa e sete recursos Leaflet locais. Guardar a resposta HTML original não serializa valores digitados ou recebidos no DOM. Código, respostas cadastrais e geometrias não integram o cache; API continua excluída. Mesmas estratégias, prefixo, escopo e ciclo sem skipWaiting. Não há consulta nova ou análise offline; somente a interface previamente preparada e a capacidade de apresentar geometria fornecida em memória, sem recuperá-la de armazenamento.

## Pontos a acordar com backend e apresentação

- **#19:** método/URL, transporte do código, representação canônica aceita, status HTTP, formato do corpo, cobertura, ausência, indisponibilidade, datas, origem e limites. Nenhuma URL de consulta é proposta como implementação existente.
- **#22:** repetir validação no servidor, sanitizar exceções e distinguir falhas; a validação no cliente não é controle suficiente de segurança.
- **#13/#19:** revisar conjuntamente a proposta do modelo de apresentação já implementado, os campos obrigatórios, unidades, origem e datas; ainda não é contrato HTTP aprovado.
- **#31:** harmonizar os indicadores com a capacidade real de consulta. Nesta entrega, a saúde do processo continua independente e não existe atualização/salvamento cadastral.

As Issues #12/#13/#19/#22/#31 foram consultadas somente para leitura em 22/12/2026. DEC-001/002/003/004/008 não são aprovadas por esta implementação. Não foi usado PostgreSQL/PostGIS, criado endpoint, importador, mapa ou armazenamento de imóveis.

## Testes e resultados

O registro abaixo corresponde à entrega original da #12. A execução após a #13 preservou os 45 testes existentes e totalizou **117 aprovados, zero falhas/ignorados** nas duas suítes JavaScript; Python manteve 62 aprovados e um módulo ignorado por falta de Psycopg. A #14 totalizou **185 JavaScript aprovados**, 62 Python aprovados e dois módulos ignorados por Psycopg ausente, sem falhas; cache atual com 18 recursos. [cadastral-result.md](cadastral-result.md) e [cadastral-map.md](cadastral-map.md) registram os complementos. Os números históricos a seguir não são reescritos como evidência das novas apresentações.

Comandos executados na raiz, sem instalação:

```powershell
.\.venv\Scripts\python.exe -m pytest -q -W error
node --test --test-isolation=none tests/frontend/cadastral-search.test.cjs
node --check frontend/assets/js/cadastral-search.js
node --check frontend/assets/js/app.js
node --check frontend/service-worker.js
```

- **Python:** 62 aprovados, zero falhas, **um módulo ignorado** (`tests/backend/test_database.py`, Psycopg ausente). É a mesma pendência observada antes das alterações; não foi instalada dependência ou executada conexão real com banco.
- **JavaScript:** **45 aprovados, zero falhas/ignorados**, Node 24.18.0, testes nativos com códigos estritamente sintéticos e serviços isolados. Cobrem formatos, UFs, normalização, entradas inválidas, mensagens, falta de rede, indisponibilidade, resultado opaco, ausência, respostas inválidas, exceções, concorrência, timeout, cancelamento e resposta fora de ordem. A opção sem isolamento de processo evita o bloqueio local de spawn observado com o comando Node padrão; não altera as asserções ou o isolamento de contexto VM de cada teste.
- **Navegador real:** Chrome headless **159.0.8154.113**, Windows, Flask do `.venv`, CDP pelo Node existente. Botão e Enter no campo/botão, erro/foco/aria-invalid, associação de label/instruções, live polite, sequência de teclado e foco de 3px verificados. Sem scripts, controles não submetem; falha do módulo novo preserva saúde.
- **Simulações no navegador:** formulários clonados somente na memória do teste receberam serviços isolados. Verificados encontrado, não encontrado, resposta inválida, falha, carregamento, bloqueio de envio duplo e timeout. Não são testes de integração cadastral ou resultados oficiais.
- **Responsividade:** início e fallback em 320/360/390/768/1024/1440 px, sem overflow detectado; texto raiz ampliado a 200% em 320 px sem overflow. Controles medidos com pelo menos 44px de altura, um h1 por página; capturas 390/1440 revisadas. Não equivale a zoom real ou teste em dispositivo físico.
- **Contraste:** tokens da #11 preservados; cálculos sRGB para o formulário: erro/branco 6,57:1, ajuda/branco 6,33:1, informação/seu fundo 5,29:1, atenção/seu fundo 6,31:1, contorno/branco 4,48:1, contorno/fundo readonly 4,16:1, foco/branco 5,87:1. Isso não certifica acessibilidade integral.
- **PWA/privacidade:** cache ui.1 antigo removido e cache alheio preservado; nove recursos, sem API. Com servidor desligado e rede offline, raiz, formulário e fallback abriram; submissão mostrou offline. Reabertura deixou campo vazio. Não houve código em URLs nem requisição a API diferente de `/api/v1/health`, ou exceção JavaScript não tratada no roteiro final.

## Verificação manual e aceite

1. Iniciar `.\.venv\Scripts\python.exe -m backend.run` e abrir `http://localhost:5000`. Submeter vazio por botão e Enter: conferir erro e foco. Editar e conferir limpeza da mensagem.
2. Usar código do próprio recibo, sem publicar capturas ou logs. Conferir apenas aceitação de formato e aviso de indisponibilidade; **não esperar resultado cadastral**. Para repetir testes automatizados, usar somente as entradas sintéticas já identificadas nos testes.
3. Usar Tab/Shift+Tab/Enter/Espaço, abrir a orientação sobre o recibo e conferir foco. Com leitor de tela disponível, verificar anúncios e descrições; revisão humana permanece pendente.
4. Repetir em dispositivo físico e outros navegadores, zoom real de 200%/400%, fonte personalizada e cores forçadas. As cores/tokens da #11 foram preservados; razões e limites estão em [design-system.md](design-system.md).
5. Após preparar o cache online, fechar todas as abas da origem e reabrir. Desligar servidor/rede e conferir raiz, formulário com aviso offline e fallback. No Cache Storage, verificar os 18 recursos atuais e ausência de API/código/geometria. Não limpar o cache antes de testar uma migração real.

Os critérios de interface, desacoplamento e preservação da fundação foram verificados no ambiente registrado. A apresentação da #13 está preparada e testada com registros sintéticos; consulta real e apresentação de registros oficiais, aceite humano, acessibilidade integral e compatibilidade ampliada continuam pendentes. Não se declara RF-002/003 entregue por respostas simuladas nem se encerra a Issue automaticamente.
