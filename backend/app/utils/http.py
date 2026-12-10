"""Respostas de erro e cabeçalhos HTTP comuns."""

from flask import jsonify, request
from werkzeug.exceptions import HTTPException


def is_api_path(path):
    return path == "/api/v1" or path.startswith("/api/v1/")


def register_http_handlers(app):
    @app.errorhandler(HTTPException)
    def handle_http_error(error):
        if not is_api_path(request.path):
            return error
        messages = {
            400: "Solicitação inválida.",
            404: "Recurso da API não encontrado.",
            405: "Método não permitido para este recurso.",
            500: "Não foi possível concluir a solicitação. Tente novamente mais tarde.",
        }
        # Preserva cabeçalhos do protocolo, como Allow em respostas 405.
        response = error.get_response()
        response.data = jsonify(
            error={
                "code": error.code,
                "message": messages.get(error.code, "Não foi possível atender à solicitação."),
            }
        ).get_data()
        response.content_type = "application/json"
        return response

    @app.after_request
    def apply_response_headers(response):
        if is_api_path(request.path):
            response.headers["Cache-Control"] = "no-store"
        response.headers["X-Content-Type-Options"] = "nosniff"
        response.headers["Referrer-Policy"] = "no-referrer"
        response.headers["Content-Security-Policy"] = (
            "default-src 'self'; script-src 'self'; style-src 'self'; "
            "img-src 'self'; connect-src 'self'; worker-src 'self'; "
            "manifest-src 'self'; object-src 'none'; base-uri 'none'; "
            "frame-ancestors 'none'; form-action 'self'"
        )
        return response
