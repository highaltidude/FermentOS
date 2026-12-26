import { describe, expect, it } from "vitest";
import {
  convertAmount,
  costPerServing,
  itemUnitPrice,
  normalizeUnit,
  priceIngredients,
  type CostIngredient,
  type CostInventoryItem,
} from "./batchCost";

const ing = (key: string, name: string, type: string, amount: number, unit: string): CostIngredient => ({
  key, name, type, amount, unit,
});

const inv = (
  id: number, name: string, type: string, unit: string, suppliers: CostInventoryItem["suppliers"],
): CostInventoryItem => ({ id, name, type, unit, suppliers });

describe("convertAmount", () => {
  it("converts between weights", () => {
    expect(convertAmount(1, "lb", "oz")).toBeCloseTo(16);
    expect(convertAmount(1, "kg", "lbs")).toBeCloseTo(2.20462, 4);
    expect(convertAmount(500, "g", "kg")).toBeCloseTo(0.5);
  });

  it("converts between volumes", () => {
    expect(convertAmount(1, "gal", "L")).toBeCloseTo(3.78541, 4);
    expect(convertAmount(1, "tsp", "mL")).toBeCloseTo(4.9289, 3);
    expect(convertAmount(1, "qt", "pt")).toBeCloseTo(2);
    expect(convertAmount(3, "tsp", "tbsp")).toBeCloseTo(1);
  });

  it("treats oz as a weight and fl oz as a volume", () => {
    expect(convertAmount(16, "fl oz", "pt")).toBeCloseTo(1);
    expect(convertAmount(1, "oz", "fl oz")).toBeNull();
  });

  it("leaves count units and cross-dimension pairs unconverted", () => {
    expect(convertAmount(1, "pkg", "g")).toBeNull();
    expect(convertAmount(1, "lb", "gal")).toBeNull();
    expect(convertAmount(2, "pkg", "pkgs")).toBe(2);
    expect(convertAmount(2, "Each", "each")).toBe(2);
  });

  it("ignores case, dots and plurals", () => {
    expect(normalizeUnit("Lbs.")).toBe("lb");
    expect(normalizeUnit("Fl. Oz")).toBe("fl oz");
    expect(normalizeUnit("Packs")).toBe("pack");
    expect(normalizeUnit("mL")).toBe("ml");
  });
});

describe("itemUnitPrice", () => {
  it("uses the preferred supplier's price", () => {
    expect(itemUnitPrice([
      { name: "A", price: 1.5 },
      { name: "B", price: 2, preferred: true },
    ])).toBe(2);
  });

  it("falls back to the cheapest when the preferred one has no price", () => {
    expect(itemUnitPrice([
      { name: "A", price: null, preferred: true },
      { name: "B", price: 3 },
      { name: "C", price: 2.25 },
    ])).toBe(2.25);
  });

  it("is null when nobody lists a price", () => {
    expect(itemUnitPrice([{ name: "A", price: null }])).toBeNull();
    expect(itemUnitPrice([])).toBeNull();
  });
});

describe("priceIngredients", () => {
  const inventory = [
    inv(1, "Pale Malt", "malt", "lbs", [{ name: "Shop", price: 1.8, preferred: true }]),
    inv(2, "Cascade", "hop", "oz", [{ name: "Hops Co", price: 2 }]),
    inv(3, "US-05", "yeast", "pkg", [{ name: "Shop", price: null }]),
    inv(4, "Irish Moss", "other", "tsp", [{ name: "Shop", price: 0.1 }]),
  ];

  it("prices matching lines, converting units, and matches names regardless of case", () => {
    const result = priceIngredients([
      ing("a", "pale malt", "malt", 10, "lbs"),
      ing("b", "Pale Malt", "malt", 8, "oz"),
    ], inventory);
    expect(result.lines[0]!.cost).toBeCloseTo(18);
    expect(result.lines[0]!.supplier).toBe("Shop");
    expect(result.lines[1]!.cost).toBeCloseTo(0.9);
    expect(result.total).toBe(18.9);
    expect(result.unpriced).toBe(0);
  });

  it("only matches the same type", () => {
    const result = priceIngredients([ing("a", "Cascade", "malt", 1, "oz")], inventory);
    expect(result.lines[0]!.problem).toBe("not_in_inventory");
  });

  it("says why a line has no cost", () => {
    const result = priceIngredients([
      ing("a", "Crystal 60", "malt", 1, "lbs"),
      ing("b", "US-05", "yeast", 1, "pkg"),
      ing("c", "Irish Moss", "other", 5, "g"),
    ], inventory);
    expect(result.lines.map((l) => l.problem)).toEqual(["not_in_inventory", "no_price", "unit_mismatch"]);
    expect(result.lines[2]!.inventoryUnit).toBe("tsp");
    expect(result.total).toBe(0);
    expect(result.unpriced).toBe(3);
  });

  it("prices each line of a hop used more than once", () => {
    const result = priceIngredients([
      ing("a", "Cascade", "hop", 1, "oz"),
      ing("b", "Cascade", "hop", 2, "oz"),
    ], inventory);
    expect(result.lines.map((l) => l.cost)).toEqual([2, 4]);
    expect(result.total).toBe(6);
  });

  it("uses the cheapest lot the unit converts to", () => {
    const lots = [
      inv(1, "Pilsner", "malt", "lbs", [{ name: "Dear", price: 2.5 }]),
      inv(2, "Pilsner", "malt", "kg", [{ name: "Cheap", price: 3 }]),
      inv(3, "Pilsner", "malt", "pkg", [{ name: "Odd", price: 0.01 }]),
    ];
    const line = priceIngredients([ing("a", "Pilsner", "malt", 1, "kg")], lots).lines[0]!;
    expect(line.supplier).toBe("Cheap");
    expect(line.cost).toBeCloseTo(3);
  });

  it("lets a typed-in price win over inventory, in its own unit", () => {
    const result = priceIngredients(
      [ing("a", "Pale Malt", "malt", 10, "lbs"), ing("b", "Crystal 60", "malt", 1, "lbs")],
      inventory,
      { a: { price: 1, unit: "lbs" }, b: { price: 4, unit: "kg" } },
    );
    expect(result.lines[0]!.source).toBe("manual");
    expect(result.lines[0]!.cost).toBeCloseTo(10);
    expect(result.lines[1]!.cost).toBeCloseTo(4 * 0.45359237);
    expect(result.unpriced).toBe(0);
  });
});

describe("costPerServing", () => {
  it("splits the total across the batch", () => {
    const s = costPerServing(40, 5)!;
    expect(s.perGallon).toBeCloseTo(8);
    expect(s.perPint).toBeCloseTo(1);
    expect(s.per12oz).toBeCloseTo(0.75);
    expect(s.perLitre).toBeCloseTo(8 / 3.785411784);
    expect(s.per500mL).toBeCloseTo(4 / 3.785411784);
  });

  it("is null without a usable volume", () => {
    expect(costPerServing(40, 0)).toBeNull();
    expect(costPerServing(40, null)).toBeNull();
  });
});
