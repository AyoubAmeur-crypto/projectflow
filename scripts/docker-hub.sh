#!/usr/bin/env bash
set -euo pipefail
case "${REGISTRY_ACTION:?}" in
  push|pull) ;;
  *) exit 2 ;;
esac
set +x
DOCKER_CONFIG=$(mktemp -d "${WORKSPACE:-${TMPDIR:-/tmp}}/.docker-ci.XXXXXX")
export DOCKER_CONFIG
cleanup() {
  docker logout >/dev/null 2>&1 || true
  rm -rf -- "$DOCKER_CONFIG"
}
trap cleanup EXIT
trap 'exit 130' INT
trap 'exit 143' TERM
printf '%s\n' "$HUB_TOKEN" | docker login --username "$HUB_USER" --password-stdin

for component in frontend backend verifier; do
  image="$DOCKERHUB_NAMESPACE/projectflow-$component:$IMAGE_TAG"
  docker "$REGISTRY_ACTION" "$image"
done 2>&1 | tee "reports/docker-hub-$REGISTRY_ACTION.txt"

if [[ "$REGISTRY_ACTION" == pull ]]; then
  docker pull mysql:8.0
  for component in frontend backend verifier; do
    docker image inspect --format '{{join .RepoDigests ", "}}' "$DOCKERHUB_NAMESPACE/projectflow-$component:$IMAGE_TAG"
  done > reports/images-pulled.txt
fi
