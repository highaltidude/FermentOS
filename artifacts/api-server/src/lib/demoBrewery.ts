/**
 * The sample brewery the demo stack (docker-compose.demo.yml) starts with:
 * recipes, brews at every stage, an iSpindel mid-ferment, taps, a Shelly
 * relay on the simulator and a few Brew Flows. Every date is worked out from
 * `now`, so the demo always looks current.
 *
 * Pure data, no database: services/demoSeed.ts inserts it and fills in the
 * ids. Import-free apart from types, so it can be unit tested directly.
 */
import type {
  recipesTable,
  recipeIngredientsTable,
  recipeStepsTable,
  brewSessionsTable,
  inventoryTable,
  equipmentTable,
  equipmentProfilesTable,
  FlowGraph,
  RecipeWater,
} from "@workspace/db";

type RecipeRow = Omit<typeof recipesTable.$inferInsert, "id">;
type IngredientRow = Omit<typeof recipeIngredientsTable.$inferInsert, "id" | "recipeId">;
type StepRow = Omit<typeof recipeStepsTable.$inferInsert, "id" | "recipeId">;
type SessionRow = Omit<typeof brewSessionsTable.$inferInsert, "id" | "recipeId" | "recipeSnapshot">;

const DAY_MS = 86_400_000;
const HOUR_MS = 3_600_000;

export const DEMO_BREWERY_NAME = "Demo Brewery";
/** sensor_devices.device_key of the demo iSpindel; the feeder finds it by this. */
export const DEMO_ISPINDEL_KEY = "demo-ispindel";
export const DEMO_ISPINDEL_NAME = "iSpindel (demo)";
/** Seconds between the demo iSpindel's readings, as a real one would report. */
export const DEMO_ISPINDEL_INTERVAL_SEC = 1800;
/** The Shelly simulator, as the demo compose file names it. */
export const DEMO_SHELLY_HOST = "sim:8081";

// ── The fermenting brew's curve ─────────────────────────────────────────────

/** The pale ale's gravities, and how far into its ferment the demo starts. */
export const DEMO_FERMENT = { og: 1.054, fg: 1.012, lagDays: 0.5, rate: 0.35, startDay: 6 } as const;

/**
 * Gravity `days` after pitching: flat through the lag, then falling towards
 * FG ever more slowly. Six days in it is still dropping, so the brew reads as
 * slowing rather than finished.
 */
export function demoGravity(days: number): number {
  const { og, fg, lagDays, rate } = DEMO_FERMENT;
  if (days <= lagDays) return og;
  const g = fg + (og - fg) * Math.exp(-rate * (days - lagDays));
  return Math.round(g * 10000) / 10000;
}

/** Wort temperature in °C: the 66 °F target, a warm spell while the ferment peaks, and a small daily wobble. */
export function demoTempC(days: number): number {
  const peak = 0.8 * Math.exp(-((days - 2) ** 2) / 1.5);
  const wobble = 0.25 * Math.sin(days * 2 * Math.PI);
  return Math.round((18.9 + peak + wobble) * 100) / 100;
}

/** Tilt angle an iSpindel would report for a gravity (roughly linear over brewing gravities). */
export function demoAngle(gravity: number): number {
  return Math.round((25 + (gravity - 1) * 900) * 10) / 10;
}

/** Battery volts, draining slowly from a full charge at pitching. */
export function demoBattery(days: number): number {
  return Math.round((4.15 - days * 0.012) * 1000) / 1000;
}

/** One iSpindel reading `days` after pitching. */
export function demoIspindelReading(days: number) {
  const gravity = demoGravity(days);
  return { gravity, temperatureC: demoTempC(days), angle: demoAngle(gravity), battery: demoBattery(days), rssi: -64 };
}

// ── Recipes ─────────────────────────────────────────────────────────────────

export type DemoRecipeKey = "paleAle" | "stout" | "hazy" | "kolsch" | "dubbel";

export interface DemoRecipe {
  key: DemoRecipeKey;
  recipe: RecipeRow;
  ingredients: IngredientRow[];
  steps: StepRow[];
}

