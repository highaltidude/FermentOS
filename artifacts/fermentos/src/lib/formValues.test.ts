import { describe, it, expect } from "vitest";
import { numberOrNull, textOrNull } from "./formValues";

describe("numberOrNull", () => {
  it("sends null for a cleared field", () => {
    expect(numberOrNull("")).toBeNull();
    expect(numberOrNull("   ")).toBeNull();
    expect(numberOrNull(undefined)).toBeNull();
  });

  it("keeps real numbers, zero included", () => {
    expect(numberOrNull("0")).toBe(0);
    expect(numberOrNull("1.052")).toBe(1.052);
  });
});

describe("textOrNull", () => {
  it("sends null for a cleared field", () => {
    expect(textOrNull("")).toBeNull();
    expect(textOrNull(" \n ")).toBeNull();
  });

  it("keeps text as typed", () => {
    expect(textOrNull(" dry hopped ")).toBe(" dry hopped ");
    expect(textOrNull("2026-12-01")).toBe("2026-12-01");
  });
});
