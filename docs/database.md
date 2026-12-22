# Banco de dados PostgreSQL/PostGIS

## Modelo inicial da Issue #23

`public.imoveis` guarda um cadastro por par `(tipo_identificador, identificador)`. O tipo `sintetico` identifica registros demonstrativos e `car` reserva o espaço de códigos da base oficial autorizada. A mesma sequência de caracteres pode existir nos dois tipos. O identificador é texto, comparado de forma exata, com distinção de maiúsculas e sem espaços nas extremidades. O prefixo `SINTETICO-` é uma convenção da amostra. Sua classificação vem do campo `properties.sintetico` e o formato oficial depende de DEC-003.

A chave primária composta garante a unicidade e cria o índice B-tree para buscas pelo par. Esse par já identifica cada linha. Os metadados pertencem ao cadastro armazenado e ficam na mesma tabela. Novas versões da amostra ocupam o mesmo espaço de identificadores. O modelo armazena um estado por cadastro, e a política de atualização e histórico fica para quando houver requisitos e fontes aprovados.

| Campo | Significado |
| --- | --- |
| `origem` | Identificação da fonte conforme fornecida. Na #25, vem de `properties.origem`. |
| `versao_amostra` | Versão textual fornecida com a amostra. Na #25, vem de `properties.versao_amostra`. |
| `data_referencia` | Data a que o dado da fonte se refere. |
| `data_atualizacao` | Data de atualização informada pela fonte. |
| `obtido_em` | Instante conhecido de obtenção do dado, registrado com `timestamptz`. |
| `geometria` | Limites do imóvel ou `NULL` quando indisponíveis. |

Metadados desconhecidos permanecem `NULL`. A #25 fornece origem e versão `1.0`, com as datas de referência e atualização ausentes. `obtido_em` só é preenchido quando a obtenção tiver sido efetivamente registrada. Consultas posteriores preservam essas datas.

`geometry(MultiPolygon, 4326)` aceita limites 2D com uma ou mais partes. O SRID EPSG:4326 é a referência inicial de armazenamento para o GeoJSON da #25, cujas coordenadas são longitude e latitude em graus decimais. O índice GiST sobre `geometria` prepara a tabela para consultas espaciais. O tipo da coluna impõe dimensão, tipo e SRID na gravação. A avaliação de geometrias vazias ou inválidas e a política de tratamento pertencem à #26 e à DEC-004.

O importador sintético da #24 usa PostGIS 3.x para interpretar somente `feature.geometry` por `ST_GeomFromGeoJSON` e usa `ST_Multi` para envolver cada `Polygon` em um `MultiPolygon`, preservando as coordenadas. Verificar a referência de origem antes de carregar outras bases. Quando a origem for conhecida e a transformação estiver aprovada, usar `ST_Transform` para converter coordenadas. [ST_GeomFromGeoJSON](https://postgis.net/docs/ST_GeomFromGeoJSON.html), [ST_Multi](https://postgis.net/docs/ST_Multi.html), [ST_Transform](https://postgis.net/docs/ST_Transform.html).

| Decisão pendente | Impacto nas próximas entregas |
| --- | --- |
| DEC-001 | Aprovar fontes, acesso, campos e condições de uso antes de a #24 carregar dados reais. |
| DEC-002 | Definir abrangência e cobertura antes de a #19 informar que um cadastro está fora do recorte. |
| DEC-003 | Aprovar formato, normalização, campos e semântica de ausência. A #19 deve buscar pelo par parametrizado e distinguir indisponibilidade do banco de identificador ausente. |
| DEC-004 | Aprovar referências para análise, validação, normalização, precisão, tolerâncias, contato de borda e método de cálculo de área. EPSG:4326 aqui é uma escolha de armazenamento para a base inicial. |

