import json
import os
import subprocess
import sys
from unittest.mock import MagicMock, Mock

import pytest

psycopg = pytest.importorskip("psycopg", reason="Psycopg é necessário para testar o importador.")
pytest.importorskip("flask", reason="Flask é necessário para testar o importador.")

from scripts import importar_imoveis as cli


@pytest.fixture
def amostra():
    return json.loads(cli.AMOSTRA_PADRAO.read_text(encoding="utf-8"))


@pytest.fixture
def arquivo(tmp_path):
    def escrever(conteudo):
        caminho = tmp_path / "amostra.geojson"
        caminho.write_text(json.dumps(conteudo), encoding="utf-8")
        return caminho

    return escrever


def test_json_invalido_nao_abre_conexao(tmp_path, monkeypatch, capsys):
    caminho = tmp_path / "invalido.geojson"
    caminho.write_text('{"valor-privado":', encoding="utf-8")
    conectar = Mock()
    monkeypatch.setattr(cli, "get_db", conectar)

    assert cli.main([str(caminho)]) == 1
    captura = capsys.readouterr()
    assert not captura.out
    assert "JSON inválido na linha" in captura.err
    assert "valor-privado" not in captura.err
    conectar.assert_not_called()


def test_featurecollection_invalida(arquivo):
    with pytest.raises(cli.ErroImportacao, match="FeatureCollection"):
        cli.ler_amostra(arquivo({"type": "FeatureCollection", "features": {}}))


def test_id_duplicado_no_arquivo(amostra, arquivo, monkeypatch, capsys):
    amostra["features"][1]["id"] = amostra["features"][0]["id"]
    conectar = Mock()
    monkeypatch.setattr(cli, "get_db", conectar)

    assert cli.main([str(arquivo(amostra))]) == 1
    captura = capsys.readouterr()
    assert not captura.out
    assert "Registro 2 em features: feature.id duplicado" in captura.err
    assert "SINTETICO-001" not in captura.err
    conectar.assert_not_called()


@pytest.mark.parametrize(("campo", "valor", "erro"), [
    ("type", "FeatureCollection", "tipo Feature"),
    ("id", 1, "feature.id"),
    ("id", " SINTETICO-001", "espaços nas extremidades"),
    ("properties", {"sintetico": 1}, "booleano true"),
    ("properties", {"sintetico": True, "origem": " "}, "properties.origem"),
    ("properties", {"sintetico": True, "origem": "Amostra"}, "properties.versao_amostra"),
    ("geometry", {"type": "Point", "coordinates": [0, 0]}, "Polygon ou MultiPolygon"),
    ("geometry", {"type": "Polygon", "coordinates": [[[0, 0], [0, 1], [1, 0], [1, 1]]]}, "anel"),
    ("geometry", {"type": "Polygon", "coordinates": [[[0, 0, 0]] * 4]}, "latitude 2D"),
    ("geometry", {"type": "Polygon", "coordinates": [[[0, 100]] * 4]}, "latitude 2D"),
])
def test_feature_incompativel_informa_posicao(amostra, arquivo, campo, valor, erro):
    amostra["features"][1][campo] = valor
    with pytest.raises(cli.ErroImportacao, match=f"Registro 2 em features: .*{erro}"):
        cli.ler_amostra(arquivo(amostra))


@pytest.mark.parametrize("conflito", [False, True], ids=["identico", "conflitante"])
def test_chave_existente(app, amostra, arquivo, monkeypatch, capsys, conflito):
    amostra["features"] = amostra["features"][:1]
    props = amostra["features"][0]["properties"]
    existente = (props["origem"], "outra" if conflito else props["versao_amostra"],
                 None, None, None, b"geometria")
    db = Mock()
    transacao = db.transaction.return_value = MagicMock()
    db.execute.side_effect = [Mock(**{"fetchone.return_value": linha}) for linha in [
        (b"geometria",), None, existente,
    ]]
    monkeypatch.setattr(cli, "create_app", lambda: app)
    monkeypatch.setattr(cli, "get_db", lambda: db)

    assert cli.main([str(arquivo(amostra))]) == int(conflito)
    captura = capsys.readouterr()
    if conflito:
        assert "Registro 1 em features: conflito" in captura.err
        assert not captura.out
        assert transacao.__exit__.call_args.args[0] is cli.ErroImportacao
    else:
        assert "Inseridos: 0. Inalterados: 1." in captura.out
        assert not captura.err
        transacao.__exit__.assert_called_once_with(None, None, None)


