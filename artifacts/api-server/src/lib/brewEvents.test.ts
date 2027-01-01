import { describe, it, expect } from "vitest";
import { brewEventFor, buildBrewEventPayload, sendsBrewEvent, sendsEvent, type BrewEventSession } from "./brewEvents";

const session: BrewEventSession = {
  id: 7,
  recipeName: "Pacific Haze IPA",
  recipeId: 3,
  batchSizeGallons: 5,
  originalGravityActual: 1.062,
  finalGravityActual: 1.012,
  abvActual: 6.6,
};
const now = new Date("2026-12-22T12:00:00.000Z");

describe("brewEventFor", () => {
  it("calls a move to packaged a finished batch", () => {
    expect(brewEventFor("packaged")).toBe("session_completed");
  });

  it.each(["brew_day", "fermenting", "conditioning"] as const)("calls a move to %s a stage change", (to) => {
    expect(brewEventFor(to)).toBe("stage_changed");
  });
});

describe("buildBrewEventPayload", () => {
  it("describes a stage change without the finishing numbers", () => {
    expect(buildBrewEventPayload(session, "fermenting", "conditioning", true, now)).toEqual({
      source: "fermentos",
      event: "stage_changed",
      triggeredAt: "2026-12-22T12:00:00.000Z",
      brewSessionId: 7,
      recipeName: "Pacific Haze IPA",
      recipeId: 3,
      fromStatus: "fermenting",
      toStatus: "conditioning",
      automatic: true,
    });
  });

  it("adds gravities, ABV and batch size when the batch is packaged", () => {
    expect(buildBrewEventPayload(session, "conditioning", "packaged", false, now)).toMatchObject({
      event: "session_completed",
      fromStatus: "conditioning",
      toStatus: "packaged",
      automatic: false,
      originalGravity: 1.062,
      finalGravity: 1.012,
      abv: 6.6,
      batchSizeGallons: 5,
    });
  });

  it("sends null for numbers that were never recorded", () => {
    const payload = buildBrewEventPayload(
      { ...session, recipeId: null, finalGravityActual: null, abvActual: null },
      "conditioning", "packaged", false, now,
    );
    expect(payload).toMatchObject({ recipeId: null, finalGravity: null, abv: null });
  });
});

describe("sendsBrewEvent", () => {
  const on = { enabled: true, url: "http://n8n.local/hook", events: ["stage_changed", "session_completed"] as const };

  it("sends a selected event to a configured, enabled webhook", () => {
    expect(sendsBrewEvent(on, "conditioning")).toBe(true);
    expect(sendsBrewEvent(on, "packaged")).toBe(true);
  });

  it("sends nothing while the webhook is off or has no address", () => {
    expect(sendsBrewEvent({ ...on, enabled: false }, "conditioning")).toBe(false);
    expect(sendsBrewEvent({ ...on, url: "" }, "conditioning")).toBe(false);
  });

  it("skips events that weren't selected", () => {
    const completedOnly = { ...on, events: ["session_completed"] as const };
    expect(sendsBrewEvent(completedOnly, "conditioning")).toBe(false);
    expect(sendsBrewEvent(completedOnly, "packaged")).toBe(true);
  });
});

describe("sendsEvent", () => {
  const on = { enabled: true, url: "http://ha.local:8123/api/webhook/x", events: ["tap_changed"] as const };

  it("sends tap changes only when they are selected", () => {
    expect(sendsEvent(on, "tap_changed")).toBe(true);
    expect(sendsEvent({ ...on, events: ["stage_changed", "session_completed"] }, "tap_changed")).toBe(false);
  });

  it("sends nothing while the webhook is off or has no address", () => {
    expect(sendsEvent({ ...on, enabled: false }, "tap_changed")).toBe(false);
    expect(sendsEvent({ ...on, url: "" }, "tap_changed")).toBe(false);
  });

  it("keeps stage events separate from tap events", () => {
    expect(sendsBrewEvent(on, "conditioning")).toBe(false);
    expect(sendsBrewEvent(on, "packaged")).toBe(false);
  });
});
