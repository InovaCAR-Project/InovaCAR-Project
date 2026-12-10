"""Configurações locais; o ambiente do processo prevalece sobre o .env."""

import os
from pathlib import Path

from dotenv import dotenv_values

PROJECT_ROOT = Path(__file__).resolve().parents[2]
FRONTEND_DIR = PROJECT_ROOT / "frontend"
ENV_FILE = PROJECT_ROOT / ".env"
APP_VERSION = "0.1.0"


def parse_boolean(value, name):
    """Interpreta valores explícitos, sem converter strings com bool()."""
    normalized = str(value).strip().lower()
    if normalized in {"1", "true", "yes", "on"}:
        return True
    if normalized in {"0", "false", "no", "off", ""}:
        return False
    raise ValueError(f"{name} deve conter um valor booleano válido.")


def load_config(env_file=None, environ=None):
    """Lê somente as opções previstas, sem modificar os.environ."""
    environment = os.environ if environ is None else environ
    file_values = dotenv_values(
        ENV_FILE if env_file is None else env_file, interpolate=False
    )

    def get_value(name, default):
        value = environment.get(name, file_values.get(name))
        return default if value is None else value

    try:
        port = int(get_value("APP_PORT", "5000"))
    except (TypeError, ValueError):
        raise ValueError("APP_PORT deve ser um número inteiro entre 1 e 65535.") from None
    if not 1 <= port <= 65535:
        raise ValueError("APP_PORT deve ser um número inteiro entre 1 e 65535.")

    return {
        "APP_ENV": get_value("APP_ENV", "development"),
        "APP_HOST": get_value("APP_HOST", "localhost"),
        "APP_PORT": port,
        "DEBUG": parse_boolean(get_value("APP_DEBUG", "false"), "APP_DEBUG"),
        "PROPAGATE_EXCEPTIONS": False,
        "DATABASE_URL": get_value("DATABASE_URL", ""),
        "APP_VERSION": APP_VERSION,
    }
