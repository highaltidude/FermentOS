/**
 * The bookkeeping that lets a batch give back the stock it took: what was
 * drawn from each inventory row, and when an edit to the batch means the
 * deduction has to be redone.
 *
 * Import-free on purpose, like inventoryPlan.ts, so it can be unit tested
 * without a database. inventoryEnforcement.ts does the locking and the writes.
 */

export type Deduction = { inventoryId: number; amount: number };

const round4 = (n: number) => Number(n.toFixed(4));

/** What each planned update takes from its row: the row's amount before, less after. */
export function deductionsFromPlan(
  updates: readonly { id: number; newAmount: number }[],
  inventory: readonly { id: number; amount: number }[],
): Deduction[] {
  const before = new Map(inventory.map((row) => [row.id, row.amount]));
  return updates
    .map((u) => ({ inventoryId: u.id, amount: round4((before.get(u.id) ?? u.newAmount) - u.newAmount) }))
    .filter((d) => d.amount > 0);
}

type SessionState = {
  recipeId: number | null;
  recipeVariant: string | null;
  batchSizeGallons: number;
};

/**
 * Whether an edit to a batch means its stock has to be given back and taken
 * again. Only batches that took stock on record (`deductions` not null) are
 * redone, so a batch from before the ledger was kept is never deducted twice.
 *
 * - Another recipe or version: redone at any stage. It corrects what was brewed.
 * - Another batch size: redone only on brew day. Later edits record what
 *   actually reached the fermenter, not what was taken from the shelf.
 * - Unlinking the recipe keeps the deduction, as it keeps the recipe snapshot.
 */
export function redoesDeduction(args: {
  deductions: readonly Deduction[] | null;
  status: string;
  before: SessionState;
  after: SessionState;
}): boolean {
  const { deductions, status, before, after } = args;
  if (deductions == null || after.recipeId == null) return false;
  if (after.recipeId !== before.recipeId || after.recipeVariant !== before.recipeVariant) return true;
  return status === "brew_day" && after.batchSizeGallons !== before.batchSizeGallons;
}
