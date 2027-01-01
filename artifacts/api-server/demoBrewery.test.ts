import { describe, it, expect } from "vitest";
import { validateFlowGraph, relayConflicts } from "./src/lib/flows/graph.js";
import { calcInsights } from "./src/lib/fermentationInsights.js";
import {
  DEMO_FERMENT,
  demoFlows,
  demoGravity,
  demoIspindelHistory,
  demoRecipes,
  demoSessions,
  demoChamberHistory,
  demoInventory,
} from "./src/lib/demoBrewery.js";

const isValidCron = (expr: string) => /^([\d*/,-]+\s+){4}[\d*/,-]+$/.test(expr);
const now = new Date("2027-01-15T12:00:00Z");
const sessions = demoSessions(now);
const pale = sessions.find((s) => s.recipeKey === "paleAle")!;
const pitchedAt = pale.stages.find((s) => s.status === "fermenting")!.at;

describe("demo flows", () => {
  const flows = demoFlows({ relayId: 1, ispindelId: 2 });

  it("are all valid graphs", () => {
    for (const f of flows) {
      const { problems, compiled } = validateFlowGraph(f.graph, { isValidCron });
      expect(problems, f.name).toEqual([]);
      expect(compiled, f.name).not.toBeNull();
    }
  });

  // Disabled flows too: the flows page warns about a relay another flow owns, even on one that's off.
  it("never put the same relay in two flows", () => {
    const owners = new Map<number, { flowId: number; name: string }>();
    flows.forEach((f, i) => {
      const compiled = validateFlowGraph(f.graph, { isValidCron }).compiled!;
      expect(relayConflicts(compiled, owners, i + 1), f.name).toEqual([]);
      for (const relay of compiled.relays) owners.set(relay, { flowId: i + 1, name: f.name });
    });
  });

  it("link only to recipes that exist", () => {
    const keys = new Set(demoRecipes().map((r) => r.key));
    for (const f of flows) for (const k of f.recipeKeys) expect(keys.has(k)).toBe(true);
  });
});

describe("demo brews", () => {
  it("cover every stage", () => {
    expect(sessions.map((s) => s.session.status).sort()).toEqual(["conditioning", "fermenting", "packaged", "packaged", "packaged"]);
  });

  it("each come from a demo recipe", () => {
    const keys = new Set(demoRecipes().map((r) => r.key));
    for (const s of sessions) expect(keys.has(s.recipeKey)).toBe(true);
  });

  it("have stage history in order, ending on their status, all before now", () => {
    for (const s of sessions) {
      const times = s.stages.map((st) => st.at.getTime());
      expect([...times].sort((a, b) => a - b)).toEqual(times);
      expect(s.stages.at(-1)!.status).toBe(s.session.status);
      expect(times.at(-1)!).toBeLessThan(now.getTime());
      expect(s.session.brewDate).toBe(s.stages[0]!.at.toISOString().slice(0, 10));
    }
  });

  it("put three different kegged beers on three taps", () => {
    const tapped = sessions.filter((s) => s.tap);
    expect(tapped.map((s) => s.tap!.position).sort()).toEqual([1, 2, 3]);
    for (const s of tapped) {
      expect(s.session.status).toBe("packaged");
      expect(s.session.packagingMethod).toBe("keg");
    }
  });

  it("rate every packaged beer, with ratedAt set so it counts as rated", () => {
    for (const s of sessions.filter((x) => x.session.status === "packaged")) {
      expect(s.session.ratedAt).toBeInstanceOf(Date);
      expect(s.session.overallScore).toBeGreaterThanOrEqual(1);
      expect(s.session.overallScore).toBeLessThanOrEqual(10);
    }
  });

  it("never turn on auto-advance", () => {
    for (const s of sessions) expect(s.session.autoAdvanceToConditioning).toBe(false);
  });

  it("keep hand readings inside each brew's life", () => {
    for (const s of sessions) for (const r of s.manualReadings) {
      expect(r.readingAt.getTime()).toBeGreaterThanOrEqual(s.stages[0]!.at.getTime());
      expect(r.readingAt.getTime()).toBeLessThan(now.getTime());
    }
  });
});

describe("demo iSpindel", () => {
  const history = demoIspindelHistory(now, pitchedAt);

  it("reports every half hour from pitching to just before now", () => {
    expect(history.length).toBeGreaterThan(250);
    expect(history[0]!.at.getTime()).toBeGreaterThan(pitchedAt.getTime());
    expect(history.at(-1)!.at.getTime()).toBeLessThan(now.getTime());
    expect(now.getTime() - history.at(-1)!.at.getTime()).toBeLessThanOrEqual(30 * 60_000);
  });

  it("falls steadily and never below FG", () => {
    for (let i = 1; i < history.length; i++) expect(history[i]!.gravity).toBeLessThanOrEqual(history[i - 1]!.gravity);
    for (const r of history) expect(r.gravity).toBeGreaterThan(DEMO_FERMENT.fg);
    expect(demoGravity(0)).toBe(DEMO_FERMENT.og);
  });

  it("reads as still fermenting, not finished, so nothing advances or calls it complete", () => {
    const insights = calcInsights(history.map((r) => ({ gravity: r.gravity, receivedAt: r.at })), DEMO_FERMENT.og, now);
    expect(["likely_active", "slowing"]).toContain(insights.fermentationStatus);
  });

  it("stays at brewing temperatures", () => {
    for (const r of history) {
      expect(r.temperatureC).toBeGreaterThan(18);
      expect(r.temperatureC).toBeLessThan(22);
    }
  });

  it("charts the chamber probe over the same days", () => {
    const chamber = demoChamberHistory(now, pitchedAt);
    expect(chamber.length).toBeGreaterThan(100);
    expect(chamber.at(-1)!.at.getTime()).toBeLessThan(now.getTime());
  });
});

describe("demo inventory", () => {
  it("prices every item so batch cost works", () => {
    for (const item of demoInventory(now)) expect(item.suppliers?.[0]?.price).toBeGreaterThan(0);
  });
});
