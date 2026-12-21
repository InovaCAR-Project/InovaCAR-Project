"""Configuração do JSON e do encerramento da conexão PostgreSQL."""

from .database import close_db


def init_extensions(app):
    """Configura o JSON e registra a limpeza do contexto Flask."""
    app.json.ensure_ascii = False
    app.teardown_appcontext(close_db)
