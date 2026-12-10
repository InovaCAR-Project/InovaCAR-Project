"""Servidor local: execução como script ou como módulo Python."""

if __package__ in {None, ""}:
    from app import create_app
else:
    from .app import create_app


def main():
    app = create_app()
    app.run(
        host=app.config["APP_HOST"],
        port=app.config["APP_PORT"],
        debug=app.config["DEBUG"],
        load_dotenv=False,
    )


if __name__ == "__main__":
    main()
