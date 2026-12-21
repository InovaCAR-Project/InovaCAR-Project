# Abrangência territorial — recomendação preliminar da Issue #5

Avaliação iniciada em **17/12/2026**, complementada em **21/12/2026** com GeoPackage do DF. **Não há recorte aprovado nem cobertura operacional demonstrada.** Há evidência local de viabilidade técnica, condicionada a direitos de uso, resolução de CRS e revisão ambiental.

Consulte o [catálogo de fontes e evidências](data-sources.md), o [dicionário preliminar](data-dictionary.md) e as decisões DEC-001/002/003/004/008 do [escopo](mvp-scope.md). A fundação atual não consulta imóveis nem possui base CAR importada.

## Candidatos e comparação

| Candidato | Disponibilidade e volume | Atualidade e qualidade | Facilidade e revisão ambiental | Limitações / casos de sobreposição |
| --- | --- | --- | --- | --- |
| **DF — GeoPackage disponibilizado** | 15.421.440 bytes; 20.833 registros/códigos distintos, todos DF/Brasília. Desenvolvedor confirmou download direto de F01, sem alteração. Não comprova cadastro de todos os imóveis do DF. | MultiPolygon individualmente válidos em GEOS; 511 datas de atualização nulas; datas presentes até 16/12/2026; CRS conflitante 4326/4674 e blobs repetidos a revisar. | Leitura integral executada com ferramentas locais; volume viável para inspeção controlada. Importação/desempenho da aplicação e revisão ambiental não executados. | 50 grupos de geometrias binariamente idênticas envolvendo 101 registros; não foram calculadas interseções. Licença e aprovação territorial pendentes. |
| **Planaltina/GO — 5217609** | Município candidato; portal SEMAD oferece consulta/mapa e anuncia exportação, com verificação humana. Não foi obtido pacote municipal nem contagem auditada. | Necessário comparar a versão estadual/federal e seus códigos. | Opção para inspeção municipal isolada, se a exportação pública suportar o recorte. Capacidade da equipe para revisão ainda não confirmada. | Não confundir com a região administrativa de Planaltina no DF. Tamanho, campos e casos de interseção pendentes. |
| **Formosa/GO — 5208004** | Mesma condição de acesso regional; arquivo e número de imóveis não verificados. | Sem amostra local ou auditoria de atualização. | Outra opção municipal para a equipe ambiental comparar; não se presume preferência ou experiência da equipe no local. | Não há evidência de que tenha menos registros, maior qualidade ou casos melhores que Planaltina/GO. |
| **Extensão regional CATI/SP — item CAR_SJRP** | Contagem do serviço: 16.146 feições. Somente três Polygon consultados, 3.882 bytes; nenhum pacote integral. | Edição do serviço em 2024; sem datas cadastrais nem situação nas nove colunas. | Acesso técnico pequeno funcionou e permitiu dicionário observado, sem importação. | Licença e proveniência detalhada ausentes. Não prova cobertura de município inteiro nem adequação ao pequeno produtor; não substitui DF/GO por conveniência de acesso. |

