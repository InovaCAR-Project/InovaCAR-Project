"""Importa um lote GeoJSON sintético no PostgreSQL/PostGIS local."""

import argparse
import json
import sys
from dataclasses import dataclass
from pathlib import Path

import psycopg

from backend.app import create_app
from backend.app.config import PROJECT_ROOT
from backend.app.database import DatabaseConnectionError, get_db


AMOSTRA_PADRAO = PROJECT_ROOT / "data/samples/imoveis-demonstrativos.geojson"


class ErroImportacao(ValueError):
    """Falha que pode ser exibida sem reproduzir a entrada ou dados do banco."""


@dataclass(frozen=True)
class Registro:
    identificador: str
    origem: str
    versao_amostra: str
    geometria: dict


def rejeitar_constante_json(_valor):
    raise ValueError("Constante fora do padrão JSON.")


def ler_amostra(caminho):
    try:
        with caminho.open(encoding="utf-8") as arquivo:
            colecao = json.load(arquivo, parse_constant=rejeitar_constante_json)
    except OSError:
        raise ErroImportacao("Não foi possível ler o arquivo. Confira o caminho e a permissão.") from None
    except json.JSONDecodeError as erro:
        raise ErroImportacao(f"JSON inválido na linha {erro.lineno}, coluna {erro.colno}.") from None
    except (ValueError, RecursionError):
        raise ErroImportacao("O arquivo deve conter JSON válido em UTF-8.") from None

    if (not isinstance(colecao, dict) or colecao.get("type") != "FeatureCollection"
            or not isinstance(colecao.get("features"), list)):
        raise ErroImportacao("O GeoJSON deve ser uma FeatureCollection com uma lista features.")
    if "crs" in colecao:
        raise ErroImportacao("Use GeoJSON em EPSG:4326, sem declaração crs.")

    registros = []
    ids = set()
    for numero, feature in enumerate(colecao["features"], start=1):
        try:
            registro = ler_feature(feature)
            if registro.identificador in ids:
                raise ErroImportacao("feature.id duplicado no arquivo.")
        except ErroImportacao as erro:
            raise ErroImportacao(f"Registro {numero} em features: {erro}") from None
        ids.add(registro.identificador)
        registros.append(registro)
    return registros


def texto_obrigatorio(valor, campo):
    if not isinstance(valor, str) or not valor.strip() or "\x00" in valor:
        raise ErroImportacao(f"{campo} deve conter texto não vazio, sem caractere nulo.")
    try:
        valor.encode("utf-8")
    except UnicodeEncodeError:
        raise ErroImportacao(f"{campo} contém caracteres Unicode inválidos.") from None
    return valor


def ler_feature(feature):
    if not isinstance(feature, dict) or feature.get("type") != "Feature":
        raise ErroImportacao("Esperado um objeto do tipo Feature.")
    identificador = texto_obrigatorio(feature.get("id"), "feature.id")
    if identificador != identificador.strip():
        raise ErroImportacao("feature.id deve estar sem espaços nas extremidades.")
    propriedades = feature.get("properties")
    if not isinstance(propriedades, dict) or propriedades.get("sintetico") is not True:
        raise ErroImportacao("properties.sintetico deve ser o booleano true.")
    origem = texto_obrigatorio(propriedades.get("origem"), "properties.origem")
    versao = texto_obrigatorio(propriedades.get("versao_amostra"), "properties.versao_amostra")

    geometria = feature.get("geometry")
    if not isinstance(geometria, dict) or geometria.get("type") not in ("Polygon", "MultiPolygon"):
        raise ErroImportacao("geometry deve ser Polygon ou MultiPolygon.")
    if "crs" in feature or "crs" in geometria:
        raise ErroImportacao("Use GeoJSON em EPSG:4326, sem declaração crs.")

    tipo, coordenadas = geometria["type"], geometria.get("coordinates")
    poligonos = [coordenadas] if tipo == "Polygon" else coordenadas
    if not isinstance(poligonos, list) or not poligonos:
        raise ErroImportacao("geometry.coordinates deve conter ao menos um polígono.")
    for poligono in poligonos:
        if not isinstance(poligono, list) or not poligono:
            raise ErroImportacao("Cada polígono deve conter ao menos um anel.")
        for anel in poligono:
            if not isinstance(anel, list) or len(anel) < 4 or anel[0] != anel[-1]:
                raise ErroImportacao("Cada anel deve ser fechado e ter ao menos quatro posições.")
            for posicao in anel:
                if (not isinstance(posicao, list) or len(posicao) != 2
                        or any(type(valor) not in (int, float) for valor in posicao)
                        or not (-180 <= posicao[0] <= 180 and -90 <= posicao[1] <= 90)):
                    raise ErroImportacao("Cada posição deve ter longitude e latitude 2D em EPSG:4326.")

    return Registro(identificador, origem, versao, {"type": tipo, "coordinates": coordenadas})


