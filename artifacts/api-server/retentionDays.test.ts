import { describe, it, expect } from "vitest";
import {
  DEFAULT_UNASSIGNED_RETENTION_DAYS,
  VALID_UNASSIGNED_RETENTION_DAYS,
  parseRetentionDays,
} from "./src/services/retentionDays";

describe("parseRetentionDays", () => {
  it("falls back to the default when unset", () => {
    expect(parseRetentionDays(null, DEFAULT_UNASSIGNED_RETENTION_DAYS)).toBe(30);
    expect(parseRetentionDays("", DEFAULT_UNASSIGNED_RETENTION_DAYS)).toBe(30);
    expect(parseRetentionDays(null, null)).toBeNull();
  });

  it("treats a stored 0 as keep forever, overriding the default", () => {
    expect(parseRetentionDays("0", DEFAULT_UNASSIGNED_RETENTION_DAYS)).toBeNull();
  });

  it("returns the stored window", () => {
    expect(parseRetentionDays("7", DEFAULT_UNASSIGNED_RETENTION_DAYS)).toBe(7);
    expect(parseRetentionDays("365", null)).toBe(365);
  });

  it("keeps forever on garbage or negative values rather than deleting", () => {
    expect(parseRetentionDays("abc", DEFAULT_UNASSIGNED_RETENTION_DAYS)).toBeNull();
    expect(parseRetentionDays("-5", DEFAULT_UNASSIGNED_RETENTION_DAYS)).toBeNull();
  });

  it("offers the default as one of the choices", () => {
    expect(VALID_UNASSIGNED_RETENTION_DAYS.has(DEFAULT_UNASSIGNED_RETENTION_DAYS)).toBe(true);
  });
});
