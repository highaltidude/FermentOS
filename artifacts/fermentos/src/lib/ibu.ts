/**
 * Bitterness (IBU) from hop additions.
 *
 * Tinseth is the default, with Rager as an option. A whirlpool or hop stand is
 * counted as boil utilisation for the stand's minutes, reduced for how far
 * below boiling it is. Dry hops, mash hops and the like add aroma, not IBU.
 * Both formulas give the IBU of the wort going into the fermenter: volume is
 * the batch size and gravity is the wort's during the boil (OG is close enough).
 */

import { convertAmount, matchingInventory } from "./batchCost";
import { LITRES_PER_GALLON } from "./waterChemistry";

export type IbuFormula = "tinseth" | "rager";

export const IBU_FORMULAS: { value: IbuFormula; label: string }[] = [
  { value: "tinseth", label: "Tinseth" },
  { value: "rager", label: "Rager" },
];

/** What a recipe's whirlpool hops are taken to stand at: recipes don't store a temperature. */
export const DEFAULT_WHIRLPOOL_C = 80;
/** A whirlpool addition with no minutes set is taken to stand this long. */
export const DEFAULT_WHIRLPOOL_MINUTES = 20;
/** Used when a recipe has no OG. */
export const DEFAULT_GRAVITY = 1.05;

export interface HopAddition {
  grams: number;
  /** Alpha acid as a percentage: 12 means 12%. */
  alphaAcid: number;
  use: string | null | undefined;
  /** Minutes left in the boil, or the stand's length for a whirlpool. */
  minutes: number | null | undefined;
  /** Whirlpool only; DEFAULT_WHIRLPOOL_C when not given. */
  tempC?: number | null;
}

export interface IbuContext {
  litres: number;
  gravity: number;
  formula: IbuFormula;
}

/** Only these uses isomerise alpha acids; everything else adds no IBU. */
export const bittersWith = (use: string | null | undefined): boolean => use === "boil" || use === "whirlpool";

/**
 * How much slower alpha acids isomerise below boiling, relative to 100 °C: an
 * Arrhenius fit (the one mIBU-style whirlpool estimates use), about 0.23 at
 * 80 °C. Never more than 1.
 */
export function whirlpoolFactor(tempC: number): number {
  if (!Number.isFinite(tempC)) return 0;
  return Math.min(1, Math.max(0, 2.39e11 * Math.exp(-9773 / (tempC + 273.15))));
}

/** Tinseth's utilisation for `minutes` in wort of `gravity`. */
export function tinsethUtilization(minutes: number, gravity: number): number {
  if (!(minutes > 0)) return 0;
  const bigness = 1.65 * Math.pow(0.000125, gravity - 1);
  return (bigness * (1 - Math.exp(-0.04 * minutes))) / 4.15;
}

/** Rager's utilisation for `minutes` (gravity is adjusted separately). */
export function ragerUtilization(minutes: number): number {
  if (!(minutes > 0)) return 0;
  return (18.11 + 13.86 * Math.tanh((minutes - 31.32) / 18.27)) / 100;
}

/** The IBU one addition gives. 0 for uses that don't bitter, and for a flameout addition at 0 minutes. */
export function additionIbu(a: HopAddition, ctx: IbuContext): number {
  if (!bittersWith(a.use)) return 0;
  if (!(a.grams > 0) || !(a.alphaAcid > 0) || !(ctx.litres > 0) || !(ctx.gravity > 0)) return 0;
  const whirlpool = a.use === "whirlpool";
  const minutes = a.minutes ?? (whirlpool ? DEFAULT_WHIRLPOOL_MINUTES : 0);
  // Alpha acid dissolved, in mg per litre of finished wort.
  const alphaMgPerL = (a.alphaAcid / 100) * a.grams * 1000 / ctx.litres;
  let ibu: number;
  if (ctx.formula === "rager") {
    const adjustment = Math.max(0, (ctx.gravity - 1.05) / 0.2);
    ibu = (alphaMgPerL * ragerUtilization(minutes)) / (1 + adjustment);
  } else {
    ibu = alphaMgPerL * tinsethUtilization(minutes, ctx.gravity);
  }
  return whirlpool ? ibu * whirlpoolFactor(a.tempC ?? DEFAULT_WHIRLPOOL_C) : ibu;
}

/**
 * The grams of an addition that give `targetIbu`, or null when that addition
 * can't add bitterness (a dry hop, 0 minutes, no alpha acid). IBU is linear in
 * the amount, so it's the IBU of one gram scaled up.
 */
export function amountForIbu(targetIbu: number, a: Omit<HopAddition, "grams">, ctx: IbuContext): number | null {
  const perGram = additionIbu({ ...a, grams: 1 }, ctx);
  if (!(perGram > 0) || !(targetIbu >= 0)) return null;
  return targetIbu / perGram;
}

