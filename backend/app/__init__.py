"""Criação da aplicação, sem conexões ou servidor durante a importação."""


def create_app(test_config=None):
    """Cria uma instância independente da aplicação Flask."""
    from flask import Flask

    from .config import load_config
    from .extensions import init_extensions
    from .routes.api import api
    from .routes.frontend import frontend
    from .utils.http import register_http_handlers

    app = Flask(__name__, static_folder=None)
    app.config.from_mapping(load_config())
    if test_config is not None:
        app.config.update(test_config)

    init_extensions(app)
    app.register_blueprint(api, url_prefix="/api/v1")
    app.register_blueprint(frontend)
    register_http_handlers(app)
    return app
