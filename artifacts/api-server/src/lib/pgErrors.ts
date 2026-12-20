/**
 * True when a query failed on a unique constraint or index (Postgres 23505).
 * Drizzle may wrap the driver's error, so its cause is checked too.
 */
export function isUniqueViolation(err: unknown): boolean {
  for (let e: unknown = err, depth = 0; e && depth < 3; depth++) {
    if ((e as { code?: unknown }).code === "23505") return true;
    e = (e as { cause?: unknown }).cause;
  }
  return false;
}
