"""Disponibilidade do processo da aplicação, sem consultar serviços externos."""

from flask import Blueprint, current_app, jsonify

api = Blueprint("api", __name__)


@api.get("/health")
def health():
    return jsonify(
        status="ok",
        service="car-facil-api",
        version=current_app.config["APP_VERSION"],
    )