// ── A recipe's IBU ───────────────────────────────────────────────────────────

export interface IbuIngredient {
  name: string;
  type: string;
  amount: number;
  unit: string;
  use?: string | null;
  timingMinutes?: number | null;
  alphaAcid?: number | null;
}

export interface IbuInventoryItem {
  name: string;
  type: string;
  alphaAcid?: number | null;
  purchasedDate?: string | null;
}

export interface IbuLine {
  name: string;
  use: string | null;
  minutes: number | null;
  grams: number | null;
  alphaAcid: number | null;
  /** Where the alpha acid came from: the recipe's hop, or a lot on the Ingredients page. */
  alphaSource: "recipe" | "inventory" | null;
  /** Null when it can't be worked out: no alpha acid, or an amount that isn't a weight. */
  ibu: number | null;
  problem: "no_alpha" | "not_a_weight" | null;
}

export interface RecipeIbu {
  /** Sum of the lines that could be worked out; only the recipe's IBU when `complete`. */
  total: number;
  /** Every bittering hop has an alpha acid and a weight. */
  complete: boolean;
  lines: IbuLine[];
  /** Names of bittering hops with no alpha acid anywhere. */
  missingAlpha: string[];
  /** Names of bittering hops whose amount isn't a weight. */
  notAWeight: string[];
  /** The recipe has no OG, so DEFAULT_GRAVITY was used. */
  assumedGravity: boolean;
  /** A whirlpool hop is counted at DEFAULT_WHIRLPOOL_C. */
  hasWhirlpool: boolean;
}

/**
 * The alpha acid for a recipe hop with none of its own: the freshest lot of
 * the same hop on the Ingredients page that has one.
 */
export function inventoryAlphaAcid(ing: { name: string; type: string }, inventory: readonly IbuInventoryItem[]): number | null {
  const lots = matchingInventory(ing, inventory)
    .filter((inv) => inv.alphaAcid != null && inv.alphaAcid > 0)
    .sort((a, b) => (b.purchasedDate ?? "").localeCompare(a.purchasedDate ?? ""));
  return lots[0]?.alphaAcid ?? null;
}

/** The alpha acid a hop is counted at, and where it came from. */
export function hopAlphaAcid(
  ing: IbuIngredient,
  inventory: readonly IbuInventoryItem[],
): { alphaAcid: number | null; source: IbuLine["alphaSource"] } {
  if (ing.alphaAcid != null && ing.alphaAcid > 0) return { alphaAcid: ing.alphaAcid, source: "recipe" };
  const fromInventory = inventoryAlphaAcid(ing, inventory);
  return fromInventory != null ? { alphaAcid: fromInventory, source: "inventory" } : { alphaAcid: null, source: null };
}

/**
 * A recipe's IBU from its hops, already narrowed to one version. Whirlpool
 * hops are counted at DEFAULT_WHIRLPOOL_C. Dry hops and other non-bittering
 * uses are left out of the lines, since they add nothing.
 */
export function recipeIbu(
  ingredients: readonly IbuIngredient[],
  inventory: readonly IbuInventoryItem[],
  recipe: { batchSizeGallons: number; originalGravity?: number | null },
  formula: IbuFormula = "tinseth",
): RecipeIbu {
  const assumedGravity = !(recipe.originalGravity != null && recipe.originalGravity > 1);
  const ctx: IbuContext = {
    litres: recipe.batchSizeGallons * LITRES_PER_GALLON,
    gravity: assumedGravity ? DEFAULT_GRAVITY : recipe.originalGravity!,
    formula,
  };
  const lines: IbuLine[] = [];
  for (const ing of ingredients) {
    if (ing.type !== "hop" || !bittersWith(ing.use)) continue;
    const { alphaAcid, source } = hopAlphaAcid(ing, inventory);
    const grams = convertAmount(ing.amount, ing.unit, "g");
    const base = { name: ing.name, use: ing.use ?? null, minutes: ing.timingMinutes ?? null, grams, alphaAcid, alphaSource: source };
    if (grams == null) lines.push({ ...base, ibu: null, problem: "not_a_weight" });
    else if (alphaAcid == null) lines.push({ ...base, ibu: null, problem: "no_alpha" });
    else lines.push({ ...base, ibu: additionIbu({ grams, alphaAcid, use: ing.use, minutes: ing.timingMinutes }, ctx), problem: null });
  }
  const missingAlpha = lines.filter((l) => l.problem === "no_alpha").map((l) => l.name);
  const notAWeight = lines.filter((l) => l.problem === "not_a_weight").map((l) => l.name);
  return {
    total: lines.reduce((sum, l) => sum + (l.ibu ?? 0), 0),
    complete: missingAlpha.length === 0 && notAWeight.length === 0,
    lines,
    missingAlpha,
    notAWeight,
    assumedGravity,
    hasWhirlpool: lines.some((l) => l.use === "whirlpool"),
  };
}
