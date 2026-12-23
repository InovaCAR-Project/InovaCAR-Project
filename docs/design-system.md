# Identidade visual e componentes — CAR Fácil

Refinamento da Issue #11 em 21/12/2026, complementado pelas #12/#13/#14. Nome e ícone da muda continuam provisórios. A interface deve ser simples, legível e acolhedora, sem aparência de sistema oficial. Os componentes de cadastro e mapa estão preparados, mas a consulta e obtenção de geometrias reais continuam indisponíveis.

## Organização

Página inicial: formulário de código em destaque, área de resultados inicialmente oculta, explicação do projeto, condições de acesso e limites offline. A Issue #12 acrescentou entrada e validação local; a #13 preparou a apresentação, sem disponibilizar consulta cadastral real. A navegação leva somente a títulos existentes na própria página. O botão de verificação de serviço consulta a saúde do processo; conexão do navegador, saúde e consulta cadastral permanecem separados. O fallback oferece retorno à página inicial com os mesmos estilos.

Estilos do produto estão em `frontend/assets/css/main.css`: tokens, base, marca/navegação, superfícies/mensagens, controles e composição. Classes de componente não dependem dos IDs do JavaScript; os IDs existentes foram preservados. O CSS original do Leaflet 1.9.4 é local e carregado antes do CSS do produto. Não há framework, pré-processador, fonte remota ou CDN em execução.

O ícone original foi mantido, inclusive seu verde histórico `#215C3B`. Tokens, cor do navegador e manifesto usam a paleta abaixo. Não foram incorporadas marcas governamentais ou imagens externas.

## Paleta e contraste

| Token `--color-*` | Cor | Uso |
| --- | --- | --- |
| `primary` / `primary-hover` | `#235B3B` / `#19452C` | Marca, links, botão principal e interação |
| `secondary` | `#487A4D` | Acento ambiental; texto sobre branco, sem uso em texto pequeno sobre `soft` |
| `background` / `surface` | `#F5F7F4` / `#FFFFFF` | Página e cards |
| `text` / `muted` | `#203B29` / `#526457` | Texto principal e explicações |
| `border` / `control-border` | `#B8C8BA` / `#687C6B` | Separação decorativa / contorno de controles |
| `soft` | `#EAF1E9` | Apresentação e sucesso |
| `info` / `info-bg` | `#2468A2` / `#EDF4FA` | Informação e carregamento |
| `warning` / `warning-bg` | `#80500B` / `#FFF5DF` | Atenção; proposta `#A66B12` escurecida para texto |
| `error` / `error-bg` | `#B42318` / `#FFF0EE` | Erro e indisponibilidade |
| `success` / `disabled` | `#235B3B` / `#E1E7DF` | Sucesso / fundo de controles desabilitados |
| `focus` | `#2468A2` | Contorno de foco distinguido também pela forma |

Razões calculadas pela luminância relativa sRGB dos pares sólidos: texto/fundo **11,34:1**; auxiliar/branco **6,33:1**; branco/primário **7,98:1**; informação/seu fundo **5,29:1**; atenção/seu fundo **6,31:1**; erro/seu fundo **5,93:1**; sucesso/soft **6,94:1**. Contorno de controle/branco: **4,48:1**; foco/branco: **5,87:1** e foco/soft: **5,10:1**.

Verde secundário/soft resultou em **4,38:1**, por isso os textos auxiliares sobre essa superfície usam primário. As bordas claras são decorativas e não devem ser o único contorno de campos. Os cálculos não atestam todas as combinações possíveis nem conformidade integral eMAG/WCAG 2.2 AA.

## Tipografia e tokens

- `--font-family`: fontes do sistema (`system-ui`, Segoe UI e alternativas locais); raiz respeita preferências do navegador.
- `--font-small`, `--font-body`, `--font-lead`: 0,875rem, 1rem e 1,125rem. `--font-title`: `clamp(2rem, 4.5vw, 3.25rem)`; `--line-height`: 1,65.
- `--space-1` a `--space-8`: 0,25; 0,5; 0,75; 1; 1,5; 2; 3 e 4rem.
- `--border-width`: 1px; `--radius-small`: 0,375rem; `--radius-card`: 1rem; `--shadow-card`: sombra discreta, sem depender dela para identificar controles.
- `--control-height`: mínimo de 3rem; `--content-width`: até 68rem; `--reading-width`: 68ch; `--focus-width`: 3px, afastado 4px.

