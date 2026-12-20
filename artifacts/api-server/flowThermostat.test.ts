import { describe, it, expect } from "vitest";
import { thermostatStep, reconcileTiming, type RelayTiming } from "./src/lib/flows/thermostat.js";
import type { ThermostatConfig } from "./src/lib/flows/nodes.js";

const T0 = Date.parse("2026-10-26T12:00:00Z");
const sec = (n: number) => n * 1000;

const heat: ThermostatConfig = { outputDeviceId: 1, mode: "heat", setpointC: 20, hysteresisC: 0.5, minOnSec: 0, minOffSec: 0 };
const cool: ThermostatConfig = { ...heat, mode: "cool", minOffSec: 300 };

const off = (since: number | null = null): RelayTiming => ({ on: false, since });
const on = (since: number | null = null): RelayTiming => ({ on: true, since });

describe("thermostatStep — heating", () => {
  it("stays off inside the band and switches on at setpoint − hysteresis", () => {
    expect(thermostatStep(heat, 19.6, off(), T0)).toEqual({ on: false, reason: "idle" });
    expect(thermostatStep(heat, 19.5, off(), T0)).toEqual({ on: true, reason: "heating" });
  });

  it("keeps heating until the setpoint is reached, then switches off", () => {
    expect(thermostatStep(heat, 19.9, on(), T0)).toEqual({ on: true, reason: "heating" });
    expect(thermostatStep(heat, 20, on(), T0)).toEqual({ on: false, reason: "idle" });
  });

  it("holds on for the minimum on time", () => {
    const cfg = { ...heat, minOnSec: 120 };
    expect(thermostatStep(cfg, 20.5, on(T0 - sec(60)), T0)).toEqual({ on: true, reason: "holding_min_on" });
    expect(thermostatStep(cfg, 20.5, on(T0 - sec(120)), T0)).toEqual({ on: false, reason: "idle" });
  });

  it("treats an unknown last switch time as long ago", () => {
    const cfg = { ...heat, minOffSec: 600 };
    expect(thermostatStep(cfg, 18, off(null), T0)).toEqual({ on: true, reason: "heating" });
  });
});

describe("thermostatStep — cooling", () => {
  it("switches on at setpoint + hysteresis and off at the setpoint", () => {
    expect(thermostatStep(cool, 20.4, off(), T0)).toEqual({ on: false, reason: "idle" });
    expect(thermostatStep(cool, 20.5, off(), T0)).toEqual({ on: true, reason: "cooling" });
    expect(thermostatStep(cool, 20.1, on(), T0)).toEqual({ on: true, reason: "cooling" });
    expect(thermostatStep(cool, 20, on(), T0)).toEqual({ on: false, reason: "idle" });
  });

  it("protects the compressor with the minimum off time", () => {
    expect(thermostatStep(cool, 22, off(T0 - sec(299)), T0)).toEqual({ on: false, reason: "holding_min_off" });
    expect(thermostatStep(cool, 22, off(T0 - sec(300)), T0)).toEqual({ on: true, reason: "cooling" });
  });
});

describe("reconcileTiming", () => {
  const polled = (ison: boolean | null, ageSec: number, reachable = true) => ({ ison, at: new Date(T0 - sec(ageSec)), reachable });

  it("treats a relay a recent poll found off as off from now", () => {
    expect(reconcileTiming(on(T0 - sec(600)), polled(false, 5), T0)).toEqual(off(T0));
  });

  it("then holds the compressor's minimum off time and the hysteresis band", () => {
    const timing = reconcileTiming(on(T0 - sec(600)), polled(false, 5), T0)!;
    // 20.3 °C is above the setpoint but inside the band, and the 300 s minimum off hasn't passed.
    expect(thermostatStep(cool, 20.3, timing, T0 + sec(30)).on).toBe(false);
    expect(thermostatStep(cool, 21, timing, T0 + sec(30))).toEqual({ on: false, reason: "holding_min_off" });
    expect(thermostatStep(cool, 21, timing, T0 + sec(301)).on).toBe(true);
  });

  it("ignores an old poll, an unreachable device and an unknown state", () => {
    expect(reconcileTiming(on(T0), polled(false, 31), T0)).toBeNull();
    expect(reconcileTiming(on(T0), polled(false, 5, false), T0)).toBeNull();
    expect(reconcileTiming(on(T0), polled(null, 5), T0)).toBeNull();
    expect(reconcileTiming(on(T0), null, T0)).toBeNull();
  });

  it("leaves a relay it already has as off, or one that is on, alone", () => {
    expect(reconcileTiming(off(T0), polled(false, 5), T0)).toBeNull();
    expect(reconcileTiming(on(T0), polled(true, 5), T0)).toBeNull();
    expect(reconcileTiming(undefined, polled(false, 5), T0)).toBeNull();
  });
});