def preparar_geometria(db, geometria, numero):
    linha = db.execute("""
        SELECT ST_AsEWKB(geometria)
        FROM (
            SELECT ST_Multi(ST_GeomFromGeoJSON(%s::text))::geometry(MultiPolygon, 4326) AS geometria
        ) AS amostra
        WHERE NOT ST_IsEmpty(geometria) AND ST_IsValid(geometria, 0)
    """, (json.dumps(geometria),)).fetchone()
    if linha is None:
        raise ErroImportacao(f"Registro {numero} em features: geometria vazia ou inválida no PostGIS.")
    return linha[0]


def inserir_registro(db, registro, geometria, numero):
    inserido = db.execute("""
        INSERT INTO public.imoveis (
            tipo_identificador, identificador, origem, versao_amostra,
            data_referencia, data_atualizacao, obtido_em, geometria
        ) VALUES ('sintetico', %s, %s, %s, NULL, NULL, NULL, ST_GeomFromEWKB(%s))
        ON CONFLICT (tipo_identificador, identificador) DO NOTHING
        RETURNING identificador
    """, (registro.identificador, registro.origem, registro.versao_amostra, geometria)).fetchone()
    if inserido is not None:
        return True

    # Uma nova consulta vê a linha mesmo se outra transação a inseriu durante o INSERT.
    existente = db.execute("""
        SELECT origem, versao_amostra, data_referencia, data_atualizacao,
               obtido_em, ST_AsEWKB(geometria)
        FROM public.imoveis
        WHERE tipo_identificador = 'sintetico' AND identificador = %s
        FOR SHARE
    """, (registro.identificador,)).fetchone()
    if existente is None:
        raise ErroImportacao(f"Registro {numero} em features: a chave mudou durante a carga. Tente novamente.")
    if existente != (registro.origem, registro.versao_amostra, None, None, None, geometria):
        raise ErroImportacao(f"Registro {numero} em features: conflito com a chave já gravada em public.imoveis.")
    return False


def importar(registros):
    inseridos = 0
    numero = None
    try:
        app = create_app()
    except ValueError:
        raise ErroImportacao("Configuração local inválida. Confira APP_PORT e APP_DEBUG.") from None
    try:
        with app.app_context():
            db = get_db()
            with db.transaction():
                geometrias = []
                for numero, registro in enumerate(registros, start=1):
                    geometrias.append(preparar_geometria(db, registro.geometria, numero))
                for numero, (registro, geometria) in enumerate(zip(registros, geometrias), start=1):
                    inseridos += inserir_registro(db, registro, geometria, numero)
                numero = None
    except psycopg.Error as erro:
        etapa = f"Registro {numero} em features" if numero is not None else "Transação da carga"
        if isinstance(erro, (psycopg.errors.DeadlockDetected, psycopg.errors.SerializationFailure)):
            raise ErroImportacao(f"{etapa}: concorrência no banco. Tente novamente.") from None
        raise ErroImportacao(
            f"{etapa}: falha no PostgreSQL. Confira a conexão, o PostGIS, a migração e as permissões."
        ) from None
    return inseridos, len(registros) - inseridos


def main(argv=None):
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("arquivo", nargs="?", type=Path, default=AMOSTRA_PADRAO,
                        help="GeoJSON sintético (padrão: data/samples/imoveis-demonstrativos.geojson)")
    args = parser.parse_args(argv)
    try:
        inseridos, inalterados = importar(ler_amostra(args.arquivo))
    except DatabaseConnectionError as erro:
        print(f"Erro na importação: {erro} Confira a configuração local do banco.", file=sys.stderr)
        return 1
    except ErroImportacao as erro:
        print(f"Erro na importação: {erro}", file=sys.stderr)
        return 1
    print(f"Importação concluída. Inseridos: {inseridos}. Inalterados: {inalterados}.")
    return 0


if __name__ == "__main__":
    sys.exit(main())