Composição em uma coluna; a partir de 42rem, dois cards de status lado a lado; a partir de 60rem, apresentação em duas colunas. Grades flexíveis e limites mínimos zero. Marca e títulos permitem quebra para ampliação de texto; não se oculta overflow para mascarar problemas.

## Componentes e estados

| Padrão | Classe / semântica | Contrato |
| --- | --- | --- |
| Principal | `button` ou `.button` | Ação em button; navegação em a. Hover escuro, foco e active visíveis. |
| Secundário | `.button--secondary` | Branco com contorno verde; usado na saúde. |
| Desabilitado | `button:disabled` | Semântica nativa, cores e cursor próprios; explicar o motivo no contexto. Não simular link desabilitado. |
| Campo | `.field`, `.field-label`, `.field-input`, `.field-help` | Label com for/id; ajuda associada por `aria-describedby`; placeholder não substitui rótulo. |
| Erro de campo | `.field-error`, `[aria-invalid="true"]` | Texto com instrução, associação por ID e borda; validação futura controla o anúncio. |
| Informação / atenção | `.alert`, `.alert--warning`; `.notice` existente | Texto explícito, fundo e borda; mensagens estáticas não precisam de role alert. |
| Erro / sucesso | `.alert--error`, `.alert--success` | Mensagem compreensível, nunca somente cor. |
| Card | `.card`, `.status-card` | Superfície com título; sem transformar todo card em controle sem semântica. |
| Seção | `.section-heading` | Título hierárquico e descrição; um h1 por página. |
| Navegação | `.site-nav` em nav nomeado | Lista de destinos reais; alvos de pelo menos 3rem de altura. |
| Carregamento | `.loading` | Texto e indicador estático leve, role status quando dinâmico. Saúde usa `data-state="checking"`, botão desabilitado e `aria-busy="true"` durante a requisição. |
| Vazio | `.empty-state` | Título, explicação e próximo passo verdadeiro. |
| Disponibilidade | `.status-text` com `data-state` | `available`, `unavailable`, `checking`; texto português e regiões role status/live polite/atomic true. |

Campo, ajuda, erro e alertas agora são reutilizados no formulário da Issue #12. O fluxo normal confere o formato e informa indisponibilidade, sem cadastro real. Carregamento demorado e estados encontrado/não encontrado foram exercitados somente com serviços isolados de teste; estado vazio e demais exemplos genéricos abaixo continuam documentais. Não há galeria pública. Detalhes e evidências estão em [cadastral-search.md](cadastral-search.md).

```html
<!-- Exemplo documental, sem envio de dados ou funcionalidade cadastral. -->
<button type="button">Ação principal do exemplo</button>
<button class="button--secondary" type="button">Ação secundária do exemplo</button>
<button type="button" disabled>Indisponível neste exemplo</button>
<div class="field">
  <label class="field-label" for="exemplo">Referência (exemplo)</label>
  <input class="field-input" id="exemplo" type="text"
         aria-describedby="exemplo-ajuda exemplo-erro" aria-invalid="true">
  <p class="field-help" id="exemplo-ajuda">Exemplo sem envio.</p>
  <p class="field-error" id="exemplo-erro">Erro: confira a referência.</p>
</div>
<p class="alert">Informação: exemplo documental.</p>
<p class="alert alert--warning">Atenção: exemplo.</p>
<p class="alert alert--error">Erro: exemplo.</p>
<p class="alert alert--success">Concluído: exemplo.</p>
<p class="loading" role="status">Carregando o exemplo…</p>
<section class="empty-state" aria-labelledby="exemplo-vazio">
  <h2 id="exemplo-vazio">Nenhum item neste exemplo</h2>
  <p>Não há dados cadastrais.</p>
</section>
```

## Acessibilidade e PWA

Preservar salto para conteúdo, landmarks, títulos, foco e controles nativos. Alvos de navegação podem receber foco com `tabindex="-1"` sem entrar na ordem de Tab. Não remover outline, reduzir fonte para caber, usar apenas ícones em erros ou inventar resultados em regiões ao vivo. CSS respeita movimento reduzido e trata controles desabilitados em cores forçadas; não substitui teste humano.

Cache atual: **`car-facil-shell-v0.1.0-ui.4`**, com 18 recursos: dez da #13, módulo de mapa e sete recursos locais do Leaflet. Ciclo sem skipWaiting, escopo, estratégias, exclusão da API e remoção somente dos caches próprios antigos foram preservados. Backend permanece 0.1.0; não há códigos/resultados/geometrias de imóveis armazenados ou novas análises sem servidor.

