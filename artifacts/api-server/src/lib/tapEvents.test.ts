import { describe, expect, it } from "vitest";
import { buildTapEventPayload } from "./tapEvents";
import type { HaTapBeer } from "./tapBoard";

const now = new Date("2026-12-31T18:00:00Z");
const beer: HaTapBeer = {
  name: "Porch Pale", style: "American Pale Ale", abv: 5.2, ibu: 38, srm: 6,
  originalGravity: 1.052, finalGravity: 1.012, tappedAt: "2026-12-31", packagedDate: "2026-12-20", rating: 8,
};

describe("buildTapEventPayload", () => {
  it("describes a batch going on an empty tap", () => {
    const payload = buildTapEventPayload(
      { position: 2, label: "Right", before: null, afterBrewSessionId: 12 },
      beer,
      now,
    );
    expect(payload).toEqual({
      source: "fermentos",
      event: "tap_changed",
      triggeredAt: "2026-12-31T18:00:00.000Z",
      action: "tapped",
      tap: { position: 2, label: "Right" },
      brewSessionId: 12,
      beer,
      previous: null,
    });
  });

  it("names the batch it replaced", () => {
    const payload = buildTapEventPayload(
      { position: 1, label: null, before: { brewSessionId: 9, name: "Night Shift Stout" }, afterBrewSessionId: 12 },
      beer,
      now,
    );
    expect(payload).toMatchObject({ action: "tapped", previous: { brewSessionId: 9, name: "Night Shift Stout" } });
  });

  it("describes an emptied tap with no beer, whatever was passed", () => {
    const payload = buildTapEventPayload(
      { position: 1, label: null, before: { brewSessionId: 9, name: "Night Shift Stout" }, afterBrewSessionId: null },
      beer,
      now,
    );
    expect(payload).toMatchObject({ action: "cleared", brewSessionId: null, beer: null });
    expect(payload.previous).toEqual({ brewSessionId: 9, name: "Night Shift Stout" });
  });
});