const malt = (name: string, amount: number, use: IngredientRow["use"] = "mash"): IngredientRow => ({ name, type: "malt", amount, unit: "lb", use });
const hop = (name: string, amount: number, use: IngredientRow["use"], timingMinutes: number | null, alphaAcid: number, dryHopDay: number | null = null): IngredientRow => ({
  name, type: "hop", amount, unit: "oz", use, timingMinutes, alphaAcid, dryHopDay,
});
const yeast = (name: string): IngredientRow => ({ name, type: "yeast", amount: 1, unit: "pkg", use: "primary" });
const salt = (name: string, grams: number): IngredientRow => ({ name, type: "water_agent", amount: grams, unit: "g", use: "mash" });

const allGrainSteps = (mashF: number, boilMin: number, pitchF: number): StepRow[] => [
  { position: 1, phase: "mash", body: `Mash in and hold at ${mashF} °F.`, durationMinutes: 60 },
  { position: 2, phase: "mash", body: "Sparge with 168 °F water to reach the pre-boil volume.", durationMinutes: 30 },
  { position: 3, phase: "boil", body: `Boil for ${boilMin} minutes, adding hops on schedule.`, durationMinutes: boilMin },
  { position: 4, phase: "fermentation", body: `Chill to ${pitchF} °F, aerate and pitch the yeast.`, durationMinutes: 30 },
  { position: 5, phase: "packaging", body: "Keg and force carbonate to about 2.5 volumes.", durationMinutes: null },
];

const paleAleWater: RecipeWater = {
  target: { presetId: null, name: "Pale ale", profile: { calcium: 110, magnesium: 18, sodium: 17, sulfate: 250, chloride: 50, bicarbonate: 40 } },
  salts: { gypsum: 7.5, calciumChloride: 2, epsom: 2.5, tableSalt: 0, bakingSoda: 0 },
  volumeLitres: 30,
};

