import { describe, it, expect, afterEach } from "vitest";
import { applyTimezone, effectiveTimezone, isValidTimezone } from "./src/lib/timezone.js";
import { inTimeWindow } from "./src/lib/flows/nodes.js";

afterEach(() => applyTimezone(null));

describe("timezone", () => {
  it("knows real zone names and refuses made-up ones", () => {
    expect(isValidTimezone("America/New_York")).toBe(true);
    expect(isValidTimezone("UTC")).toBe(true);
    expect(isValidTimezone("Mars/Olympus")).toBe(false);
    expect(isValidTimezone("")).toBe(false);
  });

  it("moves time windows to the chosen zone", () => {
    // 23:30 UTC on a Monday is 19:30 the same day in New York (EDT).
    const at = new Date(Date.UTC(2026, 5, 15, 23, 30));
    const evening = { from: "19:00", to: "20:00", days: [1] };
    applyTimezone("UTC");
    expect(inTimeWindow(evening, at)).toBe(false);
    applyTimezone("America/New_York");
    expect(effectiveTimezone()).toBe("America/New_York");
    expect(inTimeWindow(evening, at)).toBe(true);
  });
});
