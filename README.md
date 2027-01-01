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

**Who is it for**

- Homebrewers who want to own their data outright
- Anyone already running Home Assistant or a home server
- Brewers who have outgrown a spreadsheet

**Highlights**

- Recipes, brew sessions, ingredients, and equipment in one place
- Automatic gravity and temperature logging from an iSpindel
- Alerts to your phone when a ferment goes off the rails
- Installs to your home screen like an app
- Kegerator Mode: a tap list for a tablet by your kegerator
- Home Assistant integration, backups, and one-click updates

**New here?** Start with [Getting started](#getting-started) — it takes you from
install to a tracked first batch.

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

- **Recipe manager** — Store your recipes with full ingredient lists and step-by-step instructions, plus gravity targets, ABV, IBU, and color. Ingredients and steps are editable in place, and a recipe starts its own brew session in one click
- **Kit import** — Upload the recipe PDF from a MoreBeer kit, or the instructions PDF from a Northern Brewer kit, and FermentOS reads the ingredients, hop schedule, stats and suggested yeasts into a recipe for you to check before it is saved. A sheet that covers the LME, DME and All-Grain kits becomes one recipe with three versions; you pick the version each time you brew, and only that version's ingredients are deducted from stock and called on the boil timer. BeerXML files from BeerSmith, Brewfather, Brewer's Friend and other brewing software import the same way, mash schedule included
- **Brew log** — Track every batch from grain to glass through four stages: Brew Day → Fermenting → Conditioning → Packaged, recording whether the finished batch went into a keg or into bottles
- **Boil timer** — A brew-day countdown that pulls the boil length and hop schedule from the recipe, ticks additions off as you go, and beeps at each addition and at flameout. With alerts set up, your phone gets each addition on time even when it is locked. See [Your first brew](#your-first-brew)
- **Dry hop reminders** — Give each dry hop a day of conditioning and the recipe gets a Dry Hop Schedule. When a batch reaches that day, your phone is reminded every 6 hours (adjustable) until you mark the addition as added on the brew page. No sensor needed
- **Stage history** — Every stage change is timestamped and kept, so you can see exactly when a batch moved and how long each stage took
- **Fermentation tracker** — Temperature and gravity over time on an interactive chart, filled in automatically if you have an iSpindel. Readings you enter by hand can also carry pH and notes
- **Alerts to your phone** — FermentOS watches every active batch that has a sensor assigned and messages you when the temperature drifts, fermentation stalls, or a sensor goes quiet — even with the app closed. Temperature is checked against the fermentation range while fermenting and an optional separate conditioning range (for a cold crash or lagering) while conditioning. See [Get alerts on your phone](#get-alerts-on-your-phone)
- **Install on your phone** — Add FermentOS to your home screen and it opens full-screen like a native app. See [Install it on your phone](#install-it-on-your-phone)
- **Optional HTTPS** — Turn it on from Settings (or with one command) to put FermentOS behind HTTPS with its own local certificate authority, for the full app install and the screen staying awake during the boil. iSpindel and Home Assistant stay on plain HTTP. See [Serve FermentOS over HTTPS](#serve-fermentos-over-https-optional)
- **Tasting and rating** — Score a finished batch on appearance and aroma, flavor and balance, and mouthfeel and carbonation (1–5 each) plus an overall 1–10, tag off-flavors, note whether you would brew it again, and attach a photo. Scores roll up to an average on the recipe, so each recipe carries the record of every batch brewed from it
- **Recipe version history** — Every batch keeps a copy of its recipe as brewed, so the recipe page shows what changed from one brew to the next and since the last one. **Fork** a recipe to try a variation as its own recipe, keeping its Brew Flow links, with stats across every version. See [Your first brew](#your-first-brew)
- **Recipe scaling** — **Scale** a recipe to any batch size, in gallons or litres, and get a copy with every ingredient and water salt recalculated, previewed before you save it. A brew session whose batch size differs from its recipe's scales too: the boil timer, dry hop reminders and the stock taken from inventory all use the amounts for that batch. See [Your first brew](#your-first-brew)
- **Recipe IBU** — Give each hop its alpha acid and the recipe page works out the IBU from the hops, beside the one it was saved with, and saves it when you say. A hop without its own alpha acid uses the one on your Ingredients page
- **Ingredients** — Malts, hops, yeast, and adjuncts with quantities and expiry dates, and the alpha acid of each hop. Compare prices across several suppliers per item, with a preferred supplier shown at a glance. Optionally block a brew day when you are short of something, and deduct what the recipe uses from stock when you start one. Stock follows the batch: change its recipe or version and the difference is put right, and delete a batch on brew day and its ingredients go back
- **Kegerator Mode** — Set up your kegerator's taps, put a packaged batch on each, and open a full-screen tap list on a tablet by the kegerator. Each tap shows the beer's name, style, ABV, IBU, gravities, a glass in the beer's colour with optional rising bubbles, your tasting notes and photo. Choose a plain, English pub or modern look, and optionally show what's fermenting alongside, with its temperature and gravity graph. It looks right in portrait or landscape, refreshes itself, and opens without signing in. See [Show what's on tap](#show-whats-on-tap)
- **Equipment** — A register of your kit: category, condition, brand and model, serial number, purchase date and price
- **Brewhouse profiles** — Save your setup on the Equipment page: batch volume into the fermenter, brewhouse efficiency, boil off per hour, trub/chiller loss and boil time. Keep several (say, a stovetop kettle and an outdoor rig) with one as the default. New recipes take their batch size and efficiency from it, and the recipe page shows the pre-boil and post-boil volumes and starts the water calculator at the pre-boil volume
- **Auto-advance to Conditioning** — Move a sensor-monitored batch on once it has attenuated and its gravity has stopped moving. It is checked in the background every five minutes, whether or not anyone has the app open, can notify you when it happens, and can be set globally or per batch
- **iSpindel integration** — Live gravity, temperature, battery, and tilt from iSpindel Wi-Fi hydrometers. Devices register themselves on their first reading and appear on the brew session page once assigned
- **Shelly relays and The Pill** — Switch a heat wrap, fridge or pump with a Shelly relay over your local network (Shelly 1 SHSW-1, or any Gen2+ device: Plus, Pro, Gen3, Gen4), by hand or for a set number of minutes that the relay itself counts down. A DS18B20 temperature probe is read too, from a Shelly add-on or from **The Pill by Shelly** in OneWire mode, and can be logged to a brew like an iSpindel or drive a Brew Flow. With several probes on one device (say, wort and room), each is its own sensor with its own history and brew, and you choose which one controls. Put a second probe on a brew as a **reference** (an ice bath, the room) and it gets its own chart, kept out of the brew's fermentation data and alerts. A Pill in SSR mode works as a two-channel relay. Each brew shows how long its heating and cooling relays ran, by hour or by day. Each device shows its live state, temperature, signal and last-seen time. See [Connect a Shelly relay](#connect-a-shelly-relay)
- **Brew temperature control** *(Experimental)* — On a brew's page, pick a probe (such as The Pill) and a heater and/or cooler relay, and FermentOS holds the brew at its ideal fermentation, then conditioning, temperature. See [Control a brew's temperature](#6-control-a-brews-temperature)
- **Brew Flows** *(Experimental)* — Automations that switch your Shelly relays: hold a fermenter at temperature from an iSpindel or a Shelly probe, or run a relay on a schedule, and cold crash automatically a set number of days into conditioning. A flow can also just alert you when a temperature goes too high or low, say an ice bath warming up, with a re-arm margin and optional reminders. Flows can follow each brew's own temperatures and be linked to recipes, so they only run while a batch of that recipe is on their sensor. Start from a template or build your own from triggers, conditions and actions on a drag-and-drop canvas that shows each step's live state. Relays fail off if a reading goes stale, a relay drops off the network or FermentOS itself stops, and you are notified when that happens. Times of day follow the **Timezone** you set under Settings → Brewing. See [Automate with Brew Flows](#automate-with-brew-flows)
- **Home Assistant integration** — REST endpoints for your sensors and your taps, plus a settings panel that writes the `configuration.yaml` block, a Lovelace card and a tap list card for you, and an optional automation that updates the tap list the moment a keg goes on or comes off
- **Brew event webhooks** — A JSON POST to n8n, Make, Node-RED or your own scripts whenever a batch changes stage, is packaged, or goes on or comes off a tap. See [Send brew events to an automation tool](#send-brew-events-to-an-automation-tool)
- **Beer styles** — Keep your own style list, used as the dropdown when creating recipes
- **Units** — Imperial, metric, or both. Controls the units offered in the ingredient form; existing entries keep what they were saved with
- **Dashboard** — What is fermenting right now and what you brewed recently, at a glance
- **Calculators** — ABV and attenuation from OG and FG, and a water chemistry calculator that suggests brewing salt additions to reach a target profile from your own tap water (saved once, prefilled after), and a carbonation calculator that gives priming sugar amounts for bottling or regulator pressure for force-carbonating a keg, with target CO₂ levels by style. A hop calculator works out IBU from hop additions (Tinseth or Rager, with whirlpool hops counted by how hot they stand) and how much of a hop hits a target IBU. A recipe can keep its water: the target and salt additions show on the recipe, and brew day lists the additions scaled to the batch. A batch cost calculator prices any recipe at any batch size from the prices on your Ingredients page, converting between units, and gives the cost per pint or per litre; recipe and brew pages show what the batch costs too. See [Everyday use](#everyday-use)
- **System health** — Live CPU, memory, disk, and network for the host, refreshed every 5 seconds, with historical trend charts (CPU history is the average over each 5-minute sample interval)
- **Brew page layout** — Choose the order of the cards on a brew's page and hide the ones you don't use, such as the Heating & cooling chart if you have no relays. Set once in Settings, the same on every device
- **Reading retention** — Each night, delete readings older than 30 days from sensors not assigned to any brew (adjustable, or keep forever), and optionally old readings from packaged batches (off by default). Each sensor always keeps its latest reading
- **Backups** — Local backups and scheduled SFTP export, restore from a file or from history, and a coverage audit that checks every database table is actually accounted for
- **Updates and rollback** — Update from inside the app with a live progress bar, read the release notes in place, and roll back to a previous deploy in one click (bare-metal installs; Docker updates by rebuilding the image)
- **Error log** — Warnings and errors from the last 30 days under Settings → System → Updates, with an export to send for troubleshooting: one text file with the log, your version and system details, passwords and tokens removed. See [Send an error log for troubleshooting](#send-an-error-log-for-troubleshooting)
- **Sign-in** — Optionally require a username and password for the web UI, with an account for each person who brews. Each browser stays signed in for 30 days, and you can sign out everywhere. Home Assistant and iSpindel keep working. See [Sign-in and accounts](#sign-in-and-accounts)
- **API tokens** — Optionally lock the API so only clients you approve can reach it, with per-token read or write scopes. The browser UI keeps working either way

---

## Getting started

Install FermentOS, brew something, get alerts on your phone, and put the app
on your home screen. Each section stands on its own — skip anything that does
not apply to you.

### Install FermentOS

#### Requirements

- A 64-bit Linux host. The quick install needs a Debian-based one (Raspberry Pi OS, Ubuntu, Debian) with `sudo`, `git` and `curl`; the Docker install runs anywhere with Docker Engine and the Compose v2 plugin
- Raspberry Pi 3B+ or newer (Pi 4 recommended) works great, but a mini PC, NAS, or VM works just as well
- At least 8 GB SD card
- Internet connection

#### Quick install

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

#### Docker Installation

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

#### Accessing on your local network

The quick installer prints your host's IP when it finishes. You can also find it any time with:

```bash
hostname -I
```

Visit `http://<host-ip>:3000` from any device on the same network. For a stable address, assign your host a static IP in your router's DHCP settings.

---

### Your first brew

Once FermentOS is running, this is the shortest path to a batch you can watch
ferment. It takes about ten minutes.

**1. Add a beer style**

Go to **Settings → Brewing → Beer Styles** and add the styles you actually
brew. Recipes pick their style from this list, so adding one or two first saves
a detour later. (You can also type a style by hand on the recipe.)

While you are in **Settings → Brewing**, **Brewery Name** sets the heading on
the Dashboard, and **Fermentation Temperature → Temperature Unit** switches the
temperatures FermentOS shows (ranges, alerts, readings, the fermentation
chart) between °F and °C. Readings you type in by hand are entered in that unit
too.

**2. Create a recipe**

**Recipes → New Recipe.** Give it a name, pick the style, and set your batch
size. Add the grain bill, hops, and yeast, and optionally the mash and boil
steps.

If you have set up a **brewhouse profile** under **Equipment**, the default one
is picked for you and fills in the batch size and efficiency. Not sure of your
numbers? Start with 72% efficiency, about 1 gal (3–4 L) an hour of boil off and
0.5 gal (1–2 L) left in the kettle, then adjust them after your first brew. The
recipe page then shows how much wort to collect before the boil.

Brewing a MoreBeer or Northern Brewer kit? **Recipes → Import** reads the kit's
PDF instead: MoreBeer's recipe sheet, or Northern Brewer's kit instructions.
Download the PDF from the kit's product page (a scan of the printed sheet will
not work — it has no text to read), upload it, and check what was read before
saving. FermentOS works out which supplier the sheet is from.

- **Style** is not printed on the sheet, so pick one. If a Northern Brewer
  kit's description names one of your styles, it is picked for you.
- Anything the sheet leaves out is flagged at the top — usually an amount, such
  as the clarifier's — and has to be filled in or removed before you can save.
- The sheet suggests several yeasts. Pick the one you will use and it is added
  as an ingredient; the full list stays in the notes.
- Kit names rarely match what you call things. If you track stock, change each
  name to the matching item from **Ingredients** — start typing and pick it from
  the list.

When the sheet covers the LME, DME and All-Grain kits, all three are saved as
**one recipe with three versions**. Shared ingredients appear once; the ones
that differ are marked with the versions they belong to. The recipe page shows
one version at a time, and each ingredient's **Used in** setting can be changed
when you edit it. MoreBeer kits are 5 gallons, which is what the import assumes unless the sheet
states a batch size ("10 gallon batch"). Volumes of water in the tips don't count.

A Northern Brewer sheet is one version: extract and all-grain kits come with
their own sheets. Its hop times, stats box and suggested yeasts are read from
page one. The boil length, and when the other fermentables go in (corn syrup
at flameout, say), come from the brew-day steps on page two. The
sheet's schedule fills in the recipe's days per stage: primary as
**Fermenting**, secondary as **Conditioning** and bottle conditioning as
**Packaged**. The steep temperature and priming amounts go into the notes; the
rest of the walkthrough is the same for every kit and is left out.

Coming from other brewing software? **Recipes → Import** also takes a
**BeerXML** file (.xml), the format BeerSmith, Brewfather, Brewer's Friend and
most others export. You check it on the same screen before anything is saved.

- If the file holds several recipes, you pick the one to import. Choose the
  file again to import another.
- Amounts are converted to your unit system (**Settings → Brewing → Unit System**). Each yeast
  comes in as one packet, with its lab and product code in its notes.
- The file's style is picked when it matches one of yours; otherwise pick one.
- The mash schedule and the boil come in as recipe steps, followed by a step
  for each timed addition: first-wort hops, boil additions by minutes left
  (several at the same time share a step), whirlpool and dry hops. The
  ingredients keep their times too, so the boil timer still calls them. The yeast's
  temperature range becomes the fermentation range, with the recipe's primary
  temperature as the ideal. Primary, secondary and aging times fill in
  **Fermenting**, **Conditioning** and **Packaged**.
- Dry hops come in without a day: BeerXML records how long they stay in, not
  when they go in, so set the day of conditioning yourself.
- Each hop's alpha acid comes in as its **Alpha acid %**. Kit sheets don't print
  it, so add it to a kit's hops from the packets if you want IBU worked out.
- Water profiles and equipment are not imported; the water profile's name is
  kept in the notes.

Set the **fermentation temperature range** while you are here. It is optional,
but it is what lets FermentOS tell you later that a batch is running hot — see
step 7.

If the beer spends conditioning at a different temperature — a cold crash, a
lager, warm bottle conditioning — also set the **conditioning temperature
range**. Leave it blank and FermentOS stops checking temperature once the batch
moves to Conditioning.

For the boil timer, set each boil hop's **Use** to **Boil**. A field appears for
the **minutes left in the boil** when it goes in: 60 for bittering, 15 for
flavor, 0 for flameout. Set whirlpool hops to **Whirlpool**; they are called at
flameout. On a recipe you have already saved, click **+ time** (or the
existing **@ 15 min**) next to a boil or whirlpool ingredient to set or change it.
The pencil beside any ingredient edits the rest: name, amount, unit, type, use
and notes.
A boil addition with no time is listed on the boil page under **No time** and
gets no alert; set its time there or on the recipe to schedule it. A boil step with a
duration sets the boil length; without one, FermentOS uses your longest boil
addition, or 60 minutes.

For dry hops, set the **Use** to **Dry hop** and fill in the **day of
conditioning** it goes in: 0 is the day the batch moves to Conditioning, 3 is
three days after. The recipe page lists them in a **Dry Hop Schedule** card
(its **Add dry hop** button fills in the hop type and use for you). Days are
counted from when the batch last entered Conditioning, so a batch you move
there late gets its dry hops late too. A dry hop with no day is listed but gets
no reminder.

**3. Stock your ingredients** *(optional)*

**Ingredients** is where malts, hops, yeast, and adjuncts live, with quantities
and expiry dates. A hop can carry its **alpha acid %** from the packet, for
working out IBU. Each item can list several suppliers with their price per
unit. Star the one you usually buy from and it shows on the item's row;
otherwise the cheapest is shown. You can skip this entirely and come back to it.

It becomes required only if you turn on **Settings → Brewing → Ingredient
Enforcement**, which stops you starting a brew day when you are short of
something and tells you exactly what is missing. When the brew does start, the
recipe's ingredients are deducted from stock, oldest purchase first, scaled to
the session's batch size: a 10 gal batch of a 5 gal recipe takes twice as much.
It applies
only to sessions started from a recipe, and an ingredient matches stock only
when the name, type and unit are all the same — there is no unit conversion.
An ingredient listed more than once — a hop at 45 minutes, at flameout and as a
dry hop — is added up first, so the check is against the total. For a recipe
with several versions, only the version you are brewing is checked and
deducted.

The deduction follows the batch afterwards. Point a session at another recipe
or version and the old ingredients go back to stock and the new ones are taken
instead; change its batch size while it is still on brew day and the amounts
are redone for the new size. If the new amounts are short, nothing changes and
you are told what is missing. Delete a session on brew day — made by mistake,
or not brewed after all — and what it took goes back. Past brew day the
ingredients were used, so deleting the session or editing its batch size leaves
stock alone. Sessions started before this was tracked, or with enforcement
off, never touch stock when edited.

**4. Start a brew session**

Open the recipe and click **Start Brew Session**, or go to **Brew Log → New
Session** and choose the recipe from the dropdown. Either way FermentOS fills in
the name, batch size, and fermentation and conditioning temperature ranges for you.

If you change the batch size when you start the session, the ingredient amounts
follow it. The boil timer, its alerts and the dry hop reminders show the amounts
for this batch, with a note that they were scaled, and the stock check uses them
too. Changing the batch size later updates what the boil timer and reminders
show, but stock that was already deducted stays as it was.

If the recipe has several versions (an imported kit), you are asked **which
version you are brewing**. That choice decides what is taken from stock and
what the boil timer lists, and it is shown beside the session's name. If you are
short on ingredients for one version, the dialog says what is missing and lets
you switch to another.

You do not need a recipe to log a batch — a **name and a brew date are the only
required fields**, so a spur-of-the-moment brew can be recorded now and tidied
up later. If you skip the recipe, set the fermentation temperature range on the
session itself if you want temperature alerts.

The session starts at **Brew Day** unless you pick another status on the form,
which is how you log a batch that is already fermenting or finished.

**5. Run the boil**

On a Brew Day session, tap **Start Boil** — on the session page, on the
Dashboard, or from the Boil icon described in
[Install it on your phone](#install-it-on-your-phone). Check the boil length,
then **Start boil**. You get:

- a large countdown that keeps running if you close the app, lock the phone, or reload — and shows the same time on every device
- **Add now** and **Next** cards, and a checklist of every boil and whirlpool addition to tick off as they go in
- a beep, vibration (Android), and on-screen message at each addition and at flameout while the page is open
- a message to your phone at each addition and at flameout even when it is locked, if you have set up [alerts](#get-alerts-on-your-phone)

**Pause** holds the clock (a boil-over, a stuck valve), and **Finish** ends the
boil; then record your OG on the session. Keeping the screen awake needs
FermentOS on HTTPS, so on a plain home-network install your phone may lock
during the boil. The timer and the alerts carry on regardless.

**6. Attach an iSpindel** *(optional)*

If you have one, drop it in the fermenter and assign it to this session — see
[Connect an iSpindel](#connect-an-ispindel). From then on every reading it
sends is logged against this batch automatically.

No iSpindel? Add readings by hand on the session page. The chart and the
readings list work from what you enter. Fermentation insights, the live
telemetry card, alerts, and auto-advance all need an assigned sensor.

**7. Watch it ferment**

Move the session to **Fermenting** using the stage bar at the top of the page.
You now get:

- a chart of gravity and temperature over time
- with a sensor assigned, **fermentation insights** — attenuation so far, how fast it is moving, and whether it looks finished — and a live telemetry card

This is also the point where alerts start earning their keep. Set them up once
and your phone tells you about a stall or a temperature swing without you
opening anything — see [Get alerts on your phone](#get-alerts-on-your-phone).

**8. Package it and rate it**

When fermentation finishes, advance to **Conditioning**, then **Packaged**.
(FermentOS can make the Conditioning step for you — see **Settings → Brewing →
Fermentation Temperature → Auto-advance to Conditioning**. It needs an assigned
sensor. FermentOS checks every five minutes in the background, so a batch moves
on once the sensor's gravity has stopped moving even if nobody opens its page,
and you can be notified when it does. Flat gravity only counts as finished once
the beer has attenuated at least 50%, so a slow start or a stall is left in
Fermenting. A single batch can override the global setting from **Edit →
Auto-advance to Conditioning**, and moving a batch back to Fermenting by hand,
from the app, Home Assistant or the API, turns auto-advance off for that batch.)

Marking a batch Packaged asks whether it went into a keg or into bottles, and
the answer is shown on the batch afterwards. You can change it any time from
**Edit → Packaged In**. Any iSpindel assigned to the batch is unassigned at this
point, ready for the next one.

**Rate this Batch** opens the tasting scorecard at any stage, though it is meant
for the finished beer: appearance and aroma,
flavor and balance, mouthfeel and carbonation, an overall score out of ten, any
off-flavors, and whether you would brew it again. Those scores roll up to an
average on the recipe, so over time each recipe carries the record of every
batch you have made from it.

**Tweaking a recipe between batches.** Each batch keeps a copy of its recipe as
brewed, taken when the session is created and again when it leaves Brew Day. So
you can edit a recipe freely after a brew: the recipe page's **Version History**
card lists every batch with what changed since the one before it (hops added or
dropped, amounts, timings, OG and so on), and what you've changed since the last
brew. A batch's own page has a **Recipe as brewed** card showing exactly what it
was made with. Batches still in progress follow the live recipe for their boil
timer, dry hop reminders and temperature targets, so an edit mid-ferment still
counts. Batches logged before this feature show as "not recorded".

To try a bigger change without touching the original, click **Fork** on the
recipe. You get a copy (named "… v2" by default) with the same ingredients,
steps and Brew Flow links to change as you like. The recipe page links a fork to
the recipe it came from and lists its own forks, and the Batch History card adds
the batch count and average score across every version.

To brew a recipe at a different size, click **Scale**. Enter the new batch size
(in gallons, or litres on a metric setup) and the dialog shows every ingredient's
old and new amount before you save. You get a copy, named like "Pale Ale
(10 gal)", linked to the original as a fork. Every amount and the water salts
change by the same ratio, so OG, IBU and colour stay the same. Whole items such
as yeast packs and Whirlfloc tabs round up. Step text is copied as written, so
check any amounts typed into it. If the recipe uses a brewhouse profile, the
dialog shows the new pre-boil volume so you can check it fits your kettle.

---

### Get alerts on your phone

FermentOS checks every active batch that has a sensor assigned every five
minutes and can message you when something needs attention. A batch with only
hand-entered readings is not monitored; boil alerts and dry hop reminders are
the kinds that need no sensor.

| Alert | Fires when |
|-------|-----------|
| Temperature out of range | A reading falls outside the batch's fermentation temperature range — or, while conditioning, its conditioning range if one is set |
| Fermentation stalled | Gravity has not moved for 24 hours while the batch is Fermenting — sent once per batch |
| Sensor offline | Your iSpindel has stopped reporting |
| Sensor battery low | The iSpindel battery drops below 20% |
| Boil additions | A boil timer is running and a hop addition, or flameout, is due |
| Dry hop reminders | A batch in Conditioning has reached a dry hop's day — repeats until you mark it added |
| Moved to Conditioning | Auto-advance has moved a finished batch on to Conditioning — sent once |

Boil additions are the exception to the five-minute check: each one is sent at
the moment it is due, and anything you have already ticked off on the checklist
is skipped. They have their own **Boil additions** checkbox, on by default.

Dry hop reminders don't stop by themselves. Once a dry hop's day arrives, a
**Dry Hops** card on the brew page shows it as due. You get a reminder straight
away, then again every 6 hours, until you click **Mark added** there; the
reminders stop within five minutes. Two dry hops on the same day share one
message. Moving the batch out of Conditioning also stops them. They have their
own **Dry hop reminders** checkbox (on by default), and a **Remind again every**
setting of their own, separate from the general one.

Moved to Conditioning is sent once, at the moment auto-advance moves a batch, and
has its own **Moved to Conditioning** checkbox (on by default). The batch still
moves with the checkbox off or with no delivery method set up; you just aren't
told.

Both delivery methods are **outbound** — FermentOS makes the request, nothing
connects in to it. That is what makes this work on an ordinary home network with
no certificates, no reverse proxy, and no VPN on your phone.

#### Using ntfy (easiest)

[ntfy](https://ntfy.sh) is a free push-notification app. Nothing to sign up for.

1. Install **ntfy** from the App Store or Play Store
2. Pick a topic name nobody could guess — treat it like a password, because anyone who knows it can read your alerts. Something like `fermentos-a8f3k2q1` rather than `brewing`
3. In the app, subscribe to that topic
4. In FermentOS, go to **Settings → Brewing → Notifications**, set **Channel** to **ntfy**, and paste the same topic. If you run your own ntfy, change **Server** from the default `https://ntfy.sh`
5. Click **Save**, then **Send test**

Your phone should buzz within a second or two.

#### Using a webhook

Set **Channel** to **Webhook** and paste a URL instead. FermentOS sends a JSON
POST, which works directly with Discord and Slack incoming webhooks, or with
n8n, Make, Node-RED, and anything else that accepts one. The payload shape is in
[Webhooks & alert payloads](#webhooks--alert-payloads).

The webhook URL and ntfy server must start with `http://` or `https://`, and
FermentOS won't send to a link-local address such as `169.254.x.x` (where
cloud servers keep their private metadata). `localhost` and addresses on your
own network are fine, so Home Assistant or ntfy on the same machine still
work. Redirects aren't followed: use the address the service gives you.

#### Two things worth knowing

**Save before you test.** The test button sends using your *saved* settings, not
what is currently on screen. If you change the topic and hit Send test straight
away, you are testing the old one.

**Temperature alerts need a temperature range.** If neither the session nor its
recipe has a fermentation temperature range set, FermentOS has nothing to
compare a reading against, and temperature alerts will never fire. The other
alerts still work fine. Set the range on the session, or on the recipe so
future batches inherit it.

Conditioning has its own optional range. While a batch is in Conditioning,
temperature is checked against that instead, and if neither the session nor the
recipe has one, temperature alerts are off for that stage. The brew page's chart
lines follow the same rule and are labelled **Cond.** when they show the
conditioning range.

You can also tune how jumpy temperature alerts are with **Settings → Brewing →
Fermentation Temperature → Temperature Alert Threshold**. It is the number of consecutive
out-of-range readings needed before you get told, so opening the fermenter for a
minute does not wake you at 3am. **Re-notify at most every**, in the
Notifications panel, controls how often
a problem that is still ongoing nags you again. Temperature can have its own,
shorter interval — it is the one alert you can act on the moment you hear it, so
an hourly nudge is useful where an hourly battery warning would just be noise.

The stall alert is the exception: it is sent once per batch and never repeats,
and it stops being checked when you move the batch to Conditioning, where flat
gravity is exactly what you want.

#### Send brew events to an automation tool

Alerts are for you. To let an automation tool react to your brews — log a batch
to a spreadsheet when it's packaged, or start a cold-crash routine when it moves
to Conditioning — use **Settings → System → Integrations → Webhooks** instead.
It has its own URL, separate from the alert channel, so it works whether your
alerts go to ntfy, Discord or nowhere.

1. Paste the URL your tool gives you (an n8n or Make webhook trigger, a
   Node-RED HTTP-in node, or your own script)
2. Choose the events: **Stage changes** (any move between stages, including
   auto-advance), **Batch packaged** (sent with the batch's gravities and ABV)
   and **Tap changes** (a batch put on a tap, or a tap emptied)
3. Turn on **Send brew events**, click **Save**, then **Send test**

Each event is one JSON POST; the fields are under
[Brew event webhooks](#brew-event-webhooks). The same address rules as the alert
webhook apply. A failed delivery is logged and not retried, and never holds up
saving the brew.

---

### Install it on your phone

FermentOS can live on your home screen and open full-screen, without a browser
bar, like a normal app.

**On iPhone or iPad:** open FermentOS in Safari, tap **Share**, then
**Add to Home Screen**. That is it — it launches standalone, with the right icon.

**On Android:** open FermentOS in Chrome, tap the **⋮** menu, then
**Add to Home screen**. You get an icon and it opens quickly, though Chrome
reserves its proper "Install app" prompt for sites served over HTTPS.

**Jump straight to the boil timer:** open `http://<host-ip>:<port>/boil` and
add *that* page to your home screen as well, named something like "Boil". It
opens the timer for the batch on Brew Day, or lets you pick if there is more than
one. If FermentOS is served over HTTPS and installed as an app, you also get a
**Start Boil** shortcut by long-pressing the app icon (Android) or right-clicking
it (desktop Chrome and Edge). iPhone does not support app-icon shortcuts, so use
the separate Boil icon there.

**What you do not get yet:** offline access and web push notifications
([#145](https://github.com/highaltidude/FermentOS/issues/145),
[#146](https://github.com/highaltidude/FermentOS/issues/146)). Both will need
HTTPS, which is why phone alerts go through ntfy or a webhook — those work over
plain HTTP today. The Chrome install prompt, the Start Boil shortcut, and keeping
the screen awake during the boil already work once FermentOS is on HTTPS; see
[Serve FermentOS over HTTPS](#serve-fermentos-over-https-optional).

Repeat visits are quick either way: the app's assets are cached by your browser,
so day-to-day use is not waiting on the Pi.

---

### Show what's on tap

Kegerator Mode turns a tablet into a tap list for your kegerator.

![The On Tap page](docs/screenshots/on-tap.jpg)
*The On Tap page: which batch is on each tap, and how the board looks*

1. Open **On Tap** in the sidebar (on a phone, the **On Tap** button at the top
   of the Brew Log) and **Add tap** once for each faucet, left to right. Give a
   tap a name if it helps, such as "Nitro".
2. Pick the batch on each tap. Only packaged batches are offered, kegged ones
   first. Putting a batch on a tap takes it off any other, and **Kicked** empties
   the tap when the keg runs dry. A batch on tap shows **On tap N** on its page.
3. On the tablet, open `http://<host-ip>:<port>/kegerator` and bookmark it or
   add it to the home screen. Tap **Full screen** (browsers that allow it), and
   tap the screen to bring back **Full screen** and **Exit**.

The board shows each tap's beer: a glass in the colour of the recipe's SRM, with bubbles rising through it, the
name and style, ABV (measured, or the recipe's target), IBU, original and final
gravity, its rating as stars (your overall score from **Rate this Batch**, out of
five), your tasting notes, the batch photo and the date it went on tap. Like the
tasting notes, the rating is visible to anyone who can open the board. Tall
screens stack the taps, wide screens line them up, and the text scales to the
tablet. It checks for changes every minute; if FermentOS can't be reached, the
last list stays up with an amber dot by the clock. The heading is your brewery
name from **Settings → Brewing**, if you set one.

Pick the board's look under **Kegerator Mode theme** on the On Tap page:
**Plain** (dark and simple), **English Pub** (wood panelling, bottle-green
boards framed in brass, serif lettering) or **Modern** (frosted glass, each
tap lit in its beer's colour). The tablet changes over at its next refresh.
For still glasses, turn off **Bubbles in the glasses** on the same page.

Turn on **Show what's brewing** on the same page to add a **Brewing now**
panel: beside the taps on a wide screen, below them on a tall one. It shows
up to three batches that are fermenting or conditioning, newest first, each
with its stage and day, its latest temperature and gravity, and the graph of
both over the batch, the same readings as the brew page's fermentation chart.
The stage's temperature range is shaded, and temperatures are in your
fermentation temperature unit. The panel is hidden when nothing is brewing.

- **No sign-in needed.** With [sign-in](#sign-in-and-accounts) on, the tap list
  still opens without an account, so a shared tablet needs none. It shows only
  what's on tap (and, with Show what's brewing on, the name, stage and
  readings of what's brewing): no notes, scores or anything else from the
  app. Leaving the board goes back to the sign-in screen.
- **Keeping the screen on.** Over [HTTPS](#serve-fermentos-over-https-optional)
  the board keeps the tablet's screen awake by itself. Over plain HTTP, set the
  tablet's own screen timeout to never, or use its kiosk or guided-access mode.
- **In Home Assistant.** **Settings → System → Integrations → Home Assistant**
  adds a **FermentOS On Tap** sensor to the REST sensor block it writes (its
  state is how many taps are pouring, with the tap list as an attribute) and a
  **Tap List Card** for your dashboard. The sensor polls every minute. For an
  instant update and a "Now on tap" notification, add the panel's **Update On
  Tap Change** automation and point the [brew event webhook](#send-brew-events-to-an-automation-tool)
  at the address it shows, with **Tap changes** ticked. The fields are under
  [What's on tap](#whats-on-tap).
- **No bubbles in the glasses?** First check that **Bubbles in the glasses**
  is on, on the On Tap page. If it is, the device is asking for less motion,
  and the board leaves them out. Turn that setting off and reload the board:
  - **iPad / iPhone:** Settings → Accessibility → Motion → Reduce Motion
  - **Android:** Settings → Accessibility → Remove animations (the name
    varies by maker)
  - **Windows:** Settings → Accessibility → Visual effects → Animation
    effects. Firefox follows this setting; Chrome and Edge may not, so the
    bubbles can show in one browser and not another on the same PC.
  - **macOS:** System Settings → Accessibility → Display → Reduce motion

---

### Serve FermentOS over HTTPS (optional)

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

Now open `https://<pi-ip>` and install FermentOS from there as described
[above](#install-it-on-your-phone).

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

---

### Connect an iSpindel

The iSpindel is an open-source Wi-Fi hydrometer that sends gravity, temperature, battery, and tilt angle readings over HTTP. FermentOS includes a native ingest endpoint so the iSpindel posts directly to your local server — no cloud account or relay required.

#### 1. Enable the integration

In FermentOS, go to **Settings → System → Integrations → iSpindel Integration** and confirm the toggle is on. The panel shows the exact POST URL to use.

#### 2. Configure your iSpindel

Open the iSpindel's built-in web UI (connect it to your network in hotspot mode first, then visit `http://192.168.4.1`):

| Field | Value |
|-------|-------|
| Server Address | your FermentOS host IP (e.g. `192.168.1.100`) |
| Port | the port you open FermentOS on (e.g. `3000`), or `80` if you [serve it over HTTPS](#serve-fermentos-over-https-optional) |
| URL | `/api/integrations/ispindel` |
| Protocol | HTTP |

Leave all other fields at their defaults. The iSpindel's **Name** field becomes the `deviceKey` used to identify it in FermentOS. Its temperature unit can be Celsius, Fahrenheit or Kelvin (Kelvin is stored as Celsius); a reading in any other unit is kept without its temperature.

#### 3. First reading

On the next wake cycle the iSpindel will POST to FermentOS. If no device with that `deviceKey` exists yet, one is **auto-created** — you will see it appear in the Integrations panel immediately after the first reading. You can also add one ahead of time with **Register**, and rename or remove a device from the same panel. Opening a device shows its own history: gravity, temperature and battery charts, filterable by time span or by brew. Each `deviceKey` belongs to one device. If an older version registered the same iSpindel twice, updating keeps the one seen most recently and gives the other a key ending in *(duplicate N)*; its history is kept, and you can delete it once you no longer need it.

#### 4. Assign to a brew session

In the Integrations panel, select an active brew from the **Assign to brew…** dropdown; on the brew session page, use **Assign iSpindel**. From that point on, every incoming reading is also mirrored into the session's fermentation chart and a live telemetry card appears on the brew session page. The device is unassigned automatically when the batch is marked Packaged.

#### 5. Optional: secure with a token

Set a **Security Token** in the Integrations panel. Then open the iSpindel web UI and enter the same value in its **Token** field. FermentOS will reject readings that don't include the matching token. The token is checked and then dropped: it is never stored with the reading, so it doesn't show up in a reading's raw payload or on the status endpoint.

> **Note:** The ingest endpoint (`POST /api/integrations/ispindel`) and the status endpoint (`GET /api/integrations/ispindel/status`) are always exempt from API key lockdown so the iSpindel device can reach them without a bearer token.

#### Simulate a reading (development)

Expand the **Developer: Simulate iSpindel Reading** section in the Integrations panel and click **Send Reading** — useful for testing before your device arrives or while debugging.

### Connect a Shelly relay

A [Shelly 1](https://www.shelly.com/) (model SHSW-1) is a small Wi-Fi relay that can switch a heat wrap, a fermentation fridge or a pump. FermentOS talks to it directly over your home network using its local HTTP API — no Shelly cloud account needed. If you fit the Shelly temperature add-on with a DS18B20 probe, FermentOS reads that too.

Newer Shelly relays (Plus, Pro, Gen3 and Gen4) work the same way; FermentOS detects which kind you have when you add it. So does [The Pill by Shelly](https://www.shelly.com/products/the-pill-by-shelly) — see [Using The Pill](#using-the-pill) below.

> **Safety first.** A Shelly 1 switches mains voltage. Have it wired by someone qualified, inside a proper enclosure, and keep the device's own fuse or breaker in place. FermentOS adds software safeguards; it is not a substitute for a thermal cut-out on a heater.

#### 1. Put the Shelly on your network

Set the Shelly up with the Shelly app or its own hotspot (`http://192.168.33.1`) so it joins your Wi-Fi, then find its IP address in the app or your router's device list. Giving it a fixed (reserved) IP address in your router saves you updating FermentOS if it changes.

#### 2. Add it to FermentOS

Go to **Settings → System → Integrations → Shelly Devices** and click **Add device**. Enter its IP address and click **Check device** — FermentOS confirms it found a Shelly, whether the relay is on, and whether a probe is fitted. If the device has more than one relay channel, pick the channel (add each channel as its own device). Give it a name and click **Add device**. Use the device's own IP address or hostname with no port: a Shelly answers on port 80, and FermentOS won't talk to any other port, to its own machine (`localhost`, `127.0.0.1`) or to link-local addresses.

If you turned on *Restricted Login* in the Shelly's settings, enter the same username and password. On Plus, Pro, Gen3, Gen4 and The Pill the username is always `admin`, so only the password is needed. Credentials are stored on your FermentOS server and never sent back to the browser.

#### 3. Make it fail safe

Click the shield icon next to the relay. This sets the Shelly to come back **off** after a power cut, instead of restoring whatever state it was in.

#### 4. Switch it

Use **Turn on / Turn off**, or set **or run for … min** and click **Start timer** to turn it on for a fixed time. Timed runs are counted down by the Shelly itself, so the relay still switches off on time even if FermentOS restarts or the network drops.

The list refreshes every ten seconds. Each device shows whether it's **On**, **Off**, **Probe only** or **Unreachable**, its probe temperature (with a row per probe if it has more than one; see [More than one probe](#more-than-one-probe)), how long ago it last answered, how long it has been up, its Wi-Fi signal and, for The Pill, its mode. **Unreachable** means FermentOS couldn't reach the device on its last three tries — check it is powered and on Wi-Fi, and that its IP address hasn't changed.

#### 5. Log the probe to a brew *(optional)*

Once FermentOS sees a probe reading, a **Log probe to brew…** dropdown appears under the relay. Pick an active brew and the probe's temperature is added to that brew's fermentation chart every five minutes, labelled *Shelly probe*, and counts towards its temperature alerts — the same as an iSpindel would.

#### 6. Control a brew's temperature

Open the brew and find the **Temperature control** card (shown while it's on brew day, fermenting or conditioning). Pick the **Probe** (The Pill, a Shelly add-on probe or an iSpindel), a relay to **Heat with**, a relay to **Cool with**, or both, and how far the temperature may drift either side of the target. Click **Turn on temperature control**.

FermentOS puts the probe on the brew and holds the brew at its ideal **fermentation** temperature while it's fermenting, then its ideal **conditioning** temperature while it's conditioning: the brew's own values, otherwise its recipe's. The heater comes on once the temperature is the drift below the target and the cooler once it's the drift above it; both stop at the target, so they never run together. A cooler waits at least five minutes between runs to spare the compressor.

The card then shows the current temperature, the target and what each relay is doing, and lets you pause or remove the control. Behind the scenes it is a [Brew Flow](#automate-with-brew-flows) linked to the brew's recipe, so you can also open it in **Flows**, and it fails safe the same way: if the probe stops reporting or the brew has no ideal temperature, the relays switch off and you're alerted.

Below it, the **Heating & cooling** chart shows how long the relays ran for this brew, as stacked bars of heating and cooling minutes. Choose **Day** for one bar per day across the brew, or **Hour** for one day hour by hour (use the arrows to step between days). Hover a bar for the minutes and the share of that hour or day the relay was on. A relay counts towards a brew while a temperature flow following one of the brew's sensors has it on, including the time until the Shelly's own countdown switches it off if FermentOS stops. Run time is recorded from version 1.15 on, so earlier brews have no chart. A finished brew keeps its chart.

#### Using The Pill

The Pill by Shelly is a tiny USB-powered Shelly that does one job at a time, chosen by its **mode**. Set the mode in the Shelly app; FermentOS shows the mode it finds but never changes it.

- **OneWire mode — a temperature probe.** Plug a Shelly DS18B20 probe into its 3.5 mm jack, tape the probe to the fermenter (or drop it in a thermowell), and add The Pill as above. It has no relay, so it shows as *Probe only*: log it to a brew like any probe, use it for a brew's [Temperature control](#6-control-a-brews-temperature), or pick it under **Temperature from** in a Brew Flow to drive a separate relay. A probe that updates every ten seconds gives much tighter control than an iSpindel.
- **SSR mode — two relays.** With the solid-state relay add-on, The Pill has two relay channels. Add it once per channel you use, choosing **Channel 0** or **Channel 1**. Each channel then works exactly like any other Shelly relay, including timed runs, fail-safe defaults and Brew Flows.

If you switch a Pill to a different mode later, FermentOS notices on its next poll. A Pill that was a flow's relay and is now a probe makes that flow fail off until you pick another relay.

With the five-probe splitter each probe is its own sensor; see [More than one probe](#more-than-one-probe).

If a Pill in OneWire mode shows *No DS18B20 found*, check the probe is pushed fully into the jack and shows up in the Shelly app. The DHT22, analog and digital I/O modes are detected but give FermentOS nothing to use.

#### More than one probe

The Pill (with the five-probe splitter) and the Shelly temperature add-on can each read several DS18B20 probes. FermentOS registers every probe as its own sensor the first time it reads, named *&lt;device&gt; probe*, *&lt;device&gt; probe 2* and so on, and logs each one every five minutes. Hover a probe and click the pencil to give it a clearer name, such as *Wort* or *Ambient*. That name sticks if you rename the device later.

Each probe has its own **Log probe to brew…** dropdown, its own history, and its own entry in the Home Assistant feed.

You can put several probes on one brew, say one in the wort and one in an ice bath. Once a brew has more than one sensor, its page shows a **Sensors on this brew** card where each sensor is either:
- **Fermenter**: the beer's temperature. Its readings make up the fermentation chart, readings list, temperature alerts and fermentation insights. A newly assigned sensor starts as a fermenter.
- **Reference**: anything else, such as an ice bath, the room or the chamber. It gets its own chart on the brew page, titled with the probe's name, and is kept out of the fermentation data and alerts. Switching a sensor to Reference also moves its earlier readings off the fermentation chart, while its own history stays on its chart. To be alerted when a reference probe gets too warm, use a [Temperature alert](#get-alerted-when-a-temperature-goes-too-high-or-low) flow.

With two fermenter sensors on one brew, such as an iSpindel in the beer and a Shelly probe in a thermowell, both send a temperature, and by default the chart's temperature line and the temperature alerts use whichever reported last. To go by one of them, pick it under **Temperature from** on the same card. Its temperature alone is then drawn on the chart, shown on the telemetry card and checked for temperature alerts. Gravity still comes from any sensor that measures it, hand-entered readings still show, and the readings list keeps every row. The choice applies to earlier readings too, and goes back to **Every fermenter sensor** if that sensor is taken off the brew or switched to Reference.

The settings page marks a reference probe's brew with *(reference)*. Sensor temperatures everywhere follow your temperature unit setting, whatever unit the device reports in.

One probe is marked **Controls flows**. That's the probe the brew's [Temperature control](#6-control-a-brews-temperature) and any flow set to the device itself reads. At first it's the lowest-numbered probe; click **Use for control** on another to switch. The new probe takes over the old one's brew. A Brew Flow can also read one particular probe: each probe has its own entry under **Temperature from**, and the brew's Temperature control card shows the device's other probes next to the controlling reading.

If the probe in control is unplugged, FermentOS doesn't fall back to another probe, which could be measuring the room. Flows reading it switch their relays off and alert you, and the device shows a warning until you plug the probe back in or choose another.

#### Try it without hardware (development)

`scripts/shelly-sim.ts` is a stand-in Shelly 1 for testing. Run it with `node scripts/shelly-sim.ts` (Node 24 or later), start the API with `SHELLY_ALLOW_ANY_HOST=true` (the dev Docker stack sets it already) so FermentOS accepts a port other than 80 on its own machine, add `localhost:8081` as the relay address, and set the fake probe's temperature with `curl 'localhost:8081/sim?temp=21.5'`.

With `GEN=2` it stands in for The Pill instead: `GEN=2 PILL_MODE=onewire node scripts/shelly-sim.ts` for a probe, or `GEN=2 PILL_MODE=ssr SHELLY_PASS=secret node scripts/shelly-sim.ts` for two relay channels behind a password (username `admin`).

Add `PROBES=2` or `PROBES=3` for more DS18B20s (add-on slots 1 and 2 on the Shelly 1, `temperature:201` and `:202` on The Pill). Drive them with `temp2=`, `probe2=off` and so on.

### Automate with Brew Flows

> **Experimental.** Brew Flows are new and are marked Experimental in the app. They switch real equipment, so watch your first batches closely and check that each relay does what you expect.

A Brew Flow switches your [Shelly relays](#connect-a-shelly-relay) for you, either to hold a fermenter at a temperature or on a schedule, or alerts you when a temperature crosses a line. Open **Flows** in the sidebar (on a phone, tap the **Brew Flows** card on the Dashboard) and click **New flow**.

#### Hold a fermenter at temperature

Choose **Fermentation temperature**, then:

- **Relay**: the Shelly switching your heat wrap or fridge.
- **Temperature from**: an iSpindel, or a Shelly's own probe. A probe updates every few seconds, while an iSpindel reports every 15 minutes or so, so a probe gives much tighter control.
- **Mode, Target and Swing**:
  - In **Heat** mode, the relay turns on once the temperature drops *Swing* below the target, and turns off again when it reaches the target.
  - **Cool** mirrors that above the target. It also keeps the relay off for at least 5 minutes between runs, to protect a fridge compressor. That pause also counts when the relay switched itself off (its Wi-Fi dropped, or it lost power), so it isn't turned straight back on when it reconnects.
- **Only while the sensor's brew is fermenting or conditioning**: lets the flow stand down by itself once you mark the batch Packaged.

Leave **Turn on now** ticked and click **Create flow**. The flow checks the temperature every 30 seconds. The card on the Flows page shows the current reading and whether the relay is on. Expand it to see each step and a log of every switch.

#### Cold crash after conditioning

In **Fermentation temperature**, tick **Cold crash after conditioning starts** and set how many days into conditioning to start, and the crash temperature. The relay must switch a fridge, so the flow runs in **Cool** mode. The flow then:

- holds your target while the brew is **Fermenting**;
- keeps holding it for the first days of **Conditioning**;
- cools to the crash temperature once the brew has been conditioning that long, and (if ticked) notifies you as the crash starts.

Days count from when the brew that the temperature sensor is assigned to was moved to Conditioning, by you or by auto-advance. Moving a batch back to Fermenting stops the crash. When the brew isn't at one of those stages, or no brew is assigned to the sensor, the fridge stays off.

On the canvas, the same thing is built from **Days in stage** steps: "Conditioning for less than 3 days" leads to the holding thermostat, and "Conditioning for at least 3 days" leads to the crash thermostat. Thermostats on different branches may share one relay, so they can take turns. If two of them are ever reached at the same time, the flow switches the relay off and alerts you rather than guessing.

#### Follow each brew's temperatures, and link flows to recipes

Tick **Use the brew's own temperatures** in **Fermentation temperature** and the flow aims for the ideal **fermentation** temperature while the brew on the sensor is fermenting, and its ideal **conditioning** temperature while it's conditioning: the brew's own values if you set them on the brew, otherwise its recipe's. On the canvas this is a thermostat's **Target** setting. If no brew is assigned to the sensor, or the temperature it should follow isn't set, the flow switches its relays off and alerts you.

To tie a flow to a recipe, open the recipe and use the **Brew Flows** card: **New** creates a fermentation flow that follows the brew's temperatures and is linked to the recipe; **Link an existing flow** links one you already have. In the editor, the flow's **Recipes** setting does the same. A linked flow runs only while a brew of one of its recipes is assigned to its temperature sensor. The rest of the time it **stands by**: its relays stay off and the Flows page says why, but it doesn't alert you, so a fermenter between batches is quiet. Link the same flow to every recipe you brew in that fermenter and it picks up each batch as you assign the sensor. Only temperature flows can be linked.

#### Run a relay on a timer

Choose **Timed relay**, pick a relay, choose a time of day (and optionally which days) or every few hours, and set how many minutes it should run. **Run now** on the flow's card tests it straight away.

A schedule flow runs one at a time: if its next time comes round (or you press **Run now**) while a run is still waiting in a delay, that one is skipped and noted in its activity. Editing or turning off a flow stops its own run in progress, noted as stopped; changing any other flow or recipe doesn't touch it.

#### Get alerted when a temperature goes too high or low

A flow doesn't have to switch anything. To be told when an ice bath warms up or a fridge stops cooling, choose **Temperature alert**. It needs only a sensor, not a relay. Then set:

- **Temperature from**: the probe or iSpindel to watch. With several probes on one Shelly, each has its own entry.
- **Alert when it goes** above or below a **Temperature**.
- **Re-arm margin**: once it has alerted, it won't alert again until the temperature has come back past the line by this much. A reading hovering right on the line then sends one alert, not one every 30 seconds.
- **Remind every**: how often to repeat the alert while the temperature stays past the line. Leave it blank to be told just once.

The alert goes to the channel you set up in [Get alerts on your phone](#get-alerts-on-your-phone), so set one up first; the dialog warns you if there isn't one. If the sensor stops reporting, you get a "can't read temperature" alert, and alerts pick up again once it's back. On the canvas, this is a **Temperature** trigger, a **Compare** step with a **Re-arm margin**, and a **Notify** step with **Remind every**. Both settings can be added to any temperature flow.

#### Build or change a flow on the canvas

Click **Open** on a flow's card to see it as a diagram, or choose **Blank flow** under **New flow** to start from nothing. Steps run top to bottom:

- **Start with** a trigger. **Temperature** re-checks a sensor every 30 seconds; **Schedule** runs at set times. A flow has exactly one.
- **Only if** steps let the flow continue only while something is true: the temperature is above, below or between values (with an optional re-arm margin so a reading on the line doesn't flap), the time is inside a window (which may cross midnight, and goes by the **Timezone** under Settings → Brewing), the sensor's brew is at a given stage, or it has been at a stage for a number of days.
- **Control** holds a temperature with a thermostat. It must be the last step on its branch.
- **Then** steps act: switch a relay, send a notification (in temperature flows, optionally repeated as a reminder), or (in schedule flows) wait.

Click a step in the left-hand list to add it under the selected step, or drag it onto the canvas. To join two steps, drag from the dot at the bottom of one to the dot at the top of the next. A step can branch into several steps, but each step follows only one. Select a step to change its settings on the right; press **Delete** to remove a step or a line.

Save with **Save** or Ctrl+S. Leaving the editor with unsaved changes asks first. A flow that's turned off saves even when it's unfinished, and any problems are shown in red on the steps they concern. A flow that's on only saves once every step is valid. Steps that don't suit the trigger are greyed out: a schedule can't hold a temperature, and a temperature flow can't wait.

While the flow is on, a green dot marks each step that was reached on the last check, and the lines leading to them move. The temperature step shows the current reading and the thermostat shows whether its relay is on.

On a phone the diagram is read-only. You can still turn the flow on or off and see its activity there.

#### What keeps it safe

FermentOS fails **off**. While a flow holds a relay on, it renews a short countdown on the Shelly every 30 seconds. If the countdown isn't renewed for 90 seconds, the Shelly switches itself off, whatever has happened to FermentOS, the Pi or the Wi-Fi. A timed run is counted down by the Shelly in the same way.

A flow also switches its relays off and sends you a notification when it can no longer tell what to do:
- the temperature reading goes stale (a probe unplugged, an iSpindel that has stopped reporting);
- a relay can't be reached;
- the flow hits an error;
- two branches that share a relay are reached at the same time.

If a step in a schedule run fails, such as a relay that can't be reached, the whole run stops there and you get a notification. Other branches don't carry on, even one partway through a wait, and the run's entry in the activity log lists what was done before it stopped. A relay already switched on for a set time is still switched off by the Shelly's own countdown.

A flow with no relays (a temperature alert) has nothing to switch off, so it tells you it can't read the temperature and pauses its alerts instead. It picks up again by itself once the problem clears. These alerts go to the channel you set up in [Get alerts on your phone](#get-alerts-on-your-phone); set one up if you rely on flows.

After FermentOS restarts, every relay a flow controls is switched off first, then the flows take over again.

A relay can belong to only one flow that's turned on, so two flows can never fight over it. While a flow controls a relay, the relay's manual buttons in Settings are replaced by a link to that flow. Turn the flow off to switch the relay by hand.

---

### Everyday use

Brew sessions move through four stages, in order:

```
Brew Day  ──▶  Fermenting  ──▶  Conditioning  ──▶  Packaged
```

A new session starts at **Brew Day** by default. The stage bar at the top of the
session page moves a batch forward — or back, if you jumped the gun — in one
click, and every change is written to a timestamped history you can see further
down the page. The brew date records the day grain actually hit the kettle,
which is not always the day you got round to logging it.

Day to day, that means:

- **Dashboard** shows what is fermenting now and what you finished recently, plus a live boil countdown on brew day
- **Brew Log** is the full history of every batch
- **Recipes** carries the average score of every batch brewed from it, so your best recipes surface themselves over time
- **Ingredients** tracks what you have and flags what is about to expire
- **Equipment** holds your brewhouse profiles and a register of your kit, searchable and filtered by category
- **Calculators** has ABV and attenuation, water chemistry, carbonation, hop bitterness, and batch cost (below)

**Water chemistry.** Under **Calculators → Water Chemistry**, enter the six
values from your water report (calcium, magnesium, sodium, sulfate, chloride,
bicarbonate, in ppm) and press **Save as my water** so they are filled in next
time, on any device. Leave them at zero, or press **Use RO water**, for RO or
distilled water. Pick a target, either a style profile such as **Light colored
and hoppy** or a historic city such as **Burton on Trent**, or enter your own,
then the total water volume, and press **Suggest additions**. FermentOS works
out grams of gypsum, calcium chloride, Epsom salt, table salt, and baking soda
that get closest to the target. Change any amount and the resulting profile,
sulfate-to-chloride ratio, and residual alkalinity update as you type. Salts
can only add minerals, so if your water already has more of something than the
target, it tells you to mix in RO or distilled water instead. Chalk is never
suggested, because it barely dissolves without acid or CO₂; for high-alkalinity
targets such as Dublin or Munich the calculator says so rather than making the
water salty with baking soda. Target values
come from Brewer's Friend's published table; treat the historic city ones as a
starting point, not a specification.

**Carbonation.** Under **Calculators → Carbonation**, choose **Bottling** or
**Kegging**, then pick a style to fill in its typical CO₂ level (in volumes),
or type your own. For bottling, enter the batch volume and the warmest
temperature the beer reached after fermentation finished: the beer still holds
some CO₂ from fermentation, and warmer beer holds less, so this sets how much
sugar is needed. It shows the weight of corn sugar, table sugar, dry malt
extract, or honey to add; use one of them. For kegging, enter the temperature
the keg sits at and it shows the regulator pressure to hold until the beer
reaches the target, usually one to two weeks. Volumes and temperatures follow
your unit settings. The dry malt extract and honey amounts are estimates,
because their sugar content varies.

**Hop bitterness.** Under **Calculators → Hop Bitterness (IBU)**, add each hop:
its amount, alpha acid % (from the packet), and whether it goes in the boil
(with the minutes left), the whirlpool (with how long and how hot it stands) or
the dry hop. Set the batch size and the boil gravity (the OG is close enough),
and each hop shows its IBU, with the total below. Or pick a recipe and its hops,
batch size and OG are filled in, alpha acid included where the recipe or your
**Ingredients** page has it. Tinseth is used unless you pick Rager. A whirlpool
hop counts for less the cooler it stands: about half as much at 90 °C (194 °F)
as in the boil, and a quarter at 80 °C (176 °F). Dry hops add aroma, not
bitterness, and a hop added at flameout and chilled straight away adds none.
Under **Work backwards**, give a target IBU and pick a hop, and it says how much
of that hop gets you there with the others as they are.

Under a recipe's stats, **IBU from the hops** gives what its boil and whirlpool
hops work out to (Tinseth, whirlpool hops at 80 °C / 176 °F, for the version
you're looking at), next to the IBU the recipe was saved with. Press **Use** to
save the worked-out figure as the recipe's IBU; nothing changes until you do, so
a kit's printed IBU stays until you choose. A hop without its own alpha acid
uses the one on your **Ingredients** page for the same hop, the most recently
bought lot that has one. If a hop has neither, or isn't measured by weight, the
line says which. Scaling a recipe scales its hops with it, so the worked-out IBU
stays the same.

**Batch cost.** Under **Calculators → Batch Cost**, pick a recipe (and its
version, for a kit with LME and all-grain versions) and FermentOS prices each
ingredient from your **Ingredients** page: the preferred supplier's price, or
the cheapest one listed when the preferred supplier has none. A recipe line in
a different unit from the one the item is priced in is converted, so 8 oz of a
malt priced per lb costs half the per-lb price. Weights convert to weights and
volumes to volumes, but a pack never converts to grams. A line with no price
says why (not on your Ingredients page, no price, or a unit that can't be
converted) and gets a box to type a price per unit. **Add ingredient** adds
anything else by hand, and **Add extra** adds flat costs such as CO₂, a yeast
starter or power. Change the batch size and the amounts scale the way they do
on brew day. It shows the batch total, marked "at least" while anything is
unpriced, and the cost per gallon, pint and 12 oz bottle, or per litre and
500 mL on a metric setup. Costs use today's prices, and nothing is saved.

A recipe's page has a **Cost** card with the same total for the version you're
looking at (pick one when **All** is showing) and the cost per pint, or per
litre on a metric setup. A brew's page has one too, for the version it's
brewing at the batch's size; like the other cards, it can be moved or hidden in
**Brew Page Layout**. Both list what isn't priced and why, and **Open in
calculator** opens the calculator with that recipe, version and size filled in.

**A recipe's water.** To keep the water with a recipe, use **Add water** on the
recipe's **Water** card. It opens the same calculator, starting from your saved
tap water and the recipe's batch size as the total water; pick the target, set
the volume and salts, and **Save**. The card then shows the target, the salts
and the volume they are for, and, with your tap water saved, the profile they
give and the sulfate-to-chloride ratio. **Edit** reopens the calculator where
you left it, and **Remove water** takes it off the recipe. On brew day, the
batch's page lists the salts to add, scaled when the batch is bigger or smaller
than the recipe. Forking a recipe copies its water, and changes to it show in
version history, e.g. "Gypsum: 4 g → 6 g".

Only Brew Day, Fermenting, and Conditioning batches with a sensor assigned are
monitored for alerts. Once a batch is **Packaged** it is finished, and a stale
probe reading will never wake you up about it.

Two housekeeping settings under **Settings → Brewing**. **Reading Retention**
has two windows, both applied every night:
- **Packaged batches** deletes readings older than the age you choose from
  batches marked Packaged. It is off until you turn it on.
- **Sensors not assigned to a brew** deletes readings older than 30 days from a
  probe or iSpindel that isn't assigned to any batch, such as one left plugged
  in between brews. Choose 7, 14, 30 or 90 days, or Forever to keep them all.
  This one is on by default.

Readings from active batches are never deleted, and every sensor keeps its most
recent reading. What retention deletes is gone. The default number of readings
shown on a session page is set there too.

**Settings → Brewing → Brew Page Layout** sets the order of the cards on a brew's
page, top to bottom: move a card with its arrows, or switch it off to hide it.
Changes save straight away and apply on every device. The stage prompts at the
top of the page, like the boil timer and Enter OG, always show. Hiding a card
hides everything in it: hide Telemetry and the "fermentation may be complete"
prompt goes with it. **Reset to default** puts everything back.

**Settings → System → Power** has **Restart App** and, on a bare-metal install,
**Reboot Host**. Both wait while an update, rollback or HTTPS change is running.

---

# Advanced

*Everything from here on is optional. The sections above cover normal use — this
part is for integrating FermentOS with other systems, running it in anger, or
building against its API.*

---

## Updating & rollback

This section is for bare-metal (systemd) installs. Docker installs update with `bash docker-install.sh` — see [Docker Installation](#docker-installation).

The easiest way to update is from the app itself: **Settings → System → Updates**. **Check for updates** looks for a newer commit; when there is one, **Update now** pulls it, runs migrations, rebuilds, and restarts the services automatically, with a live progress bar. Release notes are shown in-app, and every deploy is recorded in a history log with a one-click rollback if something goes wrong. If installing dependencies, the database migration or the build fails, the update puts the previous version back.

An update is refused while the [backup coverage audit](#backups--restore) is below 100%, and when the system's Node.js is older than 22.12, which kit-sheet PDF import and SFTP backups need: `install.sh` upgrades an older Node.js, but only on a fresh install, so an install that started on Node.js 20 or an early 22 stays there until you upgrade it (`curl -fsSL https://deb.nodesource.com/setup_24.x | sudo -E bash -`, then `sudo apt-get install -y nodejs`). The update panel shows why it stopped, and nothing is changed. On an unsupported Node.js, kit-sheet PDF import reports that the server, not the file, is at fault. If an update is interrupted and leaves the page stuck, the same panel offers **Force-clear lock** and **Repair install**.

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

### Send an error log for troubleshooting

This works the same on Docker and bare-metal installs. When something isn't working, open **Settings → System → Updates** and scroll to **Error log**. It lists the server's warnings and errors from the last 30 days, newest first (up to 5,000 are kept). Click an entry to see the details logged with it, such as the error's stack trace. **Errors only** hides the warnings.

**Export for troubleshooting** downloads one text file, `fermentos-diagnostics-<date>-<time>.txt`, to attach to a [GitHub issue](https://github.com/highaltidude/FermentOS/issues) or send to whoever is helping you. It contains:
- your FermentOS version, commit and branch, and whether it runs in Docker or on bare metal;
- Node.js, the operating system, uptime, memory, disk and CPU temperature;
- whether the database is reachable, its PostgreSQL version and size;
- what's set up, as counts and on/off only: sign-in, HTTPS, scheduled backups, notifications, recipes, active brews, sensors, devices and flows;
- the warnings and errors themselves.

Passwords, tokens, keys and cookies are removed before anything is saved to the log, so they never reach the file. Device names and addresses can still appear in error messages, so read the file through before posting it publicly.

The log is kept in the database, so it survives restarts and updates; errors from while the database was unreachable are held in memory and saved once it's back. **Clear** empties it, for example once a problem is fixed and you want to see whether it comes back. The log isn't included in backups.

### Useful commands

```bash
sudo systemctl status fermentos         # check service status
sudo journalctl -u fermentos -f         # tail logs
sudo systemctl restart fermentos        # restart the app
```

---

## Backups & restore

Managed from **Settings → System → Backups**.

FermentOS takes a `pg_dump` of the whole database. You can run one on demand,
download it, or schedule a run every day at 2 AM or every Sunday at 2 AM. A
scheduled run pushes to your SFTP server if one is configured, and writes to the
local disk if it is not, or if the SFTP push fails. If FermentOS was off or
asleep when a scheduled run was due, or that run failed (no successful backup
since the most recent scheduled 2 AM), it takes the missed backup two minutes after it next starts, unless the
scheduled run has started by then. Local backups can be deleted
automatically after 5 to 60 days. Restores work from an uploaded file or from
any backup still in local history.

The schedule, the retention period and the pre-update backup choice are saved
as soon as you pick them. The SFTP server details and the local backup
directory, under **Configure Backup Destinations**, are saved with **Save
Config**.

Backups hold the database only. Brew photos are files in `data/uploads`; copy
that folder yourself if you want them backed up.

A restore replaces the whole database in one step: if the file turns out to be
damaged part-way through, nothing changes. A file that was cut off during a
download or upload is refused before anything is touched. A backup taken on an
older version of FermentOS is brought up to the current one's tables and
columns as it is restored.

Local backups land in `data/backups` inside the install directory. On Docker that
is bind-mounted to `./data/backups` on the host, so a dump is still there after a
rebuild — and still reachable if the container itself will not start.

Two things worth setting up before you need them:

- **Back up before updating.** Under **Configure Backup Destinations**, set
  **Pre-Update Backup** to **Save Local** or **Push to SFTP** and a snapshot is
  taken automatically before an in-app update runs, so a bad deploy is
  recoverable. It is off by default.
- **Check the coverage audit.** It compares the tables actually in your database
  against the list FermentOS knows about, and reports a percentage. Anything
  unclassified shows up as missing coverage, which is the signal that a new
  table shipped without being accounted for. In-app updates are refused while
  coverage is below 100%.

Restoring is destructive — it wipes and replays the public schema. On a
bare-metal install you can also restore from the command line with
`./restore.sh backup.sql`; it reads `DATABASE_URL` from `.env`, brings a backup
from an older version up to the current tables and columns, and starts the
service again afterwards, even when the restore fails. It does not work for
Docker. The endpoint reference is under
[Backups](#backups) in the API section.

---

## Home Assistant

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/ha/status` | Status for every enabled sensor device — always exempt from API token lockdown. Requests within 10 seconds of each other share one response, so several REST sensors polling it cost no more than one. |
| GET | `/api/ha/taps` | What's on each tap — always exempt from API token lockdown, and no more than the Kegerator Mode board shows. See [What's on tap](#whats-on-tap) below. |

If you already run Home Assistant, you can build notification automations on
this endpoint instead of using FermentOS's own notifications. Each device's
`alerts` array carries the same alerts as the brew page:

- `device_offline` and `battery_low` for every device
- `temp_out_of_range` for a device assigned to a brew, checked against that
  brew's range for its current stage — the fermentation range, or the
  conditioning range while conditioning
- `gravity_stalled` while that brew is Fermenting and gravity has been flat for
  24 hours

Temperature and stall alerts only appear for a brew on Brew Day, Fermenting or
Conditioning. They are the live condition on each poll, without the built-in
notifications' consecutive-reading threshold or once-per-batch stall rule, so
add a `for:` to the automation's trigger to ride out a single odd reading.

Response is an array, one entry per device:
```json
[
  {
    "deviceId": 1,
    "deviceName": "Fermenter 1",
    "deviceKey": "ispindel-001",
    "connectionStatus": "connected",
    "assignedBrewSessionId": 12,
    "assignedBrewName": "Pacific IPA",
    "lastSeenAt": "2024-03-16T10:00:00Z",
    "latestReading": { "gravity": 1.045, "temperature": 68.5, "battery": 3.9 },
    "insights": { "attenuationPercent": 42.5, "fermentationStatus": "slowing" },
    "alerts": [
      { "type": "temp_out_of_range", "message": "Temperature 74.2°F is above maximum 70°F", "triggeredAt": "2024-03-16T10:00:05Z" }
    ]
  }
]
```
`connectionStatus`: `connected` | `warning` | `offline` | `unknown`. Settings → System → Integrations → Home Assistant generates a ready-to-paste `configuration.yaml` REST sensor block and a Lovelace markdown card for this endpoint, plus the tap sensor, a tap list card and an automation for `/api/ha/taps`, so you rarely need to hand-write the YAML.

### What's on tap

`GET /api/ha/taps` lists every tap in order, with the beer on it, or `null` for
an empty tap. `total` is how many taps there are and `onTap` how many are
pouring, which makes a handy sensor state:

```json
{
  "total": 2,
  "onTap": 1,
  "taps": [
    {
      "position": 1,
      "label": "Left",
      "beer": {
        "name": "Porch Pale", "style": "American Pale Ale", "abv": 5.2, "ibu": 38, "srm": 6,
        "originalGravity": 1.052, "finalGravity": 1.012,
        "tappedAt": "2026-12-20", "packagedDate": "2026-12-14", "rating": 8
      }
    },
    { "position": 2, "label": null, "beer": null }
  ]
}
```

The numbers follow the same rules as Kegerator Mode: measured gravities and ABV
win over the recipe's targets, and the recipe as brewed wins over later edits.
`rating` is the batch's overall score out of 10, or `null`. To hear about a
change straight away instead of at the next poll, turn on the `tap_changed`
event of the [brew event webhook](#brew-event-webhooks).
---

## Webhooks & alert payloads

**GET/PUT `/api/settings/notifications`**

```json
{
  "channel": "none",
  "ntfyServer": "https://ntfy.sh",
  "ntfyTopic": "",
  "webhookUrl": "",
  "types": ["temp_out_of_range", "gravity_stalled", "device_offline", "battery_low"],
  "repeatHours": 6,
  "tempRepeatHours": null,
  "boilAlerts": true,
  "dryHopAlerts": true,
  "dryHopRepeatHours": 6,
  "autoAdvanceAlerts": true
}
```

`channel`: `none` | `ntfy` | `webhook`. `repeatHours` is 1–168. An empty
`types` array turns every monitored alert off.

`boilAlerts` turns boil-addition and flameout messages on or off. It is separate
from `types` because it is a one-off schedule rather than a monitored condition.
It defaults to `true`, and leaving it out of a `PUT` keeps the current value.

`dryHopAlerts` turns dry hop reminders on or off, and `dryHopRepeatHours` (1–168,
default 6) is how often a due dry hop is repeated until it is marked added.
Both are separate from `types` for the same reason as `boilAlerts`, and leaving
either out of a `PUT` keeps the current value.

`autoAdvanceAlerts` sends one message when auto-advance moves a batch to
Conditioning. It defaults to `true`, is separate from `types` for the same
reason, and leaving it out of a `PUT` keeps the current value.

`tempRepeatHours` overrides `repeatHours` for `temp_out_of_range` only, and is
also 1–168. `null` — the default — inherits `repeatHours`, so upgrading never
changes an interval you already set.

**POST `/api/settings/notifications/test`** → `{ "ok": boolean, "error": string | null }`

Sends a test notification on the configured channel. Returns `200` with
`ok: false` when delivery fails — a misconfigured endpoint is an expected
outcome to display, not a request error. The `error` text doesn't repeat what
the far end answered (its status or connection error goes to the server log),
so the test can't be used to probe which hosts and ports answer. `PUT`
returns `400` when the chosen channel's address isn't `http(s)` or is
link-local.

Webhook payload shape:

```json
{
  "source": "fermentos",
  "title": "Pacific Haze IPA: Temperature out of range",
  "message": "Temperature 74.2°F is above maximum 70°F",
  "priority": "high",
  "triggeredAt": "2026-09-08T03:11:52.235Z",
  "brewSessionId": 7,
  "recipeName": "Pacific Haze IPA",
  "alertType": "temp_out_of_range"
}
```

Boil alerts use the same envelope. Instead of `alertType` they carry `event`
(`boil_addition` or `boil_flameout`), the minutes left in the boil, and the
additions that are due:

```json
{
  "source": "fermentos",
  "title": "Pacific Haze IPA: 15 min addition",
  "message": "Add 1 oz Cascade, 0.5 oz Citra",
  "priority": "high",
  "triggeredAt": "2026-09-22T19:45:00.000Z",
  "brewSessionId": 7,
  "recipeName": "Pacific Haze IPA",
  "event": "boil_addition",
  "minutesRemaining": 15,
  "additions": [
    { "id": 12, "name": "Cascade", "amount": 1, "unit": "oz" },
    { "id": 13, "name": "Citra", "amount": 0.5, "unit": "oz" }
  ]
}
```

Dry hop reminders carry `alertType` `dry_hop_day_<N>` (one per day of
conditioning), plus `event: "dry_hop_due"` and `day`:

```json
{
  "source": "fermentos",
  "title": "Pacific Haze IPA: Time to dry hop",
  "message": "Day 3 of conditioning — add 2 oz Citra, 1 oz Mosaic. Mark it added in FermentOS to stop these reminders.",
  "priority": "high",
  "triggeredAt": "2026-10-13T18:05:00.000Z",
  "brewSessionId": 7,
  "recipeName": "Pacific Haze IPA",
  "alertType": "dry_hop_day_3",
  "event": "dry_hop_due",
  "day": 3
}
```

Brew Flows use the same envelope with `event` `flow_action` (a Notify step) or
`flow_failsafe` (a flow switched its relays off because a reading went stale, a
relay was unreachable or the flow failed), plus `flowId` and `flowName`:

```json
{
  "source": "fermentos",
  "title": "Fermenter 1 heat: relays switched off",
  "message": "Heat wrap probe reading is out of date. Its relays have been switched off until this is fixed.",
  "priority": "high",
  "triggeredAt": "2026-10-26T20:13:00.000Z",
  "event": "flow_failsafe",
  "flowId": 1,
  "flowName": "Fermenter 1 heat"
}
```

### Brew event webhooks

Separate from alert notifications: a webhook of its own that is called when a
batch changes stage or a tap changes, for Home Assistant, n8n, Make, Node-RED or
your own scripts. It fires on every stage change, whether made in the web UI,
through the API (Home Assistant, scripts) or by auto-advance.

**GET/PUT `/api/integrations/webhooks`**

```json
{
  "enabled": false,
  "url": "",
  "events": ["stage_changed", "session_completed", "tap_changed"]
}
```

`events` picks what is sent: `stage_changed` for any move between stages,
`session_completed` for a move to Packaged, and `tap_changed` when a batch goes
on a tap or a tap is emptied. An empty array sends nothing. Settings saved
before `tap_changed` existed keep the events they had, so tick it to add it. `PUT` returns `400` when `enabled` is true with no `url`, or when the
URL isn't `http(s)` or is link-local. Events are sent in the background, so a
slow or unreachable endpoint never delays saving the brew; a failed delivery is
logged on the server and not retried.

**POST `/api/integrations/webhooks/test`** → `{ "ok": boolean, "error": string | null }`

Sends `{ "source": "fermentos", "event": "test", "triggeredAt": "…" }` to the
saved URL, whether or not the webhook is enabled. Like the notification test, a
failed delivery returns `200` with `ok: false`.

A stage change:

```json
{
  "source": "fermentos",
  "event": "stage_changed",
  "triggeredAt": "2026-12-22T18:04:11.512Z",
  "brewSessionId": 7,
  "recipeName": "Pacific Haze IPA",
  "recipeId": 3,
  "fromStatus": "fermenting",
  "toStatus": "conditioning",
  "automatic": false
}
```

`automatic` is `true` when auto-advance made the move. A move to Packaged sends
`session_completed` instead, with the batch's numbers (`null` for any that
weren't recorded):

```json
{
  "source": "fermentos",
  "event": "session_completed",
  "triggeredAt": "2026-12-29T20:31:47.003Z",
  "brewSessionId": 7,
  "recipeName": "Pacific Haze IPA",
  "recipeId": 3,
  "fromStatus": "conditioning",
  "toStatus": "packaged",
  "automatic": false,
  "originalGravity": 1.062,
  "finalGravity": 1.012,
  "abv": 6.6,
  "batchSizeGallons": 5
}
```

A tap change sends one `tap_changed` per tap whose batch changed. Putting a
batch on a tap is `"action": "tapped"`, with the beer as `/api/ha/taps` shows
it and `previous` naming the batch it replaced (or `null`). Emptying a tap, or
deleting the batch that was on it, is `"action": "cleared"`, with `beer` and
`brewSessionId` both `null`. Moving a batch from one tap to another sends a
`cleared` for the old tap and a `tapped` for the new one. Renaming or removing a
tap sends nothing.

```json
{
  "source": "fermentos",
  "event": "tap_changed",
  "triggeredAt": "2026-12-31T18:00:00.000Z",
  "action": "tapped",
  "tap": { "position": 2, "label": "Right" },
  "brewSessionId": 12,
  "beer": { "name": "Porch Pale", "style": "American Pale Ale", "abv": 5.2, "ibu": 38, "srm": 6, "originalGravity": 1.052, "finalGravity": 1.012, "tappedAt": "2026-12-31", "packagedDate": "2026-12-20", "rating": 8 },
  "previous": { "brewSessionId": 9, "name": "Night Shift Stout" }
}
```
---

## Security & API tokens

By default no authentication is required — the API is designed for trusted local network use.

### Sign-in and accounts

Anyone who can reach FermentOS on your network can use it until you turn
sign-in on. Then every page asks for a username and password first.

<p align="center"><img src="docs/screenshots/sign-in.jpg" alt="The sign-in screen" width="560"></p>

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
  unencrypted. [Serve FermentOS over HTTPS](#serve-fermentos-over-https-optional)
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

### API tokens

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
(See the dedicated **Home Assistant** section above for the full response shape, or generate a ready-to-paste config from Settings → System → Integrations → Home Assistant.)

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
`systemctl` commands in this README do not work.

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

`FERMENTOS_PORT` and the HTTPS variables are installer inputs, described in the
install and [HTTPS](#serve-fermentos-over-https-optional) sections.

---

## Tech stack

- **Frontend**: React 19 + Vite + TypeScript + Tailwind CSS 4, routed with [wouter](https://github.com/molefrog/wouter), data fetching via [TanStack Query](https://tanstack.com/query), UI primitives from [Radix UI](https://www.radix-ui.com/), charts via [Recharts](https://recharts.org/)
- **Backend**: Node.js + Express 5 + TypeScript, scheduled jobs via [node-cron](https://github.com/node-cron/node-cron), SFTP backups via [ssh2-sftp-client](https://github.com/theophilusx/ssh2-sftp-client)
- **Database**: PostgreSQL
- **ORM**: Drizzle ORM, validated with Zod (via drizzle-zod)
- **API contract**: A single [OpenAPI spec](lib/api-spec/openapi.yaml) is the source of truth for the HTTP API — [orval](https://orval.dev/) generates a typed React Query client and Zod request-validation schemas from it, so the frontend and backend can't drift out of sync
- **Package Manager**: pnpm (monorepo workspace)

---

## Development

```bash
pnpm install

export DATABASE_URL=postgresql://fermentos:fermentos@localhost:5432/fermentos

PORT=8080 pnpm --filter @workspace/api-server run dev   # API on :8080 (builds, then starts)
pnpm --filter @workspace/fermentos run dev              # Vite frontend on :5173, or PORT if set

pnpm run typecheck   # tsc across every workspace package (no ESLint in this repo)
pnpm run test        # vitest, where a package has a test suite
pnpm run build       # typecheck, then build every workspace package

pnpm --filter @workspace/db run push            # apply schema changes (no migration files)
pnpm --filter @workspace/api-spec run codegen   # regenerate the API client after editing openapi.yaml
```

The API server needs both `PORT` and `DATABASE_URL` and does not read `.env` itself. The Vite dev server forwards `/api` requests to the API at `API_PROXY_TARGET` (default `http://localhost:8080`), so open the frontend on its own port.

Alternatively, `docker compose -f docker-compose.dev.yml up` starts a full dev stack in one command: Postgres, the schema push, the API on http://localhost:8080 and the frontend with hot reload on http://localhost:23975, against a bind-mounted repo. The API builds once at start, so after an API change run `docker compose -f docker-compose.dev.yml restart app`; after a dependency change, run `up --build -V`.

---

## API Reference

All endpoints are prefixed with `/api`. Replace `<host>` with your host's address (e.g. `http://192.168.1.239:8080`).

This reference covers the common fields. The complete contract, including every
response shape, is [`lib/api-spec/openapi.yaml`](lib/api-spec/openapi.yaml).

`GET /api/healthz` returns `{ "status": "ok" }` and is always reachable without a token.

### Dashboard

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/dashboard/summary` | Brewery name, counts of active brews, sessions, recipes and inventory items, the five most recent sessions, and the three top-rated brews |
| GET | `/api/dashboard/active-brews` | List of currently active brew sessions |
| GET | `/api/dashboard/upcoming-brews` | Deprecated compatibility stub — the "scheduled" status no longer exists; always returns `[]` |

---

### Recipes

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/recipes` | List all recipes — optional query params `style`, `search` |
| POST | `/api/recipes` | Create a recipe |
| POST | `/api/recipes/import` | Create a recipe with its ingredients and steps in one call |
| POST | `/api/recipes/import/kit-sheet/parse` | Read a MoreBeer or Northern Brewer kit-sheet PDF into a draft (saves nothing) |
| POST | `/api/recipes/import/morebeer/parse` | The same, for MoreBeer sheets only |
| POST | `/api/recipes/import/beerxml/parse` | Read every recipe in a BeerXML file into drafts (saves nothing) |
| GET | `/api/recipes/:id` | Get a recipe with its ingredients, steps, batch rating summary, and fork lineage |
| PUT | `/api/recipes/:id` | Update a recipe |
| DELETE | `/api/recipes/:id` | Delete a recipe (its forks move up to its own parent) |
| POST | `/api/recipes/:id/fork` | Copy a recipe, its ingredients, steps and Brew Flow links into a new recipe forked from it, optionally scaled to a new batch size |
| GET | `/api/recipes/:id/history` | The recipe's brews, newest first, with what changed between each and since the last one |
| GET | `/api/recipes/styles` | Recipe counts grouped by style |
| GET | `/api/recipes/:id/ingredients` | List ingredients for a recipe |
| POST | `/api/recipes/:id/ingredients` | Add an ingredient |
| PUT | `/api/ingredients/:id` | Update an ingredient |
| DELETE | `/api/ingredients/:id` | Delete an ingredient |

**POST /api/recipes** body:
```json
{
  "name": "Pacific IPA",
  "style": "American IPA",
  "batchSizeGallons": 5.5,
  "originalGravity": 1.065,
  "finalGravity": 1.012,
  "abv": 6.9,
  "ibu": 65,
  "colorSrm": 8,
  "estimatedBrewTimeMinutes": 240,
  "efficiencyPercent": 72,
  "caloriesPerServing": 210,
  "fermentTempMin": 64,
  "fermentTempMax": 70,
  "fermentTempIdeal": 67,
  "conditionTempMin": 32,
  "conditionTempMax": 38,
  "conditionTempIdeal": 34,
  "daysPlanned": 21,
  "daysBrewing": 1,
  "daysFermenting": 10,
  "daysConditioning": 7,
  "daysPackaged": null,
  "notes": "Optional brew notes"
}
```
Only `name`, `style` and `batchSizeGallons` are required. The `days*` fields are
the recipe's estimated time in each stage. `equipmentProfileId` (optional,
nullable) links the brewhouse profile the recipe is built for.

**POST /api/recipes/:id/ingredients** body:
```json
{
  "name": "Cascade Hops",
  "type": "hop",
  "amount": 2,
  "unit": "oz",
  "use": "boil",
  "timingMinutes": 60,
  "alphaAcid": 5.5,
  "notes": "Optional"
}
```
`type`: `malt` | `hop` | `yeast` | `adjunct` | `water_agent` | `other`
`use`: `mash` | `steep` | `boil` | `dry_hop` | `whirlpool` | `primary` | `secondary` | `packaging` | `other`

On a recipe with several versions, an ingredient may also carry
`"variants": ["lme", "dme"]` to limit it to those versions; omit it or send
`null` for an ingredient every version uses. Naming a version the recipe does
not have returns `400`.

A `dry_hop` ingredient takes `"dryHopDay": 3` instead of `timingMinutes`: the day
of conditioning it goes in, where 0 is the day the batch enters Conditioning. It
drives the dry hop reminders.

`alphaAcid` is a hop's alpha acid as a percentage (`5.5` means 5.5%), from 0 to
100, or `null` when not known.

`PUT /api/ingredients/:id` accepts the same fields, all optional; send `null` to
clear `use`, `timingMinutes`, `dryHopDay`, `alphaAcid`, `notes` or `variants`.

Ingredients are returned in the order they were added.

**Forks and version history.** `POST /api/recipes/:id/fork` takes an optional
`{ "name": "Pacific IPA v2" }` (the default is the parent's name with the next
version number) and returns `201` with the new recipe. Add `"batchSizeGallons"`
(a number above 0) to scale the copy: ingredient amounts and water salts
change by the ratio of the new batch size to the old, items in whole units
(`pkg`, `each`, `tab` and the like) round up, and OG, IBU and colour are copied
unchanged. The default name for a scaled copy is the parent's name with the new
size, e.g. "Pacific IPA (10 gal)". Every recipe carries
`parentRecipeId`; `GET /api/recipes/:id` adds `parent` and `forks` (each
`{ id, name }`) and `familyStats` (`recipeCount`, `batchCount`,
`ratedBatchCount`, `avgScore` across the recipe and every recipe related to it
by forking, or `null` when it has none).

Each brew session records its recipe as brewed when it is created and again when
it leaves Brew Day. `GET /api/recipes/:id/history` returns `brews` (each with
`recorded: false` for sessions from before this, and `changes` against the
previous recorded brew, `null` for the first) and `sinceLastBrew`.
`GET /api/brew-sessions/:id/recipe-snapshot` returns that session's `snapshot`
and `changesSinceBrew`. A change has a `kind` (`field`, `ingredient_added`,
`ingredient_removed`, `ingredient_changed`, `step_added`, `step_removed`,
`step_changed`) with `field`/`from`/`to` or the `ingredient`/`step` involved and
its `previousIngredient`/`previousStep`. Water changes are `field` changes: `water`
when it was added or removed (values are the target's name), otherwise
`water.target`, `water.volumeLitres` and one `water.<salt>` per salt whose
grams changed.

**Recipe water.** `water` on `POST`/`PUT /api/recipes` (and the `recipe` of
`POST /api/recipes/import`) is `null` or the target profile in ppm, the salts in
grams, and the total water they are for in litres; `PUT` with `"water": null`
removes it:
```json
{
  "water": {
    "target": { "presetId": "burton", "name": "Burton on Trent",
      "profile": { "calcium": 270, "magnesium": 41, "sodium": 113, "sulfate": 720, "chloride": 85, "bicarbonate": 270 } },
    "salts": { "gypsum": 4, "calciumChloride": 1, "epsom": 0, "tableSalt": 0, "bakingSoda": 0 },
    "volumeLitres": 28.4
  }
}
```
`presetId` names a water calculator preset (`null` for your own target); the
ions are kept with the recipe either way.

**Recipe versions.** A recipe's `variants` is `null` for an ordinary recipe, or
a list drawn from `lme` | `dme` | `all_grain` when it can be brewed more than
one way. It is set only by `POST /api/recipes/import`; `POST` and `PUT
/api/recipes` ignore it.

**POST /api/recipes/import** body:
```json
{
  "recipe": { "name": "Pliny the Elder", "style": "Double IPA", "batchSizeGallons": 5 },
  "variants": ["lme", "dme", "all_grain"],
  "ingredients": [
    { "name": "Light Dry Extract", "type": "malt", "amount": 7.5, "unit": "lbs", "use": "boil", "variants": ["dme"] },
    { "name": "2-Row", "type": "malt", "amount": 13, "unit": "lbs", "use": "mash", "variants": ["all_grain"] },
    { "name": "Magnum", "type": "hop", "amount": 2, "unit": "oz", "use": "boil", "timingMinutes": 90 }
  ],
  "steps": [{ "body": "Boil for 90 minutes", "phase": "boil", "durationMinutes": 90 }]
}
```
`recipe` takes the same fields as `POST /api/recipes`, `ingredients` the same as
`POST /api/recipes/:id/ingredients`, and `steps` the same as `POST
/api/recipes/:id/steps`. `variants` and `steps` are optional. Everything is
saved in one transaction: if any part is rejected, nothing is created.

**POST /api/recipes/import/kit-sheet/parse** takes the PDF itself as the request
body, not a form upload, up to 10 MB, and works out whether it is a MoreBeer or
a Northern Brewer sheet (`/api/recipes/import/morebeer/parse` reads it as
MoreBeer's regardless):
```bash
curl -X POST http://localhost:8080/api/recipes/import/kit-sheet/parse \
  -H "Content-Type: application/pdf" --data-binary @kit-sheet.pdf
```
It returns a draft — `source`, `name`, `description`, `variants`, `batchSizeGallons`, `stats`, `hints`,
`suggestedYeasts`, `ingredients`, `tips` and `warnings` — and saves nothing.
Draft ingredients may have a `null` `amount`, `unit` or `use` where the sheet
does not state one; fill those in before posting to `/api/recipes/import`.
`400` means the body is not a PDF or is too large. `422` means it is a PDF that
could not be read as a kit sheet, with a `code` of `no_text` (a scan),
`unrecognized_sheet` or `unreadable_pdf`. `503` with `pdf_engine_unavailable` means the
server could not load its PDF reader at all, most often because its Node.js is
older than 22.12.

**POST /api/recipes/import/beerxml/parse** takes a BeerXML 1.0 file as the
request body, up to 5 MB, in whatever encoding its XML declaration names:
```bash
curl -X POST http://localhost:8080/api/recipes/import/beerxml/parse \
  -H "Content-Type: application/xml" --data-binary @recipes.xml
```
It returns `{ "recipes": [...] }`, one draft per recipe in the file, in the
same shape as a kit-sheet draft with `source` set to `beerxml`. A BeerXML draft
also has `style`, `finalGravity`, `efficiencyPercent`, `hints.fermentTempIdealF`,
`alphaAcid` on each hop that gives one, and `steps` (mash steps, the boil and its timed additions, whirlpool and dry hops, ready to post as `steps`). Amounts are in
the server's unit system. `422` has a `code` of `not_xml`, `unreadable_xml`
(malformed or cut short) or `no_recipes`.

---

### Recipe Steps

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/recipes/:id/steps` | List steps for a recipe, ordered by position |
| POST | `/api/recipes/:id/steps` | Add a step (appended to the end if `position` is omitted) |
| PUT | `/api/steps/:id` | Update a step |
| DELETE | `/api/steps/:id` | Delete a step |
| PUT | `/api/recipes/:id/steps/reorder` | Reorder all steps for a recipe |

**POST /api/recipes/:id/steps** body:
```json
{
  "body": "Mash in at 152°F for 60 minutes",
  "phase": "mash",
  "durationMinutes": 60
}
```
`phase`: `mash` | `boil` | `fermentation` | `conditioning` | `packaging` | `other`

**PUT /api/recipes/:id/steps/reorder** body:
```json
{ "stepIds": [12, 9, 14] }
```
Must contain every step ID belonging to the recipe, or the request is rejected.

---

### Brew Sessions

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/brew-sessions` | List all brew sessions — optional query params `status`, `recipeId` |
| POST | `/api/brew-sessions` | Create a brew session |
| GET | `/api/brew-sessions/:id` | Get a brew session with status log |
| GET | `/api/brew-sessions/:id/recipe-snapshot` | The recipe as this batch was brewed, and what has changed in it since |
| PUT | `/api/brew-sessions/:id` | Update a brew session (`409` if a new recipe, version or brew-day batch size is short of stock) |
| DELETE | `/api/brew-sessions/:id` | Delete a brew session (on brew day, its deducted stock goes back) |
| GET | `/api/brew-sessions/:id/readings` | List fermentation readings |
| POST | `/api/brew-sessions/:id/readings` | Add a fermentation reading |
| DELETE | `/api/readings/:id` | Delete a fermentation reading |
| DELETE | `/api/status-log/:id` | Delete a status log entry |
| POST | `/api/brew-sessions/:id/photo` | Upload a session photo (multipart/form-data, field: `photo`). JPEG, PNG, WebP, GIF or HEIC up to 20 MB; anything else gets `400`, a larger file `413`. The stored name's extension comes from the checked type, not the uploaded file's name |
| DELETE | `/api/brew-sessions/:id/photo` | Remove the session photo |
| PUT | `/api/brew-sessions/:id/rating` | Save the tasting scorecard |
| DELETE | `/api/brew-sessions/:id/rating` | Clear the tasting scorecard |
| POST | `/api/brew-sessions/:id/boil` | Start, pause, resume, finish, or reset the boil timer, or save its checklist |
| GET | `/api/brew-sessions/:id/dry-hops` | The recipe's dry hop schedule for this batch, with due times and status |
| POST | `/api/brew-sessions/:id/dry-hops/:ingredientId/added` | Mark a dry hop added, which stops its reminders |
| DELETE | `/api/brew-sessions/:id/dry-hops/:ingredientId/added` | Undo marking a dry hop added |

**POST /api/brew-sessions** body:
```json
{
  "recipeId": 1,
  "recipeName": "Pacific IPA",
  "recipeVariant": null,
  "status": "brew_day",
  "brewDate": "2024-03-15",
  "plannedDate": null,
  "packagedDate": null,
  "packagingMethod": null,
  "batchSizeGallons": 5.5,
  "originalGravityActual": 1.064,
  "finalGravityActual": null,
  "abvActual": null,
  "fermentTempMin": 64,
  "fermentTempMax": 70,
  "fermentTempIdeal": 67,
  "conditionTempMin": 32,
  "conditionTempMax": 38,
  "conditionTempIdeal": 34,
  "notes": "Optional"
}
```
`status`: `brew_day` | `fermenting` | `conditioning` | `packaged`.
`packagingMethod`: `keg` | `bottle` — null until the batch is packaged, and
optional on create. `recipeName`, `status`, `brewDate` and `batchSizeGallons`
are required.

`recipeVariant`: `lme` | `dme` | `all_grain`. Required when the recipe has
several versions, and must be one of them, or the request returns `400`; for
any other recipe it is ignored and stored as `null`.

With Ingredient Enforcement on, creating a session from a recipe you are short
on returns `409` with `{ "error": "Insufficient inventory", "shortages": [...] }`.
Each shortage is the total needed of one ingredient, and only the chosen
version's ingredients are counted.

`PUT /api/brew-sessions/:id` accepts the same fields, plus
`autoAdvanceToConditioning` (`true` | `false` | `null` to follow the global
setting) and `tastingNotes`. Changing `recipeId` or `recipeVariant` afterwards
changes what the boil timer lists, and on a session that took stock it gives
the old ingredients back and takes the new ones; so does changing
`batchSizeGallons` while the session is on brew day. If the new amounts are
short it returns `409` with `shortages`, as above, and changes nothing.
`DELETE /api/brew-sessions/:id` gives the stock back for a session still on
brew day. Setting `status` to `packaged` unassigns any sensor
on the session. Setting `status` from `conditioning` back to `fermenting` while
auto-advance is on for the batch also sets `autoAdvanceToConditioning` to
`false`, unless the same request sets it.

**POST /api/brew-sessions/:id/readings** body:
```json
{
  "readingAt": "2024-03-16T10:00:00Z",
  "temperatureFahrenheit": 68.5,
  "gravity": 1.045,
  "ph": 4.2,
  "notes": "Optional"
}
```
`readingAt` is required (ISO 8601 datetime); everything else is optional.

**PUT /api/brew-sessions/:id/rating** body:
```json
{
  "appearanceAromaScore": 4,
  "flavorBalanceScore": 5,
  "mouthfeelScore": 4,
  "overallScore": 9,
  "offFlavors": [],
  "brewAgain": "as_is",
  "tastingNotes": "Optional"
}
```
Every field is optional. The three sub-scores are 1–5 and `overallScore` is
1–10; out-of-range values are rejected with a 400. `brewAgain`: `as_is` |
`with_tweaks` | `no`. `offFlavors` accepts any of `diacetyl`,
`acetaldehyde`, `dms`, `phenolic`, `oxidized`, `astringent`, `sour`,
`solvent`, `sulfur`, `light_struck` — an empty array means none were
detected. Saving stamps `ratedAt`, which is what marks a batch as rated.

**DELETE /api/brew-sessions/:id/rating** clears the scorecard. Tasting notes
are kept.

**POST /api/brew-sessions/:id/boil** body:
```json
{ "action": "start", "boilMinutes": 60, "doneAdditionIds": [] }
```
`action`: `start` | `pause` | `resume` | `finish` | `reset` | `checklist`.
`boilMinutes` (1–600) is required for `start`; sent with `pause`, `resume`,
`finish`, or `checklist` it changes the length of a boil already under way.
`doneAdditionIds` replaces the checklist of recipe ingredient ids that have gone
in, and is accepted with any action except `reset`, which clears the checklist
along with the timer. An action that does not fit the timer's
state — resuming a boil that is not paused, say — is rejected with a 400.
Returns the updated brew session.

The timer is stored as timestamps on the brew session (`boilMinutes`,
`boilStartedAt`, `boilPausedAt`, `boilPausedMs`, `boilEndedAt`,
`boilDoneAdditionIds`, all `null` until a boil is started), which
`GET /api/brew-sessions/:id` returns. Time remaining is `boilMinutes` minus the
time since `boilStartedAt`, less `boilPausedMs` and any pause in progress. Every
change reschedules the boil-addition alerts, and they are rebuilt from these
fields when the server restarts.

**GET /api/brew-sessions/:id/dry-hops** returns the recipe's dry hops that have
a `dryHopDay`, for the version being brewed, sorted by day:
```json
[
  { "ingredientId": 21, "name": "Citra", "amount": 2, "unit": "oz", "day": 0,
    "dueAt": "2026-10-10T18:00:00.000Z", "status": "added" },
  { "ingredientId": 22, "name": "Mosaic", "amount": 1, "unit": "oz", "day": 3,
    "dueAt": "2026-10-13T18:00:00.000Z", "status": "due" }
]
```
`dueAt` is the time the batch last entered Conditioning (from its stage history)
plus `day` days, and is `null` until it has. `status` is `scheduled`, `due` or
`added`. Nothing is `due` unless the batch is in Conditioning now. The two
`/added` endpoints return the updated schedule. Added ids are stored on the
session as `dryHopAddedIds`.

---

### Inventory

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/inventory` | List all inventory items — optional query params `type`, `search` |
| POST | `/api/inventory` | Add an inventory item |
| PUT | `/api/inventory/:id` | Update an inventory item |
| DELETE | `/api/inventory/:id` | Delete an inventory item |

**POST /api/inventory** body:
```json
{
  "name": "Cascade Hops",
  "type": "hop",
  "amount": 8,
  "unit": "oz",
  "purchasedDate": "2024-03-01",
  "expiryDate": "2025-03-01",
  "maltType": null,
  "alphaAcid": 5.5,
  "suppliers": [
    { "name": "MoreBeer", "price": 1.56, "url": "https://www.morebeer.com", "preferred": true },
    { "name": "Northern Brewer", "price": 1.75, "url": null, "preferred": false }
  ],
  "notes": "Optional"
}
```
`type`: `malt` | `hop` | `yeast` | `adjunct` | `water_agent` | `other`
`maltType`: `lme` | `dme` | `all_grain` | `null`
`alphaAcid`: a hop's alpha acid as a percentage, or `null`
`suppliers`: optional list of places to buy the item. `name` is required, `price` is per unit of the item's `unit` (nullable), `url` is optional, and at most one supplier can be `preferred` (if several are flagged, the first one wins). On `PUT`, sending `suppliers` replaces the whole list. Items carry `suppliers` in place of the single `supplier` and `cost` fields used before 1.10.

---

### Equipment

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/equipment` | List all equipment — optional query params `category`, `search` |
| POST | `/api/equipment` | Add a piece of equipment |
| PUT | `/api/equipment/:id` | Update equipment. Send `null` for `brand`, `model`, `purchasedDate`, `purchasePrice`, `condition`, `serialNumber` or `notes` to clear it |
| DELETE | `/api/equipment/:id` | Delete equipment |

**POST /api/equipment** body:
```json
{
  "name": "10 Gallon Kettle",
  "category": "kettle",
  "brand": "Ss Brewtech",
  "model": "Brew Kettle 10G",
  "condition": "good",
  "purchasedDate": "2023-01-15",
  "purchasePrice": "199.99",
  "serialNumber": "Optional",
  "notes": "Optional"
}
```
`condition`: `new` | `good` | `fair` | `poor`

### Equipment Profiles

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/equipment-profiles` | List brewhouse profiles, default first |
| POST | `/api/equipment-profiles` | Add a profile (the first one becomes the default) |
| PUT | `/api/equipment-profiles/:id` | Update a profile; `"isDefault": true` moves the default to it |
| DELETE | `/api/equipment-profiles/:id` | Delete a profile. Recipes using it keep their numbers and lose the link; if it was the default, the oldest remaining profile takes over |

**POST /api/equipment-profiles** body:
```json
{
  "name": "Stovetop 5 gal",
  "batchSizeGallons": 5.5,
  "efficiencyPercent": 72,
  "boilOffGallonsPerHour": 1,
  "trubLossGallons": 0.5,
  "boilTimeMinutes": 60,
  "isDefault": true,
  "notes": "Optional"
}
```
Volumes are in gallons. `batchSizeGallons` is what goes into the fermenter;
`trubLossGallons` is the wort left in the kettle and chiller. `boilTimeMinutes`
(default 60), `isDefault` and `notes` are optional. Post-boil volume is the
batch size plus trub loss; pre-boil adds the boil off over the boil time.

---

### Settings — Beer Styles

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/settings/styles` | List all beer styles |
| POST | `/api/settings/styles` | Add a beer style |
| DELETE | `/api/settings/styles/:id` | Delete a beer style |

**POST /api/settings/styles** body:
```json
{ "name": "American IPA", "sortOrder": 1 }
```

---

### Settings — Unit System

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/settings/unit-system` | Get the current unit system preference |
| PUT | `/api/settings/unit-system` | Set the unit system preference |

**GET /api/settings/unit-system** response:
```json
{ "system": "imperial" }
```

**PUT /api/settings/unit-system** body:
```json
{ "system": "metric" }
```
`system`: `imperial` | `metric` | `both`

Unit lists by system:
- `imperial` — lbs, oz, gal, qt, pt, fl oz, tsp, tbsp, pkg, each
- `metric` — kg, g, L, mL, tsp, tbsp, pkg, each
- `both` — all of the above combined

The preference is stored in the database and defaults to `imperial` on a fresh install. Changing it only affects the dropdown options shown in the inventory form — existing inventory items keep whatever unit was stored when they were created.

---

### Settings — Other Preferences

Each of these follows the same `GET`/`PUT` pattern, returning and accepting the shown body shape.

| Endpoint | Body | Notes |
|----------|------|-------|
| `/api/settings/inventory-enforcement` | `{ "enabled": boolean }` | Blocks starting a brew day if required ingredients aren't in stock |
| `/api/settings/reading-retention` | `{ "days": 0 \| 90 \| 180 \| 365 \| 730 \| null }` | Nightly retention. `days`: readings older than N days from packaged sessions (default off). `unassignedDays` (`0`, `7`, `14`, `30`, `90` or `null`): sensor readings tied to no session (default 30). An omitted field is left unchanged; `0`/`null` keeps forever. Each sensor's newest reading is always kept. GET returns both |
| `/api/settings/brewery-name` | `{ "name": string \| null }` | Shown in the UI header |
| `/api/settings/timezone` | `{ "timezone": string \| null }` (an IANA name such as `America/Denver`; `null` = the server's own) | Flow time windows, schedules, backup times and log timestamps follow it. `GET` also returns `effective`, `serverDefault` and `serverTime` (HH:MM); `PUT` answers `400` for a name the server doesn't know |
| `/api/settings/default-readings-shown` | `{ "count": 5 \| 10 \| 25 \| 50 \| 100 }` | Default number of readings shown on a fresh fermentation chart |
| `/api/settings/brew-layout` | `{ "order": ["water", "dryHops", "tasting", …], "hidden": ["heatingCooling"] }` | The brew page's cards top to bottom, and the ones hidden. Sections: `water`, `dryHops`, `tasting`, `recipeAsBrewed`, `cost`, `stageHistory`, `tempControl`, `heatingCooling`, `telemetry`, `sensors`, `sensorReadings`, `fermentationChart`, `referenceCharts`, `readings`. An unknown section is a `400`; one left out of `order` keeps its default place, so `GET` always lists all of them |
| `/api/settings/ferment-temp-unit` | `{ "unit": "F" \| "C" }` | Unit used for fermentation temperature thresholds/readings |
| `/api/settings/temp-alert-readings` | `{ "count": 2..10 }` | Consecutive out-of-range readings required before a temperature alert fires |
| `/api/settings/source-water` | `{ "profile": { "calcium": 30, "magnesium": 8, "sodium": 12, "sulfate": 25, "chloride": 20, "bicarbonate": 90, "name": "Tap" } \| null }` | Your tap water in ppm, used to prefill the water calculator. Each ion is 0–2000; `name` is optional. `null` clears it, and `GET` returns `null` until one is saved |
| `/api/settings/auto-conditioning` | `{ "enabled": boolean }` | Global default for auto-advancing a session to Conditioning. A batch's own `autoAdvanceToConditioning` overrides it. The server checks every five minutes and moves a finished batch on |

`GET`/`PUT /api/settings/notifications` and `POST /api/settings/notifications/test`
are described under [Webhooks & alert payloads](#webhooks--alert-payloads), as
are `GET`/`PUT /api/integrations/webhooks` and `POST /api/integrations/webhooks/test`
([Brew event webhooks](#brew-event-webhooks)).

---

### Sensors

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/sensors/devices` | List all registered sensor devices with latest reading, assignment, and connection status |
| POST | `/api/sensors/devices` | Manually register a device. `deviceKey` is unique: `409` if another sensor already uses it |
| GET | `/api/sensors/devices/:id` | Get a single device |
| PUT | `/api/sensors/devices/:id` | Update a device — any of `deviceName`, `deviceKey`, `enabled`, `notes`. While `enabled` is `false` its readings are ignored. `409` if the new `deviceKey` is already in use |
| DELETE | `/api/sensors/devices/:id` | Delete a device and all its readings |
| POST | `/api/sensors/devices/:id/assign` | Assign a device to a brew session — body `brewSessionId`, optional `role` (`fermenter`, the default, or `reference`). Takes the device off any brew it was on. `404` if the device or brew doesn't exist, leaving its current assignment as it is |
| PATCH | `/api/sensors/devices/:id/assign` | Change the device's role on its current brew — body `{ "role": "fermenter" \| "reference" }`. Switching to `reference` removes its rows from that brew's fermentation readings (its own sensor readings stay). 409 if the device isn't on a brew |
| DELETE | `/api/sensors/devices/:id/assign` | Unassign a device from its current brew session |
| GET | `/api/sensors/devices/:id/readings` | List raw readings for a device — query param `limit` (default 100, max 500) |
| GET | `/api/brew-sessions/:id/sensor-telemetry` | Live telemetry for a brew from its fermenter sensors: device info, latest reading, fermentation insights, alerts, `tempRange`, `tempSensorId` and `tempReading` (the sensor the brew's temperature comes from, null for all, and its latest reading), plus `referenceSensors` (each reference sensor's device, connection status and readings) |
| PUT | `/api/brew-sessions/:id/temp-sensor` | `{ "sensorDeviceId": number \| null }`: which fermenter sensor gives the brew's temperature for its chart, telemetry and temperature alerts; `null` for every fermenter sensor. `409` if the sensor isn't a fermenter sensor on the brew. Cleared when that sensor leaves the brew or becomes a reference. The brew session's `tempSensorId` holds the choice |
| GET | `/api/brew-sessions/:id/relay-runs` | How long relays ran for a brew: `runs` (each with `outputDeviceId`, `deviceName`, `mode` `heat`/`cool`/null, `startedAt`, `endedAt`, null while still on), and `hasRelays` |

**POST /api/sensors/devices** body — `deviceName` and `deviceKey` are required:
```json
{ "deviceName": "Fermenter 1", "deviceKey": "ispindel-001", "deviceType": "ispindel", "notes": "Optional" }
```

**POST /api/sensors/devices/:id/assign** body:
```json
{ "brewSessionId": 12 }
```

---

### iSpindel Integration

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/integrations/ispindel` | iSpindel ingest — receives the device's JSON payload; no auth token required. Returns `403` when the integration is disabled or the security token does not match. A reading from a sensor turned off with `enabled: false` is accepted but not stored |
| GET | `/api/integrations/ispindel/settings` | Get integration settings (enabled flag, token) |
| PUT | `/api/integrations/ispindel/settings` | Update integration settings — body `{ "enabled": boolean, "token": string \| null }`. Leave `token` out to keep the current one; `null` or `""` removes it |
| POST | `/api/integrations/ispindel/simulate` | Send a synthetic reading for development/testing — body needs `gravity` and `temperature`; optional `deviceId`, `brewSessionId`, `deviceName`, `temperatureUnit`, `battery`, `angle`, `rssi`. `409` when the sensor is turned off |
| GET | `/api/integrations/ispindel/status` | Status endpoint — `{ "devices": [...] }` with the latest reading from each enabled device (its `rawPayload` is always `null` here) |
| GET | `/api/integrations/ispindel/devices/:deviceId/readings` | Paginated raw readings for a device — query params `limit`, `offset`, `sort` (`asc`/`desc`), `start`, `end`, `brewId` |

---

### Relay Devices (Shelly)

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/devices` | List Shelly devices with their live state: `reachable`, `ison`, `hasRelay`, the control probe's `tempC`, every probe as `probes` (`[{ id, tempC, sensorDeviceId, isControl }]`), `rssi`, `uptimeSec`, The Pill's `pillMode`, a `probeHint` when a probe should be reading but isn't (or the control probe is missing), `updatedAt` (last answer) and `lastError` |
| POST | `/api/devices/probe` | Check an address before adding it — body `{ "host": string, "username"?: string, "password"?: string }`. `400` when the host isn't a plain IP or hostname, uses a port other than 80, or is a loopback, link-local or unspecified address. Otherwise always `200` (a hostname that resolves to such an address gives `ok: false` with that reason); `ok` is `false` with an `error` when the device can't be reached, isn't a Shelly, or rejects the credentials. Also reports `model`, `generation`, `isPill`, `pillMode`, `hasRelay` and `relayChannels` |
| POST | `/api/devices` | Add a device — body `{ "name": string, "host": string, "channel"?: number, "username"?: string, "password"?: string }`. `deviceType` and `model` are detected from the device; `400` when it can't be reached or its host is refused as for `/probe`. Device requests never follow redirects |
| GET | `/api/devices/:id` | Get one device |
| PATCH | `/api/devices/:id` | Update any of `name`, `host`, `channel`, `username`, `password`, `enabled`, `controlProbeId`. Omit `password` to keep it; send `null` to clear it. A new `host` is probed again to detect its type. Disabling the device, or changing its `host` or `channel`, switches the old relay off first; disabling also unassigns its probes from their brews. `controlProbeId` picks which `state.probes` id flows control on (`400` if the device hasn't reported it; `null` goes back to the lowest-numbered one); the new probe takes over the old one's brew |
| DELETE | `/api/devices/:id` | Switch the relay off (if it has one) and remove the device. If the relay can't be switched off the device is kept and `502` is returned; add `?force=true` to remove it anyway. Its probes are unassigned from their brews, and their sensor devices and readings are kept |
| POST | `/api/devices/:id/relay` | Switch by hand — body `{ "on": boolean, "durationSec"?: number }`. With `durationSec` the Shelly switches itself back off after that many seconds. Returns `409` when the device has no relay, `502` when it can't be reached |
| POST | `/api/devices/:id/safe-defaults` | Set the relay to come back off after a power cut. Returns `409` when the device has no relay, `502` when it can't be reached |

`deviceType` is `shelly_gen1` (Shelly 1, Gen1 REST API) or `shelly_gen2` (Plus, Pro, Gen3, Gen4 and The Pill, Gen2+ RPC API with digest auth as user `admin`). `state.hasRelay` is `false` for a probe-only device such as The Pill in OneWire mode, and is kept current by polling.

Passwords are never returned; responses carry `hasPassword` instead. Once a probe reports a temperature, FermentOS registers it as a sensor device (`deviceType: "shelly_probe"`, `deviceKey` `shelly:<device id>:<probe id>`, given as each probe's `sensorDeviceId`), so it can be assigned to a brew with the [Sensors](#sensors) endpoints. `probeSensorDeviceId` is the control probe's sensor device. `controlProbeId` is set to the lowest-numbered probe when the first is seen; if that probe later goes missing, `tempC` is `null` rather than another probe's reading. A Brew Flow's Shelly temperature source is `{ "kind": "shelly", "outputDeviceId": number, "probeId"?: number }`; without `probeId` it reads the control probe.

---

### Brew Flows

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/flows` | List flows. Each includes `kind` (`temperature` \| `schedule`; `null` while the graph itself has problems, but still set when the only problems are a relay another flow controls or recipe links on a schedule flow), `problems` (`[{ nodeId, message }]`), the relays it switches (`relayDeviceIds`), the recipes it's linked to (`recipeIds`), `lastError` and `lastRun` |
| POST | `/api/flows` | Create a flow — body `{ "name": string, "description"?: string, "graph": FlowGraph, "recipeIds"?: number[] }`. New flows start turned off, so a half-built graph can be saved. Unknown recipe ids → `400` |
| GET | `/api/flows/:id` | Get one flow |
| PUT | `/api/flows/:id` | Update any of `name`, `description`, `graph`, `recipeIds` (replaces the links). A flow that is on only accepts changes that leave it with no problems (`400` with `problems`). Only temperature flows can be linked to recipes |
| DELETE | `/api/flows/:id` | Delete a flow; relays it controlled are switched off |
| POST | `/api/flows/:id/enable` | Turn a flow on. `400` with `problems` if the graph is invalid or a relay it switches belongs to another flow that's on. `409` if another flow turned on at the same moment took one of its relays first; the flow stays off, with the reason as its `lastError` |
| POST | `/api/flows/:id/disable` | Turn a flow off; relays it controlled are switched off |
| POST | `/api/flows/:id/run` | Run a schedule flow now (`202`); the outcome lands in its runs. `409` while a run of it is still going |
| GET | `/api/flows/:id/runs` | What the flow has done, newest first — query param `limit` (default 50, max 200). Kept for 14 days |
| GET | `/api/flows/:id/status` | Live state: `running`, `tempC`, `failsafe` (why relays are being held off, or `null`), `waiting`, `standby` (why a recipe-linked flow is idle, or `null`), `nextRunAt`, and per-node `{ active, relayOn?, reason?, targetC? }` |

While a flow controls a relay, `POST /api/devices/:id/relay` and `DELETE /api/devices/:id` return `409`, and the device's `controlledBy` names the flow.

**FlowGraph** is a tree: one trigger node, and every other node fed by exactly one edge.

```json
{
  "version": 1,
  "nodes": [
    { "id": "t", "type": "trigger.temperature", "position": { "x": 0, "y": 0 },
      "data": { "config": { "source": { "kind": "shelly", "outputDeviceId": 3 } } } },
    { "id": "th", "type": "control.thermostat", "position": { "x": 0, "y": 120 },
      "data": { "config": { "outputDeviceId": 3, "mode": "heat", "setpointC": 20, "hysteresisC": 0.5 } } }
  ],
  "edges": [{ "id": "e1", "source": "t", "target": "th" }]
}
```

Node types and their `config` (temperatures are always °C):

| Type | Config | Notes |
|------|--------|-------|
| `trigger.temperature` | `source`: `{ "kind": "sensor", "sensorDeviceId" }` or `{ "kind": "shelly", "outputDeviceId" }` | Re-evaluated every 30 s. Relays downstream are on while the path to them passes, off otherwise |
| `trigger.schedule` | `cron` (five fields, server local time) | Runs top to bottom once per firing |
| `condition.compare` | `op` (`lt`, `gt`, `between`), `valueC`, `value2C` (for `between`) | Temperature flows only |
| `condition.timeWindow` | `from`, `to` (`HH:MM`), `days` (0 = Sunday; empty = every day) | Windows may cross midnight |
| `condition.brewStatus` | `statuses` (any of `brew_day`, `fermenting`, `conditioning`, `packaged`) | The brew the temperature sensor is assigned to; temperature flows only |
| `condition.stageAge` | `status` (one stage, as above), `op` (`atLeast`, `lessThan`), `days` (0–365, tenths allowed) | Passes while that brew is in `status` and has been for at least / less than `days`, counted from when it last entered the stage; temperature flows only |
| `control.thermostat` | `outputDeviceId`, `mode` (`heat`/`cool`), `setpointFrom` (`fixed` — the default — `fermentIdeal` or `conditionIdeal`), `setpointC` (used when `fixed`), `hysteresisC` (default 0.5), `minOnSec`, `minOffSec` (default 300 when cooling) | `fermentIdeal` / `conditionIdeal` follow the ideal temperature of the brew on the sensor (its own, else its recipe's); with no brew or no value set the flow fails off. Temperature flows only; must end its branch. One relay may be used by thermostats on different branches, never twice down one branch; if two are reached at once the flow fails off |
| `action.relay` | `outputDeviceId`, `action` (`on`, `off`, `onFor`), `minutes` (for `onFor`) | Temperature flows use `on`; schedule flows use `onFor` or `off`, never an open-ended `on` |
| `action.notify` | `message` — `{flow}` and `{temp}` are filled in | Sent each time the step is newly reached |
| `action.delay` | `minutes` | Schedule flows only |

---

### System

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/system/stats` | Live host stats: CPU, memory, disk, network, temperature |
| GET | `/api/system/health-history?hours=` | Historical health samples for trend charts, one every 5 minutes; `cpuPercent` is the average since the previous sample. `hours` defaults to 24, max 336 (14 days) |

Backs the Settings → System → Health panel, which auto-refreshes every 5 seconds.

`GET /api/ha/status` is described under [Home Assistant](#home-assistant).

---

### Backups

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/backup/config` | Get backup configuration (SFTP credentials are masked) and last-run status, as `{ "config": {...}, "status": {...} }` |
| PUT | `/api/backup/config` | Update backup configuration |
| POST | `/api/backup/test` | Test an SFTP connection. Send `{ "sftp": { "host", "port", "username", "password", "remotePath" } }` to try details before saving them: a field left out, and a blank or masked password, uses the saved value. With no body it tests the saved config |
| POST | `/api/backup/run` | Run a backup now — body `{ "target": "sftp" \| "local" }` (default `sftp`) |
| POST | `/api/backup/restore` | Restore from an uploaded `pg_dump` file (multipart/form-data, field `backup`) — **destructive**, wipes and replays the public schema |
| GET | `/api/backup/download` | Download a fresh backup |
| GET | `/api/backup/local-files` | List local backup files |
| GET | `/api/backup/local-files/:filename/download` | Download a specific local backup file |
| DELETE | `/api/backup/local-files/:filename` | Delete a local backup file |
| POST | `/api/backup/local-files/:filename/restore` | Restore from a specific local backup file |
| GET | `/api/backup/audit` | Coverage report — which database tables are backed up, excluded, or missing a classification, as a `coveragePercent` |

**PUT /api/backup/config** body:
```json
{
  "schedule": "daily",
  "retentionDays": 14,
  "backupBeforeUpdate": "local",
  "localPath": "/opt/fermentos/backups",
  "sftp": {
    "host": "backup.example.com",
    "port": 22,
    "username": "fermentos",
    "password": "optional — omit to keep the existing password",
    "remotePath": "/backups",
    "prefix": "fermentos"
  }
}
```
`schedule`: `none` | `daily` | `weekly`. `retentionDays` is clamped to 0–60 (`0` keeps forever). `backupBeforeUpdate` controls whether an in-app update takes a backup first (`none` | `local` | `sftp`).

`localPath` defaults to `data/backups` under the install directory — `./data/backups`
on the host for Docker, since that path is bind-mounted so dumps survive a
container rebuild. Upgrading a bare-metal install? Dumps already in
`~/fermentos-backups` stay exactly where they are; that location is simply no
longer the default, so point `localPath` back at it if you want them in one place.

---

### Admin — Software Update

Update and rollback are for bare-metal/systemd installs (Docker updates by
rebuilding the image). In Docker, `version` and `restart-service` still work,
and `rollback` and `reboot` return `409`. `restart-service` and `reboot` also return
`409` while an update, rollback or HTTPS change is running.

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/admin/version` | Current commit hash/branch/message, whether an update is available, and update-lock state |
| GET | `/api/admin/error-log?level=&limit=&before=` | Warnings and errors from the server log, newest first, as `{ entries: [{ id, at, level, message, context }], total }`. `level=error` shows errors only (fatal included); `limit` defaults to 200, max 1000; `before` (ISO time) pages back. Kept 30 days, at most 5,000; secrets are removed before storing. `id` is `null` for entries not yet saved |
| DELETE | `/api/admin/error-log` | Delete every entry; returns `{ deleted }` |
| GET | `/api/admin/error-log/export` | Download the troubleshooting file (`text/plain` attachment): version, runtime, system and database details, what's set up (counts and on/off only), and the last 30 days of warnings and errors, at most 1,000 |
| POST | `/api/admin/update` | Start an in-app update (pull, install, migrate, build, restart). Returns `409` while backup coverage is below 100% or another update, rollback or HTTPS job is running |
| GET | `/api/admin/update-log` | The last 200 lines of the update log, as `{ "log": string }` |
| GET | `/api/admin/release-notes` | GitHub release notes, annotated with whether each release is newer than what's currently running |
| GET | `/api/admin/update-history` | Last 10 deploys, newest first, flagging which one is currently running |
| POST | `/api/admin/rollback` | Roll back to a prior deploy — body `{ "hash": "<7-40 char git SHA>" }` |
| POST | `/api/admin/restart-service` | Restart just the app service (~15s) |
| POST | `/api/admin/reboot` | Reboot the host (~30-90s) |
| POST | `/api/admin/update-lock/clear` | Force-clear a stuck update/rollback lock. Returns `409` if the lock is not yet stale |
| GET | `/api/admin/repair-script` | A copy-pasteable `sudo bash` script that fixes missing sudoers permissions — always exempt from auth |
| GET | `/api/admin/sudoers-line` | The raw sudoers line the repair script installs — always exempt from auth |
| GET | `/api/admin/https` | HTTPS status: install type, whether Caddy is running and serving the root certificate, the certificate's address, names and ports, this host's LAN addresses, whether the root helper is installed, and the progress of any turn-on/turn-off job |
| POST | `/api/admin/https/enable` | Turn HTTPS on or re-apply it (native installs) — body `{ "ip": "<IPv4>", "names"?: string[], "httpPort"?: number, "httpsPort"?: number }`. Runs in the background; returns 202, 400 on invalid settings or a missing helper, 409 while an HTTPS job, update or rollback runs |
| POST | `/api/admin/https/disable` | Turn HTTPS off (native installs), same responses |

---

### Admin — API Tokens

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/admin/auth/status` | Whether token lockdown is enabled, whether sign-in is on (`signInRequired`), plus the list of existing tokens (no secret values) |
| PUT | `/api/admin/auth/status` | Enable/disable lockdown — body `{ "required": boolean }`. Enabling needs sign-in on and at least one token; disabling always works |
| POST | `/api/admin/auth/tokens` | Create a token — body `{ "name": string, "scope"?: "read" \| "write" }`. The plaintext token is only returned once, in this response |
| DELETE | `/api/admin/auth/tokens/:id` | Delete a token (auto-disables lockdown if it was the last one) |

---

### Sign-in and accounts

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/auth/me` | `{ signInRequired, user }`: whether sign-in is on, and the account this browser is signed in as (or `null`). Always open |
| POST | `/api/auth/login` | Sign in — body `{ "username", "password" }`. Sets the `fermentos_session` cookie (HttpOnly, 30 days). `401` for a wrong username or password, `429` with `Retry-After` after repeated failures. Always open |
| POST | `/api/auth/logout` | Sign this browser out. Always open |
| POST | `/api/auth/logout-everywhere` | End every session for the signed-in account, this one included |
| PUT | `/api/auth/password` | Change your own password — body `{ "currentPassword", "newPassword" }`. Signs your other devices out |
| GET | `/api/admin/auth/users` | The accounts, oldest first (no password hashes) |
| POST | `/api/admin/auth/users` | Add an account — body `{ "username", "password" }`. Usernames are up to 40 letters, digits, dots, dashes or underscores, stored lowercased; passwords need 8 or more characters. `409` if the name is taken |
| DELETE | `/api/admin/auth/users/:id` | Remove an account, signing it out everywhere. `400` for the last account while sign-in is on |
| PUT | `/api/admin/auth/users/:id/password` | Set an account's password — body `{ "password" }`. Signs it out everywhere |
| PUT | `/api/admin/auth/sign-in` | Turn sign-in on or off — body `{ "required": boolean }`. Turning it on needs an account and a request signed in as one |

With sign-in on, a request that isn't signed in and carries no valid token gets
`401 { "error": "Sign in required", "signIn": true }`. The `signIn` flag is how
the web UI tells it apart from the token lockdown's `401`, and brings the
sign-in screen back when a session ends.

---

### Taps and Kegerator Mode

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/taps` | The taps in handle order: `{ id, position, label, tappedAt, batch }`, where `batch` is `{ id, recipeName, packagedDate, packagingMethod }` or `null` for an empty tap |
| POST | `/api/taps` | Add an empty tap after the last one — optional body `{ "label" }`. Up to 24 taps |
| PUT | `/api/taps/:id` | Body `{ "label"?, "brewSessionId"? }`. A batch id puts that batch on the tap (taking it off any other) and sets `tappedAt` to today; `null` empties the tap. `400` if the batch isn't packaged |
| DELETE | `/api/taps/:id` | Remove a tap; the taps after it move up one |
| GET | `/api/taps/settings` | `{ theme, showBrewing, bubbles }` |
| PUT | `/api/taps/settings` | Body `{ "theme"?: "plain" | "pub" | "modern", "showBrewing"?: boolean, "bubbles"?: boolean }`; any of them. Returns the saved settings |
| GET | `/api/tap-board` | Kegerator Mode's board: `{ title, theme, taps: [{ position, label, beer }], brewing, bubbles }`, with `beer` as `{ name, style, abv, ibu, srm, originalGravity, finalGravity, tastingNotes, tappedAt, packagedDate, hasPhoto, rating }` or `null` (`rating` is the batch's overall score, 1-10, or `null` if unrated). `brewing` is empty unless Show what's brewing is on; then each entry is `{ name, style, status, stageSince, originalGravity, unit, tempRange, points: [{ at, temp, gravity }] }`, at most three brews and 200 points each. Always open |
| GET | `/api/tap-board/photo/:position` | The photo of the batch on that tap. `404` for an empty tap or no photo. Always open |

---

### Static Assets

Uploaded session photos are served at:
```
GET /api/uploads/sessions/<filename>
```

Photos are served with `X-Content-Type-Options: nosniff`. A stored file that isn't an image (only possible from before uploads were type-checked) is sent as a download, never shown as a page.

---

## License

MIT
