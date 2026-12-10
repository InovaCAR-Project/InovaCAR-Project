"""Entrega explícita da interface, sem servir a raiz do repositório."""

from pathlib import PurePosixPath

from flask import Blueprint, abort, send_from_directory

from ..config import FRONTEND_DIR

frontend = Blueprint("frontend", __name__)


@frontend.get("/")
def index():
    return send_from_directory(FRONTEND_DIR, "index.html", max_age=0)


@frontend.get("/offline.html")
def offline():
    return send_from_directory(FRONTEND_DIR, "offline.html", max_age=0)


@frontend.get("/manifest.webmanifest")
def manifest():
    return send_from_directory(
        FRONTEND_DIR,
        "manifest.webmanifest",
        mimetype="application/manifest+json",
        max_age=0,
    )


@frontend.get("/service-worker.js")
def service_worker():
    response = send_from_directory(
        FRONTEND_DIR, "service-worker.js", mimetype="text/javascript", max_age=0
    )
    response.headers["Cache-Control"] = "no-cache"
    return response


@frontend.get("/assets/<path:filename>")
def asset(filename):
    parts = PurePosixPath(filename).parts
    if "\\" in filename or any(part.startswith(".") for part in parts):
        abort(404)
    return send_from_directory(FRONTEND_DIR / "assets", filename, max_age=0)
