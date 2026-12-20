import { describe, it, expect } from "vitest";
import { flowSignature } from "./src/lib/flows/signature.js";

const graph = { nodes: [{ id: "t", type: "trigger.schedule", config: { cron: "0 * * * *" } }], edges: [] };

describe("flowSignature", () => {
  it("is the same for the same name, graph and recipes, in any order", () => {
    expect(flowSignature({ name: "A", graph }, [2, 1])).toBe(flowSignature({ name: "A", graph: structuredClone(graph) }, [1, 2]));
  });

  it("changes when the name, graph or recipe links change", () => {
    const base = flowSignature({ name: "A", graph }, [1]);
    expect(flowSignature({ name: "B", graph }, [1])).not.toBe(base);
    expect(flowSignature({ name: "A", graph: { ...graph, edges: [{ from: "t", to: "x" }] } }, [1])).not.toBe(base);
    expect(flowSignature({ name: "A", graph }, [])).not.toBe(base);
  });
});
