import { pgTable, serial, text, real, integer, timestamp, jsonb, type AnyPgColumn } from "drizzle-orm/pg-core";
import { equipmentProfilesTable } from "./equipment";

// The versions a kit recipe can be brewed as. Same values as inventory's
// maltTypeEnum, declared here because inventory.ts already imports this file.
export const recipeVariantEnum = ["lme", "dme", "all_grain"] as const;

/** Water ions, in ppm. */
export type RecipeWaterIons = {
  calcium: number; magnesium: number; sodium: number; sulfate: number; chloride: number; bicarbonate: number;
};

/**
 * A recipe's water: the profile it aims for and the salts that get there,
 * as worked out in the water calculator. The target keeps its own ions, so a
 * preset changing later doesn't change a saved recipe; presetId and name are
 * for display.
 */
export type RecipeWater = {
  target: { presetId: string | null; name: string; profile: RecipeWaterIons };
  /** Grams, for volumeLitres of water. */
  salts: { gypsum: number; calciumChloride: number; epsom: number; tableSalt: number; bakingSoda: number };
  /** The total water (mash and sparge) the salts are for. */
  volumeLitres: number;
};

export const recipesTable = pgTable("recipes", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  style: text("style").notNull(),
  // Null for an ordinary single-version recipe. Set only by import.
  variants: text("variants", { enum: recipeVariantEnum }).array(),
  // The recipe this one was forked from. Null for an original. Deleting a
  // parent re-points its forks at the grandparent (see routes/recipes.ts).
  parentRecipeId: integer("parent_recipe_id").references((): AnyPgColumn => recipesTable.id, { onDelete: "set null" }),
  batchSizeGallons: real("batch_size_gallons").notNull(),
  originalGravity: real("original_gravity"),
  finalGravity: real("final_gravity"),
  abv: real("abv"),
  ibu: real("ibu"),
  colorSrm: real("color_srm"),
  estimatedBrewTimeMinutes: integer("estimated_brew_time_minutes"),
  efficiencyPercent: real("efficiency_percent"),
  // The brewhouse this recipe is built for; its losses give the recipe's
  // pre- and post-boil volumes. Null when none is picked.
  equipmentProfileId: integer("equipment_profile_id").references(() => equipmentProfilesTable.id, { onDelete: "set null" }),
  caloriesPerServing: integer("calories_per_serving"),
  notes: text("notes"),
  fermentTempMin: real("ferment_temp_min"),
  fermentTempMax: real("ferment_temp_max"),
  fermentTempIdeal: real("ferment_temp_ideal"),
  conditionTempMin: real("condition_temp_min"),
  conditionTempMax: real("condition_temp_max"),
  conditionTempIdeal: real("condition_temp_ideal"),
  daysPlanned: integer("days_planned"),
  daysBrewing: integer("days_brewing"),
  daysFermenting: integer("days_fermenting"),
  daysConditioning: integer("days_conditioning"),
  daysPackaged: integer("days_packaged"),
  // Null until the brewer saves water for the recipe.
  water: jsonb("water").$type<RecipeWater>(),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
});

export type Recipe = typeof recipesTable.$inferSelect;

export const ingredientTypeEnum = ["malt", "hop", "yeast", "adjunct", "water_agent", "other"] as const;
export const ingredientUseEnum = ["mash", "steep", "boil", "dry_hop", "whirlpool", "primary", "secondary", "packaging", "other"] as const;

export const recipeIngredientsTable = pgTable("recipe_ingredients", {
  id: serial("id").primaryKey(),
  recipeId: integer("recipe_id").notNull().references(() => recipesTable.id, { onDelete: "cascade" }),
  name: text("name").notNull(),
  type: text("type", { enum: ingredientTypeEnum }).notNull(),
  amount: real("amount").notNull(),
  unit: text("unit").notNull(),
  use: text("use", { enum: ingredientUseEnum }),
  timingMinutes: integer("timing_minutes"),
  // Dry hops only: days after the batch enters conditioning (0 = that day).
  // Drives the repeating "time to dry hop" alert.
  dryHopDay: integer("dry_hop_day"),
  // Hops only: alpha acid, as a percentage (12 = 12%). Null = not known, in
  // which case IBU falls back to an inventory lot of the same hop.
  alphaAcid: real("alpha_acid"),
  notes: text("notes"),
  // Which of the recipe's versions this ingredient belongs to. Null = all.
  variants: text("variants", { enum: recipeVariantEnum }).array(),
});

export type RecipeIngredient = typeof recipeIngredientsTable.$inferSelect;

export const stepPhaseEnum = ["mash", "boil", "fermentation", "conditioning", "packaging", "other"] as const;

export const recipeStepsTable = pgTable("recipe_steps", {
  id: serial("id").primaryKey(),
  recipeId: integer("recipe_id").notNull().references(() => recipesTable.id, { onDelete: "cascade" }),
  position: integer("position").notNull(),
  phase: text("phase", { enum: stepPhaseEnum }),
  body: text("body").notNull(),
  durationMinutes: integer("duration_minutes"),
});

export type RecipeStep = typeof recipeStepsTable.$inferSelect;
