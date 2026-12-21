from unittest.mock import Mock

import pytest

pytest.importorskip("flask", reason="Flask não instalado; testes de conexão pendentes.")
psycopg = pytest.importorskip("psycopg", reason="Psycopg não instalado; testes de conexão pendentes.")

from backend.app.database import DatabaseConnectionError, get_db


def test_connection_is_lazy_reused_and_closed_by_context(app, monkeypatch):
    app.config["DATABASE_URL"] = "postgresql://localhost/car_facil_test"
    first, second = Mock(), Mock()
    connect = Mock(side_effect=[first, second])
    monkeypatch.setattr(psycopg, "connect", connect)

    assert app.test_client().get("/api/v1/health").status_code == 200
    connect.assert_not_called()

    with pytest.raises(RuntimeError, match="falha de teste"), app.app_context():
        assert get_db() is first
        assert get_db() is first
        connect.assert_called_once_with(app.config["DATABASE_URL"], connect_timeout=5)
        raise RuntimeError("falha de teste")

    first.close.assert_called_once_with()
    with app.app_context():
        assert get_db() is second
    second.close.assert_called_once_with()


def test_missing_url_is_reported_only_when_connection_is_requested(app, monkeypatch):
    connect = Mock()
    monkeypatch.setattr(psycopg, "connect", connect)

    with app.app_context(), pytest.raises(DatabaseConnectionError, match="DATABASE_URL"):
        get_db()
    connect.assert_not_called()


def test_connection_failure_is_sanitized_in_http_and_logs_and_can_retry(app, monkeypatch, caplog):
    app.config["DATABASE_URL"] = "postgresql://user:private-test-value@localhost/test"
    connection = Mock()
    connect = Mock(side_effect=[psycopg.OperationalError(app.config["DATABASE_URL"]), connection])
    monkeypatch.setattr(psycopg, "connect", connect)

    @app.get("/api/v1/test-db-error")
    def trigger_error():
        get_db()

    response = app.test_client().get("/api/v1/test-db-error")

    assert response.status_code == 500
    assert "Não foi possível conectar ao banco de dados." in caplog.text
    assert "private-test-value" not in caplog.text
    assert "private-test-value" not in response.get_data(as_text=True)
    with app.app_context():
        assert get_db() is connection
    connection.close.assert_called_once_with()
