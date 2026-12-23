# Visualização territorial — Issue #14

Implementação e validação em **23/12/2026**. Leaflet **1.9.4 local** apresenta vetores sobre fundo neutro. **Não há serviço cadastral/geométrico disponível, mapa-base, consulta oficial ou geometria fictícia automática no fluxo normal.** A seção começa oculta; após um resultado cadastral válido, a composição informa que o serviço geométrico está indisponível, preservando os dados cadastrais.

## Biblioteca e arquitetura

Arquivos oficiais em `frontend/assets/vendor/leaflet/`, com licença BSD 2-Clause original, versão, procedência e SHA-256 documentados no [registro da distribuição](../frontend/assets/vendor/leaflet/README.md). CSS, JS e cinco PNGs foram copiados sem alteração do ZIP disponibilizado manualmente. CSS confere com SRI oficial; JS difere da referência CDN apenas pelo sufixo do comentário de versão, verificado em memória, sem editar a distribuição. Hashes locais e essa distinção estão no registro; não há digest oficial do ZIP na API da release consultada.

`frontend/assets/js/cadastral-map.js` mantém validação, apresentação e ciclo geométrico separados de aquisição, banco e dados cadastrais. Namespace lexical `CarFacilMap`, sem estado público de simulação:

| Interface interna | Responsabilidade |
| --- | --- |
| `LIMITS` | Limites técnicos locais de complexidade e latitude, não regras de cobertura ou precisão oficial. |
| `validateGeometry(geojson)` | Retorna `{ valid, geometry, bounds, positions, rings }` ou `{ valid: false, reason }`; copia somente tipo/coordenadas. |
| `createPresentation(packet, expectedId)` | Confere identidade, referência espacial e geometria; prepara texto seguro de procedência. Lança erro se incompatível. |
| `createView(section, options)` | `show(packet, { id })`, `clear()`, `setState(state)`, `refit()`, `destroy()`. Leaflet e ResizeObserver podem ser injetados em testes. |
| `createController({ view, isCurrent })` | `select(id)`, `begin()`, `receive(ticket, response)`, `unavailable()`, `clear()`, `destroy()`. Não faz fetch nem abre banco. |

`select` limpa o estado anterior e associa um imóvel. `begin` limpa o mapa, indica carregamento e devolve um ticket opaco cuja identidade é exigida em `receive`; novo ticket/seleção/cancelamento invalida os anteriores, inclusive para o mesmo imóvel. `isCurrent` reconfere a associação ao resultado cadastral atual. Tickets obsoletos são ignorados sem apagar um mapa mais novo; resposta atual com identidade divergente é recusada e limpa o mapa anterior.

A view mantém somente uma instância por seção. Substituir geometria descarta a instância anterior e seus eventos; criar outra view na mesma seção descarta a primeira. `clear` remove camadas, metadados, observadores e eventos de redimensionamento. `destroy` também remove eventos dos botões. O grupo do imóvel consultado prepara separação futura de camadas, mas não contém vizinhos ou análises nesta entrega.

## Modelo interno proposto para a #20

**Proposta de integração frontend, não contrato HTTP aprovado ou novo esquema de banco.** A #20 deverá mapear sua resposta para:

```javascript
{
  kind: "available",
  id: identificadorAtual,          // Texto exato, 1 a 128 caracteres, sem bordas em branco.
  geojson: geometryOuFeature,       // Um único imóvel, nunca FeatureCollection.
  provenance: {
    sourceName: nomeDaFonte,
    nature: "synthetic",           // Ou "official", somente se explicitamente informado.
    crs: "EPSG:4326",              // Ou "OGC:CRS84"; coordenadas longitude/latitude.
    referenceDate: dataDaBase,      // Opcional: data civil AAAA-MM-DD.
    obtainedDate: dataDeObtencao    // Opcional: não gerada automaticamente.
  }
}
```

Respostas internas `{ kind: "missing" }` e `{ kind: "unavailable" }` produzem estados distintos. Se trouxerem `id`, ele também deve corresponder ao selecionado. Tipos desconhecidos são inválidos. Não foi definido método/URL, transporte do identificador, autenticação, status HTTP ou contrato de erro da futura API.

