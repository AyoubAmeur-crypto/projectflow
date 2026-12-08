from unittest.mock import Mock

import pytest
import requests

from app import create_app


@pytest.fixture
def client():
    app = create_app({
        "TESTING": True,
        "PROJECTFLOW_FRONTEND_URL": "http://frontend/",
        "PROJECTFLOW_BACKEND_URL": "http://backend:5000",
    })
    return app.test_client()


def response(body, content_type="application/json", status=200):
    upstream = requests.Response()
    upstream.status_code = status
    upstream.headers["Content-Type"] = content_type
    upstream._content = body.encode()
    upstream._content_consumed = True
    return upstream


@pytest.fixture
def upstreams(monkeypatch):
    health = '{"data":{"status":"ok","database":"connected"}}'
    routes = {
        "http://frontend/": lambda: response('<div id="root"></div>', "text/html"),
        "http://backend:5000/api/health": lambda: response(health),
        "http://frontend/api/health": lambda: response(health),
        "http://frontend/api/projects": lambda: response('{"data":[{"id":1,"name":"Demo"}]}'),
    }
    get = Mock(side_effect=lambda url, **kwargs: routes[url]())
    monkeypatch.setattr("services.checks.requests.get", get)
    return routes, get


def test_app_initialization_and_health(client):
    presentation = client.get("/")
    assert presentation.status_code == 200
    assert presentation.json["service"] == "projectflow-verifier"
    health = client.get("/health")
    assert health.status_code == 200
    assert health.json == {"status": "ok"}


@pytest.mark.parametrize("endpoint", ["/api/verify", "/api/status"])
def test_available(client, upstreams, endpoint):
    _, get = upstreams
    result = client.get(endpoint)
    assert result.status_code == 200
    assert result.json == {
        "status": "ok",
        "components": dict.fromkeys(("frontend", "backend", "proxy", "projects"), {"status": "ok"}),
    }
    assert get.call_count == 4
    assert all(call.kwargs == {"timeout": (2, 3), "allow_redirects": False} for call in get.call_args_list)


@pytest.mark.parametrize("component,url", [
    ("frontend", "http://frontend/"),
    ("backend", "http://backend:5000/api/health"),
])
def test_unavailable(client, upstreams, component, url):
    routes, _ = upstreams
    routes[url] = lambda: response("", status=502)
    result = client.get("/api/verify")
    assert result.status_code == 503
    assert result.json["status"] == "unavailable"
    assert result.json["components"][component] == {
        "status": "unavailable", "reason": "http_error", "httpStatus": 502
    }


@pytest.mark.parametrize("error,reason", [
    (requests.Timeout, "timeout"),
    (requests.ConnectionError, "connection_error"),
])
def test_request_error(client, upstreams, error, reason):
    _, get = upstreams
    get.side_effect = error
    result = client.get("/api/verify")
    assert result.status_code == 503
    assert result.json["components"]["frontend"] == {"status": "unavailable", "reason": reason}


@pytest.mark.parametrize("body", [
    "invalid json",
    "[]",
    '{"data":{"status":"ok","database":"disconnected"}}',
])
def test_invalid_health(client, upstreams, body):
    routes, _ = upstreams
    routes["http://backend:5000/api/health"] = lambda: response(body)
    result = client.get("/api/status")
    assert result.status_code == 503
    assert result.json["components"]["backend"]["reason"] == "invalid_response"


@pytest.mark.parametrize("url,component,body,content_type", [
    ("http://frontend/", "frontend", "<html>unexpected</html>", "text/html"),
    ("http://frontend/api/projects", "projects", '{"data":[{}]}', "application/json"),
])
def test_invalid_frontend_or_projects(client, upstreams, url, component, body, content_type):
    routes, _ = upstreams
    routes[url] = lambda: response(body, content_type)
    result = client.get("/api/verify")
    assert result.status_code == 503
    assert result.json["components"][component]["reason"] == "invalid_response"
