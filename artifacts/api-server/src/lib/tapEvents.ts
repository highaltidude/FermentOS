import type { HaTapBeer } from "./tapBoard";

/**
 * The brew webhook's tap_changed event (#309): a batch went on a tap, or a tap
 * was emptied. Import-free at runtime, like brewEvents.ts, so it can be unit
 * tested without a database; services/brewEvents.ts reads and sends.
 */

/** A tap whose batch changed, as captured where the change was saved. */
export interface TapChange {
  position: number;
  label: string | null;
  /** The batch on the tap before, or null. */
  before: { brewSessionId: number; name: string } | null;
  /** The batch on it now, or null when it was emptied. */
  afterBrewSessionId: number | null;
}

export function buildTapEventPayload(
  change: TapChange,
  beer: HaTapBeer | null,
  now: Date = new Date(),
): Record<string, unknown> {
  const tapped = change.afterBrewSessionId != null;
  return {
    source: "fermentos",
    event: "tap_changed",
    triggeredAt: now.toISOString(),
    action: tapped ? "tapped" : "cleared",
    tap: { position: change.position, label: change.label },
    brewSessionId: change.afterBrewSessionId,
    beer: tapped ? beer : null,
    previous: change.before,
  };
}
