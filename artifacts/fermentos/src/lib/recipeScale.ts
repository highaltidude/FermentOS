/**
 * Scaling a recipe's amounts to a different batch size. Mirrors
 * artifacts/api-server/src/lib/recipeScale.ts, which does the same on the
 * server for inventory, alerts and scaled copies — keep the two in step.
 * Water has its own scaleWater in recipeWater.ts.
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