`Feature.id`, quando presente, deve coincidir com `packet.id`; o futuro adaptador deverá harmonizar identificadores de domínio sem usar uma chave técnica como código CAR. Geometria pura usa a associação explícita do pacote ao ticket. `Feature.properties`, `bbox`, dados pessoais, geometrias vizinhas e URLs recebidas não são utilizados.

Identificadores `SINTETICO-001/002/003` são aceitos somente pela interface interna desacoplada e pelos testes. O formulário público continua aplicando as regras CAR da #12, sem aceitar esses IDs. O cadastro da #13 não precisa de geometria para ser válido: seu retorno formatado permanece separado do mapa. Não foi acrescentado campo geométrico a `CarFacilResult`.

Fonte e natureza desconhecidas ficam explícitas. `official` só é apresentado como declaração do serviço com fonte identificada e data de referência válida, sempre com ressalva de procedência não autenticada. Ausência de datas não recebe a data atual. Datas da base e de obtenção ficam separadas e são formatadas sem fuso; o registro cadastral individual continua com suas próprias datas na #13.

## Formatos e limites espaciais

- Aceitos: `Polygon`, `MultiPolygon` 2D e uma `Feature` contendo esses tipos. Cada imóvel é apresentado individualmente. Não são aceitos FeatureCollection, GeometryCollection, pontos, linhas, geometria nula/vazia ou declaração legada `crs` dentro do GeoJSON.
- Posições: exatamente dois números finitos, **longitude/latitude em graus**, sem inversão manual; a conversão para LatLng é feita por `L.geoJSON`. Sem coordenada Z/M, strings numéricas ou arrays esparsos.
- Longitude entre −180 e 180; latitude suportada entre **−85 e 85**, recorte conservador para a apresentação Web Mercator do Leaflet. Valores geográficos fora desse recorte não são recortados silenciosamente nem apresentados como válidos.
- Anéis: pelo menos quatro posições, primeiro/último par idênticos e pelo menos três posições distintas; polígonos e anéis devem existir. Anéis internos são preservados. Extensão com largura ou altura zero é recusada, sem calcular área.
- Antimeridiano: segmento com salto de longitude superior a 180 graus ou conjunto cuja extensão longitudinal exceda 180 graus é recusado. Não há divisão, normalização ou desenho atravessando o mundo. Múltiplas partes muito afastadas também podem ser recusadas por esse limite conservador.
- Complexidade máxima por entrada: **20.000 posições**, incluindo fechamento; **512 anéis**, **128 polígonos**. São proteções técnicas locais contra trabalho excessivo, não limites oficiais ou orçamento de desempenho aprovado. Excedentes são recusados, sem simplificar ou alterar os limites.

EPSG:4326/CRS84 informados no pacote não validam a origem real das coordenadas. Não há reprojeção. A #20 e a #26 deverão garantir referência e validade no servidor. Esta conferência estrutural **não verifica topologia**, auto-interseção, orientação, localização de furos, sobreposição entre partes ou validade GEOS. Um teste explicita que um anel auto-intersectante pode passar nessa validação mínima. Não há correção topológica, medição, edição, cálculo de área ou análise de sobreposição.

## Interface, controles e estados

Seção `#cadastral-map` após os resultados cadastrais: h2, descrição, estado textual live polite, controles nativos, região de mapa com descrição associada, legenda independente de cor, fonte/datas e limitações. O fundo neutro é identificado como **sem mapa-base**; não representa ruas, vegetação, relevo ou imagens do território.

Contorno verde `#235B3B`, preenchimento `#487A4D` com opacidade 0,18, tokens e superfícies existentes. Não há popup, tooltip recebido ou atribuição a provedor cartográfico inexistente. A escala métrica é referência visual aproximada, sem função de medição cadastral. Nenhuma representação comprova regularidade, titularidade, certificação, conflito, invasão ou validação oficial dos limites.

