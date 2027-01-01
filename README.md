# FermentOS

## What is FermentOS

> Self-hosted homebrewing management for the serious brewer.

FermentOS keeps your whole brewery in one place — recipes, batches, ingredients,
and equipment — running entirely on hardware you own. Put it on a Raspberry Pi,
a mini PC, a NAS, or a spare VM on your home network, then open it from any
browser or your phone. There is no cloud account, no subscription, and your
brewing data never leaves the house.

If you use an iSpindel hydrometer, FermentOS reads gravity and temperature from
it automatically for the whole ferment, charts the progress, and messages your
phone when a batch needs attention.

With a Shelly relay or The Pill, it also controls temperature over your local
network, with no cloud in the loop: hold a fermenter at temperature, cold crash
after conditioning, or run a pump on a timer. And it fails off. While FermentOS
holds a relay on, it keeps renewing a short countdown on the Shelly itself, so
if the Pi crashes or the Wi-Fi drops, the relay switches itself off within 90
seconds.

**Who is it for**

- Homebrewers who want to own their data outright
- Anyone already running Home Assistant or a home server
- Brewers who have outgrown a spreadsheet
- Anyone after a self-hosted alternative to an Inkbird or BrewPi controller plus Brewfather

**Highlights**

- Recipes, brew sessions, ingredients, and equipment in one place
- Local temperature control with Shelly relays and The Pill: hold a temperature, cold crash, run timers
- Hardware fail-safe: the Shelly's own countdown switches a relay off if FermentOS, the Pi or the Wi-Fi goes quiet
- Automatic gravity and temperature logging from an iSpindel
- Alerts to your phone when a ferment goes off the rails
- Water chemistry, hop bitterness (IBU), carbonation and batch cost calculators
- Installs to your home screen like an app
- Kegerator Mode: a tap list for a tablet by your kegerator
- A one-command demo with a sample brewery, to look around before installing
- Home Assistant integration, backups, and one-click updates

