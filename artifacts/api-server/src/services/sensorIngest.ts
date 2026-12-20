import { db, sensorDevicesTable, sensorReadingsTable, fermentationReadingsTable, brewSessionsTable, type SensorAssignmentRole } from "@workspace/db";
import { eq } from "drizzle-orm";
import { estimateBatteryPercent } from "../lib/batteryUtil";
import { withoutToken } from "../lib/sensorPayload";
import { normaliseTemperature } from "../lib/tempUnits";
import { logger } from "../lib/logger";
import { getActiveAssignment } from "./sensorDevices";

/**
 * Store one reading from a sensor device: the iSpindel webhook, its simulator,
 * and the Shelly temperature add-on all come through here, so they share
 * device auto-registration, brew assignment and the fermentation chart mirror.
 * Returns the stored reading's id, or null when the device is disabled: its
 * readings are dropped, though it still shows as seen.
 */
export async function ingestReading(opts: {
  deviceName: string;
  deviceKey: string;
  /** sensor_devices.device_type for an auto-created device. */
  deviceType?: string;
  /** fermentation_readings.source for the chart mirror. */
  source?: "ispindel" | "shelly";
  gravity?: number | null;
  temperature?: number | null;
  temperatureUnit?: string | null;
  angle?: number | null;
  battery?: number | null;
  rssi?: number | null;
  interval?: number | null;
  rawPayload?: unknown;
  brewSessionId?: number | null;
}): Promise<number | null> {
  // Find or auto-create the device
  let [device] = await db
    .select()
    .from(sensorDevicesTable)
    .where(eq(sensorDevicesTable.deviceKey, opts.deviceKey));

  if (!device) {
    // Two first readings can arrive together; the key is unique, so the one
    // that loses the race uses the device the other just created.
    await db
      .insert(sensorDevicesTable)
      .values({
        deviceType: opts.deviceType ?? "ispindel",
        deviceName: opts.deviceName,
        deviceKey: opts.deviceKey,
        enabled: true,
      })
      .onConflictDoNothing({ target: sensorDevicesTable.deviceKey });
    [device] = await db
      .select()
      .from(sensorDevicesTable)
      .where(eq(sensorDevicesTable.deviceKey, opts.deviceKey));
  }

  // Update lastSeenAt
  await db
    .update(sensorDevicesTable)
    .set({ lastSeenAt: new Date(), updatedAt: new Date() })
    .where(eq(sensorDevicesTable.id, device!.id));

  // A sensor turned off on the Sensors page feeds nothing: no readings,
  // charts, alerts or flows. Shelly probes are skipped before they get here.
  if (!device!.enabled) return null;

  // Only °C and °F are stored: Kelvin becomes °C, an unknown unit loses its
  // temperature but keeps the rest of the reading.
  const temp = normaliseTemperature(opts.temperature, opts.temperatureUnit);
  if (temp.unknownUnit !== undefined && opts.temperature != null) {
    logger.warn({ device: opts.deviceName, unit: temp.unknownUnit }, "Sensor reported an unknown temperature unit; temperature ignored");
  }

  // Resolve active brew assignment
  let brewSessionId = opts.brewSessionId ?? null;
  let role: SensorAssignmentRole = "fermenter";
  if (brewSessionId == null) {
    const activeAssignment = await getActiveAssignment(device!.id);
    brewSessionId = activeAssignment?.brewSessionId ?? null;
    role = activeAssignment?.role ?? "fermenter";
  }

  // Store sensor reading
  const batteryPct = opts.battery != null ? estimateBatteryPercent(opts.battery) : null;
  const [reading] = await db
    .insert(sensorReadingsTable)
    .values({
      deviceId: device!.id,
      brewSessionId,
      gravity: opts.gravity ?? null,
      temperature: temp.temperature,
      temperatureUnit: temp.unit,
      angle: opts.angle ?? null,
      battery: opts.battery ?? null,
      batteryPercentEstimate: batteryPct,
      rssi: opts.rssi != null ? Math.round(opts.rssi) : null,
      reportedInterval: opts.interval != null ? Math.round(opts.interval) : null,
      // The iSpindel ingest token was checked on arrival; it is never stored.
      rawPayload: withoutToken(opts.rawPayload) ?? null,
      receivedAt: new Date(),
    })
    .returning();

  // Mirror to fermentation_readings so existing brew charts pick up device data.
  // Skip mirroring if the assigned session is already packaged — raw sensor
  // readings are still stored above for audit purposes, but we don't want to
  // append to the fermentation chart of a finished batch.
  let sessionIsPackaged = false;
  if (brewSessionId) {
    const [assignedSession] = await db
      .select({ status: brewSessionsTable.status })
      .from(brewSessionsTable)
      .where(eq(brewSessionsTable.id, brewSessionId));
    sessionIsPackaged = assignedSession?.status === "packaged";
  }

  // A reference sensor (ice bath, room) is charted from its own readings and
  // must not leak into the brew's fermentation data.
  if (!sessionIsPackaged && brewSessionId && role === "fermenter" && (opts.gravity != null || temp.temperature != null)) {
    // Convert temperature to °F for the fermentation_readings table (stored in °F)
    let tempF: number | null = null;
    if (temp.temperature != null) {
      tempF = temp.unit === "F" ? temp.temperature : temp.temperature * 9 / 5 + 32;
    }
    await db.insert(fermentationReadingsTable).values({
      brewSessionId,
      readingAt: new Date(),
      temperatureFahrenheit: tempF,
      gravity: opts.gravity ?? null,
      notes: opts.deviceName ?? null,
      source: opts.source ?? "ispindel",
      sensorDeviceId: device!.id,
    });
  }

  return reading!.id;
}
