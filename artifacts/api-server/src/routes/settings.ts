import { Router } from "express";
import { eq, asc } from "drizzle-orm";
import { db, beerStylesTable } from "@workspace/db";
import {
  CreateBeerStyleBody,
  SetNotificationSettingsBody,
  SetUnitSystemBody,
  SetFermentTempUnitBody,
  SetAutoConditioningBody,
  SetInventoryEnforcementBody,
  SetBreweryNameBody,
  SetSourceWaterBody,
  SetBrewLayoutBody,
  SetReadingRetentionBody,
} from "@workspace/api-zod";
import { parseIdParam } from "../lib/http";
import { normalizeBrewLayout, parseBrewLayout } from "../lib/brewLayout";
import {
  isInventoryEnforcementEnabled,
  setInventoryEnforcementEnabled,
} from "../services/inventoryEnforcement";
import { getUnitSystem, setUnitSystem } from "../services/unitSystem";
import {
  getRetentionDays,
  setRetentionDays,
  getUnassignedRetentionDays,
  setUnassignedRetentionDays,
} from "../services/readingRetention.js";
import { VALID_RETENTION_DAYS, VALID_UNASSIGNED_RETENTION_DAYS } from "../services/retentionDays.js";
import { getConfigValue, setConfigValue } from "../services/appConfig";
import { getBreweryName, setBreweryName } from "../services/breweryName";
import { isValidTimezone, setTimezone, timezoneStatus } from "../services/timezone";
import { getConfig as getBackupConfig, startScheduler as startBackupScheduler } from "../services/backup";
import { reloadFlows } from "../services/flowEngine";
import { getAutoConditioning, setAutoConditioning } from "../services/autoConditioning";
import { getSourceWater, setSourceWater } from "../services/sourceWater";
import {
  getTempAlertReadings,
  setTempAlertReadings,
  MIN_TEMP_ALERT_READINGS,
  MAX_TEMP_ALERT_READINGS,
} from "../services/tempAlertReadings";
import {
  getNotifyConfig,
  setNotifyConfig,
  sendNotification,
  ALERT_TYPES,
  type AlertType,
  type NotifyChannel,
} from "../services/notifications.js";
import { notifyTargetProblem } from "../lib/notifyTarget.js";

const router = Router();

router.get("/settings/inventory-enforcement", async (_req, res) => {
  const enabled = await isInventoryEnforcementEnabled();
  return res.json({ enabled });
});

router.put("/settings/inventory-enforcement", async (req, res) => {
  const body = SetInventoryEnforcementBody.safeParse(req.body);
  if (!body.success) return res.status(400).json({ error: "Body must be { enabled: boolean }" });
  const { enabled } = body.data;
  await setInventoryEnforcementEnabled(enabled);
  return res.json({ enabled });
});

router.get("/settings/unit-system", async (_req, res) => {
  const system = await getUnitSystem();
  return res.json({ system });
});

router.put("/settings/unit-system", async (req, res) => {
  const { system } = req.body as { system: unknown };
  const parsed = SetUnitSystemBody.shape.system.safeParse(system);
  if (!parsed.success) {
    return res.status(400).json({ error: "system must be 'imperial', 'metric', or 'both'" });
  }
  await setUnitSystem(parsed.data);
  return res.json({ system: parsed.data });
});

router.get("/settings/source-water", async (_req, res) => {
  return res.json({ profile: await getSourceWater() });
});

router.put("/settings/source-water", async (req, res) => {
  const body = SetSourceWaterBody.safeParse(req.body);
  if (!body.success) return res.status(400).json({ error: "Invalid request body" });
  await setSourceWater(body.data.profile ?? null);
  return res.json({ profile: await getSourceWater() });
});

router.get("/settings/styles", async (_req, res) => {
  const styles = await db
    .select()
    .from(beerStylesTable)
    .orderBy(asc(beerStylesTable.sortOrder), asc(beerStylesTable.name));
  return res.json(styles);
});

router.post("/settings/styles", async (req, res) => {
  const body = CreateBeerStyleBody.safeParse(req.body);
  if (!body.success) return res.status(400).json({ error: "Invalid request body" });

  const [style] = await db
    .insert(beerStylesTable)
    .values(body.data)
    .returning();
  return res.status(201).json(style);
});