export function demoRecipes(): DemoRecipe[] {
  return [
    {
      key: "paleAle",
      recipe: {
        name: "Cascade Pale Ale", style: "American Pale Ale", batchSizeGallons: 5,
        originalGravity: 1.054, finalGravity: 1.012, abv: 5.5, ibu: 38, colorSrm: 7, efficiencyPercent: 72,
        estimatedBrewTimeMinutes: 300,
        fermentTempMin: 64, fermentTempMax: 68, fermentTempIdeal: 66,
        conditionTempMin: 34, conditionTempMax: 38, conditionTempIdeal: 36,
        daysFermenting: 14, daysConditioning: 7,
        notes: "The house pale: bright, bitter and very drinkable. Dry hop on the first day of conditioning.",
        water: paleAleWater,
      },
      ingredients: [
        malt("2-Row Pale Malt", 9), malt("Munich Malt", 0.5), malt("Crystal 40L", 0.75),
        hop("Cascade", 0.5, "boil", 60, 6.5), hop("Cascade", 1, "boil", 10, 6.5), hop("Centennial", 1, "whirlpool", 20, 10),
        hop("Cascade", 1, "dry_hop", null, 6.5, 0),
        yeast("American ale yeast (dry)"), salt("Gypsum", 7.5),
      ],
      steps: allGrainSteps(152, 60, 64),
    },
    {
      key: "stout",
      recipe: {
        name: "Oatmeal Stout", style: "Oatmeal Stout", batchSizeGallons: 5,
        originalGravity: 1.058, finalGravity: 1.016, abv: 5.5, ibu: 32, colorSrm: 38, efficiencyPercent: 72,
        fermentTempMin: 64, fermentTempMax: 68, fermentTempIdeal: 66,
        conditionTempMin: 34, conditionTempMax: 40, conditionTempIdeal: 38,
        daysFermenting: 14, daysConditioning: 7,
        notes: "Silky from the oats, roasty without being harsh.",
      },
      ingredients: [
        malt("Maris Otter", 8), malt("Flaked Oats", 1), malt("Roasted Barley", 0.75), malt("Chocolate Malt", 0.5), malt("Crystal 80L", 0.5),
        hop("East Kent Goldings", 1.5, "boil", 60, 5), yeast("English ale yeast (dry)"),
      ],
      steps: allGrainSteps(154, 60, 64),
    },
    {
      key: "hazy",
      recipe: {
        name: "Hazy IPA", style: "Hazy IPA", batchSizeGallons: 5,
        originalGravity: 1.064, finalGravity: 1.014, abv: 6.6, ibu: 45, colorSrm: 5, efficiencyPercent: 72,
        fermentTempMin: 64, fermentTempMax: 70, fermentTempIdeal: 67,
        conditionTempMin: 34, conditionTempMax: 38, conditionTempIdeal: 36,
        daysFermenting: 10, daysConditioning: 7,
        notes: "Soft and juicy. Most of the hops go in the whirlpool and the dry hop.",
      },
      ingredients: [
        malt("Pilsner Malt", 9), malt("Flaked Oats", 1.5), malt("White Wheat Malt", 1),
        hop("Citra", 0.5, "boil", 60, 12.5), hop("Citra", 2, "whirlpool", 20, 12.5), hop("Mosaic", 2, "whirlpool", 20, 11.5),
        hop("Citra", 2, "dry_hop", null, 12.5, 0), hop("Mosaic", 1, "dry_hop", null, 11.5, 0),
        yeast("London ale yeast (liquid)"), salt("Calcium chloride", 6),
      ],
      steps: allGrainSteps(152, 60, 66),
    },
    {
      key: "kolsch",
      recipe: {
        name: "Kölsch", style: "Kölsch", batchSizeGallons: 5,
        originalGravity: 1.046, finalGravity: 1.009, abv: 4.9, ibu: 24, colorSrm: 3.5, efficiencyPercent: 72,
        fermentTempMin: 58, fermentTempMax: 62, fermentTempIdeal: 60,
        conditionTempMin: 33, conditionTempMax: 38, conditionTempIdeal: 34,
        daysFermenting: 14, daysConditioning: 28,
        notes: "Fermented cool and lagered for a month: crisp, clean and delicate.",
      },
      ingredients: [
        malt("Pilsner Malt", 8), malt("Vienna Malt", 0.5),
        hop("Hallertau", 1.5, "boil", 60, 4.5), hop("Tettnang", 0.5, "boil", 10, 4.5), yeast("Kölsch yeast (liquid)"),
      ],
      steps: allGrainSteps(149, 90, 58),
    },
    {
      key: "dubbel",
      recipe: {
        name: "Abbey Dubbel", style: "Belgian Dubbel", batchSizeGallons: 5,
        originalGravity: 1.066, finalGravity: 1.012, abv: 7.1, ibu: 20, colorSrm: 17, efficiencyPercent: 72,
        fermentTempMin: 64, fermentTempMax: 72, fermentTempIdeal: 66,
        conditionTempMin: 36, conditionTempMax: 45, conditionTempIdeal: 40,
        daysFermenting: 14, daysConditioning: 14,
        notes: "Dark fruit and caramel from the candi syrup; let it rise into the low 70s to finish.",
      },
      ingredients: [
        malt("Pilsner Malt", 9), malt("Special B", 0.5), malt("Aromatic Malt", 0.5),
        { name: "Dark candi syrup", type: "adjunct", amount: 1, unit: "lb", use: "boil", timingMinutes: 15 },
        hop("Styrian Goldings", 1, "boil", 60, 5), yeast("Belgian abbey yeast (liquid)"),
      ],
      steps: allGrainSteps(150, 90, 64),
    },
  ];
}

// ── Brew sessions ───────────────────────────────────────────────────────────

export interface DemoSession {
  recipeKey: DemoRecipeKey;
  session: SessionRow;
  /** Stage changes, oldest first: the status log and "days in stage" come from these. */
  stages: { status: "brew_day" | "fermenting" | "conditioning" | "packaged"; at: Date }[];
  /** Tap position, for the kegged beers on tap. */
  tap?: { position: number; tappedAt: string };
  /** Hand-entered readings, for brews the iSpindel wasn't on. */
  manualReadings: { readingAt: Date; gravity: number | null; temperatureFahrenheit: number | null; notes: string | null }[];
}

