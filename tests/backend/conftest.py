import pytest


@pytest.fixture
def app(monkeypatch, tmp_path):
    pytest.importorskip("flask", reason="Flask não instalado; testes HTTP pendentes.")
    from backend.app import create_app
    from backend.app import config

    monkeypatch.setattr(config, "ENV_FILE", tmp_path / ".env")
    for name in ("APP_ENV", "APP_HOST", "APP_PORT", "APP_DEBUG", "DATABASE_URL"):
        monkeypatch.delenv(name, raising=False)
    return create_app({"TESTING": True})


@pytest.fixture
def client(app):
    return app.test_client()
