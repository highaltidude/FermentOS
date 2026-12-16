import { describe, it, expect } from "vitest";
import { isWholeUnit, scaleAmount, scaleFactor, scaleIngredients, scaleWater } from "./src/lib/recipeScale.js";

describe("scaleFactor", () => {
  it("is the ratio of the two batch sizes", () => {
    expect(scaleFactor(5, 10)).toBe(2);
    expect(scaleFactor(5, 2.5)).toBe(0.5);
  });

  it("is 1 when either size is missing or unusable", () => {
    expect(scaleFactor(null, 10)).toBe(1);
    expect(scaleFactor(5, undefined)).toBe(1);
    expect(scaleFactor(0, 10)).toBe(1);
    expect(scaleFactor(5, -1)).toBe(1);
    expect(scaleFactor(NaN, 10)).toBe(1);
  });
});

describe("scaleAmount", () => {
  it("doubles weights for a doubled batch", () => {
    expect(scaleAmount(9, "lbs", 2)).toBe(18);
    expect(scaleAmount(1, "oz", 2)).toBe(2);
  });

  it("rounds small amounts to hundredths and large ones to tenths", () => {
    expect(scaleAmount(1, "oz", 1 / 3)).toBe(0.33);
    expect(scaleAmount(10, "lbs", 1.234)).toBe(12.3);
  });

  it("never rounds a real amount down to zero", () => {
    expect(scaleAmount(0.25, "tsp", 0.015)).toBe(0.01);
    expect(scaleAmount(0, "g", 0.5)).toBe(0);
    expect(scaleAmount(9, "lbs", 0.2)).toBe(1.8);
  });

  it("rounds whole items up, never below one", () => {
    expect(scaleAmount(1, "pkg", 1.5)).toBe(2);
    expect(scaleAmount(1, "pkg", 0.5)).toBe(1);
    expect(scaleAmount(2, "each", 2)).toBe(4);
    expect(scaleAmount(1, "Tablet", 1.1)).toBe(2);
  });

  it("leaves the amount alone for a factor of 1 or an unusable one", () => {
    expect(scaleAmount(1.234, "oz", 1)).toBe(1.234);
    expect(scaleAmount(3, "lbs", NaN)).toBe(3);
  });
});

describe("isWholeUnit", () => {
  it("knows packs and tabs, ignoring case and a trailing dot", () => {
    expect(isWholeUnit("pkg")).toBe(true);
    expect(isWholeUnit("PKG.")).toBe(true);
    expect(isWholeUnit("tab")).toBe(true);
    expect(isWholeUnit("g")).toBe(false);
    expect(isWholeUnit(null)).toBe(false);
  });
});

describe("scaleIngredients", () => {
  const list = [
    { name: "Pale malt", amount: 9, unit: "lbs" },
    { name: "US-05", amount: 1, unit: "pkg" },
  ];

  it("scales every ingredient and keeps the rest of each row", () => {
    expect(scaleIngredients(list, 2)).toEqual([
      { name: "Pale malt", amount: 18, unit: "lbs" },
      { name: "US-05", amount: 2, unit: "pkg" },
    ]);
  });

  it("returns the same array when nothing changes", () => {
    expect(scaleIngredients(list, 1)).toBe(list);
  });
});

describe("scaleWater", () => {
  const water = { target: { name: "Pale" }, salts: { gypsum: 4, cacl2: 1.5 }, volumeLitres: 20 };

  it("scales salts and volume, keeping the profile", () => {
    expect(scaleWater(water, 2)).toEqual({ target: { name: "Pale" }, salts: { gypsum: 8, cacl2: 3 }, volumeLitres: 40 });
  });

  it("returns the same water for a factor of 1", () => {
    expect(scaleWater(water, 1)).toBe(water);
  });
});
