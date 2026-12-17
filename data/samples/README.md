# Base demonstrativa sintética do CAR Fácil

A amostra contém três imóveis fictícios criados para a Issue #25, sem uso de dados cadastrais ou pessoais reais. Os polígonos foram desenhados para testar relações geométricas e não representam cadastros, limites de imóveis ou cobertura territorial reais.

## Como abrir

Abra [imoveis-demonstrativos.geojson](imoveis-demonstrativos.geojson) em um editor de texto para inspecionar os registros ou carregue o arquivo como camada vetorial em um visualizador GeoJSON, como o QGIS, para ver os polígonos.

## Estrutura e campos

O arquivo é uma `FeatureCollection`. Cada item de `features` é uma `Feature` que descreve um imóvel simulado.

| Campo | Conteúdo |
| --- | --- |
| `id` | Identificador único de teste com prefixo `SINTETICO-`, reservado aos exemplos desta base. |
| `properties.sintetico` | Booleano `true` em todos os registros. |
| `properties.origem` | Origem da amostra, criada pelo projeto CAR Fácil para a Issue #25. |
| `properties.versao_amostra` | Versão da amostra, `1.0`. |
| `geometry` | `Polygon` retangular com um anel externo fechado em sentido anti-horário. As posições usam longitude e latitude, nessa ordem, em graus decimais. |

## Resultados esperados

Para cada consulta, compare o imóvel selecionado com os demais registros da amostra, excluindo o próprio imóvel. Os casos seguem o [documento de aceite](../../docs/acceptance-criteria.md#casos-de-referência-a-preparar).

| Imóvel consultado | Caso de referência | Resultado esperado na amostra | Imóvel sobreposto |
| --- | --- | --- | --- |
| `SINTETICO-001` | CASO-02 | Sobreposição parcial com área positiva | `SINTETICO-002` |
| `SINTETICO-002` | CASO-02 | Sobreposição parcial com área positiva | `SINTETICO-001` |
| `SINTETICO-003` | CASO-01 | Sem sobreposição | Nenhum |

Como os lados dos retângulos seguem os eixos das coordenadas, a sobreposição de área positiva pode ser conferida verificando se os intervalos de longitude e latitude têm comprimento comum positivo nos dois eixos. Para o imóvel isolado, o intervalo de longitude é separado dos intervalos dos outros dois.

Os resultados se limitam a esta versão da amostra. A revisão ambiental dos casos está pendente, assim como a aprovação das regras geoespaciais do projeto em [DEC-004](../../docs/mvp-scope.md#decisões-pendentes-e-propostas-para-revisão).