/** A date column's value (YYYY-MM-DD). */
export const dateOnly = (d: Date): string => d.toISOString().slice(0, 10);

/** `days` before now, at a given hour of that day (UTC). */
function daysAgo(now: Date, days: number, hour = 10): Date {
  const d = new Date(now.getTime() - days * DAY_MS);
  d.setUTCHours(hour, 0, 0, 0);
  return d;
}

/** Daily hand readings from `from` to `to`, gravity easing from og to fg over `fermentDays`. */
function manualCurve(from: Date, to: Date, og: number, fg: number, fermentDays: number, tempF: number) {
  const out: DemoSession["manualReadings"] = [];
  for (let t = from.getTime(), i = 0; t <= to.getTime(); t += 2 * DAY_MS, i += 2) {
    const frac = Math.min(1, i / fermentDays);
    const gravity = Math.round((og - (og - fg) * (1 - (1 - frac) ** 2)) * 1000) / 1000;
    out.push({ readingAt: new Date(t), gravity, temperatureFahrenheit: tempF, notes: i === 0 ? "Original gravity" : null });
  }
  return out;
}

export function demoSessions(now: Date): DemoSession[] {
  const paleBrew = new Date(now.getTime() - DEMO_FERMENT.startDay * DAY_MS - 5 * HOUR_MS);
  const palePitch = new Date(paleBrew.getTime() + 5 * HOUR_MS);

  const kolschBrew = daysAgo(now, 18, 9);
  const kolschCond = daysAgo(now, 4, 9);

  const stoutBrew = daysAgo(now, 45, 9);
  const hazyBrew = daysAgo(now, 33, 9);
  const dubbelBrew = daysAgo(now, 70, 9);

  const rated = (daysBack: number) => daysAgo(now, daysBack, 19);

  return [
    {
      recipeKey: "paleAle",
      session: {
        recipeName: "Cascade Pale Ale", status: "fermenting", brewDate: dateOnly(paleBrew), batchSizeGallons: 5,
        originalGravityActual: DEMO_FERMENT.og, autoAdvanceToConditioning: false, boilMinutes: 60,
        notes: "Hit the mash temperature spot on. The iSpindel went in straight after pitching.",
      },
      stages: [{ status: "brew_day", at: paleBrew }, { status: "fermenting", at: palePitch }],
      manualReadings: [],
    },
    {
      recipeKey: "kolsch",
      session: {
        recipeName: "Kölsch", status: "conditioning", brewDate: dateOnly(kolschBrew), batchSizeGallons: 5,
        originalGravityActual: 1.047, finalGravityActual: 1.009, abvActual: 5.0, autoAdvanceToConditioning: false, boilMinutes: 90,
        notes: "Lagering in the keezer for a month.",
      },
      stages: [
        { status: "brew_day", at: kolschBrew },
        { status: "fermenting", at: new Date(kolschBrew.getTime() + 6 * HOUR_MS) },
        { status: "conditioning", at: kolschCond },
      ],
      manualReadings: manualCurve(new Date(kolschBrew.getTime() + 6 * HOUR_MS), kolschCond, 1.047, 1.009, 10, 60),
    },
    {
      recipeKey: "hazy",
      session: {
        recipeName: "Hazy IPA", status: "packaged", brewDate: dateOnly(hazyBrew), batchSizeGallons: 5,
        packagedDate: dateOnly(daysAgo(now, 14)), packagingMethod: "keg",
        originalGravityActual: 1.065, finalGravityActual: 1.013, abvActual: 6.8, autoAdvanceToConditioning: false, boilMinutes: 60,
        appearanceAromaScore: 5, flavorBalanceScore: 4, mouthfeelScore: 4, overallScore: 9, brewAgain: "with_tweaks", ratedAt: rated(10),
        tastingNotes: "Huge tropical aroma and a soft, pillowy body. A touch more bitterness next time.",
      },
      stages: [
        { status: "brew_day", at: hazyBrew },
        { status: "fermenting", at: new Date(hazyBrew.getTime() + 5 * HOUR_MS) },
        { status: "conditioning", at: daysAgo(now, 21) },
        { status: "packaged", at: daysAgo(now, 14) },
      ],
      tap: { position: 1, tappedAt: dateOnly(daysAgo(now, 13)) },
      manualReadings: manualCurve(new Date(hazyBrew.getTime() + 5 * HOUR_MS), daysAgo(now, 21), 1.065, 1.013, 8, 67),
    },
    {
      recipeKey: "stout",
      session: {
        recipeName: "Oatmeal Stout", status: "packaged", brewDate: dateOnly(stoutBrew), batchSizeGallons: 5,
        packagedDate: dateOnly(daysAgo(now, 24)), packagingMethod: "keg",
        originalGravityActual: 1.058, finalGravityActual: 1.015, abvActual: 5.6, autoAdvanceToConditioning: false, boilMinutes: 60,
        appearanceAromaScore: 4, flavorBalanceScore: 4, mouthfeelScore: 5, overallScore: 8, brewAgain: "as_is", ratedAt: rated(20),
        tastingNotes: "Coffee and dark chocolate, with a creamy head that lasts. Keeping this one exactly as it is.",
      },
      stages: [
        { status: "brew_day", at: stoutBrew },
        { status: "fermenting", at: new Date(stoutBrew.getTime() + 5 * HOUR_MS) },
        { status: "conditioning", at: daysAgo(now, 31) },
        { status: "packaged", at: daysAgo(now, 24) },
      ],
      tap: { position: 2, tappedAt: dateOnly(daysAgo(now, 22)) },
      manualReadings: manualCurve(new Date(stoutBrew.getTime() + 5 * HOUR_MS), daysAgo(now, 31), 1.058, 1.015, 10, 66),
    },
    {
      recipeKey: "dubbel",
      session: {
        recipeName: "Abbey Dubbel", status: "packaged", brewDate: dateOnly(dubbelBrew), batchSizeGallons: 5,
        packagedDate: dateOnly(daysAgo(now, 38)), packagingMethod: "keg",
        originalGravityActual: 1.066, finalGravityActual: 1.011, abvActual: 7.2, autoAdvanceToConditioning: false, boilMinutes: 90,
        appearanceAromaScore: 4, flavorBalanceScore: 4, mouthfeelScore: 4, overallScore: 7, offFlavors: ["solvent"], brewAgain: "with_tweaks", ratedAt: rated(34),
        tastingNotes: "Raisin and caramel, nicely dry. A little hot: start the ferment cooler next time.",
      },
      stages: [
        { status: "brew_day", at: dubbelBrew },
        { status: "fermenting", at: new Date(dubbelBrew.getTime() + 6 * HOUR_MS) },
        { status: "conditioning", at: daysAgo(now, 52) },
        { status: "packaged", at: daysAgo(now, 38) },
      ],
      tap: { position: 3, tappedAt: dateOnly(daysAgo(now, 35)) },
      manualReadings: manualCurve(new Date(dubbelBrew.getTime() + 6 * HOUR_MS), daysAgo(now, 52), 1.066, 1.011, 12, 68),
    },
  ];
}