router.delete("/settings/styles/:id", async (req, res) => {
  const id = parseIdParam(req, res);
  if (id === undefined) return;

  await db.delete(beerStylesTable).where(eq(beerStylesTable.id, id));
  return res.status(204).send();
});

async function readingRetention() {
  const [days, unassignedDays] = await Promise.all([getRetentionDays(), getUnassignedRetentionDays()]);
  return { days, unassignedDays };
}

router.get("/settings/reading-retention", async (_req, res) => {
  return res.json(await readingRetention());
});

router.put("/settings/reading-retention", async (req, res) => {
  const body = SetReadingRetentionBody.safeParse(req.body);
  if (!body.success) return res.status(400).json({ error: "days and unassignedDays must be whole numbers or null" });
  const { days, unassignedDays } = body.data;
  if (days != null && !VALID_RETENTION_DAYS.has(days)) {
    return res.status(400).json({ error: "days must be null, 0, 90, 180, 365, or 730" });
  }
  if (unassignedDays != null && !VALID_UNASSIGNED_RETENTION_DAYS.has(unassignedDays)) {
    return res.status(400).json({ error: "unassignedDays must be null, 0, 7, 14, 30, or 90" });
  }
  if (days !== undefined) await setRetentionDays(days);
  if (unassignedDays !== undefined) await setUnassignedRetentionDays(unassignedDays);
  return res.json(await readingRetention());
});

router.get("/settings/brewery-name", async (_req, res) => {
  return res.json({ name: await getBreweryName() });
});

router.put("/settings/brewery-name", async (req, res) => {
  const { name } = req.body as { name: unknown };
  const parsed = SetBreweryNameBody.shape.name.safeParse(name);
  if (!parsed.success) {
    return res.status(400).json({ error: "name must be a string or null" });
  }
  const trimmed = typeof parsed.data === "string" ? parsed.data.trim() : null;
  await setBreweryName(trimmed || null);
  return res.json({ name: trimmed || null });
});

router.get("/settings/timezone", async (_req, res) => {
  return res.json(await timezoneStatus());
});

router.put("/settings/timezone", async (req, res) => {
  const raw = (req.body as { timezone?: unknown } | undefined)?.timezone;
  if (raw !== null && typeof raw !== "string") {
    return res.status(400).json({ error: "timezone must be a timezone name or null" });
  }
  const tz = typeof raw === "string" ? raw.trim() || null : null;
  if (tz && !isValidTimezone(tz)) {
    return res.status(400).json({ error: `"${tz}" isn't a timezone this server knows; use a name like America/Denver` });
  }
  await setTimezone(tz);
  // Re-arm what schedules by the clock so the next run lands at the new local time.
  startBackupScheduler((await getBackupConfig()).schedule);
  await reloadFlows();
  return res.json(await timezoneStatus());
});

const VALID_DEFAULT_READINGS = new Set([5, 10, 25, 50, 100]);
const DEFAULT_READINGS_KEY = "default_readings_shown";

router.get("/settings/default-readings-shown", async (_req, res) => {
  const value = await getConfigValue(DEFAULT_READINGS_KEY);
  const parsed = value ? parseInt(value, 10) : 5;
  const count = Number.isFinite(parsed) && VALID_DEFAULT_READINGS.has(parsed) ? parsed : 5;
  return res.json({ count });
});

router.put("/settings/default-readings-shown", async (req, res) => {
  const { count } = req.body as { count: unknown };
  if (typeof count !== "number" || !VALID_DEFAULT_READINGS.has(count)) {
    return res.status(400).json({ error: "count must be 5, 10, 25, 50, or 100" });
  }
  await setConfigValue(DEFAULT_READINGS_KEY, String(count));
  return res.json({ count });
});

const BREW_LAYOUT_KEY = "brew_layout";

router.get("/settings/brew-layout", async (_req, res) => {
  return res.json(parseBrewLayout(await getConfigValue(BREW_LAYOUT_KEY)));
});

router.put("/settings/brew-layout", async (req, res) => {
  const body = SetBrewLayoutBody.safeParse(req.body);
  if (!body.success) {
    return res.status(400).json({ error: "order and hidden must be lists of brew page sections" });
  }
  const layout = normalizeBrewLayout(body.data);
  await setConfigValue(BREW_LAYOUT_KEY, JSON.stringify(layout));
  return res.json(layout);
});

