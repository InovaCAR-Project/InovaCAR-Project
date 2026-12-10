"""Configuração do provedor JSON do Flask; sem extensões de banco nesta etapa."""


def init_extensions(app):
    """Mantém legíveis as mensagens em português nas respostas JSON."""
    app.json.ensure_ascii = False
