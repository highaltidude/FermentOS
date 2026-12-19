/** Default window for sensor readings that belong to no brew session. */
export const DEFAULT_UNASSIGNED_RETENTION_DAYS = 30;

/** Choices offered for the packaged-batch reading window (0 = keep forever). */
export const VALID_RETENTION_DAYS: ReadonlySet<number> = new Set([0, 90, 180, 365, 730]);
/** Choices offered for the unassigned sensor reading window (0 = keep forever). */
export const VALID_UNASSIGNED_RETENTION_DAYS: ReadonlySet<number> = new Set([0, 7, 14, 30, 90]);

/**
 * Parse a stored retention setting. Unset falls back to `defaultDays`; "0", or
 * anything non-positive or unparseable, means keep forever and returns null.
 */
export function parseRetentionDays(value: string | null | undefined, defaultDays: number | null): number | null {
  if (value == null || value === "") return defaultDays;
  const days = parseInt(value, 10);
  if (!Number.isFinite(days) || days <= 0) return null;
  return days;
}
