import runpy
import socket
from pathlib import Path

import pytest

PROJECT_ROOT = Path(__file__).resolve().parents[2]


def test_factory_creates_independent_instances(app):
    from backend.app import create_app

    second_app = create_app({"TESTING": True})
    assert second_app is not app
    assert app.config["DEBUG"] is False
    assert app.config["APP_HOST"] == "localhost"


def test_health_returns_only_public_process_information(client):
    response = client.get("/api/v1/health")
    assert response.status_code == 200
    assert response.is_json
    assert response.get_json() == {
        "status": "ok", "service": "car-facil-api", "version": "0.1.0"
    }
    assert response.headers["Cache-Control"] == "no-store"


def test_app_and_health_do_not_connect_to_a_database(app, monkeypatch):
    from backend.app import create_app

    def reject_connection(*args, **kwargs):
        pytest.fail("A fundação não deve abrir conexões de rede ou de banco.")

    monkeypatch.setattr(socket.socket, "connect", reject_connection)
    offline_app = create_app({
        "TESTING": True,
        "DATABASE_URL": "postgresql://localhost:1/car_facil_test",
    })
    assert offline_app.test_client().get("/api/v1/health").status_code == 200


def test_index_is_served_with_local_resources(client):
    with client.get("/") as response:
        assert response.status_code == 200
        assert response.mimetype == "text/html"
        assert 'lang="pt-BR"' in response.get_data(as_text=True)
        assert "CAR Fácil" in response.get_data(as_text=True)
        assert "'self'" in response.headers["Content-Security-Policy"]
        assert response.headers["X-Content-Type-Options"] == "nosniff"


@pytest.mark.parametrize("path,mimetype", [
    ("/offline.html", "text/html"),
    ("/manifest.webmanifest", "application/manifest+json"),
    ("/service-worker.js", "text/javascript"),
    ("/assets/css/main.css", "text/css"),
    ("/assets/js/app.js", None),
    ("/assets/icons/icon.svg", "image/svg+xml"),
    ("/assets/icons/icon-192.png", "image/png"),
    ("/assets/icons/icon-512.png", "image/png"),
])
def test_frontend_resources_are_available(client, path, mimetype):
    with client.get(path) as response:
        assert response.status_code == 200
        if mimetype is not None:
            assert response.mimetype == mimetype
        if path == "/service-worker.js":
            assert response.headers["Cache-Control"] == "no-cache"


@pytest.mark.parametrize("path", ["/api/v1", "/api/v1/missing", "/api/v1/car"])
def test_missing_api_routes_return_json(client, path):
    response = client.get(path)
    assert response.status_code == 404
    assert response.get_json() == {
        "error": {"code": 404, "message": "Recurso da API não encontrado."}
    }
    assert response.headers["Cache-Control"] == "no-store"


def test_wrong_method_preserves_allow_header(client):
    response = client.post("/api/v1/health")
    assert response.status_code == 405
    assert response.get_json()["error"]["code"] == 405
    assert "GET" in response.headers["Allow"]


@pytest.mark.parametrize("debug", [False, True])
def test_internal_api_error_never_exposes_exception(app, debug):
    app.config["DEBUG"] = debug

    @app.get("/api/v1/test-error")
    def trigger_error():
        raise RuntimeError("private-test-detail")

    response = app.test_client().get("/api/v1/test-error")
    assert response.status_code == 500
    assert response.get_json()["error"]["code"] == 500
    assert "private-test-detail" not in response.get_data(as_text=True)
    assert "Traceback" not in response.get_data(as_text=True)
    assert response.headers["Cache-Control"] == "no-store"


def test_http_error_does_not_echo_sensitive_description(app):
    from flask import abort

    @app.get("/api/v1/test-invalid")
    def invalid_request():
        abort(400, description="private-test-detail")

    response = app.test_client().get("/api/v1/test-invalid")
    assert response.status_code == 400
    assert response.get_json()["error"]["message"] == "Solicitação inválida."
    assert "private-test-detail" not in response.get_data(as_text=True)


@pytest.mark.parametrize("path", [
    "/.env", "/.env.example", "/README.md", "/.git/config",
    "/backend/run.py", "/backend/app/config.py", "/backend/requirements.txt",
    "/database/init/001_enable_postgis.sql", "/tests/backend/test_app.py",
    "/assets/../../.env.example", "/assets/%2e%2e/%2e%2e/backend/run.py",
    "/assets/%2e%2e%5c%2e%2e%5c.env.example", "/assets/.env.example",
    "/assets/vendor/.gitkeep", "/static/../backend/run.py",
])
def test_internal_and_sensitive_files_are_not_exposed(client, path):
    assert client.get(path).status_code == 404


def test_paths_are_independent_of_working_directory(app, monkeypatch, tmp_path):
    from backend.app import create_app

    monkeypatch.chdir(tmp_path)
    other_app = create_app({"TESTING": True})
    with other_app.test_client().get("/") as response:
        assert response.status_code == 200
    assert other_app.test_client().get("/api/v1/health").status_code == 200


def test_script_entrypoint_uses_safe_local_configuration(app, monkeypatch, tmp_path):
    from flask import Flask

    calls = []
    monkeypatch.setattr(Flask, "run", lambda self, **kwargs: calls.append(kwargs))
    monkeypatch.syspath_prepend(str(PROJECT_ROOT / "backend"))
    from app import config as script_config

    monkeypatch.setattr(script_config, "ENV_FILE", tmp_path / ".env")
    monkeypatch.chdir(tmp_path)
    runpy.run_path(str(PROJECT_ROOT / "backend" / "run.py"), run_name="__main__")
    assert calls == [{"host": "localhost", "port": 5000, "debug": False, "load_dotenv": False}]


def test_module_entrypoint_uses_safe_local_configuration(app, monkeypatch):
    from flask import Flask

    calls = []
    monkeypatch.setattr(Flask, "run", lambda self, **kwargs: calls.append(kwargs))
    runpy.run_module("backend.run", run_name="__main__")
    assert calls == [{"host": "localhost", "port": 5000, "debug": False, "load_dotenv": False}]
