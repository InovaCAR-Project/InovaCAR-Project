# Issue #32 — Validação do ambiente e da fundação Flask/PWA

Data: 14/12/2026. Ambiente: Windows, branch `estrutura_base`, sem alterações locais no início da tarefa. A validação não incluiu instalações, troca de branch, staging, commit, operações remotas, PR ou encerramento de Issue.

## Ambiente verificado

O interpretador utilizado foi `.venv/Scripts/python.exe`, na raiz do repositório. `sys.prefix != sys.base_prefix` confirmou o ambiente virtual preparado manualmente. Não foi criado outro ambiente nem modificada a instalação do Python.

| Componente | Versão observada |
| --- | --- |
| Python | 3.12.0 |
| Flask | 3.1.3 |
| Werkzeug | 3.1.9 |
| python-dotenv | 1.2.2 |
| pytest | 9.0.3 |
| Jinja2 | 3.1.6 |
| click | 8.5.1 |
| itsdangerous | 2.2.0 |
| blinker | 1.9.0 |
| MarkupSafe | 3.0.4 |
| Chrome headless | 158.0.8127.109 |
| Node.js, somente para automação local opcional | 24.18.0 |

`python -m pip check`, executado com o interpretador do `.venv`, retornou `No broken requirements found.`. A versão de Flask foi fixada somente depois de passar nos testes existentes e nos testes reais do servidor. Os demais requisitos diretos já correspondiam às versões instaladas. Não foi adicionado lockfile de dependências transitivas nem feita auditoria de vulnerabilidades; esta verificação é de compatibilidade funcional local.

## Testes automatizados

Comando executado a partir da raiz:

```powershell
.\.venv\Scripts\python.exe -m pytest -q
```

Resultado inicial: **62 aprovados, 0 reprovados e 0 ignorados**. Os 37 testes anteriormente pulados passaram a ser executados porque Flask está disponível no ambiente virtual.

A investigação adicional de avisos utilizou `.\.venv\Scripts\python.exe -m pytest -q -W error --tb=short`. Essa execução apontou 52 aprovados e 10 falhas por `ResourceWarning`/`PytestUnraisableExceptionWarning`: respostas de arquivos recebidas pelo test client não eram fechadas nos testes da página inicial, dos recursos públicos e da independência do diretório de trabalho. As respostas usam arquivos abertos por `send_from_directory`; o teste deve fechar a resposta após verificá-la, como o servidor WSGI faz no atendimento real.

A correção em `tests/backend/test_app.py` utiliza `with ... as response` nesses casos. Todas as asserções foram preservadas, sem filtros para ocultar os avisos e sem alterações no código de entrega dos arquivos. A suíte foi repetida nos modos normal e estrito:

| Execução final | Aprovados | Reprovados | Ignorados |
| --- | --- | --- | --- |
| `python -m pytest -q` | 62 | 0 | 0 |
| `python -m pytest -q -W error --tb=short` | 62 | 0 | 0 |

As verificações incluem factory, configuração sem `.env` obrigatório, interpretação de booleanos, independência do diretório de trabalho, saúde sem banco, respostas HTTP/JSON, erros 400/404/405/500, ausência de detalhes internos na resposta, recursos públicos, manifesto, integridade dos ícones e bloqueio de arquivos internos.

## Servidor e HTTP real

Foram iniciados e encerrados processos de desenvolvimento reais com o Python do `.venv`, sem banco, usando porta local temporária nos três modos abaixo:

| Diretório de trabalho | Entrada verificada |
| --- | --- |
| Raiz do repositório | `python -m backend.run` |
| Raiz do repositório | `python backend/run.py` |
| Diretório `backend` | `python run.py` |

Em cada modo foram confirmados:

- `GET /api/v1/health`: HTTP 200, exatamente `status: ok`, `service: car-facil-api` e `version: 0.1.0`, com `Cache-Control: no-store`.
- Nove recursos públicos: `/`, `/offline.html`, `/manifest.webmanifest`, `/service-worker.js`, CSS, JavaScript, SVG e os dois PNGs. Todos retornaram HTTP 200, conteúdo não vazio e MIME compatível. Manifesto: `application/manifest+json`; worker: `text/javascript` e `Cache-Control: no-cache`.
- Nove tentativas de acesso a arquivos internos: `.env`, `.env.example`, `.git/config`, README, entrada Python, configuração Python, SQL, travessia de diretório e `.gitkeep` do diretório vendor. Todas retornaram 404.
- `/api/v1/not-found`: 404 com erro JSON.

