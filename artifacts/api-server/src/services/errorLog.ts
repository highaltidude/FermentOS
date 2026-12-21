import os from "os";
import { and, count, desc, gte, inArray, lt, notInArray, sql, type SQL } from "drizzle-orm";
import { db, errorLogTable } from "@workspace/db";
import { logCapture, logger } from "../lib/logger";
import type { CapturedEntry } from "../lib/logCapture";
import { formatDiagnostics, type DiagnosticsData, type DiagnosticsEntry } from "../lib/diagnostics";
import { IS_DOCKER } from "../lib/runtime";
import { getSystemStats } from "./systemStats";
import { isSignInRequired } from "./userSessions";
import { isAuthRequired } from "../middlewares/apiAuth";
import { getHttpsStatus } from "./httpsSetup";
import { getConfig as getBackupConfig } from "./backup";
import { getUnitSystem } from "./unitSystem";
import { getNotifyConfig } from "./notifications";

export const ERROR_LOG_RETENTION_DAYS = 30;
const MAX_ROWS = 5000;
const FLUSH_MS = 5000;
const EXPORT_LIMIT = 1000;

// ── Writing ─────────────────────────────────────────────────────────────────

// The flush under way, so a clear can wait for it rather than have its rows
// land (or be requeued) just after the clear.
let inFlight: Promise<void> | null = null;
let flushFailing = false;

/** Move what the logger has captured into the database. */
export function flushErrorLog(): Promise<void> {
  if (inFlight) return inFlight;
  const batch = logCapture.drain();
  if (batch.length === 0) return Promise.resolve();
  inFlight = saveBatch(batch).finally(() => {
    inFlight = null;
  });
  return inFlight;
}

async function saveBatch(batch: CapturedEntry[]): Promise<void> {
  try {
    await db.insert(errorLogTable).values(batch);
    if (flushFailing) logger.info({ noCapture: true }, "Error log is being saved again");
    flushFailing = false;
  } catch (err) {
    logCapture.requeue(batch);
    // Once per outage, and never captured itself, so a database that's down
    // can't fill the log with its own failures.
    if (!flushFailing) logger.warn({ err, noCapture: true }, "Couldn't save the error log; holding entries in memory");
    flushFailing = true;
  }
}

/** Called once at boot. */
export function startErrorLogFlusher(): void {
  setInterval(() => void flushErrorLog(), FLUSH_MS).unref();
}

/** Nightly: drop entries older than 30 days, then all but the newest 5,000. */
export async function pruneErrorLog(): Promise<{ deleted: number }> {
  const cutoff = new Date(Date.now() - ERROR_LOG_RETENTION_DAYS * 86_400_000);
  const old = await db.delete(errorLogTable).where(lt(errorLogTable.at, cutoff)).returning({ id: errorLogTable.id });
  const keep = db.select({ id: errorLogTable.id }).from(errorLogTable).orderBy(desc(errorLogTable.at), desc(errorLogTable.id)).limit(MAX_ROWS);
  const over = await db.delete(errorLogTable).where(notInArray(errorLogTable.id, keep)).returning({ id: errorLogTable.id });
  return { deleted: old.length + over.length };
}

// ── Reading ─────────────────────────────────────────────────────────────────

export type ErrorLogLevelFilter = "warn" | "error";

export interface ErrorLogEntry {
  /** Null until the entry has been written to the database (a few seconds). */
  id: number | null;
  at: string;
  level: "warn" | "error" | "fatal";
  message: string;
  context: Record<string, unknown> | null;
}

const levelsFor = (level?: ErrorLogLevelFilter) => (level === "error" ? (["error", "fatal"] as const) : null);

function pendingMatching(level?: ErrorLogLevelFilter, before?: Date): CapturedEntry[] {
  const levels = levelsFor(level) as readonly string[] | null;
  return logCapture
    .pending()
    .filter((e) => (!levels || levels.includes(e.level)) && (!before || e.at < before))
    .slice()
    .reverse();
}

/** Newest first: entries not yet saved, then saved ones. */
export async function listErrorLog(opts: { level?: ErrorLogLevelFilter; limit?: number; before?: Date } = {}): Promise<{
  entries: ErrorLogEntry[];
  total: number;
}> {
  const limit = Math.min(Math.max(opts.limit ?? 200, 1), 1000);
  const levels = levelsFor(opts.level);
  const filters: SQL[] = [];
  if (levels) filters.push(inArray(errorLogTable.level, [...levels]));
  const where = filters.length > 0 ? and(...filters) : undefined;

  const pending = pendingMatching(opts.level, opts.before);
  const pageWhere = opts.before ? and(where, lt(errorLogTable.at, opts.before)) : where;
  const [rows, [{ n }]] = await Promise.all([
    db.select().from(errorLogTable).where(pageWhere).orderBy(desc(errorLogTable.at), desc(errorLogTable.id)).limit(limit),
    db.select({ n: count() }).from(errorLogTable).where(where),
  ]);

  const merged: ErrorLogEntry[] = [
    ...pending.map((e) => ({ id: null, at: e.at.toISOString(), level: e.level, message: e.message, context: e.context })),
    ...rows.map((r) => ({ id: r.id, at: r.at.toISOString(), level: r.level, message: r.message, context: r.context ?? null })),
  ]
    .sort((a, b) => b.at.localeCompare(a.at))
    .slice(0, limit);
  return { entries: merged, total: n + pendingMatching(opts.level).length };
}

