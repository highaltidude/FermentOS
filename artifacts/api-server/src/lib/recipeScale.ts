/**
 * Scaling a recipe's amounts to a different batch size.
 *
 * Every amount grows or shrinks by the same ratio, so gravity, bitterness and
 * colour stay where the recipe put them. Things bought whole (a yeast pack, a
 * Whirlfloc tab) round up instead: half a pack is no use, and a little extra
 * yeast never spoiled a batch.
 *
 * Import-free on purpose, like recipeVariants.ts, so it can be unit tested
 * without a database. artifacts/fermentos/src/lib/recipeScale.ts mirrors it for
 * the browser — keep the two in step.
 */

const WHOLE_UNITS = new Set([
  "pkg", "pkgs", "package", "packages", "packet", "packets", "pack", "packs",
  "each", "ea", "vial", "vials", "tab", "tabs", "tablet", "tablets", "can", "cans", "jar", "jars",
]);

/** True for a unit that only comes whole, such as a yeast pack. */
export function isWholeUnit(unit: string | null | undefined): boolean {
  return WHOLE_UNITS.has((unit ?? "").trim().toLowerCase().replace(/\.$/, ""));
}

/** How much to multiply by to go from one batch size to another; 1 when either is unusable. */
export function scaleFactor(fromGallons: number | null | undefined, toGallons: number | null | undefined): number {
  if (fromGallons == null || toGallons == null) return 1;
  if (!(fromGallons > 0) || !(toGallons > 0) || !Number.isFinite(fromGallons) || !Number.isFinite(toGallons)) return 1;
  return toGallons / fromGallons;
}

/** One amount, scaled and rounded to something you can weigh out. */
export function scaleAmount(amount: number, unit: string | null | undefined, factor: number): number {
  if (!(factor > 0) || factor === 1 || !Number.isFinite(amount)) return amount;
  const scaled = amount * factor;
  if (isWholeUnit(unit)) return Math.max(1, Math.ceil(scaled - 1e-9));
  const rounded = scaled >= 10 ? Math.round(scaled * 10) / 10 : Math.round(scaled * 100) / 100;
  // A big scale-down must not round a real addition away to nothing.
  return amount > 0 && rounded === 0 ? 0.01 : rounded;
}

/** Scale a list of ingredients. Returns the same array when there is nothing to change. */
export function scaleIngredients<T extends { amount: number; unit: string }>(ingredients: T[], factor: number): T[] {
  if (!(factor > 0) || factor === 1) return ingredients;
  return ingredients.map((i) => ({ ...i, amount: scaleAmount(i.amount, i.unit, factor) }));
}

type Water = { salts: Record<string, number | undefined>; volumeLitres: number };

/**
 * A recipe's water for a batch of a different size: salts and volume grow or
 * shrink with it, so the profile stays the same. Mirrors scaleWater in
 * artifacts/fermentos/src/lib/recipeWater.ts.
 */
export function scaleWater<W extends Water>(water: W, factor: number): W {
  if (!(factor > 0) || factor === 1) return water;
  const tenth = (n: number) => Math.round(n * 10) / 10;
  return {
    ...water,
    salts: Object.fromEntries(Object.entries(water.salts).map(([s, g]) => [s, tenth((g ?? 0) * factor)])),
    volumeLitres: Math.round(water.volumeLitres * factor * 100) / 100,
  };
}
