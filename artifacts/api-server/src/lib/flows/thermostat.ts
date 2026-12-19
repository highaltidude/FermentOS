import type { ThermostatConfig } from "./nodes.js";

/**
 * One control step of an on/off thermostat with hysteresis and minimum
 * on/off times.
 *
 * Heating: switch on at or below setpoint − hysteresis, off once back at the
 * setpoint. Cooling mirrors it above the setpoint. The minimum times hold the
 * current state a little longer — chiefly so a fridge compressor isn't
 * restarted moments after it stopped.
 *
 * Fail-safe (no or stale temperature) is the caller's job: it forces the relay
 * off without consulting this, ignoring the minimum on time.
 */

export type RelayTiming = {
  on: boolean;
  /** ms epoch of the last switch FermentOS made; null when unknown (e.g. after a restart). */
  since: number | null;
};

export type ThermostatReason = "heating" | "cooling" | "idle" | "holding_min_on" | "holding_min_off";

export type ThermostatStep = { on: boolean; reason: ThermostatReason };

export function thermostatStep(cfg: Omit<ThermostatConfig, "outputDeviceId" | "setpointFrom">, tempC: number, relay: RelayTiming, now: number): ThermostatStep {
  const heat = cfg.mode === "heat";
  const want = relay.on
    ? (heat ? tempC < cfg.setpointC : tempC > cfg.setpointC)
    : (heat ? tempC <= cfg.setpointC - cfg.hysteresisC : tempC >= cfg.setpointC + cfg.hysteresisC);

  const active: ThermostatReason = heat ? "heating" : "cooling";
  if (want === relay.on) return { on: want, reason: want ? active : "idle" };

  const elapsedSec = relay.since == null ? Infinity : (now - relay.since) / 1000;
  if (relay.on && elapsedSec < cfg.minOnSec) return { on: true, reason: "holding_min_on" };
  if (!relay.on && elapsedSec < cfg.minOffSec) return { on: false, reason: "holding_min_off" };
  return { on: want, reason: want ? active : "idle" };
}

/** How recent a poll must be to overrule what FermentOS last set. */
export const LIVE_STATE_MAX_AGE_MS = 30_000;

/**
 * The relay timing to use when the device says otherwise: a relay FermentOS
 * thinks is on but which a recent poll found off (its own timer ran out
 * while the network was down, or it lost power) counts as off from now, so
 * the minimum off time and the hysteresis band apply before it's switched
 * back on (#278). Returns null when there's nothing to correct. The opposite
 * case, on when we think it's off, is already handled: "off" is re-sent
 * whenever the device says it's on.
 */
export function reconcileTiming(
  timing: RelayTiming | undefined,
  live: { ison: boolean | null; at: Date | null; reachable: boolean } | null,
  now: number,
): RelayTiming | null {
  if (!timing?.on || !live?.reachable || live.ison !== false || !live.at) return null;
  if (now - live.at.getTime() > LIVE_STATE_MAX_AGE_MS) return null;
  return { on: false, since: now };
}
