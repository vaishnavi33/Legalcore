#!/usr/bin/env bash
# Gets the latest code from GitHub and rebuilds the site. Database migrations run automatically.
#   bash deploy/update.sh
set -euo pipefail
source "$(dirname "$0")/lib.sh"

echo "==> Getting the latest code"
git pull --ff-only
exec bash deploy/start.sh