## Roteiro manual restante

Na raiz, iniciar `.\.venv\Scripts\python.exe -m backend.run`; abrir `http://localhost:5000`:

1. Conferir início e `/offline.html` em telas estreitas, tablet e desktop; repetir com zoom real de 200%/400% e fonte personalizada. Verificar leitura, corte e rolagem horizontal.
2. Usar Tab/Shift+Tab/Enter/Espaço no salto para conteúdo, links e botão de saúde; conferir foco, ativação e ausência de bloqueio. Validar anúncios com leitor de tela disponível, sem instalar automaticamente.
3. Após preparação online, fechar todas as abas da origem e reabrir. Em DevTools → Application, conferir cache atual com 18 recursos e API ausente. Não limpar dados para testar migração, pois isso elimina o estado anterior.
4. Desligar servidor e rede; reabrir raiz e caminho não salvo. Conferir interface/fallback e indisponibilidade do serviço; reiniciar e verificar recuperação. Desativar JavaScript e conferir aviso e leitura.
5. Revisar dispositivos físicos, alto contraste, preferências do sistema, instalação da PWA e navegadores adicionais. Essas verificações e avaliação com produtores não são substituídas por emulação.

## Registro histórico de validação da Issue #11

Execução em 21/12/2026, Windows, Chrome headless **159.0.8154.110**, servidor Flask iniciado pelo `.venv` e roteiro temporário em Node **24.18.0**, usando CDP/WebSocket nativo. Nenhum pacote foi instalado. Capturas de desktop, celular, fallback e exemplos foram geradas em pasta temporária fora do repositório; os exemplos foram inseridos somente na memória do navegador de teste, sem nova rota ou arquivo público.

| Verificação executada | Resultado |
| --- | --- |
| `.\.venv\Scripts\python.exe -m pytest -q -W error` | **62 aprovados, 0 falhas, 0 ignorados**, antes e após o refinamento; testes preservados. |
| Sintaxe JavaScript | `node --check` aprovado em `app.js` e `service-worker.js`. |
| HTTP real | Saúde 200, serviço/versão 0.1.0 preservados; páginas, CSS, JS e recursos essenciais entregues e usados no navegador. |
| Responsividade | Início e fallback em **320, 360, 390, 768, 1024 e 1440 px**, um h1 por página e sem rolagem horizontal detectada; capturas 390/1440 examinadas. Emulação de largura não é dispositivo físico. |
| Ampliação de texto | Raiz CSS a 200% em 320 px nas duas páginas, sem overflow após corrigir quebra de marca/títulos. Não é teste de zoom real da interface do navegador. |
| Teclado/foco | Tab percorreu salto, três links de navegação, ação de navegação e botão de saúde. Enter no salto moveu foco ao main; contorno de 3px visível. Ativação humana de todos os controles por Enter/Espaço e anúncios por leitor de tela continuam no roteiro manual. |
| Saúde/carregamento | Requisição retida no teste: botão disabled, aria-busy true e estado checking. Após liberação: disponível e botão reabilitado, sem aria-busy. Falha controlada mostrou API indisponível com navegador conectado, seguida de recuperação. A interceptação de falhas usou bypass do worker apenas no roteiro de teste, sem alterar código do produto. |
| Exemplos de componentes | Renderização isolada em memória a 320 px: label associado, erro/ajuda, disabled e variantes de alertas, loading e vazio sem overflow. Não exercita validação/submissão de formulário, que não existem. |
| Movimento e JavaScript | Preferência reduced-motion emulada e reconhecida; indicador genérico estático. Aviso noscript e leitura disponíveis com execução de scripts desativada. Cores forçadas permanecem para revisão manual. |
| Cache | Novo cache com oito recursos; cache antigo próprio removido; cache alheio preservado; API ausente do Cache Storage. Migração foi testada com cache antigo sem conteúdo, não com sessão completa da versão antiga aberta. |
| Offline | Com servidor efetivamente desligado e rede emulada offline, raiz salva e fallback de caminho não salvo abriram; navegações identificadas como provenientes do Service Worker. API e conexão indicaram indisponibilidade. |
| Erros de execução | Nenhuma exceção JavaScript não tratada no roteiro final. |

