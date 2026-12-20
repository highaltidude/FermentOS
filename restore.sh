#!/usr/bin/env bash
set -euo pipefail

# ─────────────────────────────────────────────
#  FermentOS — Restore Script
#
#  Restore the database from a pg_dump SQL file
#  (the kind produced by "Download SQL Dump" in
#  Settings → System → Database Backup, or the
#  scheduled SFTP push).
#
#  Usage:
#    ./restore.sh path/to/backup.sql
#
#  This is DESTRUCTIVE — every table in the
#  current database's public schema is dropped
#  before the dump is applied.
# ─────────────────────────────────────────────

INSTALL_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"

if [ "${1:-}" = "" ]; then
  echo "Usage: $0 <backup.sql>"
  echo ""
  echo "Restores a FermentOS pg_dump file into the database configured in .env."
  exit 1
fi

BACKUP_FILE="$1"

if [ ! -f "$BACKUP_FILE" ]; then
  echo "Error: file not found: $BACKUP_FILE"
  exit 1
fi

# Reject custom-format dumps — only plain SQL is supported here.
if head -c 5 "$BACKUP_FILE" | grep -q "PGDMP"; then
  echo "Error: '$BACKUP_FILE' looks like a custom-format pg_dump."
  echo "Use a plain-SQL dump (the file 'Download SQL Dump' produces)."
  exit 1
fi

if [ ! -f "${INSTALL_DIR}/.env" ]; then
  echo "Error: ${INSTALL_DIR}/.env not found. Run install.sh first."
  exit 1
fi

set -a
# shellcheck disable=SC1091
source "${INSTALL_DIR}/.env"
set +a

if [ -z "${DATABASE_URL:-}" ]; then
  echo "Error: DATABASE_URL is not set in .env"
  exit 1
fi

# psql drops an unfinished last statement at end of file and exits 0, so a
# cut-off dump would commit a half-restored database. pg_dump always ends a
# plain dump with this marker; refuse anything without it.
if ! tail -c 4096 "$BACKUP_FILE" | grep -q -- "-- PostgreSQL database dump complete"; then
  echo "Error: $BACKUP_FILE is not a complete pg_dump (it may have been cut off). Nothing was changed."
  exit 1
fi

echo ""
echo "About to restore the FermentOS database from:"
echo "  $BACKUP_FILE"
echo ""
echo "This will DROP all existing tables in the 'public' schema first."
read -r -p "Type 'yes' to continue: " CONFIRM
if [ "$CONFIRM" != "yes" ]; then
  echo "Aborted."
  exit 1
fi

COMBINED_FILE=""
SERVICE_STOPPED=0

# Runs on every exit, success or not: a restore that fails (or is interrupted)
# must not leave FermentOS down. A failed replay rolled back, so the data the
# service comes back to is what it had before.
cleanup() {
  [ -n "$COMBINED_FILE" ] && rm -f "$COMBINED_FILE"
  if [ "$SERVICE_STOPPED" = 1 ]; then
    echo ""
    echo "Starting fermentos service..."
    sudo systemctl start fermentos 2>/dev/null || echo "(systemd unit not found — start the app manually)"
  fi
}
trap cleanup EXIT

echo ""
echo "[1/4] Stopping fermentos service (if running)..."
sudo systemctl stop fermentos 2>/dev/null || true
SERVICE_STOPPED=1

echo "[2/4] Building combined wipe + restore script..."
# Wipe the public schema and apply the dump inside a single transaction so
# a corrupt dump rolls back cleanly and leaves the existing data intact.
COMBINED_FILE="$(mktemp -t fermentos_restore.XXXXXX.sql)"
{
  # psql -1 wraps the whole file in a single transaction, so we just
  # prepend the schema wipe — no explicit BEGIN/COMMIT needed.
  # On PostgreSQL 14 and older the public schema belongs to postgres, not to
  # the app's user, which may not drop it; there, drop everything the app's
  # user owns instead. Keep in step with WIPE_SQL in
  # artifacts/api-server/src/routes/backup.ts.
  cat <<'SQL'
DO $$
DECLARE owner oid := (SELECT nspowner FROM pg_namespace WHERE nspname = 'public');
BEGIN
  IF owner IS NULL THEN
    CREATE SCHEMA public;
  ELSIF pg_has_role(owner, 'MEMBER') THEN
    DROP SCHEMA public CASCADE;
    CREATE SCHEMA public;
    GRANT ALL ON SCHEMA public TO PUBLIC;
  ELSE
    EXECUTE format('DROP OWNED BY %I', current_user);
  END IF;
END $$;
SQL
  cat "$BACKUP_FILE"
} > "$COMBINED_FILE"

echo "[3/4] Restoring data from dump (single transaction)..."
if ! psql "$DATABASE_URL" -v ON_ERROR_STOP=1 -1 -f "$COMBINED_FILE"; then
  echo ""
  echo "Error: the backup could not be applied. Nothing was changed (the restore ran in one transaction)."
  exit 1
fi

# A backup from an older release has that release's tables and columns.
# Native installs don't update the schema at startup (only Docker does), so
# bring it up to this release's here, as the in-app restore does. Plain push
# only adds; with no TTY it skips anything that would lose data.
echo "[4/4] Updating the database to this version's schema..."
if ! (cd "$INSTALL_DIR" && pnpm --filter @workspace/db run push); then
  echo ""
  echo "Warning: the data was restored, but bringing it up to this version's schema failed."
  echo "  Run this, then restart FermentOS (sudo systemctl restart fermentos):"
  echo "    cd \"$INSTALL_DIR\" && pnpm --filter @workspace/db run push"
  exit 1
fi

echo ""
echo "Done. The database has been restored from $BACKUP_FILE."
