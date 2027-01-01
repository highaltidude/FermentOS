import { pgTable, serial, text, real, integer, boolean, timestamp, date, jsonb, index } from "drizzle-orm/pg-core";
import { recipesTable, recipeVariantEnum, type RecipeWater, type ingredientTypeEnum, type ingredientUseEnum, type stepPhaseEnum } from "./recipes";

/**
 * The recipe as a batch was brewed: a frozen copy kept for the record, so
 * later edits to the recipe don't rewrite history. Running batches still read
 * the live recipe; only version history reads this. No row ids, since
 * ingredient and step rows can be deleted and re-created.
 */
export interface RecipeSnapshot {
  capturedAt: string;
  variant: (typeof recipeVariantEnum)[number] | null;
  recipe: {
    name: string;
    style: string;
    batchSizeGallons: number;
    originalGravity: number | null;
    finalGravity: number | null;
    abv: number | null;
    ibu: number | null;
    colorSrm: number | null;
    efficiencyPercent: number | null;
    fermentTempMin: number | null;
    fermentTempMax: number | null;
    fermentTempIdeal: number | null;
    conditionTempMin: number | null;
    conditionTempMax: number | null;
    conditionTempIdeal: number | null;
    notes: string | null;
    /** Absent on batches recorded before recipes kept their water. */
    water?: RecipeWater | null;
  };
  /** Only the ingredients of the version that was brewed. */
  ingredients: {
    name: string;
    type: (typeof ingredientTypeEnum)[number];
    amount: number;
    unit: string;
    use: (typeof ingredientUseEnum)[number] | null;
    timingMinutes: number | null;
    dryHopDay: number | null;
    /** Absent on batches recorded before hops kept their alpha acid. */
    alphaAcid?: number | null;
    notes: string | null;
  }[];
  steps: {
    position: number;
    phase: (typeof stepPhaseEnum)[number] | null;
    body: string;
    durationMinutes: number | null;
  }[];
}

// Lifecycle stages: brew_day → fermenting → conditioning → packaged.
// On startup the api-server runs migrateLegacyStatuses() which converts any
// rows from older schemas (planned, scheduled, brewing, complete) into the
// new values.
export const brewStatusEnum = ["brew_day", "fermenting", "conditioning", "packaged"] as const;

// Every stage before packaged. packaged is terminal — the beer is in the keg,
// so it no longer counts as an active brew or warrants alerts.
export const ACTIVE_BREW_STATUSES: readonly (typeof brewStatusEnum)[number][] = ["brew_day", "fermenting", "conditioning"];

// How a finished batch was packaged. Null until the batch is packaged — and
// still null for batches packaged before this was tracked.
export const packagingMethodEnum = ["keg", "bottle"] as const;

// Tasting scorecard. Filled in once a batch is packaged: three 1-5 sensory
// sub-scores plus a 1-10 overall, with off-flavours and brew-again intent
// recorded alongside but deliberately not scored.
export const brewAgainEnum = ["as_is", "with_tweaks", "no"] as const;

// "None" is the empty array rather than a tag of its own.
export const offFlavorEnum = [
  "diacetyl",
  "acetaldehyde",
  "dms",
  "phenolic",
  "oxidized",
  "astringent",
  "sour",
  "solvent",
  "sulfur",
  "light_struck",
] as const;

/** One inventory row a batch drew down, and by how much. */
export interface InventoryDeduction {
  inventoryId: number;
  amount: number;
}

