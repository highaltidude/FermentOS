/**
 * Walking a schedule flow's branches. Import-free so it can be tested with
 * fake timers; services/flowEngine.ts supplies what each step does.
 *
 * Branches run side by side. The first step to fail stops every branch: a
 * branch waiting in a delay wakes at once and goes no further, so nothing
 * switches a relay after the run has been reported as failed.
 */

/** What a step tells the walk: carry on to the steps under it, or end this branch here. */
export type StepResult = "continue" | "stop";

/** Wait `ms`, or less if `signal` aborts first. Never rejects. */
export function sleepUntilAborted(ms: number, signal: AbortSignal): Promise<void> {
  if (signal.aborted) return Promise.resolve();
  return new Promise((resolve) => {
    const done = () => {
      clearTimeout(timer);
      signal.removeEventListener("abort", done);
      resolve();
    };
    const timer = setTimeout(done, ms);
    signal.addEventListener("abort", done, { once: true });
  });
}

/**
 * Run `step` on `root`, then on its children side by side, and so on down.
 * Resolves once every branch has stopped, with the first error if a step threw.
 */
export async function walkBranches<N extends { id: string }>(
  root: N,
  childrenOf: (id: string) => readonly N[],
  step: (node: N, signal: AbortSignal) => Promise<StepResult>,
): Promise<{ error: Error | null }> {
  const controller = new AbortController();
  let error: Error | null = null;

  const visit = async (node: N): Promise<void> => {
    if (controller.signal.aborted) return;
    let result: StepResult;
    try {
      result = await step(node, controller.signal);
    } catch (err) {
      if (!error) error = err instanceof Error ? err : new Error(String(err));
      controller.abort();
      return;
    }
    if (result === "stop" || controller.signal.aborted) return;
    await Promise.all(childrenOf(node.id).map(visit));
  };

  await visit(root);
  return { error };
}
