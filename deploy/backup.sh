#!/usr/bin/env bash
# Saves the database and the uploaded documents to ~/backups (or BACKUP_DIR) and keeps the last 14 days.
#   bash deploy/backup.sh
# Daily at 02:30 server time:  (crontab -l 2>/dev/null; echo "30 2 * * * bash $HOME/legalcore/deploy/backup.sh >> $HOME/backups/backup.log 2>&1") | crontab -
# Copy the files off the server now and then (or use Lightsail's automatic snapshots).
set -euo pipefail
source "$(dirname "$0")/lib.sh"

DIR="${BACKUP_DIR:-$HOME/backups}"
KEEP_DAYS="${KEEP_DAYS:-14}"
STAMP="$(date +%F-%H%M)"
mkdir -p "$DIR"

if [[ "$(env_get COMPOSE_FILE)" == *neon* ]]; then
  echo "==> Database is on Neon: Neon keeps its own history, so only documents are saved here."
else
  echo "==> Saving the database"
  compose exec -T db pg_dump -U legalcore legalcore | gzip > "$DIR/db-$STAMP.sql.gz"
fi

echo "==> Saving uploaded documents"
compose exec -T api tar czf - -C /data/uploads . > "$DIR/uploads-$STAMP.tgz"

find "$DIR" -name 'db-*.sql.gz' -mtime +"$KEEP_DAYS" -delete
find "$DIR" -name 'uploads-*.tgz' -mtime +"$KEEP_DAYS" -delete
echo "Saved to $DIR:"
ls -lh "$DIR" | tail -n +2
