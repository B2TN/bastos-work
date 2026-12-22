#!/bin/sh
# Exécuté une seule fois, à la création du volume : un utilisateur et une base par projet.
(
  set -eu
  [ -n "${STUDOO_DB_PASSWORD:-}" ] || exit 0
  psql -v ON_ERROR_STOP=1 -v mdp="$STUDOO_DB_PASSWORD" -U postgres <<'SQL'
CREATE ROLE studoo LOGIN PASSWORD :'mdp';
CREATE DATABASE studoo OWNER studoo;
REVOKE CONNECT ON DATABASE studoo FROM PUBLIC;
SQL
)
