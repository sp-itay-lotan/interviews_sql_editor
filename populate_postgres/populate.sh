#!/usr/bin/env bash
#
# Standalone bash script to populate PostgreSQL with titanic dataset.
# Uses pg_dump-exported SQL for simple import. Requires psql on macOS.
# Installs libpq via brew if psql is not found.
#

set -euo pipefail

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
SQL_PATH="${SCRIPT_DIR}/titanic_dataset.sql"

PGHOST="${PGHOST:-localhost}"
PGPORT="${PGPORT:-6543}"
PGUSER="${PGUSER:-user1}"
PGPASSWORD="${PGPASSWORD:-pass1}"
PGDATABASE="${PGDATABASE:-interview_db}"

export PGHOST PGPORT PGUSER PGPASSWORD PGDATABASE

main() {
  if [[ ! -f "$SQL_PATH" ]]; then
    echo "Error: SQL dump not found at $SQL_PATH" >&2
    exit 1
  fi

  if ! command -v psql &>/dev/null; then
    if command -v brew &>/dev/null; then
      echo "Installing PostgreSQL client (libpq) via brew..."
      brew install libpq && brew link --force libpq
    fi
    if ! command -v psql &>/dev/null; then
      echo "Error: psql not found. Install manually: brew install libpq && brew link --force libpq" >&2
      exit 1
    fi
  fi

  psql -v ON_ERROR_STOP=1 -f "$SQL_PATH"
  echo "Done. Table titanic_dataset populated."
}

main "$@"