const FERMENT_TEMP_UNIT_KEY = "ferment_temp_unit";

router.get("/settings/ferment-temp-unit", async (_req, res) => {
  return res.json({ unit: (await getConfigValue(FERMENT_TEMP_UNIT_KEY)) ?? "F" });
});

router.put("/settings/ferment-temp-unit", async (req, res) => {
  const { unit } = req.body as { unit: unknown };
  const parsed = SetFermentTempUnitBody.shape.unit.safeParse(unit);
  if (!parsed.success) {
    return res.status(400).json({ error: "unit must be 'F' or 'C'" });
  }
  await setConfigValue(FERMENT_TEMP_UNIT_KEY, parsed.data);
  return res.json({ unit: parsed.data });
});

router.get("/settings/temp-alert-readings", async (_req, res) => {
  const count = await getTempAlertReadings();
  return res.json({ count });
});

router.put("/settings/temp-alert-readings", async (req, res) => {
  const { count } = req.body as { count: unknown };
  if (
    typeof count !== "number" ||
    !Number.isInteger(count) ||
    count < MIN_TEMP_ALERT_READINGS ||
    count > MAX_TEMP_ALERT_READINGS
  ) {
    return res.status(400).json({ error: "count must be an integer between 2 and 10" });
  }
  await setTempAlertReadings(count);
  return res.json({ count });
});

router.get("/settings/auto-conditioning", async (_req, res) => {
  return res.json({ enabled: await getAutoConditioning() });
});

router.put("/settings/auto-conditioning", async (req, res) => {
  const body = SetAutoConditioningBody.safeParse(req.body);
  if (!body.success) return res.status(400).json({ error: "Body must be { enabled: boolean }" });
  const { enabled } = body.data;
  await setAutoConditioning(enabled);
  return res.json({ enabled });
});

// ── Outbound notifications ─────────────────────────────────────────────────

router.get("/settings/notifications", async (_req, res) => {
  return res.json(await getNotifyConfig());
});

router.put("/settings/notifications", async (req, res) => {
  const body = SetNotificationSettingsBody.safeParse(req.body);
  if (!body.success) return res.status(400).json({ error: "Invalid request body" });

  const d = body.data;
  // Check the address the chosen channel will use, so a bad one is refused
  // on save rather than only when an alert fails (#277).
  const target = d.channel === "webhook" ? d.webhookUrl : d.channel === "ntfy" ? d.ntfyServer : "";
  if (target) {
    const problem = await notifyTargetProblem(target);
    if (problem) return res.status(400).json({ error: problem });
  }
  // The generated schema already constrains these, but narrow explicitly so
  // the service receives exactly the union types it declares.
  const types = (d.types ?? []).filter((t): t is AlertType =>
    (ALERT_TYPES as readonly string[]).includes(t));
  const current = await getNotifyConfig();

  await setNotifyConfig({
    channel: d.channel as NotifyChannel,
    ntfyServer: d.ntfyServer,
    ntfyTopic: d.ntfyTopic,
    webhookUrl: d.webhookUrl,
    types,
    repeatHours: d.repeatHours,
    // undefined (field omitted) and null both mean "inherit repeatHours".
    tempRepeatHours: d.tempRepeatHours ?? null,
    // Optional in the body; an older client that omits them leaves them as is.
    boilAlerts: d.boilAlerts ?? current.boilAlerts,
    dryHopAlerts: d.dryHopAlerts ?? current.dryHopAlerts,
    dryHopRepeatHours: d.dryHopRepeatHours ?? current.dryHopRepeatHours,
    autoAdvanceAlerts: d.autoAdvanceAlerts ?? current.autoAdvanceAlerts,
  });
  return res.json(await getNotifyConfig());
});

// Returns 200 with ok:false rather than an error status — a failed delivery is
// a normal, expected outcome the UI needs to display, not a request error.
router.post("/settings/notifications/test", async (_req, res) => {
  const result = await sendNotification({
    title: "FermentOS test notification",
    body: "If you can read this, alerts are configured correctly.",
    meta: { event: "test" },
  });
  return res.json({ ok: result.ok, error: result.error ?? null });
});

export default router;
