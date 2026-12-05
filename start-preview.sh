#!/bin/sh
# Starts the API (internal port 8000) and the website (public $PORT) in one container. Preview use only.
set -e
export ENVIRONMENT="${ENVIRONMENT:-preview}"
export DATABASE_URL="${DATABASE_URL:-sqlite:///${DATA_DIR:-/data}/legalcore.db}"
export UPLOAD_DIR="${UPLOAD_DIR:-${DATA_DIR:-/data}/uploads}"
export COOKIE_SECURE="${COOKIE_SECURE:-true}"
# The preview always uses fictional data and shows the demo banner.
export DEMO_MODE="${DEMO_MODE:-true}"
if [ -z "$SECRET_KEY" ]; then
  # A fresh key on each start signs everyone out after a restart, which is fine for a preview.
  export SECRET_KEY="$(python -c 'import secrets; print(secrets.token_urlsafe(48))')"
fi
PORT="${PORT:-10000}"
APP_DIR="${APP_DIR:-/app}"

cd "$APP_DIR/backend"
alembic upgrade head
# Fictional demo users and dummy requests are added unless SEED_DEMO_DATA=false (set that once real requests are kept).
if [ "${SEED_DEMO_DATA:-true}" = "false" ]; then
  python -m app.seed
else
  python -m app.seed --demo
fi
uvicorn app.main:app --host 127.0.0.1 --port 8000 &
API_PID=$!

# Open the public port only once the API answers. Until then the host keeps visitors waiting on its own
# "starting" screen, instead of showing the website with forms that fail with "starting up".
python - "$API_PID" <<'PY'
import os, sys, time, urllib.request
pid = int(sys.argv[1])
for _ in range(240):  # up to about 2 minutes on a slow free instance
    try:
        os.kill(pid, 0)
    except OSError:
        sys.exit("The API stopped while starting. See the messages above.")
    try:
        urllib.request.urlopen("http://127.0.0.1:8000/api/health", timeout=2)
        sys.exit(0)
    except Exception:
        time.sleep(0.5)
print("The API is slow to start; starting the website anyway.")
PY

cd "$APP_DIR/web"
API_URL=http://127.0.0.1:8000 HOSTNAME=0.0.0.0 PORT="$PORT" node server.js &
WEB_PID=$!

# Stop the container if either process exits, so the host restarts it.
while kill -0 "$API_PID" 2>/dev/null && kill -0 "$WEB_PID" 2>/dev/null; do sleep 5; done
exit 1