**New here?** Start with the [Quick start](#quick-start) below, then
[Your first brew](docs/first-brew.md) takes you from install to a tracked batch.

## Screenshots

![Brewery Overview Dashboard](docs/screenshots/dashboard.jpg)
*Dashboard — at-a-glance brewery overview with active fermentations and recent sessions*

| Recipes | Brew Log |
| :---: | :---: |
| ![Recipes](docs/screenshots/recipes.jpg) | ![Brew Log](docs/screenshots/brew-sessions.jpg) |
| Browse and search your recipe book | Track every batch from grain to glass |

![Ingredients](docs/screenshots/inventory.jpg)
*Ingredients — keep tabs on malts, hops, yeast, and adjuncts with expiration tracking*

![iSpindel Integration](docs/screenshots/iSpindel_Integration.PNG)

*iSpindel Integration — live gravity and temperature tracking with fermentation insights*

![Settings](docs/screenshots/settings.jpg)
*Settings — manage beer styles, unit system, ingredient enforcement, scheduled SFTP backups, accounts and sign-in, API access, in-app updates, and host reboots*

![Kegerator Mode, Modern theme](docs/screenshots/kegerator-modern.jpg)
*Kegerator Mode — a full-screen tap list for a tablet by the kegerator, here in the Modern theme with the Brewing now panel graphing what is fermenting and conditioning*

![Kegerator Mode, English Pub theme](docs/screenshots/kegerator-pub.jpg)
*The English Pub theme: wood panelling, bottle-green boards and brass*

<p align="center"><img src="docs/screenshots/kegerator-portrait.jpg" alt="Kegerator Mode on an upright tablet" width="420"></p>

*Held upright, the taps line up above the Brewing now panel (Plain theme)*

## Features

Each line links to its guide; [Features](docs/features.md) has the full details.

### Brewing
- **Recipe manager**: ingredients, steps, gravity targets, ABV, IBU and colour, with [version history, forks and scaling](docs/everyday-use.md)
- **Kit import**: read a MoreBeer or Northern Brewer kit PDF, or a BeerXML file from BeerSmith, Brewfather or Brewer's Friend, into a recipe ([guide](docs/first-brew.md))
- **Brew log**: every batch from brew day through fermenting, conditioning and packaging, with stage history ([guide](docs/first-brew.md))
- **Boil timer**: counts down the boil and calls each hop addition from the recipe, on your phone too
- **Dry hop reminders**: a reminder on the day each dry hop goes in, until you mark it added
- **Tasting and rating**: score a finished batch, tag off-flavours, and see each recipe's average
- **Ingredients**: stock, expiry dates, supplier prices and alpha acid, with optional stock checks and deduction on brew day
- **Equipment and brewhouse profiles**: your kit, and your setup's volumes, efficiency and boil-off

### Calculators
- **Water chemistry**: brewing salt additions to reach a target profile from your own tap water, kept with the recipe and scaled on brew day ([guide](docs/everyday-use.md))
- **Hop bitterness (IBU)**: Tinseth or Rager, whirlpool hops counted by how hot they stand, and recipe pages work out their IBU from the hops
- **Carbonation**: priming sugar for bottles or regulator pressure for a keg
- **Batch cost**: what a recipe costs at any batch size, from your ingredient prices
- **ABV and attenuation** from OG and FG

### Fermentation and hardware
- **iSpindel**: gravity, temperature, battery and tilt logged automatically for the whole ferment ([guide](docs/ispindel.md))
- **Fermentation tracker**: temperature and gravity charted over time, with hand-entered readings too
- **Alerts to your phone**: temperature drift, stalled fermentation or a quiet sensor, through ntfy or a webhook, even with the app closed ([guide](docs/alerts.md))
- **Auto-advance**: moves a batch on to conditioning once its gravity has stopped moving
- **Shelly relays and The Pill**: switch a heat wrap, fridge or pump over your local network, by hand or on a timer ([guide](docs/shelly.md))
- **Brew temperature control** *(experimental)*: hold a brew at its ideal fermentation, then conditioning, temperature with a probe and heating or cooling relays ([guide](docs/shelly.md#6-control-a-brews-temperature))
- **Brew Flows** *(experimental)*: automations for your relays, such as holding temperature, cold crashing after conditioning, timers and temperature alerts ([guide](docs/brew-flows.md))
- **Fails off**: a relay a flow holds on switches itself off within 90 seconds if FermentOS, the Pi or the Wi-Fi goes quiet; a stale reading or an unreachable relay switches everything off and tells you; relays come back off after a power cut ([Brew Flows](docs/brew-flows.md#what-keeps-it-safe), [Shelly](docs/shelly.md#3-make-it-fail-safe))

### Kegerator and taps
- **Kegerator Mode**: a full-screen tap list for a tablet by your kegerator, in several themes, with what's brewing alongside ([guide](docs/taps.md))

### Integrations
- **Home Assistant**: REST sensors for your brews and taps, with the configuration, a Lovelace card and a tap list card written for you ([guide](docs/home-assistant.md))
- **Brew event webhooks**: a JSON POST to n8n, Make, Node-RED or your own scripts when a batch changes stage or goes on or comes off a tap ([guide](docs/webhooks.md#brew-event-webhooks))
- **API**: everything the app does, over a documented REST API, with optional tokens ([reference](docs/api-reference.md))

### Running it
- **Installs like an app** on your phone's home screen ([guide](docs/phone-app.md)), with **optional HTTPS** from its own local certificate authority ([guide](docs/https.md))
- **Updates and rollback** from inside the app, with release notes and an error log to send for troubleshooting ([guide](docs/updating.md))
- **Backups**: local and scheduled SFTP, restore from a file or from history, and an audit that checks every table is covered ([guide](docs/backups.md))
- **Sign-in and API tokens**: optional accounts for each brewer, and tokens with read or write scopes ([guide](docs/security.md))
- **System health, brew page layout, units and reading retention**: host CPU, memory, disk and network; cards in your order; imperial, metric or both; old readings tidied nightly

## Quick start

**Try the demo first.** With Docker, one command starts FermentOS with a sample
brewery already in it: brews at every stage, a live fermentation chart, three
beers on tap and a Brew Flow running a simulated Shelly relay. It has its own
database and never touches a real install.

```bash
git clone https://github.com/highaltidude/FermentOS.git
cd FermentOS
docker compose -f docker-compose.demo.yml up -d --build
```

Then open http://localhost:3001. [Try the demo](docs/install.md#try-the-demo)
explains what's in it and how to remove it.

To install it for real, on a Raspberry Pi or any Debian-based 64-bit Linux host:

```bash
git clone https://github.com/highaltidude/FermentOS.git
cd FermentOS
bash install.sh
```

Or with Docker, anywhere Docker Engine and the Compose v2 plugin run:

```bash
git clone https://github.com/highaltidude/FermentOS.git
cd FermentOS
bash docker-install.sh
```

Both ask for a web port (default 3000) and print the address to open when they
finish. [Install FermentOS](docs/install.md) has the requirements and the
details, then [Your first brew](docs/first-brew.md) takes you to a tracked batch.

## Documentation

- [Features](docs/features.md) in full
- **Getting started:** [Install](docs/install.md) · [Your first brew](docs/first-brew.md) · [Alerts on your phone](docs/alerts.md) · [Install it on your phone](docs/phone-app.md) · [What's on tap](docs/taps.md) · [HTTPS](docs/https.md) · [iSpindel](docs/ispindel.md) · [Shelly relays](docs/shelly.md) · [Brew Flows](docs/brew-flows.md) · [Everyday use](docs/everyday-use.md)
- **Advanced:** [Updating & rollback](docs/updating.md) · [Backups](docs/backups.md) · [Home Assistant](docs/home-assistant.md) · [Webhooks](docs/webhooks.md) · [Security & API tokens](docs/security.md) · [API reference](docs/api-reference.md) · [Development](docs/development.md)

## License

Copyright (c) 2026 Drew Rollins (highaltidude).

FermentOS is free software, licensed under the [GNU Affero General Public License v3.0](LICENSE) (AGPL-3.0-only). You can run, study, change and share it; if you distribute a modified version, or run one as a service for other people, you must make its source available under the same license.

Releases up to and including 1.25.0 were published under the MIT License, and stay under it.
