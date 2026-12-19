import { describe, it, expect } from "vitest";
import { assignRelays } from "./src/lib/flows/relayClaims.js";

describe("assignRelays", () => {
  it("keeps the first flow on a relay and refuses a later one", () => {
    const { kept, refused } = assignRelays([
      { id: 1, name: "Fridge", relays: [3] },
      { id: 2, name: "Also fridge", relays: [3, 4] },
    ]);
    expect([...kept]).toEqual([1]);
    expect(refused.get(2)).toEqual({ relayId: 3, ownerId: 1, ownerName: "Fridge" });
  });

  it("doesn't let a refused flow claim its other relays", () => {
    const { kept } = assignRelays([
      { id: 1, name: "A", relays: [3] },
      { id: 2, name: "B", relays: [4, 3] },
      { id: 3, name: "C", relays: [4] },
    ]);
    expect([...kept].sort()).toEqual([1, 3]);
  });

  it("keeps flows on different relays, and alert-only flows with none", () => {
    const { kept, refused } = assignRelays([
      { id: 1, name: "A", relays: [1] },
      { id: 2, name: "B", relays: [2] },
      { id: 3, name: "Alert", relays: [] },
      { id: 4, name: "Alert 2", relays: [] },
    ]);
    expect(kept.size).toBe(4);
    expect(refused.size).toBe(0);
  });
});
