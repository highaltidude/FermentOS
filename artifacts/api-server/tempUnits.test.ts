import { describe, it, expect } from "vitest";
import { normaliseTemperature } from "./src/lib/tempUnits.js";

describe("normaliseTemperature", () => {
  it("keeps Celsius and Fahrenheit in any case", () => {
    expect(normaliseTemperature(20, "C")).toEqual({ temperature: 20, unit: "C" });
    expect(normaliseTemperature(68, "f")).toEqual({ temperature: 68, unit: "F" });
  });

  it("treats a missing unit as Celsius", () => {
    expect(normaliseTemperature(20, null)).toEqual({ temperature: 20, unit: "C" });
  });

  it("converts Kelvin to Celsius", () => {
    const t = normaliseTemperature(293.15, "K");
    expect(t.unit).toBe("C");
    expect(t.temperature).toBeCloseTo(20, 5);
    expect(normaliseTemperature(293.15, "k").unit).toBe("C");
  });

  it("drops the temperature for an unknown unit", () => {
    expect(normaliseTemperature(42, "X")).toEqual({ temperature: null, unit: "C", unknownUnit: "X" });
  });

  it("passes a missing temperature through", () => {
    expect(normaliseTemperature(null, "K")).toEqual({ temperature: null, unit: "C" });
  });
});
