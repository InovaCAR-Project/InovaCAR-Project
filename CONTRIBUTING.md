# Guia de contribuição — CAR Fácil

Fluxo documentado para a Issue #3, em 15/12/2026. O processo deve atender contribuições de desenvolvimento e da área ambiental, com revisão proporcional à alteração e responsabilidade humana pelas entregas.

As diretrizes solicitadas nesta etapa são: `main` como principal, branches por área ou finalidade, commits descritivos, Pull Requests revisáveis e commit/push realizados manualmente pelo desenvolvedor. As propostas de labels, proteção e parâmetros de aprovação estão identificadas ao final para decisão da equipe. Este guia e os checklists não configuram nem impõem essas regras no GitHub.

## Referências e organização observada

Antes de contribuir, consulte o [README](README.md), a [arquitetura](docs/architecture.md), os [requisitos](docs/requirements.md), o [escopo](docs/mvp-scope.md) e os [critérios de aceite](docs/acceptance-criteria.md). As decisões pendentes da Issue #2 continuam pendentes; contribuir com documentação ou código não equivale a aprová-las.

Na consulta somente leitura de 15/12/2026:

- O repositório foi identificado como público, com `main` como branch padrão.
- As branches remotas encontradas foram `main`, `estrutura_base` e `gestao-projeto`. Localmente também foram encontradas `base_inicial` e `develop`; não foi identificado um papel acordado para elas no fluxo atual.
- O histórico já utiliza `feat`, `fix`, `docs` e `chore`, além de mensagens automáticas de merge e variações de idioma, acentuação e grafia. Não se propõe reescrever esse histórico para padronizá-lo.
- Os PRs [#1](https://github.com/InovaCAR-Project/InovaCAR-Project/pull/1), [#43](https://github.com/InovaCAR-Project/InovaCAR-Project/pull/43) e [#44](https://github.com/InovaCAR-Project/InovaCAR-Project/pull/44) tiveram `main` como destino. #43 usa fechamento da Issue #32; #44 apenas referencia a Issue #2, cuja entrega tem decisões pendentes.
- Não havia guia local equivalente nem templates locais de Issue/PR. A documentação anterior recomendava revisão, mas deixava o processo de contribuição em aberto.
- A API de branches indicou `main` com `protected: false` e verificações obrigatórias desabilitadas; a consulta de rulesets, incluindo os herdados, retornou lista vazia. A lista de labels continha apenas as genéricas existentes, como `bug`, `documentation` e `accessibility`.

Esses dados são uma fotografia da consulta, não uma garantia sobre configurações futuras. Não foram alteradas permissões, proteções, branches, labels ou configurações remotas.

## Fluxo de trabalho

1. **Preparação manual:** o desenvolvedor confere Issue, escopo, critérios, dependências, ambiente e branch. As instruções de ambiente estão no README; não é necessário instalar dependências para uma contribuição apenas documental.
2. **Alteração assistida:** implementar ou documentar na branch de trabalho, podendo usar Codex ou outro assistente dentro de um escopo explícito. Preservar trabalho existente e registrar decisões ainda pendentes.
3. **Verificação e revisão local:** examinar o diff, executar verificações proporcionais ao impacto e realizar as checagens manuais necessárias. Registrar limitações e evidências reais.
4. **Commit e push manuais:** o desenvolvedor seleciona os arquivos, revisa seu conteúdo e executa essas operações. O assistente não deve executá-las como parte do fluxo adotado.
5. **Pull Request e revisão:** o desenvolvedor abre o PR, solicita revisão, responde às observações e corrige conflitos na branch de trabalho.
6. **Integração e acompanhamento manuais:** após o aceite, uma pessoa com permissão integra o PR e revisa o estado de cada Issue. Entregas parciais mantêm suas Issues abertas.

Preparação de ambiente, criação/atualização/encerramento de branches e mudanças de configuração também são ações manuais. Este guia não autoriza um assistente a executá-las automaticamente.

## Estratégia de branches

`main` concentra as entregas integradas. O trabalho cotidiano ocorre em branches por área ou finalidade funcional. Evitar alterações diretas em `main` e não introduzir uma branch de integração permanente adicional como requisito deste fluxo.

Para branches novas, usar nomes curtos, descritivos, em minúsculas e preferencialmente com hífens. Exemplos **ilustrativos**, que não significam branches criadas ou funcionalidades existentes:

```text
gestao-projeto
estrutura-base
frontend-consulta
frontend-mapas
backend-api
database-postgis
geoprocessamento
pwa-offline
conteudo-ambiental
testes-integracao
```

Preservar os nomes existentes, incluindo `estrutura_base`. O exemplo `estrutura-base` é apenas uma convenção para nomes novos; não é uma recomendação de renomear ou duplicar `estrutura_base`. Também não se excluem `base_inicial` ou `develop` por não fazerem parte da estratégia proposta: seu uso deve ser conferido com quem trabalha nelas.

O nome da branch não deve ser apenas o número ou o título de uma Issue. Uma branch pode atender várias Issues relacionadas, desde que cada entrega tenha escopo coerente, vínculos explícitos e diff revisável. Não acumular alterações sem relação apenas por pertencerem à mesma área. Uma branch por área não precisa ser permanente; pode ser encerrada quando sua finalidade terminar.

### Criar ou retomar uma branch — procedimento manual

Verificar alterações locais, a branch atual e as branches já existentes. Preservar trabalho ainda não integrado antes de trocar de contexto. Se já existir uma branch apropriada e coordenada com os demais colaboradores, retomá-la e atualizá-la em vez de criar uma duplicata.

O bloco abaixo é **ilustrativo e destinado à execução manual**, para criar uma branch ainda inexistente chamada `frontend-consulta`, com árvore de trabalho limpa. Nenhum desses comandos foi executado nesta tarefa:

```sh
git status --short
git switch main
git pull --ff-only origin main
git switch -c frontend-consulta
```

Se a atualização não puder ser feita por avanço direto, parar e conferir a divergência. Não sobrescrever trabalho local ou remoto para forçar a continuação. A branch principal local pode estar desatualizada; referências locais `origin/...` também dependem de uma atualização manual.

### Atualizar a branch e integrar mudanças de main — procedimento manual

Coordenar alterações compartilhadas e começar com trabalho local preservado. Para uma branch **já publicada** com esse nome, o exemplo manual é:

```sh
git fetch origin
git switch frontend-consulta
git merge --ff-only origin/frontend-consulta
git merge origin/main
```

O avanço direto a partir de `origin/frontend-consulta` só se aplica se essa referência existir. Se a branch ainda não foi publicada, omitir essa etapa. Se houver divergência entre colaboradores, conferir os commits e combinar a integração antes de prosseguir. Não usar rebase, reset ou push forçado como correção automática.

O merge de `origin/main` é realizado na branch de trabalho. Depois dele, verificar o diff e repetir os testes afetados; o resultado será enviado por commit/push manuais e revisado no PR. A integração final em `main` acontece pelo PR, após o aceite.

### Resolver conflitos — procedimento manual

1. Usar `git status` para identificar os arquivos em conflito e ler os dois lados da alteração.
2. Conversar com quem alterou contratos, documentos ou conteúdo ambiental relacionado. Não escolher automaticamente todo um lado nem apagar requisitos para remover marcadores.
3. Editar a resolução, remover os marcadores e conferir o comportamento e as referências dos documentos envolvidos.
4. Executar verificações proporcionais e registrar a resolução no PR. Seleção de arquivos, conclusão do merge, commit e push são feitos manualmente pelo desenvolvedor.
5. Se a integração precisar ser cancelada, avaliar manualmente `git merge --abort`, preservando o trabalho anterior. Não executar operações de recuperação destrutivas por tentativa.

### Encerrar ou reutilizar uma branch — procedimento manual

Depois do merge, confirmar quais commits foram integrados, se há trabalho de outra pessoa e quais Issues continuam abertas. A presença de um PR integrado não significa que todas as Issues relacionadas foram concluídas.

Se houver trabalho relacionado ainda ativo, a equipe pode reutilizar a branch após atualizá-la com `main`. Se sua finalidade terminou, registrar o encerramento e, com confirmação de que não há trabalho pendente, excluir a branch remota pela interface do GitHub e a local por `git branch -d`, quando aplicável. Essa decisão e execução são manuais. Não usar exclusão forçada para contornar aviso de trabalho não integrado, nem excluir a branch atual ou `main`.

## Padrão de commits

Adotar uma versão simplificada de Conventional Commits:

```text
tipo: descrição curta
tipo(escopo): descrição curta

Corpo opcional explicando motivo, efeito e limites.
Refs #N
```

O escopo é opcional. Preferir descrições claras em português e referências às Issues efetivamente relacionadas. `#N` é um marcador ilustrativo a substituir por um número existente; não criar números para preencher a mensagem.

| Tipo | Uso |
| --- | --- |
| `feat` | Adição de capacidade ou comportamento |
| `fix` | Correção de defeito |
| `docs` | Documentação e orientações |
| `refactor` | Reorganização interna preservando o comportamento pretendido |
| `test` | Inclusão ou correção de testes |
| `style` | Formatação do código, sem mudança de comportamento; mudanças visuais funcionais devem ser avaliadas como `feat` ou `fix` |
| `chore` | Manutenção e organização de apoio ao projeto |
| `perf` | Alteração destinada ao desempenho; informar medições antes de alegar ganho |

Exemplos **reais do histórico consultado**, reproduzidos sem corrigir sua grafia:

```text
67b40ef feat: estrutura inicial do projeto
4660619 fix: valida fundacao Flask e PWA (#32)
e5e4b41 docs: consolida requisitos e criterios de aceite do MVP (#2)
```

Exemplos **ilustrativos**, sem afirmar que as entregas ocorreram:

```text
docs: documenta o fluxo de contribuição
test(api): cobre falhas na consulta cadastral
fix(offline): preserva os dados após falha de salvamento
```

Manter commits pequenos e coerentes, separando mudanças sem relação. Revisar os arquivos selecionados e seu diff antes de confirmar o commit. Não incluir `.env`, credenciais, ambientes virtuais, logs, temporários, dados pessoais ou bases restritas. O `.gitignore` ajuda, mas não protege arquivos já rastreados nem substitui a revisão. Não usar mensagens que afirmem testes ou validações que não ocorreram.

## Pull Requests e referências a Issues

Abrir o PR manualmente a partir da branch de trabalho, com destino normalmente em `main`, usando o [template](.github/pull_request_template.md). Se a alteração ainda não estiver pronta, mantê-la como rascunho ou registrar claramente seus bloqueios.

O título deve resumir a alteração. A descrição deve apresentar problema/finalidade, resultado, Issues relacionadas, principais arquivos ou módulos, verificações executadas, evidências e limites. Evitar copiar uma lista de intenções como se todas tivessem sido implementadas. Um PR que atende várias Issues deve indicar a parte entregue de cada uma.

### Refs e Closes

- `Refs #N` registra uma referência à Issue sem solicitar fechamento automático. Usar para entregas parciais, dependências, decisões ainda abertas ou contribuições que apoiam uma tarefa maior.
- `Closes #N` solicita fechamento automático e só deve ser usado quando todos os critérios necessários da Issue tiverem sido atendidos e verificados, incluindo decisões obrigatórias. No comportamento documentado do GitHub, o fechamento por palavra-chave ocorre com a integração na branch padrão; o PR precisa ter essa branch como destino. Palavras de fechamento em commits também podem fechar a Issue quando o commit chega à branch padrão.
- Para um PR com várias Issues, avaliar cada uma: referências parciais permanecem `Refs`; somente as integralmente atendidas podem receber fechamento. Antes de integrar, revisar também a descrição e as mensagens dos commits para evitar fechamento indevido.

O comportamento de palavras-chave pode ser conferido na [documentação do GitHub](https://docs.github.com/en/issues/tracking-your-work-with-issues/using-issues/linking-a-pull-request-to-an-issue). Como exemplos históricos, o [PR #44](https://github.com/InovaCAR-Project/InovaCAR-Project/pull/44) usa `Refs` para a Issue #2, enquanto o [PR #43](https://github.com/InovaCAR-Project/InovaCAR-Project/pull/43) usa fechamento para a Issue #32. Isso não autoriza fechar outra Issue com critérios pendentes.

### Revisão e integração

Solicitar revisão a outro integrante sempre que possível. Alterações de conteúdo, interpretação ou resultado ambiental também precisam de revisão por alguém com a competência correspondente. Não presumir essa revisão pela aprovação apenas do código ou pela resposta de uma IA.

Antes do merge, obter e registrar o aceite humano da alteração, resolver conflitos e tratar os apontamentos que impedem a entrega. Havendo decisões essenciais pendentes, manter o PR em revisão/rascunho ou delimitar uma entrega parcial com a Issue aberta. Registrar a ausência de revisão independente quando não houver disponibilidade; exceções ao processo de aprovação dependem de decisão explícita da equipe, não de aprovação presumida do próprio autor.

A quantidade obrigatória de revisores, as condições de exceção e o método de merge do PR ainda precisam de aprovação da equipe. O histórico observado usa commits de merge, mas não se deduz disso uma regra coletiva definitiva. Quem integrar deve conferir que o diff final, as evidências e os vínculos continuam corretos após as últimas mudanças.

## Critérios mínimos de revisão

| Dimensão | O que conferir |
| --- | --- |
| Escopo | Relação com a Issue, prioridades e critérios de aceite; sem implementar outra Issue ou resolver decisão pendente por presunção |
| Código e arquitetura | Legibilidade, responsabilidades modulares, contratos e compatibilidade com a estrutura existente |
| Verificações | Testes e checagens proporcionais ao impacto; comandos, ambiente, resultados, falhas, testes ignorados e limites descritos |
| Segurança e privacidade | Entradas, erros, acesso a arquivos, armazenamento local e ausência de segredos/dados restritos em código, logs, imagens e evidências |
| Acessibilidade | Quando aplicável, teclado, foco, rótulos, anúncios, contraste e alternativas textuais; eMAG/WCAG são metas sem conformidade presumida |
| Ambiental | Fonte/data, metodologia, limites e revisão especializada; sobreposição é indício geométrico, sem prova de invasão, titularidade ou irregularidade |
| Documentação | Instruções e estado real atualizados; recursos planejados, implementados e validados permanecem distintos |

Para alteração apenas documental, conferir links, identificadores, coerência, escopo do diff e ausência de informações restritas. Não é necessário afirmar que testes de aplicação foram executados se isso não aconteceu.

Para código da fundação, os comandos já documentados no Windows são, a partir da raiz e com ambiente preparado manualmente:

```powershell
.\.venv\Scripts\python.exe -m pytest -q
.\.venv\Scripts\python.exe -m pytest -q -W error --tb=short
```

No Linux/macOS, usar `.venv/bin/python` nos mesmos comandos, conforme o README. Os resultados históricos da Issue #32 são referência; alterações futuras precisam das verificações pertinentes à nova versão. Test client, revisão estática e testes simulados não substituem navegador real, banco real ou revisão ambiental quando essas validações forem necessárias. Identificar explicitamente as verificações não executadas.

## Organização das Issues

Antes de abrir uma Issue, procurar uma equivalente. Usar o [template de tarefa](.github/ISSUE_TEMPLATE/task.md) ou o [template de problema](.github/ISSUE_TEMPLATE/bug_report.md), com título objetivo e conteúdo adequado a um repositório público.

Manter objetivo, escopo incluído/excluído, critérios verificáveis, prioridade com justificativa, dependências, impedimentos e evidências esperadas. Referenciar RF/RNF/CA/DEC existentes quando pertinente, sem alterar seus estados de aprovação implicitamente. Atribuir responsável de forma acordada e usar os assignees do GitHub quando aplicável; o template não designa pessoas automaticamente.

### Prioridades preservadas

| Prioridade | Significado |
| --- | --- |
| P0 | Essencial |
| P1 | Importante |
| P2 | Complementar |

Preservar as prioridades existentes e distinguir uma proposta nova de uma decisão aprovada. Por exemplo, checklist mantém P2; detecção de interseções mantém P0 e cálculo quantitativo complementar P2. As divergências documentadas na Issue #2 continuam para revisão da equipe. Uma label futura deve refletir a prioridade acordada, sem alterar silenciosamente o conteúdo da Issue.

### Estados de acompanhamento propostos

| Estado | Uso e transição |
| --- | --- |
| A fazer | Escopo registrado; antes de iniciar, conferir dependências e critérios |
| Em andamento | Trabalho iniciado e responsável definido de forma acordada |
| Em revisão | Entrega revisável disponível, com PR ou documentação e evidências |
| Bloqueada | Impedimento explicitado, com dependência, decisão necessária e condição de retomada |
| Concluída | Critérios necessários atendidos, verificados e aceitos; integração confirmada quando aplicável |

Esses estados de acompanhamento são uma proposta de organização. A Issue pode continuar aberta enquanto está em andamento, revisão ou bloqueada. Mudança de estado/label não fecha uma Issue por si só; o encerramento é uma ação explícita ou efeito de um vínculo de fechamento válido. Uma entrega parcial com PR integrado mantém a Issue aberta, registrando o que falta e retornando ao estado apropriado.

### Labels propostas para aplicação manual futura

| Grupo | Nomes sugeridos |
| --- | --- |
| Área | `area/gestao`, `area/frontend`, `area/backend`, `area/dados`, `area/geoprocessamento`, `area/offline`, `area/ambiental`, `area/testes`, `area/documentacao` |
| Prioridade | `prioridade/P0`, `prioridade/P1`, `prioridade/P2` |
| Estado | `estado/a-fazer`, `estado/em-andamento`, `estado/em-revisao`, `estado/bloqueada`, `estado/concluida` |

Proposta: permitir mais de uma área quando necessário, uma prioridade e um estado de acompanhamento por vez. Se aprovadas, atualizar as labels manualmente para evitar estados contraditórios. Avaliar reutilizar labels genéricas já existentes, como `bug`, `documentation` e `accessibility`, sem criar categorias duplicadas sem necessidade.

As labels acima não foram criadas. Até sua aprovação e configuração, registrar área, prioridade e estado no corpo da Issue. Os templates mantêm labels e assignees vazios, sem impor escolhas automáticas. Não é necessário criar GitHub Project ou milestone para seguir esse processo; sua adoção continua opcional e pendente de decisão.

## Uso responsável de IA

Codex e outros assistentes podem apoiar análise, implementação, documentação e revisão. O desenvolvedor continua responsável pelo conteúdo incorporado, pelos testes e pelas operações de versionamento.

- Informar objetivo, restrições, arquivos permitidos e decisões pendentes; solicitar inspeção do estado existente antes de alterar o projeto.
- Revisar código e documentação gerados, conferindo contratos, escopo, referências e origem de trechos de terceiros. Verificar permissões e licenciamento antes de incorporá-los; a licença do projeto continua pendente de decisão da equipe.
- Não fornecer credenciais, tokens, dados restritos, informações pessoais desnecessárias ou acordos privados. Usar exemplos sintéticos identificados ou dados com uso autorizado.
- Aceitar alegações de validação somente com evidência de execução. Diferenciar teste automatizado, simulação, revisão visual e validação ambiental; registrar o que ficou pendente.
- Submeter resultados e interpretações ambientais à revisão especializada; a IA não aprova conteúdo ambiental nem decisões coletivas.
- Preservar preparação de ambiente/branch e ações complementares manuais. Commit, push, abertura de PR, merge, fechamento de Issue e mudanças de configuração não devem ser executados automaticamente pelo assistente neste fluxo.

## Segurança em um repositório público

Revisar também screenshots, anexos, relatos de erro e descrições de PR/Issue. Remover dados pessoais, caminhos privados desnecessários, credenciais, documentos restritos e informações reais de imóveis não autorizadas. Não publicar arquivos `.env`, dumps de bancos ou logs integrais sem verificar seu conteúdo.

Se houver suspeita de segredo exposto ou vulnerabilidade, comunicar pelo canal privado acordado com a equipe responsável antes de publicar detalhes sensíveis. Um canal específico ainda precisa ser definido; não presumir um endereço ou contato inexistente. A ausência de licença definida não autoriza reutilização irrestrita do projeto ou de conteúdo de terceiros.

## Configurações manuais e decisões pendentes

| Item | Situação e encaminhamento |
| --- | --- |
| Aprovação do guia | Fluxo documentado conforme a Issue #3; revisar coletivamente a versão antes de tratá-la como acordo de toda a equipe |
| Revisão e método de merge | Definir quantidade mínima de revisores, tratamento de indisponibilidade e método de merge; não há decisão coletiva presumida |
| Proteção de main | Proposta: exigir PR e revisão independente, tratar conversas pendentes e restringir mudanças diretas, conforme opções disponíveis. Aprovar e configurar manualmente por pessoa autorizada; esta tarefa não configura proteção |
| Verificações obrigatórias | Definir somente verificações realmente disponíveis. Não há workflow local de CI preparado por esta tarefa; testes locais não são status checks obrigatórios no GitHub |
| Labels e acompanhamento | Aprovar a taxonomia/estados e aplicar manualmente, avaliando as labels já existentes. Project e milestones são opcionais, sem criação nesta tarefa |
| Branches antigas ou reutilizadas | Conferir necessidade, trabalho de colaboradores e condições de encerramento; preservar `estrutura_base` e demais nomes existentes durante esta tarefa |
| Comunicação de segurança | Definir canal privado apropriado sem publicar dados internos da equipe |
| Templates | Arquivos preparados localmente; revisar, integrar manualmente em `main` e conferir a apresentação nos formulários do GitHub. Não se declara essa apresentação validada nesta tarefa |

Os templates são modelos de preenchimento, sem imposição automática dos checklists. Sua disponibilidade no GitHub depende da integração e deve ser conferida manualmente, conforme a [documentação de templates](https://docs.github.com/en/communities/using-templates-to-encourage-useful-issues-and-pull-requests/configuring-issue-templates-for-your-repository). Requisitos, escopo e decisões da Issue #2 permanecem nos documentos próprios e não são modificados por este guia.
