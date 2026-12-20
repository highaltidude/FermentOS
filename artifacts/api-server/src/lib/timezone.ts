/**
 * The server process's own TZ, captured before any setting is applied. The
 * Docker image has none, so it is UTC there; a bare-metal Pi has its system
 * zone.
 */
const ORIGINAL_TZ = process.env.TZ;
export const SERVER_DEFAULT_TIMEZONE = Intl.DateTimeFormat().resolvedOptions().timeZone;

/** Whether this is a timezone name the server can use. */
export function isValidTimezone(tz: string): boolean {
  if (tz === "UTC") return true;
  try {
    return Intl.supportedValuesOf("timeZone").includes(tz) || new Intl.DateTimeFormat("en-US", { timeZone: tz }).resolvedOptions().timeZone === tz;
  } catch {
    return false;
  }
}

/**
 * Make the whole process run in a timezone, or the server's own when null.
 * Node applies a change to TZ to every Date from then on, so time windows in
 * flows and log timestamps follow it straight away (#278). node-cron fixes a
 * task's zone when it's made, so the clock-based tasks name effectiveTimezone()
 * and are re-made after a change.
 */
export function applyTimezone(tz: string | null): void {
  if (tz) process.env.TZ = tz;
  else if (ORIGINAL_TZ === undefined) delete process.env.TZ;
  else process.env.TZ = ORIGINAL_TZ;
}

export function effectiveTimezone(): string {
  return Intl.DateTimeFormat().resolvedOptions().timeZone;
}
