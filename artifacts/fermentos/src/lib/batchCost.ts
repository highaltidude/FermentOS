/**
 * What a batch costs, from the prices on your ingredients.
 *
 * An inventory item's supplier prices are per unit of the item's own unit, so
 * a recipe line in another unit is converted first. Unlike stock matching
 * (artifacts/api-server/src/lib/inventoryPlan.ts), which moves stock and so
 * insists on the same unit, this is only an estimate, so converting between
 * weights or between volumes is safe. Anything it can't convert is left
 * unpriced rather than priced wrong.
 */

import { LITRES_PER_GALLON } from "./waterChemistry";

type Dimension = "weight" | "volume";

// Grams or millilitres per unit.
const UNIT_FACTORS: Record<string, { dim: Dimension; factor: number }> = {
  g: { dim: "weight", factor: 1 },
  gram: { dim: "weight", factor: 1 },
  kg: { dim: "weight", factor: 1000 },
  kilogram: { dim: "weight", factor: 1000 },
  oz: { dim: "weight", factor: 28.349523125 },
  ounce: { dim: "weight", factor: 28.349523125 },
  lb: { dim: "weight", factor: 453.59237 },
  pound: { dim: "weight", factor: 453.59237 },
  ml: { dim: "volume", factor: 1 },
  l: { dim: "volume", factor: 1000 },
  litre: { dim: "volume", factor: 1000 },
  liter: { dim: "volume", factor: 1000 },
  tsp: { dim: "volume", factor: 4.92892159375 },
  teaspoon: { dim: "volume", factor: 4.92892159375 },
  tbsp: { dim: "volume", factor: 14.78676478125 },
  tablespoon: { dim: "volume", factor: 14.78676478125 },
  "fl oz": { dim: "volume", factor: 29.5735295625 },
  floz: { dim: "volume", factor: 29.5735295625 },
  pt: { dim: "volume", factor: 473.176473 },
  pint: { dim: "volume", factor: 473.176473 },
  qt: { dim: "volume", factor: 946.352946 },
  quart: { dim: "volume", factor: 946.352946 },
  gal: { dim: "volume", factor: 3785.411784 },
  gallon: { dim: "volume", factor: 3785.411784 },
};

/** "Lbs." → "lb", "Fl. Oz" → "fl oz", "Packs" → "pack". */
export function normalizeUnit(unit: string | null | undefined): string {
  const u = (unit ?? "").trim().toLowerCase().replace(/\./g, "").replace(/\s+/g, " ");
  // Plurals: lbs, grams, packs. Both sides go through this, so a count unit
  // like "packs" still matches "pack".
  return !UNIT_FACTORS[u] && u.length > 1 && u.endsWith("s") ? u.slice(0, -1) : u;
}

/** The amount in another unit, or null when the two can't be converted (lb to L, pkg to g). */
export function convertAmount(amount: number, fromUnit: string, toUnit: string): number | null {
  const from = normalizeUnit(fromUnit);
  const to = normalizeUnit(toUnit);
  if (from === to) return amount;
  const a = UNIT_FACTORS[from];
  const b = UNIT_FACTORS[to];
  if (!a || !b || a.dim !== b.dim) return null;
  return (amount * a.factor) / b.factor;
}

type PricedSupplier = { name: string; price?: number | null; preferred?: boolean };

/** The supplier whose price counts: the preferred one if it has a price, otherwise the cheapest. */
export function pricingSupplier<S extends PricedSupplier>(suppliers: readonly S[]): (S & { price: number }) | null {
  const priced = suppliers.filter((s): s is S & { price: number } => s.price != null && Number.isFinite(s.price));
  if (priced.length === 0) return null;
  const preferred = priced.find((s) => s.preferred);
  if (preferred) return preferred;
  return priced.reduce((min, s) => (s.price < min.price ? s : min));
}

/** The price per unit of the item's own unit, or null when no supplier has one. */
export function itemUnitPrice(suppliers: readonly PricedSupplier[]): number | null {
  return pricingSupplier(suppliers)?.price ?? null;
}

export type CostIngredient = {
  /** Unique within the list; used to attach a typed-in price. */
  key: string;
  name: string;
  type: string;
  amount: number;
  unit: string;
};

export type CostInventoryItem = {
  id: number;
  name: string;
  type: string;
  unit: string;
  suppliers: readonly PricedSupplier[];
};

/** A price typed in by hand, per `unit`. */
export type ManualPrice = { price: number; unit: string };

export type CostProblem = "not_in_inventory" | "no_price" | "unit_mismatch";

export type CostLine = CostIngredient & {
  cost: number | null;
  source: "inventory" | "manual" | null;
  /** Why the line has no cost. */
  problem?: CostProblem;
  /** The price used, per priceUnit. */
  unitPrice?: number;
  priceUnit?: string;
  supplier?: string;
  /** The unit inventory holds it in, for a unit mismatch. */
  inventoryUnit?: string;
};