def test_falha_no_commit_nao_anuncia_sucesso(app, monkeypatch, capsys):
    db = Mock()
    db.transaction.return_value = MagicMock()
    db.transaction.return_value.__exit__.side_effect = psycopg.OperationalError("detalhes privados")
    db.execute.return_value.fetchone.return_value = (b"geometria",)
    monkeypatch.setattr(cli, "create_app", lambda: app)
    monkeypatch.setattr(cli, "get_db", lambda: db)

    assert cli.main([]) == 1
    captura = capsys.readouterr()
    assert not captura.out
    assert "Transação da carga" in captura.err
    assert "detalhes privados" not in captura.err


def test_importacao_postgis(amostra, arquivo):
    url = os.environ.get("TEST_DATABASE_URL")
    if not url:
        pytest.skip("Configure TEST_DATABASE_URL para um banco descartável conforme docs/database.md.")

    ambiente = dict(os.environ, DATABASE_URL=url, APP_PORT="5000", APP_DEBUG="false", PYTHONIOENCODING="utf-8")

    def executar(*args):
        return subprocess.run(
            [sys.executable, "-m", "scripts.importar_imoveis", *map(str, args)],
            cwd=cli.PROJECT_ROOT, env=ambiente, capture_output=True, encoding="utf-8", timeout=30,
        )

    def consultar(db):
        return db.execute("""
            SELECT identificador, tipo_identificador, origem, versao_amostra,
                   data_referencia, data_atualizacao, obtido_em,
                   ST_SRID(geometria), ST_NDims(geometria), ST_AsGeoJSON(geometria, 17)::jsonb
            FROM public.imoveis ORDER BY identificador
        """).fetchall()

    try:
        db = psycopg.connect(url, connect_timeout=5, autocommit=True)
    except (psycopg.Error, ValueError):
        pytest.fail("Não foi possível conectar ao banco descartável em TEST_DATABASE_URL.", pytrace=False)

    with db:
        assert db.execute("SELECT current_database()").fetchone() == ("car_facil_issue24_test",)
        assert consultar(db) == [], "A validação requer uma tabela vazia."

        primeira = executar()
        assert primeira.returncode == 0, primeira.stderr
        assert "Inseridos: 3. Inalterados: 0." in primeira.stdout
        esperados = [
            (feature["id"], "sintetico", feature["properties"]["origem"],
             feature["properties"]["versao_amostra"], None, None, None, 4326, 2,
             {"type": "MultiPolygon", "coordinates": [feature["geometry"]["coordinates"]]})
            for feature in amostra["features"]
        ]
        assert [linha[0] for linha in esperados] == ["SINTETICO-001", "SINTETICO-002", "SINTETICO-003"]
        assert consultar(db) == esperados

        segunda = executar()
        assert segunda.returncode == 0, segunda.stderr
        assert "Inseridos: 0. Inalterados: 3." in segunda.stdout
        assert consultar(db) == esperados

        existente = amostra["features"][0]
        novo = {**existente, "id": "SINTETICO-004"}
        existente["properties"]["versao_amostra"] = "mudou"
        amostra["features"] = [novo, existente]
        conflito = executar(arquivo(amostra))
        assert conflito.returncode == 1
        assert "Registro 2 em features: conflito" in conflito.stderr
        assert not conflito.stdout
        assert consultar(db) == esperados

        novo["geometry"] = {"type": "Polygon", "coordinates": [[[0, 0], [1, 1], [1, 0], [0, 1], [0, 0]]]}
        amostra["features"] = [novo]
        invalido = executar(arquivo(amostra))
        assert invalido.returncode == 1
        assert "Registro 1 em features: geometria vazia ou inválida" in invalido.stderr
        assert not invalido.stdout
        assert consultar(db) == esperados