- Botões nativos **Ampliar**, **Reduzir** e **Enquadrar imóvel**, com texto português, foco visível e altura mínima de 3rem. Zoom entre 0 e 18; enquadramento inicial/manual limitado a 16 e margem de 24px, evitando aproximação inicial excessiva.
- Arraste por mouse, teclado com setas e +/− no mapa, saída por Tab. Roda do mouse não altera zoom, preservando a rolagem normal da página. Em ambiente identificado pelo Leaflet como móvel, arraste do mapa por um dedo é desabilitado; gesto com dois dedos e teclado permanecem habilitados. Gestos reais em aparelho físico continuam pendentes.
- Animações e inércia desabilitadas; preferência por movimento reduzido preservada. Contêiner usa largura disponível e altura de 24rem, limitada a 70vh, com mínimo de 16rem.
- Ao tornar visível, usa `invalidateSize` e `fitBounds`. ResizeObserver e fallback de resize da janela recalculam e **reenquadram o imóvel**, inclusive após um deslocamento manual; essa escolha evita contorno cortado ao mudar o layout. Pode haver arredondamento de pixels na projeção, sem alteração das coordenadas recebidas.
- Limpeza devolve foco ao campo se estava em controles/mapa que serão ocultados. A abertura do mapa não rouba foco do resultado cadastral. Texto sobre disponibilidade/origem/limitações continua fora da interação exclusivamente visual; não há descrição topológica completa ou equivalência integral certificada para leitores de tela.

Estados separados: `initial` (seção oculta), `not-requested`, `loading`, `available`, `missing`, `invalid`, `unavailable`, `library-unavailable`, `render-error`. Somente `available` mostra o contêiner; nenhum mapa vazio é anunciado como sucesso. Falhas removem conteúdo anterior e usam mensagens locais, sem detalhes técnicos recebidos.

## Composição, privacidade e PWA

`app.js` cria o controlador com verificação de código atual e presença do resultado cadastral. Após `CarFacilResult.show`, seleciona o código e informa indisponibilidade da #20, **sem requisitar geometria**. Estados diferentes de sucesso limpam cadastro e mapa; edição, nova consulta, cancelamento e `pagehide` aproveitam o ciclo existente da #12. Falha do mapa é contida e não invalida cadastro válido, formulário ou saúde.

Não há tile, CDN em execução, WMS/WMTS, geocodificação, satélite, localização do usuário, envio de coordenadas a terceiros ou rastreamento acrescentado. Texto recebido usa `textContent`; apenas geometria limpa é enviada ao Leaflet, sem propriedades/popup HTML. Não há armazenamento cadastral/geométrico em cookies, URLs, logs, Local/Session Storage, IndexedDB ou Cache Storage. Cópias temporárias em memória são removidas na limpeza, sem promessa de apagamento forense de memória.

Cache **`car-facil-shell-v0.1.0-ui.4`**, **18 recursos**: dez da #13, módulo de mapa, JS/CSS Leaflet e cinco PNGs. Mesmas estratégias, exclusão da API, prefixo de remoção e ciclo sem skipWaiting. Licença e documentação não são recursos necessários à execução offline. A amostra continua em `data/samples/`, sem rota pública e sem cópia para `frontend/assets`.

O teste offline forneceu uma Feature sintética **em memória após reabrir a interface**, com servidor desligado e rede offline. Isso verifica biblioteca/renderizador locais, **não recuperação de imóvel salvo, nova consulta offline ou implementação das #29/#30**.

Na inspeção inicial, a base federal constava no HEAD/histórico; havia remoção do GeoPackage já preparada no staging e pasta local não ignorada. Esse staging foi preservado. Foi adicionada somente `/InovaCAR-Dados/` ao `.gitignore`, sem ler, copiar, mover ou importar o arquivo oficial. A regra protege novas inclusões normais, mas **não remove conteúdo do histórico**, não impede inclusão forçada e não substitui a revisão humana do versionamento.

## Testes e evidências

Windows, Python 3.12.0, Flask 3.1.3, Node 24.18.0, Chrome headless **159.0.8154.113**. Nenhum programa/pacote instalado; banco, schema e importador não utilizados ou alterados.

```powershell
.\.venv\Scripts\python.exe -m pytest -q -W error
node --test --test-isolation=none tests/frontend/cadastral-search.test.cjs tests/frontend/cadastral-result.test.cjs tests/frontend/cadastral-map.test.cjs tests/frontend/leaflet-vendor.test.cjs
node --check frontend/assets/js/cadastral-map.js
node --check frontend/assets/js/app.js
node --check frontend/service-worker.js
```