O primeiro ensaio de ampliação revelou overflow real, corrigido com quebras de texto e mínimos flexíveis. Houve ajustes no roteiro CDP para disparar o clique, aguardar navegação e desligar efetivamente o servidor: emulação de rede apenas na página não garante bloquear o fetch do worker. O resultado acima corresponde à execução final, sem tratar tentativas interrompidas como aprovação.

Os critérios documentais, visuais e de preservação da fundação foram atendidos no ambiente registrado. Não se declara conformidade integral eMAG/WCAG 2.2 AA, validação com produtores, instalação da PWA ou compatibilidade universal. Revisão humana de aparência/usabilidade, leitor de tela, zoom real 200%/400%, dispositivos físicos, cores forçadas e outros navegadores permanecem pendentes. A Issue não foi encerrada e seu aceite cabe à equipe.

Na #12 foram preservados os tokens e contrastes da #11. O formulário acrescenta `.search-form`, `.search-status`, `.code-example`, `.search-help` e usa atributos nativos required/readonly/disabled, aria-invalid, descrições associadas e estado ao vivo. A apresentação principal usa mais espaço para o formulário em desktop e uma coluna em celular. O registro de 22/12, com 45 testes JavaScript, resultados Python e validação de botão/Enter, campos e offline, está no documento da consulta; não altera retroativamente os resultados históricos acima.

## Apresentação cadastral — Issue #13

Em 22/12/2026, foram reutilizados tokens, `.card`, `.alert`, `.alert--warning` e títulos existentes. `.cadastral-result`, `.result-grid`, `.result-list` e `.result-limitations` cuidam somente da composição. Cinco grupos usam h3 e pares `dl/dt/dd`, em uma coluna e duas a partir de 42rem. Código e textos longos quebram sem ocultar overflow. Natureza dos dados, lacunas e limites são mensagens textuais, sem depender de cores.

O h2 de resultados recebe foco após renderização válida; ao limpar, o foco volta ao campo se estava na seção. O formulário preserva a região de estado live polite. A origem não é convertida em link recebido. Datas cadastrais e da base ficam separadas. O aviso estático impede associar cadastro ativo a regularidade ou titularidade.

Chrome headless 159.0.8154.113: apresentação sintética isolada em 320/360/390/768/1024/1440 px, sem overflow; capturas 390/1440 revisadas. Fonte raiz a 200% em 320 px e foco programático no título/retorno ao campo foram verificados. Tokens de cor não mudaram, preservando os contrastes calculados da #11. Leitor de tela, zoom real, dispositivos físicos, preferências de alto contraste e revisão especializada ainda exigem avaliação humana. O [documento da apresentação](cadastral-result.md) contém evidências, roteiro isolado e limites; não se declara acessibilidade integral ou integração com API real.

## Visualização territorial — Issue #14

Em 23/12/2026, a seção de mapa foi posicionada após os resultados, inicialmente oculta. `.cadastral-map`, `.map-controls`, `.map-viewport`, `.map-legend`, `.map-legend-swatch` e `.map-origin` reutilizam paleta, tipografia, espaçamento, contornos e botões nativos. Sem redesenhar a marca ou editar a distribuição Leaflet. Estilos do produto limitam-se ao contêiner/escala e à composição externa do mapa.

Fundo neutro `soft`, contorno vetorial `primary` de 3px e preenchimento `secondary` com opacidade 0,18. Legenda textual explica o limite; não depende de cores nem indica sobreposição. Sem mapa-base, com aviso explícito. Botões Ampliar/Reduzir/Enquadrar têm texto português, foco e mínimo de 3rem; contêiner focusable com instruções para teclado, região de estado live polite e metadados fora do mapa. Animações desabilitadas. Tokens de contraste da #11 preservados; isso não atesta acessibilidade integral do desenho cartográfico.

Chrome headless 159.0.8154.113: três polígonos sintéticos individuais e MultiPolygon/furo, clique/teclado/arraste, Tab para sair, roda sem zoom e reenquadramento após resize. Larguras 320 a 1440 px e fonte raiz a 200% sem overflow. Arraste com um dedo é desabilitado quando Leaflet identifica ambiente móvel; essa política de handlers foi testada, mas gestos reais exigem dispositivo físico. Revisão de leitor de tela, zoom real, cores forçadas e compreensão por produtores permanece pendente. [cadastral-map.md](cadastral-map.md) registra roteiro e limites.
