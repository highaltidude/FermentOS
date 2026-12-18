import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { sleepUntilAborted, walkBranches, type StepResult } from "./src/lib/flows/scheduleRun.js";

type Node = { id: string; wait?: number; fail?: boolean; stop?: boolean };

/** A flow graph from nodes by id and each node's children. */
function tree(nodes: Record<string, Node>, edges: Record<string, string[]>) {
  return { root: nodes.trigger, childrenOf: (id: string) => (edges[id] ?? []).map((c) => nodes[c]) };
}

describe("walkBranches", () => {
  beforeEach(() => vi.useFakeTimers());
  afterEach(() => vi.useRealTimers());

  const stepper = (ran: string[]) => async (node: Node, signal: AbortSignal): Promise<StepResult> => {
    if (node.wait) {
      await sleepUntilAborted(node.wait, signal);
      if (signal.aborted) return "stop";
    }
    if (node.fail) throw new Error(`${node.id} failed`);
    ran.push(node.id);
    return node.stop ? "stop" : "continue";
  };

  it("stops a branch waiting in a delay when another branch fails", async () => {
    const ran: string[] = [];
    const { root, childrenOf } = tree(
      {
        trigger: { id: "trigger" },
        delay: { id: "delay", wait: 10 * 60_000 },
        relayA: { id: "relayA" },
        relayB: { id: "relayB", fail: true },
      },
      { trigger: ["delay", "relayB"], delay: ["relayA"] },
    );
    const result = await walkBranches(root, childrenOf, stepper(ran));
    expect(result.error?.message).toBe("relayB failed");
    expect(ran).toEqual(["trigger"]);
    expect(vi.getTimerCount()).toBe(0);
    await vi.advanceTimersByTimeAsync(20 * 60_000);
    expect(ran).toEqual(["trigger"]);
  });

  it("waits for every branch and runs them all when nothing fails", async () => {
    const ran: string[] = [];
    const { root, childrenOf } = tree(
      { trigger: { id: "trigger" }, delay: { id: "delay", wait: 60_000 }, late: { id: "late" }, early: { id: "early" } },
      { trigger: ["delay", "early"], delay: ["late"] },
    );
    let settled = false;
    const walk = walkBranches(root, childrenOf, stepper(ran)).then((r) => {
      settled = true;
      return r;
    });
    await vi.advanceTimersByTimeAsync(30_000);
    expect(settled).toBe(false);
    await vi.advanceTimersByTimeAsync(30_000);
    const result = await walk;
    expect(result.error).toBeNull();
    expect(ran.sort()).toEqual(["delay", "early", "late", "trigger"]);
  });

  it("goes no further down a branch that stops", async () => {
    const ran: string[] = [];
    const { root, childrenOf } = tree(
      { trigger: { id: "trigger" }, window: { id: "window", stop: true }, after: { id: "after" } },
      { trigger: ["window"], window: ["after"] },
    );
    const result = await walkBranches(root, childrenOf, stepper(ran));
    expect(result.error).toBeNull();
    expect(ran).toEqual(["trigger", "window"]);
  });

  it("keeps the first error when two branches fail", async () => {
    const { root, childrenOf } = tree(
      { trigger: { id: "trigger" }, one: { id: "one", fail: true }, two: { id: "two", fail: true } },
      { trigger: ["one", "two"] },
    );
    const result = await walkBranches(root, childrenOf, stepper([]));
    expect(result.error?.message).toBe("one failed");
  });
});

describe("sleepUntilAborted", () => {
  beforeEach(() => vi.useFakeTimers());
  afterEach(() => vi.useRealTimers());

  it("waits the full time when nothing aborts", async () => {
    let woke = false;
    void sleepUntilAborted(1000, new AbortController().signal).then(() => (woke = true));
    await vi.advanceTimersByTimeAsync(999);
    expect(woke).toBe(false);
    await vi.advanceTimersByTimeAsync(1);
    expect(woke).toBe(true);
  });

  it("wakes at once on abort and leaves no timer behind", async () => {
    const controller = new AbortController();
    const sleeping = sleepUntilAborted(60_000, controller.signal);
    expect(vi.getTimerCount()).toBe(1);
    controller.abort();
    await sleeping;
    expect(vi.getTimerCount()).toBe(0);
  });

  it("returns straight away if already aborted", async () => {
    const controller = new AbortController();
    controller.abort();
    await sleepUntilAborted(60_000, controller.signal);
    expect(vi.getTimerCount()).toBe(0);
  });
});
