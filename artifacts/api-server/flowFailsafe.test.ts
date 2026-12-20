import { describe, it, expect } from "vitest";
import { staleSensorFailsafe, isNewFailsafe } from "./src/lib/flows/failsafe.js";

describe("stale sensor fail-safe", () => {
  it("keeps one key while the minute count grows, so it alerts once", () => {
    const first = staleSensorFailsafe(7, "Spindel", 46 * 60_000);
    const later = staleSensorFailsafe(7, "Spindel", 47 * 60_000);
    expect(first.message).toBe("Spindel hasn't reported for 46 minutes");
    expect(later.message).toBe("Spindel hasn't reported for 47 minutes");
    expect(isNewFailsafe(undefined, first.key)).toBe(true);
    expect(isNewFailsafe(first.key, later.key)).toBe(false);
  });

  it("treats a different sensor as a new cause", () => {
    expect(isNewFailsafe(staleSensorFailsafe(7, "A", 0).key, staleSensorFailsafe(8, "B", 0).key)).toBe(true);
  });
});
