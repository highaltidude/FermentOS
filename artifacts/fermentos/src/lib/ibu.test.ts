import { describe, it, expect } from "vitest";
import {
  additionIbu,
  amountForIbu,
  hopAlphaAcid,
  ragerUtilization,
  recipeIbu,
  tinsethUtilization,
  whirlpoolFactor,
  type IbuContext,
  type IbuIngredient,
  type IbuInventoryItem,
} from "./ibu";

const OZ = 28.349523125;
const FIVE_GAL_L = 5 * 3.785411784;
const tinseth: IbuContext = { litres: FIVE_GAL_L, gravity: 1.05, formula: "tinseth" };
const rager: IbuContext = { ...tinseth, formula: "rager" };

describe("utilisation", () => {
  it("matches Tinseth's table", () => {
    expect(tinsethUtilization(60, 1.05)).toBeCloseTo(0.231, 3);
    expect(tinsethUtilization(15, 1.05)).toBeCloseTo(0.114, 3);
    // Higher gravity, less utilisation.
    expect(tinsethUtilization(60, 1.08)).toBeLessThan(tinsethUtilization(60, 1.05));
  });

  it("matches Rager's curve", () => {
    expect(ragerUtilization(60)).toBeCloseTo(0.308, 3);
    expect(ragerUtilization(5)).toBeCloseTo(0.0577, 3);
  });

  it("gives nothing at 0 minutes", () => {
    expect(tinsethUtilization(0, 1.05)).toBe(0);
    expect(ragerUtilization(0)).toBe(0);
  });
});

describe("whirlpoolFactor", () => {
  it("is full strength at boiling and falls off below it", () => {
    expect(whirlpoolFactor(100)).toBe(1);
    expect(whirlpoolFactor(90)).toBeCloseTo(0.49, 2);
    expect(whirlpoolFactor(80)).toBeCloseTo(0.23, 2);
    expect(whirlpoolFactor(70)).toBeCloseTo(0.1, 2);
  });
});

describe("additionIbu", () => {
  const oz5at60 = { grams: OZ, alphaAcid: 5, use: "boil", minutes: 60 };

  it("works out 1 oz of a 5% hop at 60 minutes in 5 gallons", () => {
    expect(additionIbu(oz5at60, tinseth)).toBeCloseTo(17.3, 1);
    expect(additionIbu(oz5at60, rager)).toBeCloseTo(23.1, 1);
  });

  it("adjusts Rager for gravity above 1.050 only", () => {
    expect(additionIbu(oz5at60, { ...rager, gravity: 1.07 })).toBeCloseTo(21.0, 1);
    expect(additionIbu(oz5at60, { ...rager, gravity: 1.04 })).toBeCloseTo(23.1, 1);
  });

  it("counts a whirlpool at the stand's temperature", () => {
    const stand = { ...oz5at60, use: "whirlpool", minutes: 20 };
    const at20 = additionIbu({ ...stand, use: "boil" }, tinseth);
    expect(additionIbu({ ...stand, tempC: 80 }, tinseth)).toBeCloseTo(at20 * whirlpoolFactor(80), 6);
    // No temperature: 80 °C. No minutes: 20.
    expect(additionIbu({ ...stand, tempC: null }, tinseth)).toBeCloseTo(at20 * whirlpoolFactor(80), 6);
    expect(additionIbu({ ...stand, minutes: null }, tinseth)).toBeCloseTo(at20 * whirlpoolFactor(80), 6);
  });

  it("gives dry hops, mash hops and flameout additions no IBU", () => {
    expect(additionIbu({ ...oz5at60, use: "dry_hop" }, tinseth)).toBe(0);
    expect(additionIbu({ ...oz5at60, use: "mash" }, tinseth)).toBe(0);
    expect(additionIbu({ ...oz5at60, use: null }, tinseth)).toBe(0);
    expect(additionIbu({ ...oz5at60, minutes: 0 }, tinseth)).toBe(0);
  });

  it("is the same when hops and batch are scaled together", () => {
    const doubled = additionIbu({ ...oz5at60, grams: OZ * 2 }, { ...tinseth, litres: FIVE_GAL_L * 2 });
    expect(doubled).toBeCloseTo(additionIbu(oz5at60, tinseth), 9);
  });
});