Os testes de navegador utilizaram outro processo real em `http://127.0.0.1:5000/`, com debug desabilitado e banco desconectado. A parada e a reinicialização desse processo foram deliberadas para verificar falha e recuperação. O aviso do Werkzeug sobre servidor de desenvolvimento foi esperado; publicação em produção não faz parte desta Issue.

## Navegador e PWA

O Chrome foi executado sem interface visível, com perfil temporário novo, sem usar o perfil pessoal do desenvolvedor. A restrição inicial de acesso negado ao iniciar o navegador foi contornada por execução autorizada fora do ambiente restrito, mantendo o perfil isolado e a depuração local. Não foram instalados Playwright, Selenium ou outros pacotes.

| Verificação executada | Resultado |
| --- | --- |
| Interface consulta a API real | Estado disponível, versão 0.1.0 |
| Manifesto analisado pelo Chrome | Sem erros de análise |
| Worker registrado, ativado e controlando a página | Confirmado |
| Recursos do cache da aplicação | Exatamente os oito caminhos listados abaixo |
| Limpeza de versões antigas | Cache de teste `car-facil-shell-issue32-old` removido na ativação |
| Preservação de caches alheios | Cache de teste `issue32-other-cache` preservado |
| Servidor desligado, navegador ainda informa conexão | API corretamente indisponível |
| Recarregamento da raiz offline e com servidor desligado | Interface reaberta pelo Service Worker |
| Saída para página em branco e retorno à raiz offline | Interface reaberta pelo Service Worker |
| Navegação offline para caminho não armazenado | Página offline, entregue pelo Service Worker |
| Link de retorno da página offline | Retorno à raiz armazenada |
| Reinicialização do servidor e nova verificação | API voltou a indicar disponibilidade |
| HTTP 503, JSON inválido, contrato inválido e MIME incorreto | Falhas controladas exibidas como indisponibilidade |
| Requisição retida pela automação | Abortada pelo frontend em aproximadamente cinco segundos, botão liberado |
| Remoção da falha controlada e nova tentativa | API real disponível novamente |
| Cache após falhas e navegações offline | Oito recursos; nenhuma entrada da API ou do caminho desconhecido |
| Layout em 1280 × 900 e 390 × 844 | Capturas revisadas, sem rolagem horizontal identificada |
| Teclado | Primeiro Tab alcançou o atalho com foco visível; Enter levou ao conteúdo principal |
| Exceções JavaScript não tratadas nos cenários online e de falhas controladas | Nenhuma observada |
| Diagnóstico de instalabilidade do Chrome | Sem erros reportados; instalação pelo usuário não executada |

Recursos encontrados em `car-facil-shell-v0.1.0`:

```text
/
/offline.html
/assets/css/main.css
/assets/js/app.js
/manifest.webmanifest
/assets/icons/icon.svg
/assets/icons/icon-192.png
/assets/icons/icon-512.png
```

As falhas de resposta foram injetadas pelo protocolo de depuração do navegador apenas na solicitação local de saúde. Não foram criados endpoints de teste no servidor nem alterado o código da aplicação. A indisponibilidade de rede também foi exercitada com o processo Flask efetivamente desligado. As falhas e os cenários offline não foram simulados apenas por alterações visuais dos indicadores.

Uma tentativa inicial do roteiro offline teve um falso timeout porque o pipeline do PowerShell alterou os caracteres acentuados usados na comparação do título. Após corrigir a codificação do roteiro temporário para UTF-8, a reabertura e o fallback passaram. Não foi identificada falha da aplicação nesse episódio.

## Alterações e decisões

- `backend/requirements.txt`: fixa Flask 3.1.3, versão instalada e funcionalmente verificada.
- `tests/backend/test_app.py`: fecha explicitamente respostas de arquivos, corrigindo avisos reais de recursos abertos, com as mesmas asserções.
- `README.md`: substitui pendências antigas por resultados atuais, preservando o contexto, os limites e o caráter planejado das funcionalidades do CAR.
- `docs/architecture.md`: registra as evidências de execução e os limites da validação sem alterar a arquitetura.
- Este relatório: reúne ambiente, verificações, matriz de aceite e instruções manuais.

Não foram identificados defeitos que justificassem mudanças no backend, frontend, manifesto ou Service Worker. Nenhum teste foi enfraquecido e nenhum recurso de outra Issue foi implementado. A versão do cache permaneceu a mesma porque os recursos da interface não foram alterados. O `.gitignore` foi preservado.

## Critérios de aceite e limites

