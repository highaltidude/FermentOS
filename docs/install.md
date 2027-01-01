[FermentOS](../README.md) › [Documentation](README.md)

# Install FermentOS

## Requirements

- A 64-bit Linux host. The quick install needs a Debian-based one (Raspberry Pi OS, Ubuntu, Debian) with `sudo`, `git` and `curl`; the Docker install runs anywhere with Docker Engine and the Compose v2 plugin
- Raspberry Pi 3B+ or newer (Pi 4 recommended) works great, but a mini PC, NAS, or VM works just as well
- At least 8 GB SD card
- Internet connection

## Try the demo

To look around before installing, start the demo: FermentOS with a sample
brewery already in it. It needs Docker Engine and the Compose v2 plugin, and
runs on any machine, not just the one you'll brew with.

```bash
git clone https://github.com/highaltidude/FermentOS.git
cd FermentOS
docker compose -f docker-compose.demo.yml up -d --build
```

Open http://localhost:3001 once it has started (the first build takes a few
minutes). To use another port, put `DEMO_PORT=8123` in front of the command.

What's in it:
- five recipes, with ingredients, hop schedules and a water profile;
- a pale ale six days into its ferment, with an iSpindel reporting every half hour, so its chart keeps moving;
- a Kölsch conditioning, and three kegged beers on tap, tasted and rated, for **Kegerator Mode**;
- ingredients with prices, so batch costs work, and a brewhouse and equipment;
- a simulated Shelly relay for the fermentation chamber, with a [Brew Flow](brew-flows.md) holding the pale ale at its recipe's temperature, plus a temperature alert and a scheduled reminder.

The demo has its own database and its own simulated Shelly, and it never
touches a real install. Change anything you like. Notifications aren't set up,
so nothing is sent anywhere. When you're done, remove it, data and all:

```bash
docker compose -f docker-compose.demo.yml down -v
```

## Quick install

Clone the repo and run the installer:

```bash
git clone https://github.com/highaltidude/FermentOS.git
cd FermentOS
bash install.sh
```

During the install you'll be prompted for the **web port** the app should listen on (default `3000`). Pick any free port between 1–65535; this is the port you'll open in the browser. To skip the prompt (e.g. for unattended installs), set `FERMENTOS_PORT` first: `FERMENTOS_PORT=8080 bash install.sh`.

The script will:
- Install Node.js, pnpm, and PostgreSQL (if not already installed; a Node.js older than 22.12 is replaced with 24)
- Create the database and generate a random secure password
- Create your `.env` file automatically (including the port you chose)
- Install dependencies, run migrations, and build the app
- Register and start the systemd service so it survives reboots

When it finishes, it prints the URL to open in your browser (e.g. `http://192.168.1.42:3000`).

## Docker Installation

Recommended for NAS, mini PC, VM, or anyone already running Docker.

```bash
git clone https://github.com/highaltidude/FermentOS.git
cd FermentOS
bash docker-install.sh
```

The script will prompt for a web port (default 3000), generate secure random credentials, write `.env`, and start the stack. It prints `http://localhost:<port>` when done; from another device use the host's IP instead.

- Data is persisted in a Docker volume (`postgres_data`); uploaded photos are stored in `./data/uploads` and local backups in `./data/backups`
- To update: `bash docker-install.sh`. It fetches the latest code for the branch you are on (`main` or `beta`), rebuilds, and restarts. It resets the checkout to match GitHub, so local edits to tracked files are discarded; `.env` and `./data` are kept
- Always start the stack through the script rather than `docker compose up` directly: it creates `.env` and the `./data` directories with the right ownership, and stamps the build with its version
- The in-app update/rollback system (Settings → System → Updates) is a bare-metal/systemd feature — Docker installs update by pulling and rebuilding the image instead

**Non-interactive / unattended install:**
```bash
FERMENTOS_PORT=7070 bash docker-install.sh
```

**Raspberry Pi / ARM:** the same `bash docker-install.sh`. The image builds for whatever architecture the host is.

**Useful commands:**
```bash
docker compose logs -f app   # stream logs
docker compose ps            # check health status
docker compose down          # stop (data preserved)
```

## Accessing on your local network

The quick installer prints your host's IP when it finishes. You can also find it any time with:

```bash
hostname -I
```

Visit `http://<host-ip>:3000` from any device on the same network. For a stable address, assign your host a static IP in your router's DHCP settings.

---

## Manual installation

<details>
<summary>Click to expand manual step-by-step instructions</summary>

**1. Update the system**
```bash
sudo apt update && sudo apt upgrade -y
```

**2. Install Node.js v24**
```bash
curl -fsSL https://deb.nodesource.com/setup_24.x | sudo -E bash -
sudo apt install -y nodejs
```

**3. Install pnpm**
```bash
npm install -g pnpm
```

**4. Install PostgreSQL and create the database**
```bash
sudo apt install -y postgresql postgresql-contrib
sudo systemctl enable --now postgresql
sudo -u postgres psql <<EOF
CREATE USER fermentos WITH PASSWORD 'your_password_here';
CREATE DATABASE fermentos OWNER fermentos;
GRANT ALL PRIVILEGES ON DATABASE fermentos TO fermentos;
EOF
```

**5. Configure environment**
```bash
cp .env.example .env
nano .env   # fill in DATABASE_URL, and set PORT to the port to browse to
```

**6. Install, migrate, build**
```bash
pnpm install
set -a; source .env; set +a   # export DATABASE_URL and PORT
pnpm --filter @workspace/db run push
pnpm --filter @workspace/api-server run build
BASE_PATH=/ pnpm --filter @workspace/fermentos run build
```

**7. Start**
```bash
node --enable-source-maps artifacts/api-server/dist/index.mjs
```

One process serves both the API and the built frontend, on `PORT`. It needs
`PORT` and `DATABASE_URL` in its environment, which the `set -a` line above
provides for this shell.

This runs the app in the foreground only. `install.sh` additionally creates the
`fermentos` systemd service, and the sudo permissions behind the in-app update,
restart, reboot and HTTPS buttons; without them those buttons and the
`systemctl` commands in these docs do not work.

</details>

---

## Environment variables

`install.sh` and `docker-install.sh` write `.env` for you; this is what the
values mean.

| Variable | Used by | Meaning |
|----------|---------|---------|
| `PORT` | bare metal, dev | Port the app listens on. Required; the server will not start without it |
| `DATABASE_URL` | bare metal, dev | PostgreSQL connection string. Required. Docker builds it from `DB_PASSWORD` |
| `HOST_PORT` | Docker | Port published on the host. Default `3000` |
| `DB_PASSWORD` | Docker | Password for the bundled PostgreSQL. Default `fermentos`; the installer generates a random one |
| `LOG_LEVEL` | all | Server log level. Default `info` |
| `NODE_ENV` | all | `production` for an install; `development` gives readable logs and fuller error messages |
| `BASE_PATH` | build time | URL path the frontend is served under. Default `/` |
| `FERMENTOS_DEMO` | demo | `true` fills an empty database with the [demo](#try-the-demo)'s sample brewery on start. Set by `docker-compose.demo.yml`; leave it unset on a real install |

`FERMENTOS_PORT` and the HTTPS variables are installer inputs, described in the
install and [HTTPS](https.md) sections.
