# Leaflet 1.9.4 — distribuição local

Incorporado em **23/12/2026** para a Issue #14. Única dependência nova desta entrega; sem npm, build, framework ou CDN em execução. A versão exposta por `L.version` é `1.9.4`.

## Procedência e licença

- [Instalação oficial, seção Leaflet 1.9](https://leafletjs.com/install.html) e [release v1.9.4](https://github.com/Leaflet/Leaflet/releases/tag/v1.9.4), commit `d15112c`.
- [ZIP oficial](https://github.com/Leaflet/Leaflet/releases/download/v1.9.4/leaflet.zip), disponibilizado manualmente pelo desenvolvedor após bloqueio do download no ambiente. Encontrado em `%TEMP%\car-facil-leaflet-1.9.4.zip.zip`, sem renomear ou alterar o original.
- Arquivo de **714.593 bytes**, mesmo tamanho anunciado pelo recurso da release; verificação CRC de todas as entradas passou. A API da release informou `digest: null`: **não há digest oficial do ZIP disponível nessa referência**.
- [Licença original da tag v1.9.4](https://github.com/Leaflet/Leaflet/blob/v1.9.4/LICENSE): BSD 2-Clause, preservada em [LICENSE](LICENSE). O ZIP não contém licença; o texto foi obtido do repositório oficial pela conexão GitHub. Nenhuma licença foi escolhida para o código do CAR Fácil.

Foram extraídos de `dist/` somente `leaflet.js`, `leaflet.css` e os cinco PNGs de `images/`. Todos esses arquivos foram preservados **byte a byte** em comparação com as entradas do ZIP, inclusive cabeçalho, avisos e finais de linha. Não editar ou formatar esses arquivos. Estilos do produto ficam em `frontend/assets/css/main.css`.

A regra `-text` em `.gitattributes` aplica-se apenas à distribuição e à licença para impedir conversão automática de finais de linha em futuros checkouts Windows. Isso preserva os bytes/SRI sem alterar a configuração Git do desenvolvedor. README e manifesto de hashes continuam arquivos textuais normais.

Mapas de fonte e builds alternativos não foram incorporados. `sourceMappingURL=leaflet.js.map` é comentário original preservado; ferramentas de desenvolvimento podem tentar obter esse mapa de fonte local, que não faz parte dos recursos de execução. Não é uma URL externa nem dependência do mapa.

## Integridade: referências oficiais e hashes locais

O [guia oficial 1.9](https://leafletjs.com/examples-v1/quick-start/) publica estes SRI SHA-256 para a distribuição CDN:

| Arquivo | SRI oficial publicado |
| --- | --- |
| CSS | `sha256-p4NxAoJBhIIN+hmNHrzRCf9tD/miZyoHS5obTRR9BMY=` |
| JavaScript CDN | `sha256-20nQCchB9co0qIjJZRGuk2/Z9VM+kNiyxNV1lvTlZBo=` |

O CSS do ZIP confere diretamente. O JS do ZIP **não tem o mesmo hash bruto** do JS CDN: seu comentário inicial contém `Leaflet 1.9.4+v1.d15112c,` em vez de `Leaflet 1.9.4,`. Ao substituir **somente esse trecho em memória**, o SHA-256 coincide com o SRI oficial do JS CDN; isso confirma que a diferença é restrita ao cabeçalho. O arquivo incorporado não foi modificado para forçar correspondência. O sufixo corresponde ao commit mostrado pela release.

O SRI usado no HTML para o JS bruto do ZIP é **calculado localmente**: `sha256-hdRVtFIkFfa63EKg59F8kZ0QA0fWuJWL0Nxzj97NbVA=`. Não deve ser apresentado como hash oficialmente publicado para o ZIP. A comparação com SRI não substitui assinatura digital nem comprova a procedência de todo o arquivo compactado.

SHA-256 do ZIP **calculado localmente**, para rastreabilidade: `aaec1d5c3239a613a53e996087629aca1483cb2f0438b11b8a335c6cede4c16b`.

O arquivo [SHA256SUMS](SHA256SUMS) registra hashes **calculados localmente** dos oito recursos incorporados (JS, CSS, cinco PNGs e licença). Para PNGs e licença não foi localizada referência de hash oficial nas fontes consultadas; esses hashes permitem verificar a estabilidade da cópia local, sem constituir validação independente da origem.

```powershell
# Na raiz; sem dependências adicionais.
node --test --test-isolation=none tests/frontend/leaflet-vendor.test.cjs
Get-FileHash frontend/assets/vendor/leaflet/leaflet.js -Algorithm SHA256
```

Os testes conferem o SRI do CSS, a diferença documentada do cabeçalho JS, os hashes locais, as referências CSS e a presença dos PNGs e da licença. `url(#default#VML)` no CSS é um comportamento legado interno, não um arquivo a baixar. Não existe suporte ou promessa de compatibilidade com navegadores legados por essa referência.

## Uso e atualização

HTML carrega CSS local antes dos estilos do produto e JS local antes do módulo do mapa, com SRI. Nenhum tile, marcador, geocodificação, popup recebido ou provedor externo é configurado. A licença original é preservada; não é exigida atribuição a um mapa-base inexistente.

JS, CSS e cinco PNGs integram o cache essencial `car-facil-shell-v0.1.0-ui.4`; licença, README e manifesto de hashes não precisam de cache de execução. Atualizações devem ser deliberadas, manter licença/procedência, repetir verificação de integridade/testes e incrementar o cache da PWA. Não substituir esta distribuição por Leaflet 2.0 beta.
