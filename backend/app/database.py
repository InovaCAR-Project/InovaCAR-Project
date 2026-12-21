"""Conexão PostgreSQL sob demanda, limitada ao contexto da aplicação."""

from flask import current_app, g


class DatabaseConnectionError(RuntimeError):
    """Falha de configuração ou abertura da conexão, sem detalhes sensíveis."""


def get_db():
    """Abre ou reutiliza a conexão no contexto Flask atual."""
    if "db" not in g:
        database_url = current_app.config["DATABASE_URL"]
        if not database_url.strip():
            raise DatabaseConnectionError("DATABASE_URL precisa ser configurada.")

        import psycopg

        try:
            g.db = psycopg.connect(database_url, connect_timeout=5)
        except (psycopg.Error, ValueError):
            raise DatabaseConnectionError("Não foi possível conectar ao banco de dados.") from None

    return g.db


def close_db(_error=None):
    """Fecha a conexão no fim do contexto; transações abertas são descartadas."""
    connection = g.pop("db", None)
    if connection is not None:
        connection.close()