| Verificação | Evidência e limite |
| --- | --- |
| Python | **62 aprovados, zero falhas, dois módulos ignorados** por Psycopg ausente: `test_database.py` e `test_importar_imoveis.py`. Mesma condição inicial; não é validação de banco/importação. |
| JavaScript | **185 aprovados, zero falhas/ignorados**: 117 existentes preservados, 65 do mapa e três da distribuição. Casos da #25 individuais, MultiPolygon/furo, formatos/limites/ausências, identidade/referência, ciclo/tickets, limpeza/descarte/resize, falhas e integridade local. Dublês de DOM/Leaflet testam o ciclo; não comprovam desenho real. |
| Servidor | Flask real pelo `.venv`, saúde HTTP 200 e versão 0.1.0; recursos da PWA usados pelo navegador. Nenhum endpoint novo. |
| Navegador real | Cada uma das três Features da #25 desenhada individualmente; MultiPolygon com furo derivado sintético apresentado sem análise espacial. Instância única, substituição, descarte e recriação verificados. |
| Interação | Clique em ampliar/reduzir, setas para deslocar, arraste por mouse, reenquadramento e saída por Tab; roda não alterou zoom. Política móvel de handlers e movimento reduzido conferidos, sem alegar teste de gesto em aparelho físico. |
| Layout | Larguras 320/360/390/768/1024/1440 px sem overflow; enquadramento completo após resize. Fonte raiz a 200% em 320 px sem overflow no roteiro; zoom real e avaliação por leitor de tela pendentes. Capturas de 390/1440 e MultiPolygon revisadas. |
| Estados e composição | Inicial oculto, carregamento/ausência/indisponibilidade e falta do Leaflet tratados; cadastro sintético isolado permaneceu utilizável sem geometria. No próprio app, controlador geométrico acessado somente na cópia de teste em memória recebeu geometria sintética associada ao código; falha forçada do renderizador preservou cards/formulário/saúde, edição removeu a instância e rejeitou ticket antigo, pagehide limpou os resultados e o campo. Não são resultados de uma API real. |
| Rede/privacidade | Requisições observadas somente à origem local; API exclusivamente `/api/v1/health`, sem IDs/coordenadas em URL; sem persistência, cookies ou bancos IndexedDB no perfil isolado. Fonte com tags exibida como texto. |
| PWA | Cache ui.4 com 18 recursos; ui.3 anterior vazio removido e cache alheio preservado. Raiz/fallback offline e desenho de geometria sintética fornecida em memória com rede/servidor desligados passaram. Migração com sessão antiga completa aberta não executada. |
| Execução | Nenhuma exceção JavaScript não tratada no roteiro final. |

O primeiro ensaio visual revelou contorno cortado após resize, corrigido com reenquadramento. A referência CSS `#default#VML` foi reconhecida no teste como comportamento interno, não arquivo faltante. A automação de reenquadramento passou a comparar extensão e precisão de pixel da projeção, em vez de exigir igualdade decimal exata do centro. Nenhuma dessas verificações modifica os arquivos originais do Leaflet ou calcula tolerância cadastral.

Automação CDP/WebSocket nativo em roteiro/perfil temporários fora do repositório. Dados sintéticos foram injetados somente em memória, sem simulação pública ou alteração do serviço padrão. Evidências locais da execução final: `%TEMP%\car-facil-issue14-o09Igl\report.json`, `synthetic-map-390.png`, `synthetic-map-1440.png`, `multipolygon-hole.png` e `offline-synthetic-map.png`. Artefatos temporários não integram a publicação.

## Roteiro manual com amostra isolada

