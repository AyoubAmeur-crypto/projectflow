import requests


def _app_html(response):
    return "text/html" in response.headers.get("Content-Type", "") and 'id="root"' in response.text


def _payload(response):
    body = response.json()
    return body.get("data") if isinstance(body, dict) else None


def _database_health(response):
    data = _payload(response)
    return isinstance(data, dict) and data.get("status") == "ok" and data.get("database") == "connected"


def _project_list(response):
    data = _payload(response)
    return isinstance(data, list) and all(
        isinstance(project, dict) and isinstance(project.get("id"), int)
        and isinstance(project.get("name"), str)
        for project in data
    )


def _probe(url, valid):
    try:
        with requests.get(url, timeout=(2, 3), allow_redirects=False) as response:
            if response.status_code != 200:
                return {"status": "unavailable", "reason": "http_error", "httpStatus": response.status_code}
            if valid(response):
                return {"status": "ok"}
            return {"status": "unavailable", "reason": "invalid_response"}
    except requests.Timeout:
        return {"status": "unavailable", "reason": "timeout"}
    except requests.exceptions.JSONDecodeError:
        return {"status": "unavailable", "reason": "invalid_response"}
    except requests.RequestException:
        return {"status": "unavailable", "reason": "connection_error"}


def check_deployment(frontend_url, backend_url):
    frontend = frontend_url.rstrip("/")
    backend = backend_url.rstrip("/")
    return {
        "frontend": _probe(f"{frontend}/", _app_html),
        "backend": _probe(f"{backend}/api/health", _database_health),
        "proxy": _probe(f"{frontend}/api/health", _database_health),
        "projects": _probe(f"{frontend}/api/projects", _project_list),
    }
