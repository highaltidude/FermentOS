import { describe, it, expect } from "vitest";
import { fahrenheitDeltaIn, fahrenheitIn, formatFahrenheit, toFahrenheit } from "./brewMath";

describe("°F readings in the user's unit", () => {
  it("converts to °C and leaves °F alone", () => {
    expect(fahrenheitIn(68, "C")).toBeCloseTo(20);
    expect(fahrenheitIn(68, "F")).toBe(68);
  });

  it("converts a difference without the 32° offset", () => {
    expect(fahrenheitDeltaIn(9, "C")).toBeCloseTo(5);
    expect(fahrenheitDeltaIn(-0.9, "F")).toBe(-0.9);
  });

  it("stores a typed temperature in °F", () => {
    expect(toFahrenheit(20, "C")).toBe(68);
    expect(toFahrenheit(68, "F")).toBe(68);
    expect(fahrenheitIn(toFahrenheit(18.5, "C"), "C")).toBeCloseTo(18.5);
  });

  it("formats to one decimal with the unit, whatever the float noise", () => {
    expect(formatFahrenheit(68, "C")).toBe("20.0°C");
    expect(formatFahrenheit(68.10800000000001, "F")).toBe("68.1°F");
  });
});