/**
 * The fermenting brew's iSpindel readings, every half hour from pitching to
 * just before `now`, with the time each arrived.
 */
export function demoIspindelHistory(now: Date, pitchedAt: Date) {
  const out: (ReturnType<typeof demoIspindelReading> & { at: Date })[] = [];
  const step = DEMO_ISPINDEL_INTERVAL_SEC * 1000;
  for (let t = pitchedAt.getTime() + step; t < now.getTime(); t += step) {
    out.push({ ...demoIspindelReading((t - pitchedAt.getTime()) / DAY_MS), at: new Date(t) });
  }
  return out;
}

/** The fermentation chamber's air, as the Shelly's probe logged it: hourly, around the simulator's 20 °C. */
export function demoChamberHistory(now: Date, since: Date): { at: Date; tempC: number }[] {
  const out: { at: Date; tempC: number }[] = [];
  for (let t = since.getTime() + HOUR_MS; t < now.getTime(); t += HOUR_MS) {
    const days = (t - since.getTime()) / DAY_MS;
    out.push({ at: new Date(t), tempC: Math.round((19.8 + 0.3 * Math.sin(days * 2 * Math.PI + 1)) * 100) / 100 });
  }
  return out;
}

// ── Inventory and equipment ─────────────────────────────────────────────────

