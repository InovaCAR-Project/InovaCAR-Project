# Apresentação das informações cadastrais — Issue #13

Implementação e verificação em **22/12/2026**. A página inicial possui área de resultados, formatação e composição com o controlador da #12. **O serviço cadastral padrão continua indisponível**, sem fetch cadastral, endpoints novos ou registros fictícios no fluxo normal. A apresentação foi exercitada com dados sintéticos em testes isolados; isso não comprova integração com a futura API da #19 nem com o SICAR.

Complemento da #14 em **23/12/2026**: a seção de [mapa](cadastral-map.md) fica após o cadastro e recebe geometria por interface própria. O retorno formatado de `CarFacilResult` não contém geometria e continua válido sem ela. `app.js` seleciona o identificador e informa indisponibilidade da #20; falha do mapa não invalida os cards. O cache atual é ui.4 com 18 recursos. A execução conjunta atual teve 185 testes JavaScript aprovados e 62 Python aprovados, com dois módulos ignorados por Psycopg ausente (banco/importador). O registro original da #13 abaixo permanece histórico.

## Estrutura e responsabilidades

`frontend/index.html` contém a seção `#cadastral-result`, inicialmente `hidden` e sem valores. O módulo local `frontend/assets/js/cadastral-result.js` expõe o namespace lexical `CarFacilResult`:

- Funções testáveis `formatText`, `formatDate`, `formatNumber`, `formatUF` e `createPresentation`.
- `createView(section, { returnFocus })`, com métodos síncronos `show(record, { code })` e `clear()`.

Os scripts com defer são carregados na ordem consulta → apresentação → composição (`app.js`). A apresentação não faz requisições, consulta a banco, geoprocessamento ou persistência. HTML, CSS e JavaScript permanecem separados, sem biblioteca adicional.

Cinco grupos usam cards existentes, h3 e listas `dl/dt/dd`: identificação; informações territoriais; situação e condição; datas individuais; origem e referência. Há texto sobre a natureza dos dados, lista de limitações e aviso de interpretação. O h2 recebe foco após apresentação válida. Ao limpar, o conteúdo recebido é removido; se o foco estava na seção, volta ao campo. A região de estado do formulário continua `role="status"`, live polite e atomic.

## Proposta de modelo interno

**Esta estrutura é proposta local de integração, sujeita ao acordo conjunto com a #19. Não é contrato HTTP definitivo, esquema de banco ou aprovação das decisões pendentes.** O serviço interno recebe `{ code, signal }` e pode retornar `{ kind: "found", record }`; nomes e transporte da API ainda serão acordados. Nenhuma URL cadastral foi implementada.

