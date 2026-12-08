import os

from flask import Flask, jsonify

from services.checks import check_deployment


def create_app(config=None):
    app = Flask(__name__)
    app.config.from_mapping(
        PROJECTFLOW_FRONTEND_URL=os.getenv("PROJECTFLOW_FRONTEND_URL", "http://localhost:8080"),
        PROJECTFLOW_BACKEND_URL=os.getenv("PROJECTFLOW_BACKEND_URL", "http://localhost:8080"),
    )
    if config:
        app.config.update(config)

    @app.get("/")
    def index():
        return jsonify(service="projectflow-verifier", endpoints=["/health", "/api/status", "/api/verify"])

    @app.get("/health")
    def health():
        return jsonify(status="ok")

    @app.get("/api/status")
    @app.get("/api/verify")
    def verify():
        components = check_deployment(
            app.config["PROJECTFLOW_FRONTEND_URL"],
            app.config["PROJECTFLOW_BACKEND_URL"],
        )
        ready = all(result["status"] == "ok" for result in components.values())
        return jsonify(status="ok" if ready else "unavailable", components=components), 200 if ready else 503

    return app
