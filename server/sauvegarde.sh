#!/usr/bin/env bash
# Sauvegarde chiffrée hors du serveur : bases Postgres, réglages et secrets. Le code vient de Git.
# Lancée chaque nuit par systemd/bastos-sauvegarde.timer. Toute erreur arrête le script (visible dans journalctl).
set -euo pipefail
umask 077
cd "$(dirname "$0")"
set -a
. ./restic.env
set +a

# Chemin fixe : restic compare ainsi chaque nuit avec la précédente.
staging=/var/lib/bastos-sauvegarde
mkdir -p "$staging"
trap 'find "$staging" -mindepth 1 -delete' EXIT

if [ -n "$(docker compose ps -q postgres)" ]; then
  docker compose exec -T postgres pg_dumpall -U postgres > "$staging/postgres.sql"
fi
cp .env "$staging/env"
find projets -maxdepth 1 -name '*.env' -exec cp {} "$staging/" \;

restic backup --tag bastos "$staging"
restic forget --tag bastos --keep-daily 7 --keep-weekly 4 --keep-monthly 6 --prune
restic check

if [ -n "${HEALTHCHECK_URL:-}" ]; then curl -fsS -m 10 --retry 3 "$HEALTHCHECK_URL" > /dev/null; fi
