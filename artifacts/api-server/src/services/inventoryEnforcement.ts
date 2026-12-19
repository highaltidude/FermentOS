import { eq, inArray, sql } from "drizzle-orm";
import {
  db,
  inventoryTable,
  recipeIngredientsTable,
  recipesTable,
} from "@workspace/db";
import { getConfigValue, setConfigValue } from "./appConfig";
import { planInventoryConsumption, type InventoryShortage } from "../lib/inventoryPlan";
import { ingredientsForVariant, type RecipeVariant } from "../lib/recipeVariants";
import { scaleFactor, scaleIngredients } from "../lib/recipeScale";
import { deductionsFromPlan, type Deduction } from "../lib/inventoryLedger";
import { logger } from "../lib/logger";

export type { InventoryShortage };

const FLAG_KEY = "inventory_enforcement_required";

/** Thrown inside a transaction to roll it back when stock is short. */
export class ShortageAbort extends Error {
  constructor(public shortages: InventoryShortage[]) { super("inventory shortage"); }
}

// Drizzle transaction type — derived from the db instance.
type Tx = Parameters<Parameters<typeof db.transaction>[0]>[0];

export async function isInventoryEnforcementEnabled(): Promise<boolean> {
  return (await getConfigValue(FLAG_KEY)) === "true";
}

export async function setInventoryEnforcementEnabled(value: boolean): Promise<void> {
  await setConfigValue(FLAG_KEY, value ? "true" : "false");
}

/**
 * Verify and deduct a recipe's ingredients from inventory inside an existing
 * transaction. Caller must hold the transaction open and only commit if
 * the rest of their work (e.g. inserting the brew session) also succeeds.
 *
 * Inventory rows are locked with SELECT ... FOR UPDATE so concurrent brew
 * sessions can't both pass the check and double-deduct.
 *
 * For a recipe with several versions, pass the one being brewed so only its
 * ingredients are counted. The matching rules live in planInventoryConsumption.
 *
 * Amounts are scaled to the batch being brewed: a 10 gal brew of a 5 gal
 * recipe takes twice the stock. Pass null to use the recipe's own amounts.
 *
 * Returns what was taken from each row, for the session to keep so the stock
 * can be given back later (restoreDeductionsTx).
 */
export async function consumeRecipeIngredientsTx(
  tx: Tx,
  recipeId: number,
  variant: RecipeVariant | null,
  batchSizeGallons: number | null,
): Promise<
  | { ok: true; consumed: number; deductions: Deduction[] }
  | { ok: false; shortages: InventoryShortage[] }
> {
  const [recipe] = await tx
    .select({ batchSizeGallons: recipesTable.batchSizeGallons })
    .from(recipesTable)
    .where(eq(recipesTable.id, recipeId));
  const ingredients = scaleIngredients(
    ingredientsForVariant(
      await tx
        .select()
        .from(recipeIngredientsTable)
        .where(eq(recipeIngredientsTable.recipeId, recipeId)),
      variant,
    ),
    scaleFactor(recipe?.batchSizeGallons, batchSizeGallons),
  );

  if (ingredients.length === 0) return { ok: true, consumed: 0, deductions: [] };

  // Lock candidate inventory rows for the duration of the transaction.
  // We narrow by type+name (lowercased) so we don't lock the entire table.
  const ingNames = Array.from(new Set(ingredients.map((i) => i.name.trim().toLowerCase())));
  const ingTypes = Array.from(new Set(ingredients.map((i) => i.type)));

  const inventory = await tx
    .select()
    .from(inventoryTable)
    .where(
      sql`${inventoryTable.type} IN ${ingTypes} AND lower(trim(${inventoryTable.name})) IN ${ingNames}`,
    )
    .for("update");

  const { shortages, updates } = planInventoryConsumption(ingredients, inventory);

  if (shortages.length > 0) return { ok: false, shortages };

  for (const u of updates) {
    await tx
      .update(inventoryTable)
      .set({ amount: u.newAmount, updatedAt: new Date() })
      .where(eq(inventoryTable.id, u.id));
  }

  return { ok: true, consumed: updates.length, deductions: deductionsFromPlan(updates, inventory) };
}

/**
 * Give a batch's deducted stock back, inside the caller's transaction. Rows
 * deleted since are skipped: there is nothing left to put the stock back in.
 */
export async function restoreDeductionsTx(tx: Tx, deductions: readonly Deduction[]): Promise<number> {
  if (deductions.length === 0) return 0;
  const ids = Array.from(new Set(deductions.map((d) => d.inventoryId)));
  const rows = await tx
    .select({ id: inventoryTable.id })
    .from(inventoryTable)
    .where(inArray(inventoryTable.id, ids))
    .for("update");
  const present = new Set(rows.map((r) => r.id));

  let restored = 0;
  for (const d of deductions) {
    if (!present.has(d.inventoryId)) continue;
    await tx
      .update(inventoryTable)
      .set({ amount: sql`round((${inventoryTable.amount} + ${d.amount})::numeric, 4)`, updatedAt: new Date() })
      .where(eq(inventoryTable.id, d.inventoryId));
    restored++;
  }
  if (restored < deductions.length) {
    logger.warn({ skipped: deductions.length - restored }, "Some deducted stock was not returned: its inventory rows are gone");
  }
  return restored;
}
