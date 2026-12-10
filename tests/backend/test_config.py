import os
from pathlib import Path

import pytest

pytest.importorskip("dotenv", reason="python-dotenv não instalado; testes de configuração pendentes.")
from backend.app import config


def test_defaults_need_no_env_file(tmp_path):
    settings = config.load_config(env_file=tmp_path / ".env", environ={})
    assert settings["APP_HOST"] == "localhost"
    assert settings["APP_PORT"] == 5000
    assert settings["DEBUG"] is False
    assert settings["PROPAGATE_EXCEPTIONS"] is False
    assert settings["DATABASE_URL"] == ""
    assert settings["APP_ENV"] == "development"


@pytest.mark.parametrize("value", ["true", "TRUE", "1", "yes", "on", " true "])
def test_explicit_true_values(value):
    assert config.parse_boolean(value, "APP_DEBUG") is True


@pytest.mark.parametrize("value", ["false", "FALSE", "0", "no", "off", "", " false "])
def test_explicit_false_values(value):
    assert config.parse_boolean(value, "APP_DEBUG") is False


def test_ambiguous_boolean_is_rejected():
    with pytest.raises(ValueError, match="APP_DEBUG"):
        config.parse_boolean("maybe", "APP_DEBUG")


@pytest.mark.parametrize("port", ["0", "65536", "not-a-port", "", "1.5"])
def test_invalid_port_is_rejected(tmp_path, port):
    with pytest.raises(ValueError, match="APP_PORT"):
        config.load_config(env_file=tmp_path / ".env", environ={"APP_PORT": port})


def test_environment_overrides_file_without_mutating_process(tmp_path):
    env_file = tmp_path / ".env"
    env_file.write_text("APP_PORT=5010\nAPP_DEBUG=true\nDATABASE_URL=\n", encoding="utf-8")
    original_environment = dict(os.environ)
    settings = config.load_config(
        env_file=env_file, environ={"APP_PORT": "5020", "APP_DEBUG": "false"}
    )
    assert settings["APP_PORT"] == 5020
    assert settings["DEBUG"] is False
    assert dict(os.environ) == original_environment


def test_project_paths_do_not_depend_on_current_directory(monkeypatch, tmp_path):
    original_path = config.ENV_FILE
    monkeypatch.chdir(tmp_path)
    assert config.ENV_FILE == original_path
    assert config.ENV_FILE.is_absolute()
    assert config.FRONTEND_DIR == Path(__file__).resolve().parents[2] / "frontend"
