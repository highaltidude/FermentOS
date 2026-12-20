import { describe, expect, it } from "vitest";
import { QueryClient } from "@tanstack/react-query";
import {
  getGetActiveBrewsQueryKey,
  getGetDashboardSummaryQueryKey,
  getGetRecipeQueryKey,
  getListBrewSessionsQueryKey,
  getListFlowsQueryKey,
  getListInventoryQueryKey,
  getListRecipesQueryKey,
} from "@workspace/api-client-react";
import { invalidateBrewSessionLists, invalidateRecipeLists } from "./queryInvalidation";

function seeded(keys: readonly (readonly unknown[])[]) {
  const qc = new QueryClient();
  for (const key of keys) qc.setQueryData(key, []);
  return qc;
}
const stale = (qc: QueryClient, key: readonly unknown[]) => qc.getQueryState(key)?.isInvalidated ?? false;

describe("invalidateBrewSessionLists", () => {
  it("marks every brew list, the dashboard and ingredients stale", () => {
    const keys = [
      getListBrewSessionsQueryKey(),
      getListBrewSessionsQueryKey({ status: "brew_day" }),
      getGetDashboardSummaryQueryKey(),
      getGetActiveBrewsQueryKey(),
      getListInventoryQueryKey(),
    ];
    const qc = seeded([...keys, getListRecipesQueryKey()]);
    invalidateBrewSessionLists(qc);
    for (const key of keys) expect(stale(qc, key)).toBe(true);
    expect(stale(qc, getListRecipesQueryKey())).toBe(false);
  });
});

describe("invalidateRecipeLists", () => {
  it("marks the recipe list and dashboard stale, but not flows unless asked", () => {
    const qc = seeded([getListRecipesQueryKey(), getGetDashboardSummaryQueryKey(), getListFlowsQueryKey(), getGetRecipeQueryKey(1)]);
    invalidateRecipeLists(qc);
    expect(stale(qc, getListRecipesQueryKey())).toBe(true);
    expect(stale(qc, getGetDashboardSummaryQueryKey())).toBe(true);
    expect(stale(qc, getListFlowsQueryKey())).toBe(false);
    expect(stale(qc, getGetRecipeQueryKey(1))).toBe(false);
  });

  it("marks flows stale after a delete", () => {
    const qc = seeded([getListFlowsQueryKey()]);
    invalidateRecipeLists(qc, { flows: true });
    expect(stale(qc, getListFlowsQueryKey())).toBe(true);
  });
});