A primeira entrega da #24 cobre a importação sintética. A consulta fica na #19, a entrega de GeoJSON na #20 e a análise espacial na #27. As decisões da equipe constam no [escopo do MVP](mvp-scope.md#decisões-pendentes-e-propostas-para-revisão).

## Aplicação local da migração

Use um PostgreSQL local com PostGIS instalado no servidor, os clientes `createdb` e `psql` disponíveis no terminal e um papel local com permissão para criar o banco, habilitar a extensão e criar objetos no schema `public`. Os comandos assumem a porta padrão e o papel local `postgres`. A partir da raiz do repositório, no PowerShell:

```powershell
createdb -h localhost -U postgres -W -T template0 car_facil_dev
if ($LASTEXITCODE -ne 0) { throw 'Falha ao criar car_facil_dev' }

psql -X -h localhost -U postgres -W -d car_facil_dev -v ON_ERROR_STOP=1 --single-transaction `
  -f database/init/001_enable_postgis.sql -f database/migrations/001_create_imoveis.sql
if ($LASTEXITCODE -ne 0) { throw 'Falha ao aplicar a migração' }

psql -X -h localhost -U postgres -W -d car_facil_dev -v ON_ERROR_STOP=1 `
  -c 'SELECT PostGIS_Version();' -c '\d+ public.imoveis'
```