Os atributos abaixo vêm da [inspeção local e do dicionário federal documentados na #5](data-dictionary.md). A #13 não importou ou releu a base bruta nem usou um cadastro oficial nos testes.

| Atributo de `record` | Apresentação / tipo de entrada proposto |
| --- | --- |
| `cod_imovel` | Código CAR, texto; indispensável, validado pelas regras da #12 e normalizado. |
| `cod_estado` | UF, texto ASCII de duas letras; maiúsculas. Se reconhecível e diferente do prefixo do CAR, todo o resultado é recusado. |
| `municipio` | Município, texto. Não deduzido dos sete dígitos do código. |
| `ind_tipo` | Tipo de imóvel, texto de domínio conhecido ou indicação neutra. |
| `num_area` | Área declarada, número não negativo ou string decimal canônica; hectares somente com unidade explicitamente confirmada nos metadados. |
| `mod_fiscal` | Número de módulos fiscais, número não negativo ou string decimal canônica. Não é área em hectares. |
| `ind_status` | Situação cadastral, texto de domínio conhecido ou indicação neutra. |
| `des_condic` | Condição no fluxo de análise, texto recebido; separada da situação, sem interpretação ambiental automática. |
| `num_retific` | Contagem não negativa e inteira de retificações, número ou string decimal compatível. |
| `dat_criaca` | Submissão cadastral, data civil ISO `AAAA-MM-DD`. |
| `dat_atuali` | Última atualização individual, data civil ISO `AAAA-MM-DD`; não substituída pela data da consulta. |

`record.provenance` é um objeto opcional, com os seguintes metadados propostos:

| Campo | Regra |
| --- | --- |
| `sourceName` | Nome da fonte cadastral em texto. Ausência fica explícita. |
| `baseDate` | Referência ou atualização da base; data civil ISO, separada da atualização do imóvel. |
| `obtainedDate` | Data de obtenção/consulta, quando conhecida; data civil ISO. Não gerada pelo relógio do navegador. |
| `nature` | `synthetic`: rótulo explícito de dados sintéticos; `official`: declaração do serviço, mostrada como tal apenas com nome de fonte válido e data da base válida; demais valores/ausência: natureza não informada ou não confirmada. |
| `areaUnit` | `ha` confirma hectares. Qualquer outro valor/ausência mantém a unidade não confirmada, sem conversão. |
| `limitations` | Lista de até 20 textos, cada um com até 1.000 caracteres. Ausente ou vazia significa limitações não informadas, sem declarar ausência de limitações. Tipo/conteúdo incompatível recebe aviso. |

Mesmo quando `nature` é `official` com os metadados mínimos, a mensagem declara **“procedência não autenticada pelo CAR Fácil”**. Metadados não provam autenticidade, atualidade ou integração oficial. Data de obtenção recente não torna atual a base ou o cadastro. Metadados faltantes não são preenchidos com a amostra DF, fonte padrão ou datas atuais.

### Validade e lacunas

Para apresentação, exige-se objeto não nulo/não array, código CAR válido igual ao código normalizado da consulta e ao código atualmente no campo. Identificação técnica `id` do GeoPackage não é alternativa ao CAR. Metadados, se fornecidos, devem ser objeto (null equivale à ausência). UF reconhecível incompatível também invalida a resposta.

Os outros campos são opcionais. Nulos, ausentes e textos vazios apresentam “Não informado pela fonte” ou mensagem específica; zero continua zero. Valor opcional incompatível aparece como indisponível, acompanhado de aviso de valores não reconhecidos, sem estimar seu conteúdo. Estrutura/identificação inválida impede a exibição completa e o sucesso; não há cards remanescentes do resultado anterior.

## Formatação e interpretação

- **Datas:** conferência de formato e calendário gregoriano, incluindo anos bissextos; exibição `DD/MM/AAAA`. Datas civis não passam por `Date`, UTC ou fuso horário. Instantes com hora e formatos ambíguos são recusados. Atualização ausente recebe “Data de atualização não informada”.
- **Números:** ponto nos milhares e vírgula decimal, sem arredondamento nem conversão de unidade. Strings decimais canônicas preservam casas e zeros finais; valores já numéricos preservam sua representação JavaScript disponível. A interface não recupera precisão perdida antes de recebê-los: a futura API deverá acordar strings decimais quando necessário.
- **Entradas numéricas:** strings sem sinal, separador decimal ponto e até 128 caracteres; números finitos não negativos, com inteiros seguros. Recusados booleanos, negativos, NaN, Infinity, inteiros numéricos inseguros, strings científicas, vírgulas localizadas e milhares recebidos como texto. Número JavaScript em notação exponencial é expandido sem arredondar. Retificações não aceitam parte fracionária diferente de zero.
- **Textos:** somente strings de até 1.000 caracteres, com bordas aparadas; objetos/arrays/booleanos não viram descrições. Sigla da UF usa ASCII; a validação do CAR continua sendo a da #12, sem comprovar existência do imóvel ou do município.

O dicionário documentado fundamenta `AT` Ativo, `PE` Pendente, `SU` Suspenso, `CA` Cancelado; tipos `IRU` Imóvel rural, `AST` Assentamento, `PCT` Território tradicional. Códigos desconhecidos ficam visíveis como não identificados, sem tradução inventada. `des_condic` mantém a descrição recebida, sem ser deduzida de `ind_status`.

Cadastro ativo **não comprova** regularidade ambiental/fundiária, titularidade, ausência de conflitos ou validação oficial. Área declarada não é cálculo geométrico feito pelo CAR Fácil. A revisão ambiental e a interpretação especializada continuam necessárias. Fonte, território, licenciamento e DEC-001/002/003/004/008 não são aprovados por esta implementação.

## Integração com a consulta

`app.js` conecta `onResult(record, { code })` à view e reconfere o código atual. `show` limpa o conteúdo anterior, valida e prepara todo o modelo antes de montar um fragmento de DOM. Só confirma com `true` após inserir o conteúdo e focar o título. Exceções de preparação/renderização/foco limpam a seção e são propagadas ao controlador, que as classifica como `unexpected-response`, sem sucesso ou diagnóstico falso de comunicação.

O vínculo `bindForm` exige confirmação síncrona explícita `true` do consumidor. Falta de consumidor, recusa, exceção ou Promise fora desse protocolo não geram sucesso visual. O controlador desacoplado conserva compatibilidade com callbacks sem retorno da #12; é o vínculo do formulário que impõe a confirmação explícita. Promises rejeitadas por consumidores assíncronos incompatíveis são tratadas, sem erro não capturado.

O hook de estado limpa a seção ao iniciar/validar nova consulta, editar o código, cancelar, ocorrer erro, timeout, ausência, indisponibilidade ou falta de rede. `pagehide` cancela e esvazia o campo. Identidade da operação e sequência protegem contra respostas tardias; controles são liberados ao concluir ou cancelar. Não há botão ou atalho público para injetar resultado, parâmetro de URL de mock ou serviço de demonstração.

## Segurança, privacidade e offline

A view usa `createElement`, `textContent`, fragmentos e `replaceChildren`; nenhum conteúdo recebido entra em `innerHTML`. Somente os campos permitidos são lidos/apresentados. Identificador técnico, geometrias, proprietário, CPF, CNPJ, contatos e URLs recebidas ficam fora do modelo. Não há links de origem recebidos a validar, pois não são renderizados. A futura integração deverá continuar limitando os dados retornados; texto livre exige controle na origem para não transportar dados pessoais indevidos.

Dados/código permanecem apenas na memória da página, sem logs, cookies, URLs, Local/Session Storage, IndexedDB ou Cache Storage cadastral. Limpar remove os nós com valores; não é garantia de apagamento forense da memória ou do histórico controlado pelo navegador/extensões.

O cache passou de `car-facil-shell-v0.1.0-ui.2` para **`car-facil-shell-v0.1.0-ui.3`**, acrescentando `/assets/js/cadastral-result.js`: são **dez recursos locais**. Mesmas políticas de navegação, fallback, exclusão da API, remoção exclusiva de caches próprios antigos e ciclo sem skipWaiting. HTML salvo é a resposta original, não o DOM preenchido. A interface básica preparada abre offline, sem resultados anteriores; novas consultas dependem do serviço/rede. IndexedDB e salvamento de imóveis pertencem às #29/#30, e indicadores ampliados à #31.

## Verificação executada

Windows, Python **3.12.0**, Flask **3.1.3**, Node **24.18.0**, Chrome headless **159.0.8154.113**. Sem instalar dependências, usar PostgreSQL/PostGIS ou arquivos oficiais de cadastros.

```powershell
.\.venv\Scripts\python.exe -m pytest -q -W error
node --test --test-isolation=none tests/frontend/cadastral-search.test.cjs tests/frontend/cadastral-result.test.cjs
node --check frontend/assets/js/cadastral-search.js
node --check frontend/assets/js/cadastral-result.js
node --check frontend/assets/js/app.js
node --check frontend/service-worker.js
```

| Verificação | Resultado observado |
| --- | --- |
| Python | **62 aprovados, zero falhas, um módulo ignorado**: `tests/backend/test_database.py`, Psycopg ausente. Mesma pendência do baseline, sem conexão ao banco. |
| JavaScript nativo | **117 aprovados, zero falhas/ignorados**: 45 existentes da #12 preservados e 72 novos. Datas/calendário/fuso, números/precisão/zero, ausências, domínios, origem/unidade, estrutura/código incompatíveis, campos excluídos e falhas do consumidor. Contextos VM isolados; `--test-isolation=none` evita o bloqueio local de spawn, sem alterar asserções. |
| Servidor real | Flask iniciado pelo `.venv`; saúde HTTP 200, `car-facil-api`, versão 0.1.0. Interface e recursos usados pelo navegador. Nenhum endpoint cadastral ou conexão ao banco. |
| Fluxo normal | Consulta de formato válido termina em indisponibilidade; resultados ocultos/vazios. Nenhum fetch cadastral ou código em URL. |
| Apresentação sintética isolada | Cinco cards e 14 pares de atributos, datas distintas, precisão decimal preservada, área com unidade, atualização ausente e retificações zero. Estado success somente com view válida. |
| Segurança no navegador | Tags maliciosas em município, fonte e limitações foram exibidas como texto; não criaram img/script/link ou executaram handlers. Campos pessoais de teste não foram renderizados. |
| Ciclo de resultados | Limpeza ao editar, nova consulta/carregamento, cancelamento, erro, ausência, indisponibilidade e pagehide. Resultado incompatível ou divergente do campo rejeitado; resposta antiga após cancelamento não substituiu resultado mais novo. Falha de foco após montagem removeu o DOM parcial e virou resposta inesperada. |
| Falhas de composição | Consumidor ausente/que lança exceção não gera sucesso; falta do script de apresentação preserva saúde e aviso padrão de indisponibilidade. Sem scripts, controles permanecem desabilitados e seção oculta. |
| Responsividade | Resultado sintético em 320/360/390/768/1024/1440 px sem overflow; um h1; capturas 390/1440 examinadas. Fonte raiz a 200% em 320 px sem overflow. Não equivale a zoom real ou dispositivo físico. |
| Acessibilidade verificável | `dl/dt/dd`, hierarquia de títulos, região live polite e foco no h2; cancelamento devolveu foco ao campo quando estava nos resultados. Tokens/contrastes da #11 preservados. Leitor de tela não executado. |
| Privacidade | Perfil temporário: Local/Session Storage vazios, sem cookies ou bancos IndexedDB; cache somente com recursos locais permitidos. Recarregar/pagehide não preservou código ou resultado. |
| PWA | Cache ui.3 com dez recursos; ui.2 antigo removido e cache alheio preservado. Raiz preparada e fallback abriram com servidor desligado/rede offline; módulo novo disponível, consulta offline recusada, resultados vazios. Migração usou cache anterior vazio, não sessão antiga completa aberta. |
| Erros de execução | Nenhuma exceção JavaScript não tratada no roteiro final. |

A automação usou CDP/WebSocket nativo do Node e Chrome já instalado, com perfil e roteiro temporários fora do repositório. Serviços sintéticos foram injetados somente em formulários clonados na memória do teste, usando a interface interna. Também foi exercitada a composição do próprio `app.js`, acrescentando apenas o serviço sintético à chamada de vínculo na cópia em memória: resultado válido, segunda consulta no mesmo controlador limpando os cards e falha liberando os controles. Não houve alteração do serviço padrão nos arquivos. Evidências locais da execução final: `%TEMP%\car-facil-issue13-cgoyl1\report.json`, `synthetic-result-390.png` e `synthetic-result-1440.png`. Artefatos são temporários e não integram a publicação.

## Roteiro manual restante

1. Na raiz, iniciar `.\.venv\Scripts\python.exe -m backend.run` e abrir `http://localhost:5000/`. Manter a mesma origem. Conferir erro de formato vazio e foco por botão/Enter; código sintaticamente válido deve informar indisponibilidade, sem cards. Não esperar consulta real.
2. Para revisar **somente a apresentação sintética**, em aba/perfil de teste, abrir DevTools → Console e executar o trecho abaixo. Não usar dados oficiais ou pessoais. Ele opera apenas no DOM local, não simula integração HTTP e não anuncia consulta real:

   ```javascript
   (() => {
     const code = "GO-0000000-" + "A1GZ".repeat(8); // Só teste sintético.
     document.getElementById("car-code").value = code;
     CarFacilResult.createView(document.getElementById("cadastral-result")).show({
       cod_imovel: code, cod_estado: "GO", municipio: "Município sintético",
       ind_tipo: "IRU", ind_status: "AT", des_condic: "Condição sintética",
       num_area: "1234.567890", mod_fiscal: "12.34", num_retific: 0,
       dat_criaca: "2024-02-29", dat_atuali: null,
       provenance: {
         sourceName: "Fonte sintética para teste local", nature: "synthetic",
         baseDate: "2026-01-02", obtainedDate: "2026-12-22", areaUnit: "ha",
         limitations: ["Dados sintéticos; não representam imóvel real."]
       }
     }, { code });
   })();
   ```

3. Fechar DevTools; com leitor de tela disponível, conferir foco no título, leitura dos pares, distinção situação/condição, datas e avisos. Usar Shift+Tab/Tab para voltar ao formulário, editar o campo e conferir remoção dos dados; repetir o trecho e submeter consulta para conferir limpeza e indisponibilidade. Recarregar deve deixar campo vazio e seção oculta. Anúncio de sucesso real pelo formulário aguarda #19; o trecho acima apenas apresenta dados.
4. Repetir apresentação em dispositivo físico, outros navegadores, zoom real 200%/400%, texto personalizado e cores forçadas. Avaliar compreensão com produtores e revisar a linguagem/domínios com especialista ambiental. Não confundir a verificação programática de foco/live com validação por leitor de tela.
5. Com conexão, aguardar worker ativo; fechar todas as abas da origem e reabrir para atualizações. Application → Cache Storage deve mostrar o cache atual ui.4 com 18 recursos e nenhuma API. Não limpar dados antes de avaliar migração. Depois de usar a apresentação sintética, parar Flask com Ctrl+C, ativar offline e reabrir `/` e `/verificacao-offline`: interface/fallback disponíveis, sem código ou resultado cadastral salvo. Reiniciar servidor/desativar offline e conferir saúde.
6. Instalação/desinstalação da PWA pela interface do sistema, migração com abas antigas abertas, Linux/macOS e testes reais de API permanecem pendentes. Testes de banco ignorados exigem preparação manual pelo responsável em etapa própria; não são requisito de execução da apresentação.

## Aceite e dependências

Implementação, testes sintéticos, formatação, limpeza e preservação da fundação foram verificados no ambiente descrito. Não se declara integração oficial, RF-002/003 integralmente entregue, conformidade eMAG/WCAG 2.2 AA ou compatibilidade universal. A #19 deverá acordar e adaptar o contrato, validar origem/unidades/datas no servidor e testar registros reais autorizados; #20, #29/#30 e #31 permanecem separadas. Revisão humana, especializada e acessibilidade ampliada aguardam confirmação da equipe. A Issue não foi encerrada e não deve ser considerada integralmente aceita sem as verificações pendentes aplicáveis.
