#!/usr/bin/env bash
# Creates .env for the live site by asking a few questions. Passwords and keys are generated for you.
#   bash deploy/configure.sh
set -euo pipefail
source "$(dirname "$0")/lib.sh"

if [ -f .env ]; then
  read -r -p ".env already exists. Replace it? Keys stay the same unless you delete .env first. [y/N] " a
  [[ "$a" =~ ^[Yy] ]] || { echo "Kept the existing .env."; exit 0; }
  cp .env ".env.backup-$(date +%Y%m%d-%H%M%S)"
fi

# Sets KEY=VALUE in .env, replacing the line if it is there and adding it if not. Safe for any characters.
env_set() {
  KEY="$1" VAL="$2" awk 'BEGIN{k=ENVIRON["KEY"]; v=ENVIRON["VAL"]; done=0}
    index($0, k "=") == 1 { print k "=" v; done=1; next } { print }
    END { if (!done) print k "=" v }' .env > .env.tmp && mv .env.tmp .env
}
rand() { openssl rand -hex "$1"; }

OLD_SECRET="$(env_get SECRET_KEY)"; OLD_PG="$(env_get POSTGRES_PASSWORD)"; OLD_ADMIN_PW="$(env_get ADMIN_PASSWORD)"

echo "Answer a few questions. Press Enter to accept the value in [brackets]."
read -r -p "Your domain, without www or https (for example legalcore.in): " DOMAIN
DOMAIN="$(echo "$DOMAIN" | sed -E 's#^https?://##; s#^www\.##; s#/.*$##' | tr 'A-Z' 'a-z')"
[ -n "$DOMAIN" ] || { echo "A domain is needed." >&2; exit 1; }

read -r -p "Other domains you own that should open the same site, separated by spaces (Enter for none): " ALIASES
ALIAS_DOMAINS=""
for d in $ALIASES; do
  d="$(echo "$d" | sed -E 's#^https?://##; s#^www\.##; s#/.*$##' | tr 'A-Z' 'a-z')"
  [ -n "$d" ] && [ "$d" != "$DOMAIN" ] && ALIAS_DOMAINS="$ALIAS_DOMAINS $d www.$d"
done
ALIAS_DOMAINS="${ALIAS_DOMAINS# }"

read -r -p "Email address for the first admin sign-in [legalcoresolutions8@gmail.com]: " ADMIN_EMAIL
ADMIN_EMAIL="${ADMIN_EMAIL:-legalcoresolutions8@gmail.com}"

read -r -p "Use a Neon hosted database instead of the database on this server? [y/N] " USE_NEON
NEON_URL=""
if [[ "$USE_NEON" =~ ^[Yy] ]]; then
  read -r -p "Paste the Neon connection string (starts with postgresql://): " NEON_URL
  [[ "$NEON_URL" == postgres* ]] || { echo "That does not look like a Neon connection string." >&2; exit 1; }
  [[ "$NEON_URL" == *sslmode=* ]] || NEON_URL="${NEON_URL}$([[ "$NEON_URL" == *\?* ]] && echo '&' || echo '?')sslmode=require"
fi

cp .env.example .env
chmod 600 .env

SECRET_KEY="$OLD_SECRET"
if [ ${#SECRET_KEY} -lt 32 ] || [[ "$SECRET_KEY" == change-me* ]]; then SECRET_KEY="$(rand 32)"; fi
PG="${OLD_PG:-}"; [ -n "$PG" ] && [ "$PG" != "change-me" ] || PG="$(rand 24)"
ADMIN_PW="${OLD_ADMIN_PW:-}"; [ -n "$ADMIN_PW" ] || ADMIN_PW="$(rand 9)"

env_set DOMAIN "$DOMAIN"
env_set ALIAS_DOMAINS "\"$ALIAS_DOMAINS\""
env_set ENVIRONMENT production
env_set SECRET_KEY "$SECRET_KEY"
env_set COOKIE_SECURE true
env_set CORS_ORIGINS "[\"https://$DOMAIN\",\"https://www.$DOMAIN\"]"
env_set ADMIN_EMAIL "$ADMIN_EMAIL"
env_set ADMIN_PASSWORD "$ADMIN_PW"
env_set NEXT_PUBLIC_SITE_URL "https://$DOMAIN"
env_set PUBLIC_SITE_URL "https://$DOMAIN"
env_set DEMO_MODE false
env_set DEMO_ADMIN_ENABLED false
env_set POSTGRES_PASSWORD "$PG"
if [ -n "$NEON_URL" ]; then
  env_set DATABASE_URL "$NEON_URL"
  env_set COMPOSE_FILE "docker-compose.yml:docker-compose.prod.yml:docker-compose.neon.yml"
else
  env_set DATABASE_URL "postgresql+psycopg://legalcore@db:5432/legalcore"
  env_set COMPOSE_FILE "docker-compose.yml:docker-compose.prod.yml"
fi

echo
echo "Saved .env (only readable by you). Website address: https://$DOMAIN"
[ -z "$ALIAS_DOMAINS" ] || echo "These redirect to it: $ALIAS_DOMAINS"
echo "Database: $([ -n "$NEON_URL" ] && echo 'Neon' || echo 'Postgres on this server')"
echo
echo "  First admin sign-in (write this down now, then change it after signing in):"
echo "    Email:    $ADMIN_EMAIL"
echo "    Password: $ADMIN_PW"
echo
echo "Optional extras (Gmail SMTP, contact hours, grievance officer) can be added with:  nano .env"
echo "Next:  bash deploy/start.sh"
