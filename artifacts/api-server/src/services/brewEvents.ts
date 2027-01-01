import { db, appConfigTable, brewSessionsTable, recipesTable, tapsTable, type brewStatusEnum } from "@workspace/db";
import { eq, inArray } from "drizzle-orm";
import { logger } from "../lib/logger";
import { parseNotifyTypes } from "../lib/notifyTypes";
import { BREW_EVENTS, buildBrewEventPayload, sendsBrewEvent, sendsEvent, type BrewEvent } from "../lib/brewEvents";
import { boardBeer, haTapBeer, type HaTapBeer } from "../lib/tapBoard";
import { buildTapEventPayload, type TapChange } from "../lib/tapEvents";
import { setConfigValue } from "./appConfig";
import { DELIVERY_FAILED_MESSAGE, postToTarget, type SendResult } from "./notifications";

/**
 * Brew event callbacks (#150). A webhook of their own, separate from alert
 * notifications: these are for automation (n8n, Make, scripts), and a batch
 * changing stage is not something to push to someone's phone or Discord.
 * Delivery goes through the same guarded POST as alerts.
 */

type BrewStatus = (typeof brewStatusEnum)[number];

const KEYS = {
  enabled: "brew_webhook_enabled",
  url: "brew_webhook_url",
  events: "brew_webhook_events",
} as const;

export type BrewWebhookConfig = { enabled: boolean; url: string; events: BrewEvent[] };

export async function getBrewWebhookConfig(): Promise<BrewWebhookConfig> {
  const rows = await db
    .select()
    .from(appConfigTable)
    .where(inArray(appConfigTable.key, Object.values(KEYS) as string[]));
  const map = new Map(rows.map((r) => [r.key, r.value ?? ""]));
  return {
    enabled: map.get(KEYS.enabled) === "true",
    url: map.get(KEYS.url) ?? "",
    events: parseNotifyTypes(map.get(KEYS.events), BREW_EVENTS, BREW_EVENTS),
  };
}

export async function setBrewWebhookConfig(cfg: BrewWebhookConfig): Promise<void> {
  await setConfigValue(KEYS.enabled, String(cfg.enabled));
  await setConfigValue(KEYS.url, cfg.url);
  await setConfigValue(KEYS.events, cfg.events.join(","));
}

function post(url: string, payload: Record<string, unknown>): Promise<SendResult> {
  return postToTarget("brew-webhook", url, {
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
}

/**
 * Tell the brew webhook a batch changed stage. Never throws, and callers don't
 * await it: a slow or dead endpoint must not hold up saving the brew or the
 * auto-advance tick.
 */
export async function emitBrewStageChange(
  brewSessionId: number,
  from: BrewStatus,
  to: BrewStatus,
  opts: { automatic: boolean },
): Promise<void> {
  try {
    const cfg = await getBrewWebhookConfig();
    if (!sendsBrewEvent(cfg, to)) return;
    // Read after the save, so a packaged batch carries the ABV just worked out.
    const [session] = await db.select().from(brewSessionsTable).where(eq(brewSessionsTable.id, brewSessionId));
    if (!session) return;
    const result = await post(cfg.url, buildBrewEventPayload(session, from, to, opts.automatic));
    if (!result.ok) logger.warn({ brewSessionId, error: result.error }, "Brew event webhook failed");
  } catch (err) {
    logger.warn({ err, brewSessionId }, "Brew event webhook failed");
  }
}

/** The beer a batch pours as, the way /api/ha/taps shows it. */
async function tapBeer(brewSessionId: number): Promise<HaTapBeer | null> {
  const [row] = await db
    .select({ session: brewSessionsTable, recipe: recipesTable, tappedAt: tapsTable.tappedAt })
    .from(brewSessionsTable)
    .leftJoin(recipesTable, eq(brewSessionsTable.recipeId, recipesTable.id))
    .leftJoin(tapsTable, eq(tapsTable.brewSessionId, brewSessionsTable.id))
    .where(eq(brewSessionsTable.id, brewSessionId));
  return row ? haTapBeer(boardBeer(row.session, row.recipe, row.tappedAt ?? null)) : null;
}

/**
 * Tell the brew webhook which taps changed (#309): one POST per tap. Never
 * throws, and callers don't await it, like emitBrewStageChange.
 */
export async function emitTapChanges(changes: readonly TapChange[]): Promise<void> {
  if (changes.length === 0) return;
  try {
    const cfg = await getBrewWebhookConfig();
    if (!sendsEvent(cfg, "tap_changed")) return;
    for (const change of changes) {
      const beer = change.afterBrewSessionId != null ? await tapBeer(change.afterBrewSessionId) : null;
      const result = await post(cfg.url, buildTapEventPayload(change, beer));
      if (!result.ok) logger.warn({ tap: change.position, error: result.error }, "Tap change webhook failed");
    }
  } catch (err) {
    logger.warn({ err }, "Tap change webhook failed");
  }
}

/** Test delivery to the saved URL, whether or not the webhook is switched on. */
export async function sendBrewWebhookTest(): Promise<SendResult> {
  try {
    const cfg = await getBrewWebhookConfig();
    if (!cfg.url) return { ok: false, error: "Webhook URL is not set" };
    return await post(cfg.url, { source: "fermentos", event: "test", triggeredAt: new Date().toISOString() });
  } catch (err) {
    logger.warn({ err }, "Brew event webhook test failed");
    return { ok: false, error: DELIVERY_FAILED_MESSAGE };
  }
}