export async function clearErrorLog(): Promise<{ deleted: number }> {
  await inFlight;
  const pending = logCapture.drain().length;
  const rows = await db.delete(errorLogTable).returning({ id: errorLogTable.id });
  return { deleted: rows.length + pending };
}

// ── The troubleshooting export ──────────────────────────────────────────────

export interface VersionInfo {
  version?: string | null;
  hash: string;
  branch: string;
  message: string | null;
  date: string | null;
}

const settle = async <T>(p: Promise<T>): Promise<T | null> => {
  try {
    return await p;
  } catch {
    return null;
  }
};

async function databaseInfo(): Promise<DiagnosticsData["database"]> {
  try {
    const res = await db.execute(
      sql`select version() as version, pg_size_pretty(pg_database_size(current_database())) as size`,
    );
    const row = res.rows[0] as { version?: string; size?: string } | undefined;
    return { reachable: true, version: row?.version ?? null, size: row?.size ?? null, error: null };
  } catch (err) {
    return { reachable: false, version: null, size: null, error: err instanceof Error ? err.message : String(err) };
  }
}

async function setupInfo(): Promise<DiagnosticsData["setup"]> {
  const [signIn, apiToken, https, backup, units, notify, counts] = await Promise.all([
    settle(isSignInRequired()),
    settle(isAuthRequired()),
    settle(getHttpsStatus()),
    settle(getBackupConfig()),
    settle(getUnitSystem()),
    settle(getNotifyConfig()),
    settle(
      db.execute(sql`select
        (select count(*) from recipes)::int as recipes,
        (select count(*) from brew_sessions where status <> 'packaged')::int as active_brews,
        (select count(*) from sensor_devices)::int as sensors,
        (select count(*) from output_devices)::int as output_devices,
        (select count(*) from flows)::int as flows,
        (select count(*) from flows where enabled)::int as flows_on`),
    ),
  ]);
  const c = (counts?.rows[0] ?? {}) as Record<string, number | undefined>;
  const onOff = (v: boolean | null | undefined) => (v === null || v === undefined ? null : v ? "on" : "off");
  return {
    "Sign-in": onOff(signIn),
    "API token required": onOff(apiToken),
    HTTPS: onOff(https?.enabled),
    "Scheduled backups": backup?.schedule ?? null,
    "Units": units ?? null,
    "Notifications": notify?.channel ?? null,
    "Recipes": c.recipes ?? null,
    "Active brews": c.active_brews ?? null,
    "Sensors": c.sensors ?? null,
    "Output devices": c.output_devices ?? null,
    "Brew Flows on": c.flows === undefined ? null : `${c.flows_on ?? 0} of ${c.flows}`,
  };
}

async function exportEntries(): Promise<DiagnosticsEntry[]> {
  const cutoff = new Date(Date.now() - ERROR_LOG_RETENTION_DAYS * 86_400_000);
  const pending = pendingMatching().filter((e) => e.at >= cutoff);
  const rows =
    (await settle(
      db
        .select()
        .from(errorLogTable)
        .where(gte(errorLogTable.at, cutoff))
        .orderBy(desc(errorLogTable.at), desc(errorLogTable.id))
        .limit(EXPORT_LIMIT),
    )) ?? [];
  return [...pending, ...rows.map((r) => ({ ...r, context: r.context ?? null }))]
    .sort((a, b) => b.at.getTime() - a.at.getTime())
    .slice(0, EXPORT_LIMIT);
}

/** The whole export, as text. Never throws: what can't be read is reported as such. */
export async function buildDiagnostics(version: VersionInfo): Promise<string> {
  const [stats, database, setup, entries] = await Promise.all([
    settle(getSystemStats()),
    databaseInfo(),
    setupInfo(),
    exportEntries(),
  ]);
  const data: DiagnosticsData = {
    generatedAt: new Date(),
    version: {
      version: version.version ?? null,
      hash: version.hash,
      branch: version.branch,
      message: version.message,
      date: version.date,
    },
    runtime: {
      node: process.version,
      install: IS_DOCKER ? "Docker" : "bare metal",
      os: `${os.type()} ${os.release()} (${os.arch()})`,
      processUptimeSec: Math.round(process.uptime()),
    },
    system: stats
      ? {
          hostUptimeSec: stats.uptime,
          loadAvg: stats.loadAvg.map((n) => n.toFixed(2)).join(" "),
          memory: `${stats.memory.usedMB} of ${stats.memory.totalMB} MB used (${stats.memory.usedPercent}%)${stats.containerMemoryLimitMB ? `, container limit ${stats.containerMemoryLimitMB} MB` : ""}`,
          disk: stats.disk ? `${stats.disk.usedGB} of ${stats.disk.totalGB} GB used (${stats.disk.usedPercent}%)` : null,
          cpuTempC: stats.temperatureCelsius,
        }
      : null,
    database,
    setup,
    entries,
    dropped: logCapture.dropped(),
  };
  return formatDiagnostics(data);
}
