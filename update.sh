#!/usr/bin/env bash
set -euo pipefail

# ─────────────────────────────────────────────
#  FermentOS — Update Script
# ─────────────────────────────────────────────

INSTALL_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
LOG_FILE="${INSTALL_DIR}/update.log"
LOCK_FILE="${INSTALL_DIR}/update.lock"

exec > >(tee -a "$LOG_FILE") 2>&1

# The api-server route writes update.lock before spawning us; we clear it on
# exit so the UI can surface "in progress" while we run and "done" the moment
# we exit. Trap covers all exit paths — success, errors, signals.
# SUDO_ERR is a private temp file rather than a fixed /tmp path another local
# user could plant a symlink at.
SUDO_ERR="$(mktemp)"
trap 'rm -f "$LOCK_FILE" "$SUDO_ERR"' EXIT

echo ""
echo "=== Update started at $(date) ==="

cd "$INSTALL_DIR"

# FermentOS needs Node.js 22.12 or newer (MIN_NODE in
# artifacts/api-server/src/lib/nodeVersion.ts); on older versions kit-sheet PDF
# import and SFTP backups fail. install.sh upgrades an older Node, but only on a
# fresh install, so check here too, before anything is pulled or rebuilt.
NODE_OK="$(node -p 'const [a,b]=process.versions.node.split(".").map(Number); a > 22 || (a === 22 && b >= 12) ? 1 : 0' 2>/dev/null || echo 0)"
if [ "$NODE_OK" != "1" ]; then
  echo "ERROR: FermentOS needs Node.js 22.12 or newer, but this system has $(node --version 2>/dev/null || echo 'no Node.js')."
  echo "  Nothing was changed. Upgrade Node.js, then update again:"
  echo "    curl -fsSL https://deb.nodesource.com/setup_24.x | sudo -E bash -"
  echo "    sudo apt-get install -y nodejs"
  exit 1
fi

# Ignore file permission changes so chmod never blocks a future pull.
git config core.fileMode false
echo "  Resetting local changes before pull..."
git reset --hard HEAD

echo "[1/5] Pulling latest changes from GitHub..."
# Recover from a detached HEAD (the state left behind by a rollback). Without
# this, `git pull --ff-only` fails with "You are not currently on a branch."
# and the update aborts cryptically. We try `main` first, then `master`, so
# both upstream conventions work.
if ! git symbolic-ref -q HEAD >/dev/null; then
  echo "  Detached HEAD detected — checking out a branch to resume updates."
  if git show-ref --verify --quiet refs/heads/main; then
    git checkout main
  elif git show-ref --verify --quiet refs/heads/master; then
    git checkout master
  else
    echo "ERROR: cannot find a 'main' or 'master' branch to check out from a detached HEAD." >&2
    exit 1
  fi
fi
PREVIOUS_HASH=$(git rev-parse --short HEAD)
echo "  Current version: $PREVIOUS_HASH"
git pull --ff-only

# A failure after the pull but before the build would otherwise leave the new
# commit checked out with the old build still in dist, so the app would report
# the update as installed when it never ran. Nothing has been restarted yet, so
# putting the code back is enough: the running service is still the old build.
undo_pull() {
  echo ""
  echo "  Putting the code back to $PREVIOUS_HASH..."
  git reset --hard "$PREVIOUS_HASH"
  pnpm install --no-frozen-lockfile || echo "  (reinstalling the previous dependencies failed too — run 'pnpm install' before the next restart)"
  echo "  The previous version is still running; nothing was restarted."
}

echo "[2/5] Installing dependencies..."
if ! pnpm install --no-frozen-lockfile; then
  echo ""
  echo "ERROR: Installing dependencies failed."
  undo_pull
  exit 1
fi

echo "[3/5] Running database migrations..."
set -a
# shellcheck disable=SC1091
source "${INSTALL_DIR}/.env"
set +a
if ! pnpm --filter @workspace/db run push; then
  echo ""
  echo "ERROR: The database migration failed."
  undo_pull
  exit 1
fi

build_and_rollback_on_failure() {
  if ! { pnpm --filter @workspace/api-server run build && \
         BASE_PATH=/ pnpm --filter @workspace/fermentos run build; }; then
    echo ""
    echo "ERROR: Build failed — automatic rollback to $PREVIOUS_HASH is starting..."
    bash rollback.sh "$PREVIOUS_HASH"
    exit 1
  fi
}

echo "[4/5] Building application..."
build_and_rollback_on_failure

echo "[5/5] Restarting services..."
# `sudo -n` runs non-interactively — it succeeds only if a NOPASSWD sudoers
# entry exists for this exact command. If it doesn't, sudo would normally
# block waiting for a password we can't provide (no TTY when this script is
# invoked by the api-server), which is what historically made the in-app
# Update bar freeze at 95%. Bail out early with an actionable message instead.
if ! sudo -n systemctl restart fermentos 2>"$SUDO_ERR"; then
  echo ""
  echo "ERROR: Could not restart the fermentos service via sudo."
  echo "  sudo said: $(cat "$SUDO_ERR" 2>/dev/null | head -3)"
  echo ""
  echo "  The most likely cause is a missing NOPASSWD sudoers entry. Re-run"
  echo "  the installer once from a shell to install it:"
  echo ""
  echo "    cd \"${INSTALL_DIR}\" && bash install.sh"
  echo ""
  echo "  After that, the in-app Update / Restart / Reboot buttons will work."
  exit 1
fi

echo "=== Update complete at $(date) ==="
