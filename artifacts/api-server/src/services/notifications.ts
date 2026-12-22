import { db, appConfigTable } from "@workspace/db";
import { inArray } from "drizzle-orm";
import { logger } from "../lib/logger";
import { parseNotifyTypes } from "../lib/notifyTypes";
import { notifyTargetProblem } from "../lib/notifyTarget";
import { setConfigValue } from "./appConfig";

/**
 * Outbound notification delivery.
 *
 * Deliberately outbound-only: FermentOS is the HTTP *client* here, so this
 * works on a plain-HTTP LAN deployment with no certificates, no reverse
 * proxy, and no VPN client on the user's phone. That is what makes this a
 * viable alerting path where web push is not (see issues #144/#146).
 *
 * Node 20 has global fetch, so neither channel needs a dependency.
 */

const NOTIFY_KEYS = {
  channel: "notify_channel",
  ntfyServer: "notify_ntfy_server",
  ntfyTopic: "notify_ntfy_topic",
  webhookUrl: "notify_webhook_url",
  types: "notify_types",
  repeatHours: "notify_repeat_hours",
  tempRepeatHours: "notify_temp_repeat_hours",
  boilAlerts: "notify_boil",
  dryHopAlerts: "notify_dry_hop",
  dryHopRepeatHours: "notify_dry_hop_repeat_hours",
  autoAdvanceAlerts: "notify_auto_advance",
} as const;

export const ALERT_TYPES = ["temp_out_of_range", "gravity_stalled", "device_offline", "battery_low"] as const;
export type AlertType = (typeof ALERT_TYPES)[number];

export const DEFAULT_NOTIFY_TYPES: AlertType[] = [...ALERT_TYPES];
const DEFAULT_REPEAT_HOURS = 6;
const DEFAULT_NTFY_SERVER = "https://ntfy.sh";

export type NotifyChannel = "none" | "ntfy" | "webhook";

export type NotifyConfig = {
  channel: NotifyChannel;
  ntfyServer: string;
  ntfyTopic: string;
  webhookUrl: string;
  types: AlertType[];
  repeatHours: number;
  /**
   * Overrides repeatHours for temp_out_of_range only. Null inherits it, which is
   * the default — so an upgrade never changes an existing interval.
   */
  tempRepeatHours: number | null;
  /**
   * Hop-addition and flameout alerts from a running boil timer. Not an
   * AlertType: those are monitored conditions with repeat intervals, this is a
   * one-shot schedule. Keeping it separate also means a types list saved
   * before boil alerts existed does not leave them switched off.
   */
  boilAlerts: boolean;
  /**
   * Dry hop reminders during conditioning. Also not an AlertType, for the same
   * upgrade reason as boilAlerts, and with its own interval: a due addition
   * nags every dryHopRepeatHours until it is marked added.
   */
  dryHopAlerts: boolean;
  dryHopRepeatHours: number;
  /**
   * A one-off message when a batch is moved to Conditioning automatically.
   * Not an AlertType either: it is an event, not a condition, and a types list
   * saved before it existed must not leave it switched off.
   */
  autoAdvanceAlerts: boolean;
};

export async function getNotifyConfig(): Promise<NotifyConfig> {
  const rows = await db
    .select()
    .from(appConfigTable)
    .where(inArray(appConfigTable.key, Object.values(NOTIFY_KEYS) as string[]));
  const map = new Map(rows.map((r) => [r.key, r.value ?? ""]));

  const rawChannel = map.get(NOTIFY_KEYS.channel) ?? "none";
  const channel: NotifyChannel =
    rawChannel === "ntfy" || rawChannel === "webhook" ? rawChannel : "none";

  const types = parseNotifyTypes(map.get(NOTIFY_KEYS.types), ALERT_TYPES, DEFAULT_NOTIFY_TYPES);

  const inRange = (n: number) => Number.isFinite(n) && n >= 1 && n <= 168;

  const rawRepeat = parseInt(map.get(NOTIFY_KEYS.repeatHours) ?? "", 10);
  const repeatHours = inRange(rawRepeat) ? rawRepeat : DEFAULT_REPEAT_HOURS;

  // Falls back to null, not a default: absent means "inherit repeatHours".
  const rawTempRepeat = parseInt(map.get(NOTIFY_KEYS.tempRepeatHours) ?? "", 10);
  const tempRepeatHours = inRange(rawTempRepeat) ? rawTempRepeat : null;

  const rawDryHopRepeat = parseInt(map.get(NOTIFY_KEYS.dryHopRepeatHours) ?? "", 10);
  const dryHopRepeatHours = inRange(rawDryHopRepeat) ? rawDryHopRepeat : DEFAULT_REPEAT_HOURS;

  return {
    channel,
    ntfyServer: map.get(NOTIFY_KEYS.ntfyServer) || DEFAULT_NTFY_SERVER,
    ntfyTopic: map.get(NOTIFY_KEYS.ntfyTopic) ?? "",
    webhookUrl: map.get(NOTIFY_KEYS.webhookUrl) ?? "",
    types,
    repeatHours,
    tempRepeatHours,
    // On unless explicitly switched off, so an existing install gets them.
    boilAlerts: map.get(NOTIFY_KEYS.boilAlerts) !== "false",
    dryHopAlerts: map.get(NOTIFY_KEYS.dryHopAlerts) !== "false",
    dryHopRepeatHours,
    autoAdvanceAlerts: map.get(NOTIFY_KEYS.autoAdvanceAlerts) !== "false",
  };
}