export const brewSessionsTable = pgTable("brew_sessions", {
  id: serial("id").primaryKey(),
  recipeId: integer("recipe_id").references(() => recipesTable.id, { onDelete: "set null" }),
  recipeName: text("recipe_name").notNull(),
  // Which version of a multi-version recipe this batch was brewed as. A
  // record, not a constraint: null for single-version recipes.
  recipeVariant: text("recipe_variant", { enum: recipeVariantEnum }),
  status: text("status", { enum: brewStatusEnum }).notNull().default("brew_day"),
  brewDate: date("brew_date").notNull(),
  plannedDate: date("planned_date"),
  packagedDate: date("packaged_date"),
  packagingMethod: text("packaging_method", { enum: packagingMethodEnum }),
  batchSizeGallons: real("batch_size_gallons").notNull(),
  originalGravityActual: real("original_gravity_actual"),
  finalGravityActual: real("final_gravity_actual"),
  abvActual: real("abv_actual"),
  appearanceAromaScore: integer("appearance_aroma_score"),
  flavorBalanceScore: integer("flavor_balance_score"),
  mouthfeelScore: integer("mouthfeel_score"),
  overallScore: integer("overall_score"),
  offFlavors: text("off_flavors", { enum: offFlavorEnum }).array(),
  brewAgain: text("brew_again", { enum: brewAgainEnum }),
  // Set whenever the scorecard is saved. This — not overallScore — is what
  // distinguishes "never rated" from a partially filled card.
  ratedAt: timestamp("rated_at", { withTimezone: true }),
  notes: text("notes"),
  fermentTempMin: real("ferment_temp_min"),
  fermentTempMax: real("ferment_temp_max"),
  fermentTempIdeal: real("ferment_temp_ideal"),
  conditionTempMin: real("condition_temp_min"),
  conditionTempMax: real("condition_temp_max"),
  conditionTempIdeal: real("condition_temp_ideal"),
  autoAdvanceToConditioning: boolean("auto_advance_to_conditioning"),
  // The fermenter sensor whose temperature the brew goes by (chart, telemetry,
  // temperature alerts) when several are on it. Null: every fermenter sensor.
  // Not a foreign key: a sensor that has gone, or left the brew's fermenter
  // readings, simply falls back to every sensor (see lib/tempSource.ts).
  tempSensorId: integer("temp_sensor_id"),
  tastingNotes: text("tasting_notes"),
  photoPath: text("photo_path"),
  // Boil timer. Stored as timestamps rather than a remaining count so every
  // device, and the server-side addition alerts, derive the same countdown:
  // remaining = boilMinutes - (now|pausedAt - startedAt - pausedMs).
  // All null until a boil is started.
  boilMinutes: integer("boil_minutes"),
  boilStartedAt: timestamp("boil_started_at", { withTimezone: true }),
  boilPausedAt: timestamp("boil_paused_at", { withTimezone: true }),
  boilPausedMs: integer("boil_paused_ms"),
  boilEndedAt: timestamp("boil_ended_at", { withTimezone: true }),
  // recipe_ingredients ids ticked off during the boil. Not a foreign key: the
  // recipe can be edited after brew day and the checklist is only a record.
  boilDoneAdditionIds: integer("boil_done_addition_ids").array(),
  // recipe_ingredients ids of dry hops marked as added. Not a foreign key, for
  // the same reason as above. Marking one clears its dry hop alert.
  dryHopAddedIds: integer("dry_hop_added_ids").array(),
  // The recipe as brewed. Taken when the session is created and again when it
  // leaves brew_day; null for sessions from before version history.
  recipeSnapshot: jsonb("recipe_snapshot").$type<RecipeSnapshot>(),
  // What this batch took from inventory when ingredient enforcement was on,
  // so it can be given back if the batch is deleted on brew day or re-taken
  // when its recipe, version or brew-day batch size changes. Not foreign
  // keys: a stock row deleted since is just skipped on the way back. Null
  // when nothing was taken on record (enforcement off, no recipe, or a batch
  // from before this was kept); [] when enforcement was on but nothing matched.
  inventoryDeductions: jsonb("inventory_deductions").$type<InventoryDeduction[]>(),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
});

export type BrewSession = typeof brewSessionsTable.$inferSelect;

export const fermentationReadingSourceEnum = ["manual", "ispindel", "shelly"] as const;

export const fermentationReadingsTable = pgTable("fermentation_readings", {
  id: serial("id").primaryKey(),
  brewSessionId: integer("brew_session_id").notNull().references(() => brewSessionsTable.id, { onDelete: "cascade" }),
  readingAt: timestamp("reading_at", { withTimezone: true }).notNull(),
  temperatureFahrenheit: real("temperature_fahrenheit"),
  gravity: real("gravity"),
  ph: real("ph"),
  notes: text("notes"),
  source: text("source", { enum: fermentationReadingSourceEnum }).notNull().default("manual"),
  /**
   * The sensor a mirrored reading came from (null for manual readings and
   * rows from before this column). Not a foreign key: sensors.ts already
   * imports this file, and a dangling id after a sensor is deleted is harmless.
   */
  sensorDeviceId: integer("sensor_device_id"),
}, (t) => [index("fermentation_readings_session_reading_idx").on(t.brewSessionId, t.readingAt)]);

export type FermentationReading = typeof fermentationReadingsTable.$inferSelect;

export const brewSessionStatusLogTable = pgTable("brew_session_status_log", {
  id: serial("id").primaryKey(),
  brewSessionId: integer("brew_session_id").notNull().references(() => brewSessionsTable.id, { onDelete: "cascade" }),
  status: text("status", { enum: brewStatusEnum }).notNull(),
  changedAt: timestamp("changed_at", { withTimezone: true }).notNull().defaultNow(),
  notes: text("notes"),
});

export type BrewSessionStatusLog = typeof brewSessionStatusLogTable.$inferSelect;
