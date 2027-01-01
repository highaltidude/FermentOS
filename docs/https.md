[FermentOS](../README.md) › [Documentation](README.md)

# Serve FermentOS over HTTPS (optional)

Everything in FermentOS works over plain HTTP, and you can skip this section. Turn
HTTPS on if you want what browsers keep for secure sites:

- Chrome's proper **Install app** prompt, and the long-press **Start Boil** shortcut
- the screen staying awake on the boil timer
- later, offline access and web push ([#145](https://github.com/highaltidude/FermentOS/issues/145), [#146](https://github.com/highaltidude/FermentOS/issues/146))

**Why not a self-signed certificate?** Clicking past the browser warning does not
help: Chrome still refuses to install the app or run a service worker on a page
with a certificate error. What works is a small certificate authority of your
own, which each device trusts once. FermentOS sets one up for you with
[Caddy](https://caddyserver.com): it creates a root certificate that lasts ten
years, issues and renews the site certificate from it automatically, and sits in
front of FermentOS on ports 443 (HTTPS) and 80 (HTTP).

iSpindel and Home Assistant keep using plain HTTP — Caddy passes `/api/...` on
port 80 straight through, so an iSpindel set to port 80 needs no changes (if
yours posts to the app's own port, e.g. 3000, that keeps working too). Your old
`http://<pi-ip>:3000` address also keeps working. Every other page on port 80
redirects to HTTPS.

**1. Turn it on**

Open **Settings → System → Integrations → HTTPS**. The panel walks you through
the rest of this section — turning it on, the root certificate download, and the
steps for each kind of device.

*Installed with `install.sh` (the usual Raspberry Pi install):* pick the Pi's
address, optionally add names such as `fermentos.local`, and click **Turn on
HTTPS**. FermentOS installs Caddy, points it at itself, and shows the addresses
to use; **Turn off** puts everything back. If ports 80 or 443 are taken by
something else it stops and says so — choose other ports under the panel's port
option. If the Pi already runs Caddy with its own configuration, it stops too,
rather than replace that configuration and take your other sites offline.

Installing Caddy needs root, which FermentOS gets through a small helper that
`install.sh` puts in place. On an install from before this was added, the panel
shows a one-time command to run on the Pi first:

```bash
curl -sSL http://<pi-ip>:3000/api/admin/repair-script | sudo bash
```

From a shell instead, run `sudo bash enable-https.sh` in the FermentOS folder.
It does the same thing, issuing the certificate for the Pi's IP and for
`<hostname>.local`; set `FERMENTOS_IP` and `FERMENTOS_NAMES` (space-separated)
to choose them yourself, and `HTTP_PORT` / `HTTPS_PORT` to move off 80/443.

*Installed with Docker (on a Pi or anything else):* the app runs in a container
and can't add a service to your compose setup, so the panel generates the lines
for you and shows when Caddy is up. Add them to `.env` in the FermentOS folder,
then run `docker compose up -d`:

```bash
COMPOSE_PATH_SEPARATOR=:          # lets the next line work on Windows too
COMPOSE_FILE=docker-compose.yml:docker-compose.https.yml
FERMENTOS_IP=192.168.1.50        # this machine's LAN IP
FERMENTOS_NAMES=fermentos.local  # optional extra names, space-separated
```

`COMPOSE_FILE` makes every later `docker compose` command, including
`docker-install.sh` and updates, include Caddy. `HTTP_PORT` / `HTTPS_PORT` move
it off 80/443 if those are taken.

**2. Reserve the IP address.** The certificate names the Pi's IP, so give the Pi
a fixed address in your router's DHCP settings. If the IP ever changes, choose
the new address in Settings and re-apply (or re-run `enable-https.sh`, or update
`FERMENTOS_IP`) — devices keep trusting the same root, so there's nothing to
redo on them. `<hostname>.local` names work on
iPhone, Mac, Windows and Linux, and on Android 12 or later; use the IP on older
Android phones.

**3. Trust the root certificate on each device.** Download it from
`http://<pi-ip>/root.crt`, then:

- **iPhone / iPad:** open the download and allow the profile, install it under
  **Settings → General → VPN & Device Management**, *then* turn it on under
  **Settings → General → About → Certificate Trust Settings**. Skipping that
  last switch is the usual reason it "doesn't work".
- **Android:** **Settings → Security → More security settings → Encryption &
  credentials → Install a certificate → CA certificate**, and pick the
  downloaded file. (Menu names vary a little by phone maker; search Settings for
  "CA certificate".)
- **Windows:** double-click the file → **Install Certificate** → **Local
  Machine** → **Trusted Root Certification Authorities**.
- **Mac:** double-click to add it to Keychain Access, open it, and set
  **When using this certificate** to **Always Trust**.
- **Firefox (desktop):** uses its own list — **Settings → Privacy & Security →
  View Certificates → Authorities → Import**.

Now open `https://<pi-ip>` and install FermentOS from there as described in
[Install it on your phone](phone-app.md).

**Keep the CA private.** The root's private key lives on the Pi (Docker: the
`caddy_data` volume; native: `/var/lib/caddy`). Anyone holding it could
impersonate *any* website to the devices that trust your root, so never copy it
anywhere shared. To undo everything, click **Turn off** in Settings or run `sudo bash enable-https.sh --disable`
(or remove the `COMPOSE_FILE` line and run `docker compose up -d
--remove-orphans`), and remove the certificate from each device.

**Other ways to get HTTPS**, if they suit you better:

- **Tailscale** — if every device you use already runs Tailscale, `tailscale
  serve` can put FermentOS on your tailnet name with a publicly-trusted
  certificate, so there's no root to install. Devices without Tailscale can't
  reach that address.
- **Chrome flag (one device, for testing)** — `chrome://flags` → *Insecure
  origins treated as secure* → add `http://<pi-ip>:3000`. Chrome on that device
  then treats FermentOS as secure. Handy for a quick try; not something to rely on.
