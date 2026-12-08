#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "${BASH_SOURCE[0]}")/.."

# Pass a previously published tag as the argument to roll back.
if (( $# > 1 )); then
  echo "Usage: $0 [published-image-tag]" >&2
  exit 2
fi
export IMAGE_TAG="${1:-${IMAGE_TAG:?Set IMAGE_TAG or pass a published tag}}"
export COMPOSE_PROJECT_NAME="${COMPOSE_PROJECT_NAME:-projectflow-release}"
: "${DOCKERHUB_NAMESPACE:?Set DOCKERHUB_NAMESPACE}"
db_env="${DB_ENV_FILE:-.env}"
compose=(docker compose --env-file "$db_env" -f compose.prod.yaml)

"${compose[@]}" config --quiet
if [[ "${IMAGES_ALREADY_PULLED:-0}" != 1 || $# == 1 ]]; then
  "${compose[@]}" pull
fi

# The daemon may run outside the CI container. Use a named volume for the seed.
seed_volume="${COMPOSE_PROJECT_NAME}_mysql-init"
docker volume create "$seed_volume" >/dev/null
docker run --rm --network none --user 0:0 --entrypoint sh \
  --mount "type=volume,source=$seed_volume,target=/seed" \
  "$DOCKERHUB_NAMESPACE/projectflow-verifier:$IMAGE_TAG" \
  -ec 'cp /opt/projectflow/init.sql /seed/01-init.sql.next && mv /seed/01-init.sql.next /seed/01-init.sql'
"${compose[@]}" up -d --no-build --pull never --wait --wait-timeout 180

# Nginx resolves the backend address when it starts. Reload it after replacement.
"${compose[@]}" exec -T frontend nginx -s reload
"${compose[@]}" ps
if [[ "${VERIFY_AFTER_DEPLOY:-1}" == 1 ]]; then
  bash scripts/verify-deployment.sh
fi
