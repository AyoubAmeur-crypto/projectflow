#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "${BASH_SOURCE[0]}")/.."
export COMPOSE_PROJECT_NAME="${COMPOSE_PROJECT_NAME:-projectflow-release}"
compose=(docker compose --env-file "${DB_ENV_FILE:-.env}" -f compose.prod.yaml)

# A request from the verifier container works with a local or host-mounted daemon.
"${compose[@]}" exec -T verifier python -u - <<'PY'
import json
import time
from urllib.error import HTTPError
from urllib.request import urlopen

for route in ("/health", "/api/verify"):
    for attempt in range(1, 7):
        try:
            with urlopen(f"http://127.0.0.1:5050{route}", timeout=25) as response:
                payload = json.load(response)
            if payload.get("status") != "ok":
                raise ValueError("unexpected verification result")
            print(f"{route}: HTTP 200 {json.dumps(payload, sort_keys=True)}")
            break
        except HTTPError as error:
            with error:
                print(f"{route}: attempt {attempt}/6: HTTP {error.code} {error.read(4096).decode(errors='replace')}")
        except (OSError, ValueError) as error:
            print(f"{route}: attempt {attempt}/6: {error}")
        if attempt == 6:
            raise SystemExit(1)
        time.sleep(2)
PY
