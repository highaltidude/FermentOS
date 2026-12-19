import cron from "node-cron";
import { eq, lt, and, isNull, inArray, notInArray, sql } from "drizzle-orm";
import {
  db,
  sensorReadingsTable,
  fermentationReadingsTable,
  brewSessionsTable,
  systemHealthSamplesTable,
  flowRunsTable,
} from "@workspace/db";
import { logger } from "../lib/logger.js";
import { getConfigValue, setConfigValue } from "./appConfig.js";
import { DEFAULT_UNASSIGNED_RETENTION_DAYS, parseRetentionDays } from "./retentionDays.js";
import { pruneExpiredSessions } from "./userSessions.js";
import { pruneErrorLog } from "./errorLog.js";
import { effectiveTimezone } from "../lib/timezone.js";

// Fixed retention window for system health history samples, independent of
// the user-configurable reading retention settings below.
const SYSTEM_HEALTH_RETENTION_DAYS = 14;
// Brew Flow run log, likewise fixed.
const FLOW_RUN_RETENTION_DAYS = 14;

// Readings from packaged batches. Off until the user turns it on.
const CONFIG_KEY = "reading_retention_days";
// Sensor readings tied to no brew session: a probe left plugged in between
// batches, or an iSpindel logging before it was assigned. Kept for a short
// window for troubleshooting, then dropped. On by default.
const UNASSIGNED_CONFIG_KEY = "unassigned_reading_retention_days";

export async function getRetentionDays(): Promise<number | null> {
  return parseRetentionDays(await getConfigValue(CONFIG_KEY), null);
}

export async function setRetentionDays(days: number | null): Promise<void> {
  await setConfigValue(CONFIG_KEY, days == null || days <= 0 ? "0" : String(days));
}

export async function getUnassignedRetentionDays(): Promise<number | null> {
  return parseRetentionDays(await getConfigValue(UNASSIGNED_CONFIG_KEY), DEFAULT_UNASSIGNED_RETENTION_DAYS);
}

export async function setUnassignedRetentionDays(days: number | null): Promise<void> {
  await setConfigValue(UNASSIGNED_CONFIG_KEY, days == null || days <= 0 ? "0" : String(days));
}

// Each device's newest reading is never deleted, so a sensor that has been
// offline longer than the window still shows its last value.
function newestReadingPerDevice() {
  return db
    .select({ id: sql<number>`max(${sensorReadingsTable.id})` })
    .from(sensorReadingsTable)
    .groupBy(sensorReadingsTable.deviceId);
}

async function runRetentionCleanup(): Promise<{
  deletedFermentation: number;
  deletedSensor: number;
  deletedUnassigned: number;
}> {
  const [days, unassignedDays] = await Promise.all([getRetentionDays(), getUnassignedRetentionDays()]);
  let deletedFermentation = 0;
  let deletedSensor = 0;
  let deletedUnassigned = 0;

  if (days) {
    const cutoff = new Date(Date.now() - days * 86_400_000);

    const packagedSessions = await db
      .select({ id: brewSessionsTable.id })
      .from(brewSessionsTable)
      .where(eq(brewSessionsTable.status, "packaged"));
    const packagedIds = packagedSessions.map((r) => r.id);

    if (packagedIds.length > 0) {
      const fermentResult = await db
        .delete(fermentationReadingsTable)
        .where(
          and(
            lt(fermentationReadingsTable.readingAt, cutoff),
            inArray(fermentationReadingsTable.brewSessionId, packagedIds),
          ),
        )
        .returning({ id: fermentationReadingsTable.id });
      deletedFermentation = fermentResult.length;

      const sensorResult = await db
        .delete(sensorReadingsTable)
        .where(
          and(
            lt(sensorReadingsTable.receivedAt, cutoff),
            inArray(sensorReadingsTable.brewSessionId, packagedIds),
            notInArray(sensorReadingsTable.id, newestReadingPerDevice()),
          ),
        )
        .returning({ id: sensorReadingsTable.id });
      deletedSensor = sensorResult.length;
    }
  }

  if (unassignedDays) {
    const cutoff = new Date(Date.now() - unassignedDays * 86_400_000);
    const result = await db
      .delete(sensorReadingsTable)
      .where(
        and(
          lt(sensorReadingsTable.receivedAt, cutoff),
          isNull(sensorReadingsTable.brewSessionId),
          notInArray(sensorReadingsTable.id, newestReadingPerDevice()),
        ),
      )
      .returning({ id: sensorReadingsTable.id });
    deletedUnassigned = result.length;
  }

  logger.info(
    { days, unassignedDays, deletedFermentation, deletedSensor, deletedUnassigned },
    "Reading retention cleanup complete",
  );
  return { deletedFermentation, deletedSensor, deletedUnassigned };
}

async function pruneSystemHealthSamples(): Promise<{ deleted: number }> {
  const cutoff = new Date(Date.now() - SYSTEM_HEALTH_RETENTION_DAYS * 86_400_000);
  const result = await db
    .delete(systemHealthSamplesTable)
    .where(lt(systemHealthSamplesTable.sampledAt, cutoff))
    .returning({ id: systemHealthSamplesTable.id });

  logger.info({ cutoff, deleted: result.length }, "System health sample retention cleanup complete");
  return { deleted: result.length };
}

async function pruneFlowRuns(): Promise<{ deleted: number }> {
  const cutoff = new Date(Date.now() - FLOW_RUN_RETENTION_DAYS * 86_400_000);
  const result = await db
    .delete(flowRunsTable)
    .where(lt(flowRunsTable.startedAt, cutoff))
    .returning({ id: flowRunsTable.id });
  return { deleted: result.length };
}

/** Nightly 3am cleanup of old readings, system health samples, flow runs, the error log and expired sign-ins. */
export function startRetentionCleanup(): void {
  // 3am in the zone set at boot; a change in Settings applies from the next restart.
  cron.schedule("0 3 * * *", () => {
    runRetentionCleanup()
      .then((result) => logger.info(result, "Nightly reading retention cleanup"))
      .catch((e) => logger.error({ e }, "Reading retention cleanup error"));
    pruneSystemHealthSamples()
      .then((result) => logger.info(result, "Nightly system health sample cleanup"))
      .catch((e) => logger.error({ e }, "System health sample cleanup error"));
    pruneFlowRuns()
      .then((result) => logger.info(result, "Nightly flow run cleanup"))
      .catch((e) => logger.error({ e }, "Flow run cleanup error"));
    pruneErrorLog()
      .then((result) => logger.info(result, "Nightly error log cleanup"))
      .catch((e) => logger.error({ e }, "Error log cleanup error"));
    pruneExpiredSessions()
      .then((result) => logger.info(result, "Nightly expired sign-in cleanup"))
      .catch((e) => logger.error({ e }, "Expired sign-in cleanup error"));
  }, { timezone: effectiveTimezone() });
}