describe("amountForIbu", () => {
  it("is the inverse of additionIbu", () => {
    const hop = { alphaAcid: 12, use: "boil", minutes: 60 };
    const grams = amountForIbu(40, hop, tinseth)!;
    expect(additionIbu({ ...hop, grams }, tinseth)).toBeCloseTo(40, 6);
    expect(grams / OZ).toBeCloseTo(0.96, 2);
  });

  it("has no answer for an addition that can't bitter", () => {
    expect(amountForIbu(40, { alphaAcid: 12, use: "dry_hop", minutes: null }, tinseth)).toBeNull();
    expect(amountForIbu(40, { alphaAcid: 12, use: "boil", minutes: 0 }, tinseth)).toBeNull();
    expect(amountForIbu(40, { alphaAcid: 0, use: "boil", minutes: 60 }, tinseth)).toBeNull();
  });
});

const hop = (over: Partial<IbuIngredient>): IbuIngredient => ({
  name: "Cascade", type: "hop", amount: 1, unit: "oz", use: "boil", timingMinutes: 60, alphaAcid: 5, ...over,
});
const lot = (over: Partial<IbuInventoryItem>): IbuInventoryItem => ({ name: "Cascade", type: "hop", alphaAcid: 6, ...over });
const fiveGal = { batchSizeGallons: 5, originalGravity: 1.05 };

describe("hopAlphaAcid", () => {
  it("prefers the recipe's own, then the freshest lot that has one", () => {
    const inventory = [
      lot({ alphaAcid: 6, purchasedDate: "2026-01-01" }),
      lot({ alphaAcid: 7.2, purchasedDate: "2026-09-01" }),
      lot({ alphaAcid: null, purchasedDate: "2026-12-01" }),
    ];
    expect(hopAlphaAcid(hop({ alphaAcid: 5 }), inventory)).toEqual({ alphaAcid: 5, source: "recipe" });
    expect(hopAlphaAcid(hop({ alphaAcid: null, name: " cascade " }), inventory)).toEqual({ alphaAcid: 7.2, source: "inventory" });
    expect(hopAlphaAcid(hop({ alphaAcid: null, name: "Citra" }), inventory)).toEqual({ alphaAcid: null, source: null });
  });
});

describe("recipeIbu", () => {
  it("adds up the bittering hops and leaves out the rest", () => {
    const result = recipeIbu(
      [
        hop({}),
        hop({ name: "Citra", use: "dry_hop", timingMinutes: null, alphaAcid: 12 }),
        { name: "2-Row", type: "malt", amount: 10, unit: "lb", use: "mash" },
      ],
      [],
      fiveGal,
    );
    expect(result.lines.map((l) => l.name)).toEqual(["Cascade"]);
    expect(result.total).toBeCloseTo(17.3, 1);
    expect(result.complete).toBe(true);
  });

  it("converts amounts in grams", () => {
    const result = recipeIbu([hop({ amount: OZ, unit: "g" })], [], fiveGal);
    expect(result.total).toBeCloseTo(17.3, 1);
  });

  it("uses an inventory lot's alpha acid for a hop without one", () => {
    const result = recipeIbu([hop({ alphaAcid: null })], [lot({ alphaAcid: 5 })], fiveGal);
    expect(result.lines[0]).toMatchObject({ alphaAcid: 5, alphaSource: "inventory" });
    expect(result.total).toBeCloseTo(17.3, 1);
  });

  it("is incomplete when a hop has no alpha acid or isn't weighed", () => {
    const result = recipeIbu([hop({}), hop({ name: "Magnum", alphaAcid: null }), hop({ name: "Plug", unit: "pkg" })], [], fiveGal);
    expect(result.complete).toBe(false);
    expect(result.missingAlpha).toEqual(["Magnum"]);
    expect(result.notAWeight).toEqual(["Plug"]);
    expect(result.total).toBeCloseTo(17.3, 1);
  });

  it("assumes 1.050 without an OG, and notes whirlpool hops", () => {
    const result = recipeIbu([hop({ use: "whirlpool", timingMinutes: 20 })], [], { batchSizeGallons: 5, originalGravity: null });
    expect(result.assumedGravity).toBe(true);
    expect(result.hasWhirlpool).toBe(true);
    expect(result.total).toBeGreaterThan(0);
  });
});