export async function setNotifyConfig(cfg: NotifyConfig): Promise<void> {
  const pairs: [string, string][] = [
    [NOTIFY_KEYS.channel, cfg.channel],
    [NOTIFY_KEYS.ntfyServer, cfg.ntfyServer],
    [NOTIFY_KEYS.ntfyTopic, cfg.ntfyTopic],
    [NOTIFY_KEYS.webhookUrl, cfg.webhookUrl],
    [NOTIFY_KEYS.types, cfg.types.join(",")],
    [NOTIFY_KEYS.repeatHours, String(cfg.repeatHours)],
    // Empty string for null so clearing the override round-trips.
    [NOTIFY_KEYS.tempRepeatHours, cfg.tempRepeatHours == null ? "" : String(cfg.tempRepeatHours)],
    [NOTIFY_KEYS.boilAlerts, String(cfg.boilAlerts)],
    [NOTIFY_KEYS.dryHopAlerts, String(cfg.dryHopAlerts)],
    [NOTIFY_KEYS.dryHopRepeatHours, String(cfg.dryHopRepeatHours)],
    [NOTIFY_KEYS.autoAdvanceAlerts, String(cfg.autoAdvanceAlerts)],
  ];
  for (const [key, value] of pairs) {
    await setConfigValue(key, value);
  }
}

export type NotificationPayload = {
  title: string;
  body: string;
  priority?: "default" | "high";
  /** Structured context, sent only to the webhook channel. */
  meta?: Record<string, unknown>;
};

export type SendResult = { ok: boolean; error?: string };

// A hung endpoint must not wedge the monitor tick, so every request is capped.
const REQUEST_TIMEOUT_MS = 10_000;

/**
 * What a caller is told when delivery fails. The far end's status or error
 * goes to the log only: reporting it would let the test endpoint tell an open
 * port from a closed one on any host FermentOS can reach (#277).
 */
export const DELIVERY_FAILED_MESSAGE =
  "Couldn't deliver the notification (check the address and that the service is reachable). The server log has the details";

/**
 * POST to a notification or brew-event target, refusing reserved addresses and
 * never following a redirect. Throws on a network error; callers catch.
 */
export async function postToTarget(channel: string, url: string, init: { headers: Record<string, string>; body: string }): Promise<SendResult> {
  const problem = await notifyTargetProblem(url);
  if (problem) return { ok: false, error: problem };
  const res = await fetch(url, {
    method: "POST",
    ...init,
    redirect: "manual",
    signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
  });
  if (!res.ok) {
    logger.warn({ channel, status: res.status }, "Notification target answered with an error or a redirect");
    return { ok: false, error: DELIVERY_FAILED_MESSAGE };
  }
  return { ok: true };
}

/**
 * ntfy carries the title in an HTTP header. Header values are latin-1, so a
 * recipe called "Märzen" or "Bière de Garde" is sent as raw UTF-8 bytes and
 * read back as latin-1 — it does not fail, it just arrives mojibake'd
 * ("Märzen"). RFC 2047 encoding, which ntfy decodes, keeps it intact.
 */
function encodeHeaderValue(value: string): string {
  // eslint-disable-next-line no-control-regex
  if (/^[\x00-\x7F]*$/.test(value)) return value;
  return `=?UTF-8?B?${Buffer.from(value, "utf8").toString("base64")}?=`;
}

/**
 * Dispatch one notification on the configured channel. Never throws — the
 * caller is a cron tick that must keep processing other brews even when the
 * user's webhook is misconfigured or their ntfy server is down.
 */
export async function sendNotification(
  payload: NotificationPayload,
  cfg?: NotifyConfig,
): Promise<SendResult> {
  let config: NotifyConfig | undefined = cfg;

  try {
    // Inside the try: a dropped database connection here would otherwise
    // fail a flow's notify step, and with it the rest of the run.
    config ??= await getNotifyConfig();

    if (config.channel === "none") {
      return { ok: false, error: "No notification channel configured" };
    }

    if (config.channel === "ntfy") {
      if (!config.ntfyTopic) return { ok: false, error: "ntfy topic is not set" };
      const base = config.ntfyServer.replace(/\/+$/, "");
      return await postToTarget("ntfy", `${base}/${encodeURIComponent(config.ntfyTopic)}`, {
        headers: {
          "Content-Type": "text/plain; charset=utf-8",
          Title: encodeHeaderValue(payload.title),
          Priority: payload.priority === "high" ? "high" : "default",
          Tags: "beer",
        },
        body: payload.body,
      });
    }

    if (!config.webhookUrl) return { ok: false, error: "Webhook URL is not set" };
    return await postToTarget("webhook", config.webhookUrl, {
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        source: "fermentos",
        title: payload.title,
        message: payload.body,
        priority: payload.priority ?? "default",
        triggeredAt: new Date().toISOString(),
        ...payload.meta,
      }),
    });
  } catch (err) {
    logger.warn({ err, channel: config?.channel }, "Notification delivery failed");
    return { ok: false, error: DELIVERY_FAILED_MESSAGE };
  }
}
