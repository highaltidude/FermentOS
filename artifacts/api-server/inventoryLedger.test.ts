import { describe, it, expect } from "vitest";
import { deductionsFromPlan, redoesDeduction } from "./src/lib/inventoryLedger.js";

describe("deductionsFromPlan", () => {
  it("records what each row gave up", () => {
    expect(
      deductionsFromPlan(
        [{ id: 1, newAmount: 3 }, { id: 2, newAmount: 0 }],
        [{ id: 1, amount: 5 }, { id: 2, amount: 0.3 }, { id: 3, amount: 9 }],
      ),
    ).toEqual([{ inventoryId: 1, amount: 2 }, { inventoryId: 2, amount: 0.3 }]);
  });

  it("leaves out rows that gave nothing", () => {
    expect(deductionsFromPlan([{ id: 1, newAmount: 5 }], [{ id: 1, amount: 5 }])).toEqual([]);
  });
});

describe("redoesDeduction", () => {
  const before = { recipeId: 1, recipeVariant: null, batchSizeGallons: 5 };
  const ledger = [{ inventoryId: 1, amount: 2 }];

  it("redoes a change of recipe or version at any stage", () => {
    expect(redoesDeduction({ deductions: ledger, status: "fermenting", before, after: { ...before, recipeId: 2 } })).toBe(true);
    expect(redoesDeduction({
      deductions: [],
      status: "packaged",
      before: { ...before, recipeVariant: "lme" },
      after: { ...before, recipeVariant: "all_grain" },
    })).toBe(true);
  });

  it("redoes a batch size change only on brew day", () => {
    const after = { ...before, batchSizeGallons: 10 };
    expect(redoesDeduction({ deductions: ledger, status: "brew_day", before, after })).toBe(true);
    expect(redoesDeduction({ deductions: ledger, status: "fermenting", before, after })).toBe(false);
  });

  it("never touches a batch with no ledger, or one being unlinked", () => {
    expect(redoesDeduction({ deductions: null, status: "brew_day", before, after: { ...before, recipeId: 2 } })).toBe(false);
    expect(redoesDeduction({ deductions: ledger, status: "brew_day", before, after: { ...before, recipeId: null } })).toBe(false);
  });

  it("leaves an unchanged batch alone", () => {
    expect(redoesDeduction({ deductions: ledger, status: "brew_day", before, after: { ...before } })).toBe(false);
  });
});
