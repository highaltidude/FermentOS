[FermentOS](../README.md) › [Documentation](README.md)

# API Reference

All endpoints are prefixed with `/api`. Replace `<host>` with your host's address (e.g. `http://192.168.1.239:8080`).

This reference covers the common fields. The complete contract, including every
response shape, is [`lib/api-spec/openapi.yaml`](../lib/api-spec/openapi.yaml).

`GET /api/healthz` returns `{ "status": "ok" }` and is always reachable without a token.

## Dashboard

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/dashboard/summary` | Brewery name, counts of active brews, sessions, recipes and inventory items, the five most recent sessions, and the three top-rated brews |
| GET | `/api/dashboard/active-brews` | List of currently active brew sessions |
| GET | `/api/dashboard/upcoming-brews` | Deprecated compatibility stub — the "scheduled" status no longer exists; always returns `[]` |

---

## Recipes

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

## Recipe Steps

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

## Brew Sessions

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

## Inventory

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

## Equipment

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

## Equipment Profiles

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

## Settings — Beer Styles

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

## Settings — Unit System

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

## Settings — Other Preferences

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
are described under [Webhooks & alert payloads](webhooks.md), as
are `GET`/`PUT /api/integrations/webhooks` and `POST /api/integrations/webhooks/test`
([Brew event webhooks](webhooks.md#brew-event-webhooks)).

---

## Sensors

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

## iSpindel Integration

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/integrations/ispindel` | iSpindel ingest — receives the device's JSON payload; no auth token required. Returns `403` when the integration is disabled or the security token does not match. A reading from a sensor turned off with `enabled: false` is accepted but not stored |
| GET | `/api/integrations/ispindel/settings` | Get integration settings (enabled flag, token) |
| PUT | `/api/integrations/ispindel/settings` | Update integration settings — body `{ "enabled": boolean, "token": string \| null }`. Leave `token` out to keep the current one; `null` or `""` removes it |
| POST | `/api/integrations/ispindel/simulate` | Send a synthetic reading for development/testing — body needs `gravity` and `temperature`; optional `deviceId`, `brewSessionId`, `deviceName`, `temperatureUnit`, `battery`, `angle`, `rssi`. `409` when the sensor is turned off |
| GET | `/api/integrations/ispindel/status` | Status endpoint — `{ "devices": [...] }` with the latest reading from each enabled device (its `rawPayload` is always `null` here) |
| GET | `/api/integrations/ispindel/devices/:deviceId/readings` | Paginated raw readings for a device — query params `limit`, `offset`, `sort` (`asc`/`desc`), `start`, `end`, `brewId` |

---

## Relay Devices (Shelly)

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

## Brew Flows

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

## System

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/system/stats` | Live host stats: CPU, memory, disk, network, temperature |
| GET | `/api/system/health-history?hours=` | Historical health samples for trend charts, one every 5 minutes; `cpuPercent` is the average since the previous sample. `hours` defaults to 24, max 336 (14 days) |

Backs the Settings → System → Health panel, which auto-refreshes every 5 seconds.

`GET /api/ha/status` is described under [Home Assistant](home-assistant.md).

---

## Backups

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

## Admin — Software Update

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

## Admin — API Tokens

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/admin/auth/status` | Whether token lockdown is enabled, whether sign-in is on (`signInRequired`), plus the list of existing tokens (no secret values) |
| PUT | `/api/admin/auth/status` | Enable/disable lockdown — body `{ "required": boolean }`. Enabling needs sign-in on and at least one token; disabling always works |
| POST | `/api/admin/auth/tokens` | Create a token — body `{ "name": string, "scope"?: "read" \| "write" }`. The plaintext token is only returned once, in this response |
| DELETE | `/api/admin/auth/tokens/:id` | Delete a token (auto-disables lockdown if it was the last one) |

---

## Sign-in and accounts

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

## Taps and Kegerator Mode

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

## Static Assets

Uploaded session photos are served at:
```
GET /api/uploads/sessions/<filename>
```

Photos are served with `X-Content-Type-Options: nosniff`. A stored file that isn't an image (only possible from before uploads were type-checked) is sent as a download, never shown as a page.