`psql` pede a senha no terminal, interrompe a execução no primeiro erro e reverte a transação que reúne os dois arquivos. Em caso de falha, confira o arquivo e a linha indicados, além do código de saída. Extensão indisponível indica que é preciso conferir a instalação do PostGIS no servidor. Erro de permissão indica que é preciso conferir o papel usado. Se `public.imoveis` já existir, confira o banco de destino e a estrutura existente antes de reaplicar. A migração `001` é aplicada uma vez por banco. [Manual do psql](https://www.postgresql.org/docs/17/app-psql.html).

## Conexão Flask

Preencha `DATABASE_URL` no `.env` local da raiz ou no ambiente do processo, que tem precedência. Use o formato `postgresql://USUARIO@localhost:5432/car_facil_dev`, com autenticação local configurada ou credenciais mantidas no ambiente ou arquivo local ignorado. Evite colocar a URL com senha em comandos ou mensagens.

`backend.app.database.get_db()` requer um contexto Flask. Abre na primeira chamada, com timeout de conexão de cinco segundos, e reutiliza a conexão no contexto atual. A aplicação fecha a conexão ao sair do contexto, inclusive em caso de erro. Use consultas parametrizadas e delimite transações de escrita explicitamente. Fechar o contexto descarta transações pendentes. Falhas de abertura geram `DatabaseConnectionError` com mensagem genérica. A factory e `GET /api/v1/health` funcionam com a URL vazia e com o banco indisponível. [Contexto de aplicação Flask](https://flask.palletsprojects.com/en/stable/appcontext/).

O projeto usa `psycopg[binary]` para executar SQL parametrizado no PostgreSQL. O pacote oferece wheel para CPython 3.12 em Windows x64 e inclui a biblioteca cliente `libpq`, dispensando compilação e instalação separada da biblioteca. [Instalação do Psycopg](https://www.psycopg.org/psycopg3/docs/basic/install.html), [wheel 3.3.3](https://pypi.org/project/psycopg-binary/3.3.3/).

## Importação da base sintética (#24)

Com as dependências do backend instaladas, a migração aplicada e `DATABASE_URL` apontando para o banco local, execute a partir da raiz. Use o Python do ambiente virtual do projeto.

```text
python -m scripts.importar_imoveis
python -m scripts.importar_imoveis caminho/outra-amostra.geojson
```

O primeiro comando lê [`data/samples/imoveis-demonstrativos.geojson`](../data/samples/imoveis-demonstrativos.geojson). Um arquivo alternativo deve conter uma `FeatureCollection` em UTF-8 com uma lista `features`. Cada `Feature` deve ter os campos abaixo.

| Campo | Formato esperado |
| --- | --- |
| `id` | Texto não vazio, único no arquivo e sem espaços nas extremidades. O prefixo `SINTETICO-` segue a convenção da #25. |
| `properties.sintetico` | Booleano `true`. |
| `properties.origem` e `properties.versao_amostra` | Textos não vazios, preservados como fornecidos. |
| `geometry` | `Polygon` ou `MultiPolygon` com anéis fechados e posições 2D de longitude e latitude em EPSG:4326, sem membro `crs`. O PostGIS rejeita geometrias vazias ou inválidas. |

Todos os registros são validados antes da primeira gravação. A carga inteira usa uma única transação e grava a chave `('sintetico', feature.id)`, a origem, a versão e a geometria em `MultiPolygon` 2D. `data_referencia`, `data_atualizacao` e `obtido_em` ficam `NULL` nesta carga.

Ao reencontrar a mesma chave, o importador compara a origem, a versão, as datas e a representação binária da geometria armazenada, incluindo a ordem das coordenadas. Se o conteúdo for idêntico, conta como inalterado. Qualquer divergência causa erro e reverte o lote inteiro, preservando os dados anteriores. Os totais de inseridos e inalterados aparecem após o commit. Em caso de falha, o comando retorna código diferente de zero e identifica o registro, quando aplicável, pela posição em `features` a partir de 1.

Fontes reais dependem da #5 e de DEC-001/DEC-002. A política geral de tratamento geométrico fica na #26.

### Validação do importador em PostGIS descartável

Com as dependências de desenvolvimento instaladas, crie um banco local vazio para esta validação no PowerShell. O teste executa o CLI e grava a amostra no banco descartável. Use um banco vazio a cada rodada. Configure a autenticação local do cliente PostgreSQL para que o Python possa acessar o banco com a URL sem senha abaixo.

```powershell
createdb -h localhost -U postgres -W -T template0 car_facil_issue24_test
if ($LASTEXITCODE -ne 0) { throw 'Falha ao criar o banco descartável' }

psql -X -h localhost -U postgres -W -d car_facil_issue24_test -v ON_ERROR_STOP=1 --single-transaction `
  -f database/init/001_enable_postgis.sql -f database/migrations/001_create_imoveis.sql
if ($LASTEXITCODE -ne 0) { throw 'Falha ao aplicar a migração no banco descartável' }

$env:TEST_DATABASE_URL = 'postgresql://postgres@localhost:5432/car_facil_issue24_test'
python -m pytest -q -W error --tb=short
```

O teste de integração roda o comando padrão duas vezes e espera `3` inseridos e `0` inalterados, depois `0` inseridos e `3` inalterados. Confere os IDs `SINTETICO-001` a `SINTETICO-003`, origem, versão, as coordenadas e as três datas nulas. Com um arquivo alternativo, verifica que um conflito no segundo registro reverte a inserção do primeiro sem modificar as linhas da amostra. Também verifica a rejeição de uma geometria inválida. A suíte local cobre arquivo inválido e ID duplicado sem abrir conexão.

## Validação com banco descartável

Na raiz, com as dependências de desenvolvimento instaladas, confirme a saúde sem URL configurada e rode os testes locais:

```powershell
.\.venv\Scripts\python.exe -m pytest -q -W error --tb=short
```

Crie um banco vazio separado e aplique o mesmo par de arquivos:

```powershell
createdb -h localhost -U postgres -W -T template0 car_facil_issue23_test
if ($LASTEXITCODE -ne 0) { throw 'Falha ao criar o banco descartável' }

psql -X -h localhost -U postgres -W -d car_facil_issue23_test -v ON_ERROR_STOP=1 --single-transaction `
  -f database/init/001_enable_postgis.sql -f database/migrations/001_create_imoveis.sql
if ($LASTEXITCODE -ne 0) { throw 'Falha ao aplicar a migração no banco descartável' }
```

Configure `DATABASE_URL` para `car_facil_issue23_test` no `.env` local ou no ambiente do terminal. Execute o trecho abaixo no PowerShell. O teste usa a configuração normal do Flask, só insere no banco de teste vazio e reverte as inserções ao final.

```powershell
@'
import json
from pathlib import Path

import psycopg

from backend.app import create_app
from backend.app.database import get_db

amostra = Path("data/samples/imoveis-demonstrativos.geojson")
features = json.loads(amostra.read_text(encoding="utf-8"))["features"]
app = create_app()

with app.app_context():
    db = get_db()
    assert get_db() is db
    with db.transaction(force_rollback=True):
        assert db.execute("SELECT current_database()").fetchone() == ("car_facil_issue23_test",)
        assert db.execute("SELECT count(*) FROM public.imoveis").fetchone() == (0,)

        for feature in features:
            props = feature["properties"]
            assert props["sintetico"]
            db.execute("""
                INSERT INTO public.imoveis
                    (tipo_identificador, identificador, origem, versao_amostra, geometria)
                VALUES ('sintetico', %s, %s, %s, ST_Multi(ST_GeomFromGeoJSON(%s::text)))
            """, (feature["id"], props["origem"], props["versao_amostra"],
                  json.dumps(feature["geometry"])))

        ids = db.execute("SELECT identificador FROM public.imoveis ORDER BY identificador")
        assert ids.fetchall() == [("SINTETICO-001",), ("SINTETICO-002",), ("SINTETICO-003",)]
        registro = db.execute("""
            SELECT origem, versao_amostra, data_referencia, data_atualizacao, obtido_em,
                   ST_SRID(geometria), ST_AsGeoJSON(geometria)::jsonb
            FROM public.imoveis WHERE tipo_identificador = %s AND identificador = %s
        """, ("sintetico", "SINTETICO-001")).fetchone()
        feature = next(item for item in features if item["id"] == "SINTETICO-001")
        assert registro == (feature["properties"]["origem"], "1.0", None, None, None, 4326,
                            {"type": "MultiPolygon", "coordinates": [feature["geometry"]["coordinates"]]})

        db.execute("""
            INSERT INTO public.imoveis (tipo_identificador, identificador)
            VALUES ('car', 'TESTE-ESCOPO'), ('sintetico', 'TESTE-ESCOPO')
        """)
        assert db.execute("""
            SELECT count(*) FROM public.imoveis
            WHERE identificador = 'TESTE-ESCOPO' AND geometria IS NULL
        """).fetchone() == (2,)

        erros_esperados = [
            ("""INSERT INTO public.imoveis (tipo_identificador, identificador)
                VALUES ('sintetico', 'SINTETICO-001')""", "23505"),
            ("""UPDATE public.imoveis SET geometria = ST_GeomFromText('POINT(0 0)', 4326)
                WHERE tipo_identificador = 'car' AND identificador = 'TESTE-ESCOPO'""", "22023"),
            ("""UPDATE public.imoveis SET geometria = ST_GeomFromText(
                    'MULTIPOLYGON(((0 0, 0 1, 1 1, 0 0)))', 3857)
                WHERE tipo_identificador = 'car' AND identificador = 'TESTE-ESCOPO'""", "22023"),
        ]
        for sql, sqlstate in erros_esperados:
            try:
                with db.transaction():
                    db.execute(sql)
            except psycopg.Error as erro:
                assert erro.sqlstate == sqlstate, erro.sqlstate
            else:
                raise AssertionError(f"Esperado SQLSTATE {sqlstate}")

    assert db.execute("SELECT count(*) FROM public.imoveis").fetchone() == (0,)

assert db.closed
print("PostGIS e conexao Flask validados. Dados de teste revertidos.")
'@ | .\.venv\Scripts\python.exe -
if ($LASTEXITCODE -ne 0) { throw 'Falha na validação do banco' }
```