const shop = (price: number) => [{ name: "Local homebrew shop", price, url: null, preferred: true }];

export function demoInventory(now: Date): Omit<typeof inventoryTable.$inferInsert, "id">[] {
  const bought = dateOnly(daysAgo(now, 20));
  const inMonths = (m: number) => dateOnly(new Date(now.getTime() + m * 30 * DAY_MS));
  return [
    { name: "2-Row Pale Malt", type: "malt", maltType: "all_grain", amount: 22, unit: "lb", purchasedDate: bought, suppliers: shop(1.6) },
    { name: "Pilsner Malt", type: "malt", maltType: "all_grain", amount: 15, unit: "lb", purchasedDate: bought, suppliers: shop(1.75) },
    { name: "Maris Otter", type: "malt", maltType: "all_grain", amount: 10, unit: "lb", purchasedDate: bought, suppliers: shop(2.1) },
    { name: "Munich Malt", type: "malt", maltType: "all_grain", amount: 3, unit: "lb", purchasedDate: bought, suppliers: shop(1.9) },
    { name: "Crystal 40L", type: "malt", maltType: "all_grain", amount: 2, unit: "lb", purchasedDate: bought, suppliers: shop(2.2) },
    { name: "Flaked Oats", type: "malt", maltType: "all_grain", amount: 3, unit: "lb", purchasedDate: bought, suppliers: shop(1.8) },
    { name: "Cascade", type: "hop", alphaAcid: 6.5, amount: 6, unit: "oz", purchasedDate: bought, expiryDate: inMonths(10), suppliers: shop(2.5) },
    { name: "Centennial", type: "hop", alphaAcid: 10, amount: 3, unit: "oz", purchasedDate: bought, expiryDate: inMonths(10), suppliers: shop(2.75) },
    { name: "Citra", type: "hop", alphaAcid: 12.5, amount: 4, unit: "oz", purchasedDate: bought, expiryDate: inMonths(8), suppliers: shop(3.5) },
    { name: "East Kent Goldings", type: "hop", alphaAcid: 5, amount: 2, unit: "oz", purchasedDate: bought, expiryDate: inMonths(9), suppliers: shop(2.6) },
    // Close to expiry, so the inventory page has a warning to show.
    { name: "American ale yeast (dry)", type: "yeast", amount: 2, unit: "pkg", purchasedDate: bought, expiryDate: dateOnly(new Date(now.getTime() + 12 * DAY_MS)), suppliers: shop(4.5) },
    { name: "Gypsum", type: "water_agent", amount: 200, unit: "g", purchasedDate: bought, suppliers: shop(0.02) },
    { name: "Calcium chloride", type: "water_agent", amount: 150, unit: "g", purchasedDate: bought, suppliers: shop(0.03) },
  ];
}

export function demoEquipmentProfile(): Omit<typeof equipmentProfilesTable.$inferInsert, "id"> {
  return {
    name: "10-gallon kettle, 5-gallon batches", batchSizeGallons: 5, efficiencyPercent: 72,
    boilOffGallonsPerHour: 1, trubLossGallons: 0.5, boilTimeMinutes: 60, isDefault: true,
  };
}

