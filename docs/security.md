[FermentOS](../README.md) › [Documentation](README.md)

# Security & API tokens

By default no authentication is required — the API is designed for trusted local network use.

## Sign-in and accounts

Anyone who can reach FermentOS on your network can use it until you turn
sign-in on. Then every page asks for a username and password first.

<p align="center"><img src="screenshots/sign-in.jpg" alt="The sign-in screen" width="560"></p>

1. Open **Settings → System → Integrations → Accounts** and add your account.
   The first one you add also signs this browser in.
2. Add an account for anyone else who brews with you. Everyone has the same
   access; there are no roles.
3. Turn on **Require sign-in**. It can only be turned on from a browser that is
   signed in, so you can't lock yourself out by accident.

Each browser stays signed in for 30 days after it was last used. **Sign out**
is at the bottom of the sidebar (top-left on a phone), and **Sign out
everywhere** under Your Account ends every session for your account, this one
included. Changing your password signs your other devices out; setting someone
else's password from the account list signs them out everywhere.

With sign-in on:

- **Home Assistant, iSpindel, Kegerator Mode and the health check keep working.** The
  always-exempt endpoints listed below stay open, so you don't need to change
  anything on those devices.
- **Scripts need an API token.** Being on the same host no longer counts, so
  external clients without `Authorization: Bearer …` are refused, as with
  token lockdown.
- **Use HTTPS if you can.** Over plain HTTP the password crosses your network
  unencrypted. [Serve FermentOS over HTTPS](https.md)
  takes one switch, and the sign-in cookie is then kept to HTTPS.

Five wrong passwords in a row for one username, from one device, lock further
tries from that device out for 30 seconds, doubling with each further miss up
to 15 minutes. Other devices can still sign in. Behind the bundled HTTPS proxy
the app still sees each device's own address, so someone guessing on one phone
doesn't lock you out on another.

**Locked out?** Run the recovery command on the machine FermentOS runs on. It
talks to the database directly, so it works whether or not the app is running.

```bash
# Bare-metal install: from the FermentOS folder (where install.sh is)
node --env-file=.env artifacts/api-server/dist/auth-cli.mjs disable-sign-in

# Docker
docker compose exec app node artifacts/api-server/dist/auth-cli.mjs disable-sign-in
```

The other commands are `status` (whether sign-in is on, and the accounts),
`reset-password <username>` (prints a new random password and signs that
account out everywhere) and `add-user <username>` (adds an account with a
random password). A new password works straight away, unless you have just
hit the wrong-password lockout: that lives in the running app, so wait it out
(at most 15 minutes) or restart FermentOS.

## API tokens

To make external clients (scripts, Home Assistant, integrations) supply a token, turn on [sign-in](#sign-in-and-accounts). With sign-in on, every request needs either a signed-in browser or a valid token, apart from the always-exempt endpoints below. **Settings → System → Integrations → API Access** then shows **Require API token for external clients** as on.

Earlier versions had a separate lockdown switch that worked without sign-in. Without sign-in the web UI has no credential, so lockdown could only recognise it by the headers a browser sends, and any program on your network can send the same headers. That switch now needs sign-in. If yours was already on without sign-in, it keeps working as before (browser requests from this site's own pages are let through, now only when the browser marks them same-origin), and the panel shows a warning until you turn sign-in on or switch it off.

**Generating a token:** Settings → System → Integrations → API Access → enter a name → choose a scope → **Generate**. Copy the token immediately — it is only shown once.

- **Scope**: tokens are `read` or `write` (default `write`). A `read`-scoped token gets `403` on any `POST`/`PUT`/`PATCH`/`DELETE` request, and on the few reads that hand over the whole database or a stored secret: `GET /api/backup/download`, `GET /api/backup/local-files/:filename/download`, `GET /api/integrations/ispindel/settings` (the ingest token), `GET /api/settings/notifications` (the webhook URL and ntfy topic), `GET /api/integrations/webhooks` (the brew event webhook URL) and `GET /api/admin/auth/status` / `users`. Give Home Assistant and dashboards a `read` token; those need `write`.

**Using a token:**
```
Authorization: Bearer <token>
```

**Always-exempt endpoints** (reachable with no token, even under lockdown):
- `GET /api/healthz`
- `GET /api/admin/repair-script`, `GET /api/admin/sudoers-line` — recovery scripts, must stay reachable from a plain `curl` on the host even if you lock yourself out
- `GET /api/ha/status`, `GET /api/ha/taps` — read-only Home Assistant polling targets
- `POST /api/integrations/ispindel`, `GET /api/integrations/ispindel/status` — the iSpindel device itself can't send a bearer token
- `GET /api/tap-board`, `GET /api/tap-board/photo/:position` — Kegerator Mode's read-only tap list, so a wall tablet needs no account or token

Note: `/api/admin/auth/*` (the token-management endpoints themselves) are **not** exempt, even under lockdown — otherwise an external caller could mint itself a token or disable the lock entirely.

**Other websites can't use your FermentOS through your browser.** The API sends no CORS headers, so a page on another site (or another app on another port of the same machine) can't read its responses, and it refuses any `POST`/`PUT`/`PATCH`/`DELETE` that the browser marks as coming from another site. This holds whether or not sign-in or lockdown is on. Scripts, Home Assistant and the iSpindel aren't browsers and are unaffected. A browser dashboard of your own on another address can't call the API directly; have it go through a server, or poll `/api/ha/status` from Home Assistant.

**Home Assistant example:**
```yaml
sensor:
  - platform: rest
    name: "FermentOS Active Brews"
    resource: http://192.168.1.239:8080/api/ha/status
    headers:
      Authorization: "Bearer <token>"
    value_template: "{{ value_json | length }}"
    scan_interval: 300
```
(See [Home Assistant](home-assistant.md) for the full response shape, or generate a ready-to-paste config from Settings → System → Integrations → Home Assistant.)
