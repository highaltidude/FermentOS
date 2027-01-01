import type { brewStatusEnum } from "@workspace/db";

/**
 * Brew event callbacks (#150): what is sent when a batch changes stage.
 *
 * Import-free at runtime like notifyTypes.ts, so it can be unit-tested without
 * DATABASE_URL: services/brewEvents.ts does the reading and sending.
 */

type BrewStatus = (typeof brewStatusEnum)[number];

export const BREW_EVENTS = ["stage_changed", "session_completed", "tap_changed"] as const;
export type BrewEvent = (typeof BREW_EVENTS)[number];

/** One move sends one event: packaging is the batch finishing, not just another stage. */
export function brewEventFor(to: BrewStatus): BrewEvent {
  return to === "packaged" ? "session_completed" : "stage_changed";
}

export type BrewEventSession = {
  id: number;
  recipeName: string;
  recipeId: number | null;
  batchSizeGallons: number | null;
  originalGravityActual: number | null;
  finalGravityActual: number | null;
  abvActual: number | null;
};

export function buildBrewEventPayload(
  session: BrewEventSession,
  from: BrewStatus,
  to: BrewStatus,
  automatic: boolean,
  now: Date = new Date(),
): Record<string, unknown> {
  const event = brewEventFor(to);
  return {
    source: "fermentos",
    event,
    triggeredAt: now.toISOString(),
    brewSessionId: session.id,
    recipeName: session.recipeName,
    recipeId: session.recipeId,
    fromStatus: from,
    toStatus: to,
    automatic,
    ...(event === "session_completed" && {
      originalGravity: session.originalGravityActual,
      finalGravity: session.finalGravityActual,
      abv: session.abvActual,
      batchSizeGallons: session.batchSizeGallons,
    }),
  };
}

type WebhookConfig = { enabled: boolean; url: string; events: readonly BrewEvent[] };

/** Whether an event is sent at all: the webhook is on, has an address, and wants this event. */
export function sendsEvent(cfg: WebhookConfig, event: BrewEvent): boolean {
  return cfg.enabled && cfg.url !== "" && cfg.events.includes(event);
}

/** Whether a stage move is sent. */
export function sendsBrewEvent(cfg: WebhookConfig, to: BrewStatus): boolean {
  return sendsEvent(cfg, brewEventFor(to));
}
