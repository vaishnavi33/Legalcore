#!/usr/bin/env bash
# Builds and starts (or restarts) the whole site: database, API, website and Caddy (HTTPS).
#   bash deploy/start.sh
set -euo pipefail
source "$(dirname "$0")/lib.sh"

[ -f .env ] || { echo "No .env yet. Run:  bash deploy/configure.sh" >&2; exit 1; }
DOMAIN="$(env_get DOMAIN)"
[ -n "$(env_get COMPOSE_FILE)" ] || { echo "COMPOSE_FILE is missing from .env. Run:  bash deploy/configure.sh" >&2; exit 1; }

echo "==> Building and starting (the first build takes 5 to 10 minutes on a small server)"
compose up -d --build --remove-orphans

echo "==> Waiting for the API to be ready"
for i in $(seq 1 60); do
  status="$(compose ps --format '{{.Service}} {{.Health}}' 2>/dev/null | awk '$1=="api"{print $2}')"
  [ "$status" = "healthy" ] && break
  sleep 5
done
compose ps

if [ "${status:-}" != "healthy" ]; then
  echo
  echo "The API is not healthy yet. See what it says with:  docker compose logs --tail=100 api" >&2
  exit 1
fi

"${DOCKER[@]}" image prune -f >/dev/null || true
echo
echo "Running. Open https://$DOMAIN in a browser."
echo "If the padlock does not appear yet, the DNS records may still be spreading. Check with:  docker compose logs caddy"