export type BatchCost = {
  lines: CostLine[];
  total: number;
  /** Lines with no cost, so the total is a floor. */
  unpriced: number;
};

const norm = (s: string) => s.trim().toLowerCase();

/**
 * The inventory lots a recipe line means: same type, same name ignoring case
 * and spaces at the ends. Recipes and stock aren't linked by id.
 */
export function matchingInventory<T extends { name: string; type: string }>(
  ing: { name: string; type: string },
  inventory: readonly T[],
): T[] {
  return inventory.filter((inv) => inv.type === ing.type && norm(inv.name) === norm(ing.name));
}

const round2 = (n: number) => Math.round(n * 100) / 100;

function priceLine(
  ing: CostIngredient,
  inventory: readonly CostInventoryItem[],
  manual: ManualPrice | undefined,
): CostLine {
  if (manual && Number.isFinite(manual.price) && manual.price >= 0) {
    const qty = convertAmount(ing.amount, ing.unit, manual.unit);
    if (qty != null) {
      return {
        ...ing, cost: qty * manual.price, source: "manual", unitPrice: manual.price, priceUnit: manual.unit,
      };
    }
  }

  const matches = matchingInventory(ing, inventory);
  if (matches.length === 0) return { ...ing, cost: null, source: null, problem: "not_in_inventory" };

  const priced = matches
    .map((inv) => ({ inv, supplier: pricingSupplier(inv.suppliers) }))
    .filter((m): m is { inv: CostInventoryItem; supplier: PricedSupplier & { price: number } } => m.supplier != null);
  if (priced.length === 0) return { ...ing, cost: null, source: null, problem: "no_price" };

  // Several lots of the same thing: the cheapest one the recipe's unit converts to.
  let best: CostLine | null = null;
  for (const { inv, supplier } of priced) {
    const qty = convertAmount(ing.amount, ing.unit, inv.unit);
    if (qty == null) continue;
    const cost = qty * supplier.price;
    if (!best || cost < best.cost!) {
      best = {
        ...ing, cost, source: "inventory", unitPrice: supplier.price, priceUnit: inv.unit, supplier: supplier.name,
      };
    }
  }
  return best ?? { ...ing, cost: null, source: null, problem: "unit_mismatch", inventoryUnit: priced[0]!.inv.unit };
}

/** Prices every line. A typed-in price for a line's key wins over inventory. */
export function priceIngredients(
  ingredients: readonly CostIngredient[],
  inventory: readonly CostInventoryItem[],
  manualPrices: Readonly<Record<string, ManualPrice>> = {},
): BatchCost {
  const lines = ingredients.map((ing) => priceLine(ing, inventory, manualPrices[ing.key]));
  const total = round2(lines.reduce((sum, l) => sum + (l.cost ?? 0), 0));
  return { lines, total, unpriced: lines.filter((l) => l.cost == null).length };
}

export type ServingCosts = {
  perGallon: number;
  perLitre: number;
  /** US pint, 16 fl oz. */
  perPint: number;
  per12oz: number;
  per500mL: number;
};

/** Cost per serving for a batch of this many US gallons, or null without a usable volume. */
export function costPerServing(total: number, gallons: number | null | undefined): ServingCosts | null {
  if (gallons == null || !(gallons > 0) || !Number.isFinite(gallons) || !Number.isFinite(total)) return null;
  const perGallon = total / gallons;
  const perLitre = perGallon / LITRES_PER_GALLON;
  return {
    perGallon,
    perLitre,
    perPint: perGallon / 8,
    per12oz: (perGallon * 12) / 128,
    per500mL: perLitre / 2,
  };
}

/**
 * The per-serving figures to show for a unit system: US measures for
 * imperial, metric ones for metric, and both for both.
 */
export function servingRows(
  costs: ServingCosts,
  system: "imperial" | "metric" | "both" | undefined,
): Array<{ label: string; value: number }> {
  const us = [
    { label: "Per gallon", value: costs.perGallon },
    { label: "Per pint", value: costs.perPint },
    { label: "Per 12 oz bottle", value: costs.per12oz },
  ];
  const metric = [
    { label: "Per litre", value: costs.perLitre },
    { label: "Per 500 mL", value: costs.per500mL },
  ];
  if (system === "metric") return metric;
  if (system === "both") return [...us, ...metric];
  return us;
}

/** "$12.34" */
export function formatMoney(n: number): string {
  return `$${n.toFixed(2)}`;
}

/** What to show for a line with no cost. */
export function problemText(line: CostLine): string {
  switch (line.problem) {
    case "not_in_inventory": return "Not on your Ingredients page";
    case "no_price": return "No price on your Ingredients page";
    case "unit_mismatch": return `Priced per ${line.inventoryUnit}, which ${line.unit} can't be converted to`;
    default: return "";
  }
}
