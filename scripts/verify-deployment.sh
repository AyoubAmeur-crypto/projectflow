#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "${BASH_SOURCE[0]}")/.."
export COMPOSE_PROJECT_NAME="${COMPOSE_PROJECT_NAME:-projectflow-release}"
compose=(docker compose --env-file "${DB_ENV_FILE:-.env}" -f compose.prod.yaml)

db_id=$("${compose[@]}" ps -q db)
[[ -n "$db_id" && "$(docker inspect --format '{{.State.Health.Status}}' "$db_id")" == healthy ]]
echo "MySQL: healthy"
"${compose[@]}" ps
bash scripts/smoke-test.sh
