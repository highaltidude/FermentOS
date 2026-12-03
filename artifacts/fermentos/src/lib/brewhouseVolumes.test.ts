import { describe, expect, it } from "vitest";
import { brewhouseVolumes } from "./brewhouseVolumes";

describe("brewhouseVolumes", () => {
  it("adds trub loss after the boil and boil-off before it", () => {
    const v = brewhouseVolumes(5, { boilOffGallonsPerHour: 1, trubLossGallons: 0.5, boilTimeMinutes: 60 });
    expect(v.fermenterGallons).toBe(5);
    expect(v.postBoilGallons).toBeCloseTo(5.5);
    expect(v.preBoilGallons).toBeCloseTo(6.5);
  });

  it("scales boil-off with boil length", () => {
    const v = brewhouseVolumes(5, { boilOffGallonsPerHour: 1, trubLossGallons: 0.5, boilTimeMinutes: 90 });
    expect(v.preBoilGallons).toBeCloseTo(7);
  });

  it("is just the batch size with no losses", () => {
    const v = brewhouseVolumes(5.5, { boilOffGallonsPerHour: 0, trubLossGallons: 0, boilTimeMinutes: 60 });
    expect(v.preBoilGallons).toBe(5.5);
  });
});
