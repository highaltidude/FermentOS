[FermentOS](../README.md) › [Documentation](README.md)

# Updating & rollback

This section is for bare-metal (systemd) installs. Docker installs update with `bash docker-install.sh` — see [Docker Installation](install.md#docker-installation).

The easiest way to update is from the app itself: **Settings → System → Updates**. **Check for updates** looks for a newer commit; when there is one, **Update now** pulls it, runs migrations, rebuilds, and restarts the services automatically, with a live progress bar. Release notes are shown in-app, and every deploy is recorded in a history log with a one-click rollback if something goes wrong. If installing dependencies, the database migration or the build fails, the update puts the previous version back.

An update is refused while the [backup coverage audit](backups.md) is below 100%, and when the system's Node.js is older than 22.12, which kit-sheet PDF import and SFTP backups need: `install.sh` upgrades an older Node.js, but only on a fresh install, so an install that started on Node.js 20 or an early 22 stays there until you upgrade it (`curl -fsSL https://deb.nodesource.com/setup_24.x | sudo -E bash -`, then `sudo apt-get install -y nodejs`). The update panel shows why it stopped, and nothing is changed. On an unsupported Node.js, kit-sheet PDF import reports that the server, not the file, is at fault. If an update is interrupted and leaves the page stuck, the same panel offers **Force-clear lock** and **Repair install**.

**Channels.** An install follows whichever branch its checkout is on: `main` for stable releases, `beta` for prereleases. To switch, `git checkout beta` (or `main`) in the install directory, then update.

To update manually from the command line instead:

```bash
cd FermentOS
bash update.sh
```

To go back to an earlier deploy from the command line, `bash rollback.sh <commit-hash>`. A rollback restores the code, not the database schema, so restore a backup as well if the newer version changed the tables.

Or step by step:

```bash
cd FermentOS
git pull
pnpm install
set -a; source .env; set +a   # export DATABASE_URL for the next step
pnpm --filter @workspace/db run push
pnpm --filter @workspace/api-server run build
BASE_PATH=/ pnpm --filter @workspace/fermentos run build
sudo systemctl restart fermentos
```

## Send an error log for troubleshooting

This works the same on Docker and bare-metal installs. When something isn't working, open **Settings → System → Updates** and scroll to **Error log**. It lists the server's warnings and errors from the last 30 days, newest first (up to 5,000 are kept). Click an entry to see the details logged with it, such as the error's stack trace. **Errors only** hides the warnings.

**Export for troubleshooting** downloads one text file, `fermentos-diagnostics-<date>-<time>.txt`, to attach to a [GitHub issue](https://github.com/highaltidude/FermentOS/issues) or send to whoever is helping you. It contains:
- your FermentOS version, commit and branch, and whether it runs in Docker or on bare metal;
- Node.js, the operating system, uptime, memory, disk and CPU temperature;
- whether the database is reachable, its PostgreSQL version and size;
- what's set up, as counts and on/off only: sign-in, HTTPS, scheduled backups, notifications, recipes, active brews, sensors, devices and flows;
- the warnings and errors themselves.

Passwords, tokens, keys and cookies are removed before anything is saved to the log, so they never reach the file. Device names and addresses can still appear in error messages, so read the file through before posting it publicly.

The log is kept in the database, so it survives restarts and updates; errors from while the database was unreachable are held in memory and saved once it's back. **Clear** empties it, for example once a problem is fixed and you want to see whether it comes back. The log isn't included in backups.

## Useful commands

```bash
sudo systemctl status fermentos         # check service status
sudo journalctl -u fermentos -f         # tail logs
sudo systemctl restart fermentos        # restart the app
```