export function demoEquipment(now: Date): Omit<typeof equipmentTable.$inferInsert, "id">[] {
  const bought = (days: number) => dateOnly(daysAgo(now, days));
  return [
    { name: "Brew kettle", category: "Kettle", model: "10 gal stainless", purchasedDate: bought(700), purchasePrice: "189.00", condition: "good" },
    { name: "Fermenter", category: "Fermenter", model: "7 gal conical", purchasedDate: bought(500), purchasePrice: "129.00", condition: "good" },
    { name: "Fermentation chamber", category: "Temperature control", model: "Chest freezer with a Shelly relay", purchasedDate: bought(400), purchasePrice: "250.00", condition: "good" },
    { name: "Kegerator", category: "Kegging", model: "3-tap keezer", purchasedDate: bought(300), purchasePrice: "420.00", condition: "new" },
    { name: "iSpindel", category: "Sensors", model: "DIY build", purchasedDate: bought(120), purchasePrice: "35.00", condition: "new" },
  ];
}

// ── Brew Flows ──────────────────────────────────────────────────────────────

const node = (id: string, type: string, x: number, y: number, config: Record<string, unknown>) => ({ id, type, position: { x, y }, data: { config } });
const edge = (source: string, target: string) => ({ id: `${source}-${target}`, source, target });

export interface DemoFlow {
  name: string;
  description: string;
  enabled: boolean;
  graph: FlowGraph;
  /** Recipes the flow is linked to. */
  recipeKeys: DemoRecipeKey[];
}

/**
 * The demo's flows, given the ids of the seeded relay and iSpindel:
 * temperature control on the pale ale (the same shape a brew page's
 * temperature control card builds), a high-temperature alert, and a weekly
 * reminder left off as an example of a schedule.
 */
export function demoFlows(ids: { relayId: number; ispindelId: number }): DemoFlow[] {
  const cool = (from: "fermentIdeal" | "conditionIdeal") => ({
    outputDeviceId: ids.relayId, mode: "cool", setpointFrom: from, setpointC: 20, hysteresisC: 0.5, minOnSec: 60, minOffSec: 300,
  });
  return [
    {
      name: "Temp control: Cascade Pale Ale",
      description: "Holds the pale ale at its recipe's ideal temperature for each stage, cooling with the fermentation chamber.",
      enabled: true,
      recipeKeys: ["paleAle"],
      graph: {
        version: 1,
        nodes: [
          node("trigger", "trigger.temperature", 0, 0, { source: { kind: "shelly", outputDeviceId: ids.relayId } }),
          node("fermenting", "condition.brewStatus", -260, 150, { statuses: ["fermenting"] }),
          node("ferment-cool", "control.thermostat", -260, 300, cool("fermentIdeal")),
          node("conditioning", "condition.brewStatus", 260, 150, { statuses: ["conditioning"] }),
          node("condition-cool", "control.thermostat", 260, 300, cool("conditionIdeal")),
        ],
        edges: [edge("trigger", "fermenting"), edge("fermenting", "ferment-cool"), edge("trigger", "conditioning"), edge("conditioning", "condition-cool")],
      },
    },
    {
      name: "Alert if the pale ale goes above 22 °C",
      description: "Sends a notification if the iSpindel reads above 22 °C.",
      enabled: true,
      recipeKeys: [],
      graph: {
        version: 1,
        nodes: [
          node("trigger", "trigger.temperature", 0, 0, { source: { kind: "sensor", sensorDeviceId: ids.ispindelId } }),
          node("compare", "condition.compare", 0, 150, { op: "gt", valueC: 22, value2C: null, rearmC: 0.5 }),
          node("notify", "action.notify", 0, 300, { message: "{flow}: it's at {temp}", repeatMinutes: null }),
        ],
        edges: [edge("trigger", "compare"), edge("compare", "notify")],
      },
    },
    {
      // No relay: the demo's only relay belongs to the temperature control above.
      name: "Sunday reminder: check the CO2",
      description: "A scheduled flow: a notification every Sunday morning. Turned off until you want it.",
      enabled: false,
      recipeKeys: [],
      graph: {
        version: 1,
        nodes: [
          node("trigger", "trigger.schedule", 0, 0, { cron: "0 9 * * 0" }),
          node("notify", "action.notify", 0, 150, { message: "Check the CO2 tank and the keg lines", repeatMinutes: null }),
        ],
        edges: [edge("trigger", "notify")],
      },
    },
  ];
}
