export type RelayClaimant = { id: number; name: string; relays: number[] };
export type RelayRefusal = { relayId: number; ownerId: number; ownerName: string };

/**
 * Give each relay to one flow. Flows are taken in the order given (the
 * caller puts flows already running first, then the most recently enabled
 * last), and a flow that wants a relay an earlier one has is refused whole.
 * The API checks this on enable, but two enables at the same moment can both
 * pass that check; this is the last word (#278).
 */
export function assignRelays(flows: RelayClaimant[]): { kept: Set<number>; refused: Map<number, RelayRefusal> } {
  const owner = new Map<number, RelayClaimant>();
  const kept = new Set<number>();
  const refused = new Map<number, RelayRefusal>();
  for (const flow of flows) {
    const taken = flow.relays.find((r) => owner.has(r));
    if (taken !== undefined) {
      const other = owner.get(taken)!;
      refused.set(flow.id, { relayId: taken, ownerId: other.id, ownerName: other.name });
      continue;
    }
    for (const r of flow.relays) owner.set(r, flow);
    kept.add(flow.id);
  }
  return { kept, refused };
}
