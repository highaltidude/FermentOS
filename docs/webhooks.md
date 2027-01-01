[FermentOS](../README.md) › [Documentation](README.md)

# Webhooks & alert payloads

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

## Brew event webhooks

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
