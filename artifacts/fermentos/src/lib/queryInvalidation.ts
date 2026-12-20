import type { QueryClient } from "@tanstack/react-query";
import {
  getGetActiveBrewsQueryKey,
  getGetDashboardSummaryQueryKey,
  getListBrewSessionsQueryKey,
  getListFlowsQueryKey,
  getListInventoryQueryKey,
  getListRecipesQueryKey,
} from "@workspace/api-client-react";

// After a batch is started, edited or deleted. The list key is a prefix, so
// filtered lists (the Dashboard's brew-day one) go stale too. Ingredients is
// included because brew day deducts stock and deleting that batch returns it.
export function invalidateBrewSessionLists(qc: QueryClient) {
  qc.invalidateQueries({ queryKey: getListBrewSessionsQueryKey() });
  qc.invalidateQueries({ queryKey: getGetDashboardSummaryQueryKey() });
  qc.invalidateQueries({ queryKey: getGetActiveBrewsQueryKey() });
  qc.invalidateQueries({ queryKey: getListInventoryQueryKey() });
}

// After a recipe is created, edited or deleted. Deleting one can disable the
// flows that used it.
export function invalidateRecipeLists(qc: QueryClient, { flows = false }: { flows?: boolean } = {}) {
  qc.invalidateQueries({ queryKey: getListRecipesQueryKey() });
  qc.invalidateQueries({ queryKey: getGetDashboardSummaryQueryKey() });
  if (flows) qc.invalidateQueries({ queryKey: getListFlowsQueryKey() });
}
