import { Router } from "express";
import { db, sensorDevicesTable, sensorReadingsTable } from "@workspace/db";
import { eq, desc, and, count, gte, lte } from "drizzle-orm";
import { getConfigValue, setConfigValue, deleteConfigValue } from "../services/appConfig";
import { buildDeviceSnapshot } from "../services/sensorDevices";
import { ingestReading } from "../services/sensorIngest";
import { SetBrewWebhookSettingsBody } from "@workspace/api-zod";
import { notifyTargetProblem } from "../lib/notifyTarget";
import { getBrewWebhookConfig, setBrewWebhookConfig, sendBrewWebhookTest } from "../services/brewEvents";

const router = Router();

const CONFIG_ISPINDEL_ENABLED = "ispindel_enabled";
const CONFIG_ISPINDEL_TOKEN = "ispindel_token";

// ── POST /integrations/ispindel ────────────────────────────────────────────
// Whitelisted from apiAuth so real devices can POST without a Bearer token.
router.post("/ispindel", async (req, res) => {
  // Check if integration is enabled
  const enabled = await getConfigValue(CONFIG_ISPINDEL_ENABLED);
  if (enabled === "false") {
    return res.status(403).json({ error: "iSpindel integration is disabled" });
  }

  // Optional token validation
  const storedToken = await getConfigValue(CONFIG_ISPINDEL_TOKEN);
  if (storedToken) {
    const payloadToken = req.body?.token ?? req.body?.Token;
    if (payloadToken !== storedToken) {
      req.log.warn({ deviceName: req.body?.name }, "iSpindel token mismatch");
      return res.status(403).json({ error: "Invalid token" });
    }
  }

  const payload = req.body as Record<string, unknown>;
  const deviceName = String(payload.name ?? payload.Name ?? "Unknown iSpindel");
  const deviceKey = deviceName; // iSpindel name is the unique key

  try {
    await ingestReading({
      deviceName,
      deviceKey,
      gravity: typeof payload.gravity === "number" ? payload.gravity : null,
      temperature: typeof payload.temperature === "number" ? payload.temperature : null,
      temperatureUnit: typeof payload.temp_units === "string" ? payload.temp_units : "C",
      angle: typeof payload.angle === "number" ? payload.angle : null,
      battery: typeof payload.battery === "number" ? payload.battery : null,
      rssi: typeof payload.RSSI === "number" ? payload.RSSI : null,
      interval: typeof payload.interval === "number" ? payload.interval : null,
      rawPayload: payload,
    });

    return res.json({ ok: true });
  } catch (err) {
    req.log.error({ err, deviceName }, "iSpindel ingest failed");
    return res.status(500).json({ error: "Failed to store reading" });
  }
});

// ── GET /integrations/ispindel/settings ───────────────────────────────────
router.get("/ispindel/settings", async (_req, res) => {
  const [enabled, token] = await Promise.all([
    getConfigValue(CONFIG_ISPINDEL_ENABLED),
    getConfigValue(CONFIG_ISPINDEL_TOKEN),
  ]);
  return res.json({
    enabled: enabled !== "false",
    token: token ?? null,
  });
});

// ── PUT /integrations/ispindel/settings ───────────────────────────────────
router.put("/ispindel/settings", async (req, res) => {
  const { enabled, token } = req.body as { enabled?: boolean; token?: string | null };
  if (enabled !== undefined) {
    await setConfigValue(CONFIG_ISPINDEL_ENABLED, enabled ? "true" : "false");
  }
  if (token !== undefined) {
    if (token === null || token === "") {
      await deleteConfigValue(CONFIG_ISPINDEL_TOKEN);
    } else {
      await setConfigValue(CONFIG_ISPINDEL_TOKEN, token);
    }
  }
  const [newEnabled, newToken] = await Promise.all([
    getConfigValue(CONFIG_ISPINDEL_ENABLED),
    getConfigValue(CONFIG_ISPINDEL_TOKEN),
  ]);
  return res.json({ enabled: newEnabled !== "false", token: newToken ?? null });
});

