import { describe, expect, it } from "vitest";
import { srmToHex, srmIsPale, UNKNOWN_SRM_HEX } from "./srmColor";

describe("srmToHex", () => {
  it("maps the ends of the scale", () => {
    expect(srmToHex(1)).toBe("#FFE699");
    expect(srmToHex(40)).toBe("#36080A");
  });

  it("rounds to the nearest step and clamps out-of-range values", () => {
    expect(srmToHex(5.6)).toBe(srmToHex(6));
    expect(srmToHex(0)).toBe(srmToHex(1));
    expect(srmToHex(-3)).toBe(srmToHex(1));
    expect(srmToHex(75)).toBe(srmToHex(40));
  });

  it("falls back to amber when the colour is unknown", () => {
    expect(srmToHex(null)).toBe(UNKNOWN_SRM_HEX);
    expect(srmToHex(undefined)).toBe(UNKNOWN_SRM_HEX);
    expect(srmToHex(Number.NaN)).toBe(UNKNOWN_SRM_HEX);
  });
});

describe("srmIsPale", () => {
  it("is true only for known pale colours", () => {
    expect(srmIsPale(3)).toBe(true);
    expect(srmIsPale(20)).toBe(false);
    expect(srmIsPale(null)).toBe(false);
  });
});
