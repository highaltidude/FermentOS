/**
 * What defines a running flow: its name (used in alerts), graph and recipe
 * links. A reload keeps a flow's runtime entry while this is unchanged, so
 * editing one flow doesn't cancel another flow's schedule run that is
 * sleeping in a delay (#278).
 */
export function flowSignature(flow: { name: string; graph: unknown }, recipeIds: number[]): string {
  return JSON.stringify({ name: flow.name, graph: flow.graph, recipes: [...recipeIds].sort((a, b) => a - b) });
}
