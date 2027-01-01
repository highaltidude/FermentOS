[FermentOS](../README.md) › [Documentation](README.md)

# Home Assistant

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

## What's on tap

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
event of the [brew event webhook](webhooks.md#brew-event-webhooks).