1. Na raiz, iniciar `.\.venv\Scripts\python.exe -m backend.run`; abrir `http://localhost:5000/`. Código de formato válido deve informar consulta indisponível, sem imóvel/mapa automático. Não usar identificadores reais ou dados pessoais no roteiro.
2. Em uma aba/perfil de teste, abrir DevTools → Console. O trecho abaixo cria **somente na memória da aba** um seletor de arquivo e uma view isolada. Escolher **exclusivamente** `data/samples/imoveis-demonstrativos.geojson`, sem copiar o arquivo para área pública:

   ```javascript
   var mapaTeste;
   var amostraMapa;
   var arquivoMapa = document.createElement("input");
   arquivoMapa.type = "file";
   arquivoMapa.accept = ".geojson,application/geo+json,application/json";
   arquivoMapa.setAttribute("aria-label", "Escolher apenas a amostra sintética local da Issue 25");
   arquivoMapa.addEventListener("change", async () => {
     amostraMapa = JSON.parse(await arquivoMapa.files[0].text());
     if (amostraMapa.type !== "FeatureCollection" || amostraMapa.features.length !== 3 ||
         amostraMapa.features.some(f => f.properties?.sintetico !== true ||
           !["SINTETICO-001", "SINTETICO-002", "SINTETICO-003"].includes(f.id))) {
       throw new Error("Escolha somente a amostra sintética original da Issue 25.");
     }
     mapaTeste = CarFacilMap.createView(document.getElementById("cadastral-map"));
     const f = amostraMapa.features[0];
     mapaTeste.show({ id: f.id, geojson: f, provenance: {
       sourceName: f.properties.origem, nature: "synthetic", crs: "EPSG:4326"
     } }, { id: f.id });
     arquivoMapa.remove();
   });
   document.body.append(arquivoMapa);
   arquivoMapa.focus();
   ```

3. Fechar DevTools e inspecionar contorno, fundo neutro, legenda, origem/natureza e datas desconhecidas. Usar ampliar/reduzir/enquadrar, mouse, Tab/Shift+Tab e setas/+− no mapa; confirmar foco visível, saída livre e leitura dos avisos. Para outro imóvel, chamar no Console `mapaTeste.show` com **uma única** Feature de `amostraMapa.features[1]` ou `[2]`, o respectivo `id` e a mesma proveniência sintética. Não alterar o formulário para aceitar os IDs.
4. A view isolada substitui a view do app nessa aba; não comprova o fluxo da consulta. Encerrar com `mapaTeste.destroy()` e recarregar para restaurar a composição normal. Para validar publicamente cadastro → mapa com registros oficiais, aguardar os contratos/serviços #19/#20 e dados autorizados. Não criar uma rota de demonstração.
5. Repetir em telas pequenas, zoom real 200%/400%, fonte personalizada, alto contraste e leitor de tela. Testar gestos em dispositivo físico: rolagem com um dedo, zoom com dois e uso dos controles. Avaliar linguagem e compreensão com produtores/revisão ambiental. Não se declara conformidade integral WCAG/eMAG.
6. Preparar a PWA online; Application → Cache Storage deve mostrar ui.4 com 18 recursos e sem API/GeoJSON cadastral. Fechar todas as abas da origem e reabrir para atualizar; testar migração sem limpar previamente os caches.
7. Com a interface preparada e sem mapa já desenhado, desligar Flask com Ctrl+C e ativar offline. Reabrir a raiz; repetir a seleção do **arquivo local sintético** pelo trecho acima e conferir renderização sem rede. Isso reinjeta dados, não recupera imóvel salvo. Reabrir `/verificacao-offline` para conferir fallback; nova abertura da raiz deve ter campo vazio e nenhum resultado.
8. Em Network, manter registro e conferir somente recursos locais e saúde, sem tiles ou envio de coordenadas. Verificar Local/Session Storage, cookies e IndexedDB vazios. Instalação/desinstalação da PWA, outros navegadores, Linux/macOS e migração com abas antigas abertas permanecem pendentes.

## Situação do aceite

Os critérios técnicos de incorporação local, formatos suportados, controles, enquadramento, ciclo, indisponibilidade, ausência de requisições cartográficas e preservação da PWA foram verificados com dados sintéticos no ambiente registrado. Revisão humana, acessibilidade ampliada e compatibilidade adicional permanecem pendentes. Não se declara consulta ou entrega de geometrias oficiais, nem conclusão das #15, #20, #26, #29 ou #30. A Issue não foi encerrada; aceite final cabe à equipe, considerando essas pendências.