Nomes e códigos administrativos foram conferidos nas páginas do IBGE para [Brasília/DF — 5300108](https://www.ibge.gov.br/cidades-e-estados/df/brasilia.html), [Planaltina/GO — 5217609](https://www.ibge.gov.br/cidades-e-estados/go/planaltina.html) e [Formosa/GO — 5208004](https://www.ibge.gov.br/cidades-e-estados/go/formosa.html), via conteúdo oficial indexado. Isso identifica unidades de referência; não comprova cobertura de CAR nem subdivisão municipal do DF. Não foram baixadas malhas municipais.

A investigação também considerou catálogos federais e a amostra paulista, sem restringir a busca a DF/GO. Bases de temas ambientais e indicadores agregados não foram contadas como disponibilidade de limites dos imóveis.

## Recomendação fundamentada para aprovação

**Recomendar o DF como recorte inicial para preparação controlada, condicionado à aprovação da equipe.** Agora há um arquivo de aproximadamente 14,71 MiB, com 20.833 registros, identificador, área, UF, município, situação, condição, datas e limites efetivamente lidos. Isso sustenta a viabilidade de preparar futuramente a base demonstrativa, sem comprovar desempenho da aplicação ou importação. O DF evita exigir nesta primeira etapa a conciliação SIGCAR/federal de GO. Antes de adoção, confirmar direitos, resolver 4326/4674, revisar os grupos de blobs iguais e definir as situações/tipos elegíveis. Não há aprovação automática, garantia de cobertura integral ou conclusão ambiental.

**Alternativa de recorte: um único município goiano**, avaliando Planaltina/GO e Formosa/GO com a área ambiental, sem escolher arbitrariamente entre eles. A SEMAD disponibiliza um canal regional e anuncia exportação, mas a presença de verificação humana, a licença e a conciliação de códigos precisam ser resolvidas. Não baixar Goiás inteiro para contornar ausência de exportação municipal sem avaliar volume e obter autorização quando necessária.

**Não recomendar cobertura nacional nem adoção imediata da camada CATI/SP.** O acesso a três feições paulistas é evidência técnica e permite avaliar lacunas; não torna essa região automaticamente adequada ao protótipo. Se DF/GO permanecerem inviáveis, uma alteração de território deve ser aprovada com os mesmos critérios, e não inferida a partir desta amostra.

## Informações necessárias antes da decisão

| Verificação | Evidência a produzir | Estado atual |
| --- | --- | --- |
| Aquisição autorizada | Termos do mesmo pacote/camada, finalidade permitida e canal de acesso estável. | Download direto informado pelo desenvolvedor; termos/data de obtenção pendentes. |
| Volume | Tamanho e contagem de feições/códigos distintos no recorte. | DF: 15.421.440 bytes e 20.833 códigos distintos; GO não recebido. |
| Atualidade | Referência da extração, atualização por registro quando disponível e tratamento de lacunas. | Datas DF presentes e parseáveis até 16/12/2026, com 511 atualizações nulas; metadados não comprovam sincronização completa. |
| Conteúdo mínimo | Código, campos cadastrais disponíveis, limites, município/UF e proveniência; distinguir campos ausentes. | Campos observados no DF; sem APP/RL ou outros temas individuais e sem código IBGE em coluna própria. |
| Consistência geométrica | CRS, presença, validade e resultados futuros de processamento. | 20.833 MultiPolygon não vazios e válidos em GEOS; conflito de CRS e blobs iguais pendentes; sem interseções. |
| Casos demonstrativos | Referências revisadas de ausência, interseção, contato de borda e contenção; preservar a distinção entre indício e conclusão oficial. | Nenhum caso real validado; preparação pertence à #25, operações/testes às #26/#27/#34. |
| Revisão ambiental | Disponibilidade de integrantes para revisar aquele território, vocabulário, seleção de casos e limites da interpretação. | Não confirmada; não há atribuição individual obrigatória. |
| Privacidade e publicação | Minimização, retenção, uso offline e direitos de publicar dados/resultados. | Pendentes; arquivo DF já existente e não rastreado na árvore local, sem inclusão/publicação pelo agente. |

Não se usa pontuação numérica com valores presumidos para decidir o território. Um candidato com arquivo acessível, mas sem direitos claros ou conteúdo mínimo, não está aprovado.

## Limites do recorte e interpretação futura

Selecionar registros por município ou caixa de coordenadas pode excluir imóveis vizinhos que atravessam a fronteira. Para uma análise futura, a equipe deve decidir como obter o conjunto de comparação autorizado e como explicitar suas bordas; não se define aqui buffer, tolerância ou geometria de corte. A ausência de indício só poderá ser afirmada em relação à base e data analisadas, nunca como ausência universal de sobreposição.

A amostra de três feições não foi escolhida por tamanho do produtor nem inspecionada para encontrar interseções. Não prova representatividade do público-alvo. Condição/situação cadastral e versões elegíveis para comparação precisam de regras ambientais próprias; não filtrar ou excluir cadastros arbitrariamente nesta investigação.

A amostra DF contém 20.825 IRU e oito AST, com situações AT/PE/SU. Não se inferiu atendimento exclusivo ao pequeno produtor a partir desses totais. A equipe deve revisar os critérios de seleção e as diferenças dos assentamentos. Geometrias idênticas com códigos distintos não foram consideradas automaticamente erro cadastral, prova de sobreposição irregular ou registros descartáveis.

Sobreposição permanece **indício geométrico**, sem comprovação de invasão, titularidade ou irregularidade fundiária. Não houve cálculo de interseção nesta Issue.

## Estratégia de demonstração

1. Se a equipe aprovar fonte, direitos e território e resolver o CRS, avaliar o uso da fotografia DF já recebida para futura importação pela Issue #24; obter outra versão somente se necessário. Definir na #25 casos revisados de demonstração. Não disponibilizar arquivos oficiais brutos no GitHub.
2. Se houver bloqueio de acesso, licença ou qualidade, preparar futuramente dados sintéticos na #25 e rotulá-los na origem, interface e resultados salvos. Não usar nomes/CPF/códigos CAR reais nem apresentar o conjunto como cobertura de DF ou GO.
3. A futura aplicação consulta o banco local ao servidor Flask; o produtor não terá de acessar o portal oficial para cada consulta. Offline só reabre dados/análises anteriores autorizados e salvos; consultas e análises novas que dependem do servidor continuam exigindo conexão.

Nenhuma dessas bases, importações ou funcionalidades foi implementada nesta tarefa.

## Próximos passos manuais e registro da decisão

Executar o [roteiro de aquisição e inspeção](data-sources.md#verificações-manuais-restantes): primeiro acesso e termos, depois tamanho, pacote/amostra, metadados e revisão. Downloads acima de 50 MB ou com tamanho desconhecido relevante exigem autorização antes da transferência. Não contornar CAPTCHA, autenticação ou bloqueios.

Após a conferência, registrar: candidato analisado, fonte e versão, cobertura efetiva, volume, campos/CRS, lacunas, condições de uso, revisão ambiental e resultado da deliberação. Registrar somente uma decisão efetivamente informada pela equipe; este texto não a substitui.

**Pendências:** confirmar termos e data de obtenção do arquivo DF; resolver CRS e revisar geometrias iguais; autorizar reutilização/armazenamento offline; aprovar o recorte e revisar casos/regras pela área ambiental. Amostra GO permanece alternativa não recebida; não é pré-condição automática se DF for aprovado. DEC-001/002/003/004/008 continuam abertas e a Issue #5 não é considerada concluída.
