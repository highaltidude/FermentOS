import { describe, it, expect } from "vitest";
import { alphaAcidField, alphaAcidLabel } from "./ingredients";

describe("alphaAcidField", () => {
  it("saves a hop's alpha acid as a number", () => {
    expect(alphaAcidField("hop", "5.5")).toBe(5.5);
    expect(alphaAcidField("hop", " 12 ")).toBe(12);
  });

  it("saves nothing for a blank or impossible value", () => {
    expect(alphaAcidField("hop", "")).toBeNull();
    expect(alphaAcidField("hop", "0")).toBeNull();
    expect(alphaAcidField("hop", "-3")).toBeNull();
    expect(alphaAcidField("hop", "120")).toBeNull();
    expect(alphaAcidField("hop", "abc")).toBeNull();
  });

  it("clears it when the ingredient is no longer a hop", () => {
    expect(alphaAcidField("malt", "5.5")).toBeNull();
  });
});

describe("alphaAcidLabel", () => {
  it("labels hops that have one", () => {
    expect(alphaAcidLabel({ type: "hop", alphaAcid: 12 })).toBe("12% AA");
    expect(alphaAcidLabel({ type: "hop", alphaAcid: null })).toBeNull();
    expect(alphaAcidLabel({ type: "malt", alphaAcid: 12 })).toBeNull();
  });
});