| Critério | Evidência e situação |
| --- | --- |
| Flask instalado e versão definida | 3.1.3 no `.venv` e em requirements; verificado |
| Aplicação executável pelo ambiente virtual | Três modos iniciados como processos reais; verificado |
| Saúde funcional | Test client e HTTP real; verificado |
| Testes executados e documentados | 62 aprovados, 0 falhas, 0 ignorados |
| Recursos essenciais entregues | HTTP real e cache do Chrome; verificado |
| Ausência de regressões identificadas na fundação | Nenhuma nas verificações executadas; não é prova de ausência de todos os defeitos |
| Online e offline | Exercitados no Chrome headless/Windows com servidor real e desligado |
| Documentação coerente | Atualizada para os resultados e limites desta execução |

Os critérios foram verificados no recorte Windows/Python 3.12/Chrome headless descrito. Isso não comprova instalação pelo usuário, compatibilidade universal ou conformidade de acessibilidade. A Issue não foi encerrada e sua revisão/aceite permanecem a cargo do desenvolvedor.

Permanecem pendentes a instalação/desinstalação da PWA pelo usuário, testes com leitor de tela, Edge/Firefox/Safari, dispositivos físicos, Linux/macOS, auditoria de segurança e preparação para produção. Não houve integração com PostgreSQL/PostGIS, mapas ou armazenamento de dados de imóveis.

## Verificações manuais restantes

Na raiz do repositório, com o ambiente virtual já preparado, confirme os testes e inicie o servidor:

```powershell
.\.venv\Scripts\python.exe -m pip check
.\.venv\Scripts\python.exe -m pytest -q
.\.venv\Scripts\python.exe -m pytest -q -W error --tb=short
.\.venv\Scripts\python.exe -m backend.run
```

Em outro terminal, confirme a saúde:

```powershell
Invoke-RestMethod -Uri http://localhost:5000/api/v1/health
```

1. **Instalação da PWA:** abra `http://localhost:5000/` em um perfil de teste de Chrome ou Edge. Nas ferramentas do desenvolvedor, em Application/Aplicativo, confirme manifesto sem erros, worker ativo com escopo `/` e cache com os oito recursos. Use a opção de instalar o aplicativo disponibilizada pelo navegador. Registre navegador, versão, sistema e se a opção foi oferecida; ausência da opção deve ser investigada, sem presumir instalação bem-sucedida.
2. **Aplicativo instalado:** abra-o pelo atalho criado. Com o servidor em execução, confira a API disponível. Pare o Flask com `Ctrl+C`, desconecte a rede e feche/reabra o aplicativo. Confira a interface offline e a API indisponível. Reconecte, reinicie o servidor com o mesmo comando e use o botão de verificação. Verifique a recuperação. Desinstale apenas esse aplicativo de teste pelo navegador/sistema.
3. **Repetição do fallback:** no navegador, após preparar o cache, pare o servidor e ative Network/Rede → Offline nas ferramentas. Reabra a raiz e depois `http://localhost:5000/verificacao-offline`. Confira a página offline e seu link de retorno. Desative Offline ao terminar. Mantenha sempre a mesma origem; trocar `localhost` por `127.0.0.1` utiliza outro registro/cache.
4. **Teclado e leitor de tela:** percorra a página com Tab/Shift+Tab e acione o atalho com Enter. Confirme foco visível e ordem lógica até o botão de verificação. Com o leitor de tela escolhido e identificado no registro de teste, verifique títulos, rótulos e anúncios dos estados de conexão/API ao parar e reiniciar o servidor. Não conclua conformidade eMAG/WCAG a partir desse roteiro parcial.
5. **Outros navegadores e dispositivos:** repita os passos online/offline e o teclado onde aplicável, registrando produto, versão e sistema. Em dispositivo físico, Service Workers exigem HTTPS: um endereço HTTP da rede local não recebe automaticamente a exceção de segurança de `localhost`. A exposição na rede e um ambiente HTTPS não foram configurados nesta Issue.
6. **Linux/macOS:** prepare o ambiente manualmente conforme o README. Execute `.venv/bin/python -m pip check`, `.venv/bin/python -m pytest -q` e `.venv/bin/python -m backend.run`, repetindo o roteiro no navegador. Registre resultados reais antes de declarar suporte validado nesses sistemas.

Em perfis pessoais, não limpe indiscriminadamente registros ou caches de outros aplicativos. As verificações automatizadas utilizaram um perfil temporário dedicado justamente para isolar esses efeitos.