// ── POST /integrations/ispindel/simulate ──────────────────────────────────
router.post("/ispindel/simulate", async (req, res) => {
  const body = req.body as {
    deviceId?: number | null;
    brewSessionId?: number | null;
    deviceName?: string;
    gravity?: number;
    temperature?: number;
    temperatureUnit?: string;
    battery?: number;
    angle?: number;
    rssi?: number;
  };

  // If a deviceId is given, fetch the device name/key from DB
  let deviceName = body.deviceName ?? "Simulator";
  let deviceKey = deviceName;

  if (body.deviceId) {
    const [dev] = await db.select().from(sensorDevicesTable).where(eq(sensorDevicesTable.id, body.deviceId));
    if (dev) {
      deviceName = dev.deviceName;
      deviceKey = dev.deviceKey;
    }
  }

  try {
    const readingId = await ingestReading({
      deviceName,
      deviceKey,
      gravity: body.gravity ?? null,
      temperature: body.temperature ?? null,
      temperatureUnit: body.temperatureUnit ?? "C",
      angle: body.angle ?? null,
      battery: body.battery ?? null,
      rssi: body.rssi ?? null,
      interval: 900,
      rawPayload: { simulated: true, ...body },
      brewSessionId: body.brewSessionId ?? null,
    });

    if (readingId == null) {
      return res.status(409).json({ error: "This sensor is turned off. Turn it on to send it readings." });
    }
    return res.json({ ok: true, readingId });
  } catch (err) {
    req.log.error({ err }, "iSpindel simulate failed");
    return res.status(500).json({ error: "Failed to store simulated reading" });
  }
});

// ── GET /integrations/ispindel/status (HA-friendly) ───────────────────────
// Whitelisted from apiAuth — same as /api/ha/status.
router.get("/ispindel/status", async (_req, res) => {
  const devices = await db.select().from(sensorDevicesTable).where(eq(sensorDevicesTable.enabled, true));

  // Brew names are not resolved here; assignedBrewName is always null.
  // Anyone on the network can call this, so the raw device payload is left
  // out: the parsed fields above it are all a dashboard needs (#277).
  const results = await Promise.all(
    devices.map(async (device) => {
      const snapshot = await buildDeviceSnapshot(device, { withBrewName: false });
      return snapshot.latestReading
        ? { ...snapshot, latestReading: { ...snapshot.latestReading, rawPayload: null } }
        : snapshot;
    }),
  );

  return res.json({ devices: results });
});

// ── GET /ispindel/devices/:deviceId/readings ───────────────────────────────
router.get("/ispindel/devices/:deviceId/readings", async (req, res) => {
  const deviceId = Number(req.params.deviceId);
  if (!deviceId) return res.status(400).json({ error: "Invalid deviceId" });

  const limit = Math.min(Math.max(Math.floor(Number(req.query.limit)) || 50, 1), 200);
  const offset = Math.max(Math.floor(Number(req.query.offset)) || 0, 0);
  const sort = req.query.sort === "asc" ? "asc" : "desc";
  const startRaw = req.query.start ? new Date(String(req.query.start)) : null;
  const endRaw = req.query.end ? new Date(String(req.query.end)) : null;
  const brewId = req.query.brewId ? Number(req.query.brewId) : null;

  const conditions: ReturnType<typeof eq>[] = [eq(sensorReadingsTable.deviceId, deviceId)];
  if (startRaw && !isNaN(startRaw.getTime())) conditions.push(gte(sensorReadingsTable.receivedAt, startRaw));
  if (endRaw && !isNaN(endRaw.getTime())) conditions.push(lte(sensorReadingsTable.receivedAt, endRaw));
  if (brewId) conditions.push(eq(sensorReadingsTable.brewSessionId, brewId));
  const where = and(...conditions);

  const [{ total }] = await db
    .select({ total: count() })
    .from(sensorReadingsTable)
    .where(where);

  const readings = await db
    .select()
    .from(sensorReadingsTable)
    .where(where)
    .orderBy(sort === "asc" ? sensorReadingsTable.receivedAt : desc(sensorReadingsTable.receivedAt))
    .limit(limit)
    .offset(offset);

  return res.json({ readings, total: Number(total), limit, offset });
});

// ── Brew event webhook (#150) ──────────────────────────────────────────────
// Separate from alert notifications; see services/brewEvents.ts.

router.get("/webhooks", async (_req, res) => {
  return res.json(await getBrewWebhookConfig());
});

router.put("/webhooks", async (req, res) => {
  const body = SetBrewWebhookSettingsBody.safeParse(req.body);
  if (!body.success) return res.status(400).json({ error: "Invalid request body" });
  const url = body.data.url.trim();
  if (body.data.enabled && !url) return res.status(400).json({ error: "Enter the address to send events to" });
  // Refused on save rather than only when an event fails, as for alerts (#277).
  if (url) {
    const problem = await notifyTargetProblem(url);
    if (problem) return res.status(400).json({ error: problem });
  }
  await setBrewWebhookConfig({ enabled: body.data.enabled, url, events: body.data.events });
  return res.json(await getBrewWebhookConfig());
});

// 200 with ok:false on a failed delivery, like the notification test.
router.post("/webhooks/test", async (_req, res) => {
  const result = await sendBrewWebhookTest();
  return res.json({ ok: result.ok, error: result.error ?? null });
});

export default router;
