[FermentOS](../README.md) › [Documentation](README.md)

# Connect an iSpindel

The iSpindel is an open-source Wi-Fi hydrometer that sends gravity, temperature, battery, and tilt angle readings over HTTP. FermentOS includes a native ingest endpoint so the iSpindel posts directly to your local server — no cloud account or relay required.

## 1. Enable the integration

In FermentOS, go to **Settings → System → Integrations → iSpindel Integration** and confirm the toggle is on. The panel shows the exact POST URL to use.

## 2. Configure your iSpindel

Open the iSpindel's built-in web UI (connect it to your network in hotspot mode first, then visit `http://192.168.4.1`):

| Field | Value |
|-------|-------|
| Server Address | your FermentOS host IP (e.g. `192.168.1.100`) |
| Port | the port you open FermentOS on (e.g. `3000`), or `80` if you [serve it over HTTPS](https.md) |
| URL | `/api/integrations/ispindel` |
| Protocol | HTTP |

Leave all other fields at their defaults. The iSpindel's **Name** field becomes the `deviceKey` used to identify it in FermentOS. Its temperature unit can be Celsius, Fahrenheit or Kelvin (Kelvin is stored as Celsius); a reading in any other unit is kept without its temperature.

## 3. First reading

On the next wake cycle the iSpindel will POST to FermentOS. If no device with that `deviceKey` exists yet, one is **auto-created** — you will see it appear in the Integrations panel immediately after the first reading. You can also add one ahead of time with **Register**, and rename or remove a device from the same panel. Opening a device shows its own history: gravity, temperature and battery charts, filterable by time span or by brew. Each `deviceKey` belongs to one device. If an older version registered the same iSpindel twice, updating keeps the one seen most recently and gives the other a key ending in *(duplicate N)*; its history is kept, and you can delete it once you no longer need it.

## 4. Assign to a brew session

In the Integrations panel, select an active brew from the **Assign to brew…** dropdown; on the brew session page, use **Assign iSpindel**. From that point on, every incoming reading is also mirrored into the session's fermentation chart and a live telemetry card appears on the brew session page. The device is unassigned automatically when the batch is marked Packaged.

## 5. Optional: secure with a token

Set a **Security Token** in the Integrations panel. Then open the iSpindel web UI and enter the same value in its **Token** field. FermentOS will reject readings that don't include the matching token. The token is checked and then dropped: it is never stored with the reading, so it doesn't show up in a reading's raw payload or on the status endpoint.

> **Note:** The ingest endpoint (`POST /api/integrations/ispindel`) and the status endpoint (`GET /api/integrations/ispindel/status`) are always exempt from API key lockdown so the iSpindel device can reach them without a bearer token.

## Simulate a reading (development)

Expand the **Developer: Simulate iSpindel Reading** section in the Integrations panel and click **Send Reading** — useful for testing before your device arrives or while debugging.
