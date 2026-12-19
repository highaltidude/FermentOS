import { deleteConfigValue, getConfigValue, setConfigValue } from "./appConfig";
import { logger } from "../lib/logger";
import { applyTimezone, effectiveTimezone, isValidTimezone, SERVER_DEFAULT_TIMEZONE } from "../lib/timezone";

export { isValidTimezone };

const KEY = "timezone";

export async function getTimezone(): Promise<string | null> {
  return getConfigValue(KEY);
}

export async function setTimezone(tz: string | null): Promise<void> {
  if (tz) await setConfigValue(KEY, tz);
  else await deleteConfigValue(KEY);
  applyTimezone(tz);
}

/** The settings response: the chosen zone, the one in use, the fallback, and the time there now. */
export async function timezoneStatus() {
  const now = new Date();
  return {
    timezone: await getTimezone(),
    effective: effectiveTimezone(),
    serverDefault: SERVER_DEFAULT_TIMEZONE,
    serverTime: `${String(now.getHours()).padStart(2, "0")}:${String(now.getMinutes()).padStart(2, "0")}`,
  };
}

/** Boot: apply the saved timezone before anything schedules by the clock. */
export async function initTimezone(): Promise<void> {
  const tz = await getTimezone();
  if (tz && !isValidTimezone(tz)) {
    logger.warn({ tz }, "Saved timezone isn't known to this server; using the server's own");
    return;
  }
  applyTimezone(tz);
  logger.info({ timezone: effectiveTimezone() }, "Timezone");
}
