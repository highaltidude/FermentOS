/**
 * Whether a scheduled backup was missed while FermentOS wasn't running.
 *
 * node-cron never fires a schedule that passed while the process was down, so
 * a Pi or desktop that is off or asleep at 2 AM would otherwise go without
 * backups indefinitely. The catch-up check uses this to run the missed one.
 *
 * Import-free on purpose, like boilTimer.ts — anything reaching `@workspace/db`
 * throws at load without DATABASE_URL, which CI does not have.
 */

export type BackupSchedule = "none" | "daily" | "weekly";

/** The hour the scheduled run is due, matching cronExpression in services/backup.ts. */
const SLOT_HOUR = 2;

/**
 * The most recent time a scheduled backup was due, at or before `now`: 2 AM
 * every day, or 2 AM on Sunday. Local time, like node-cron's own schedule.
 */
export function lastScheduledSlot(schedule: BackupSchedule, now: Date): Date | null {
  if (schedule === "none") return null;
  const slot = new Date(now);
  slot.setHours(SLOT_HOUR, 0, 0, 0);
  if (schedule === "weekly") slot.setDate(slot.getDate() - slot.getDay());
  while (slot.getTime() > now.getTime()) {
    slot.setDate(slot.getDate() - (schedule === "weekly" ? 7 : 1));
    // Stepping across a DST change keeps the date but can shift the hour.
    slot.setHours(SLOT_HOUR, 0, 0, 0);
  }
  return slot;
}

/**
 * When the last backup that worked finished. `lastSuccess` is recorded from
 * now on; a status saved before it existed only has `lastRun`, which counts
 * when that run succeeded.
 */
function lastGoodBackup(status: BackupStatusTimes): string | null {
  if (status.lastSuccess) return status.lastSuccess;
  return status.lastResult === "success" ? status.lastRun : null;
}

export type BackupStatusTimes = {
  lastRun: string | null;
  lastResult?: "success" | "error" | null;
  lastSuccess?: string | null;
};

/**
 * True when no backup has succeeded since the most recent scheduled slot.
 * Times are written when a run finishes, so the slot's own run always lands
 * after it. Any successful backup counts, so an on-demand one taken after the
 * slot does too; a failed one does not, so a failed 2 AM run is retried. With
 * no run on record (a fresh install) there is nothing to catch up on; the
 * first backup comes at the scheduled time. Runs that have only ever failed
 * are overdue.
 */
export function isBackupOverdue(
  schedule: BackupSchedule,
  status: BackupStatusTimes,
  now: Date,
): boolean {
  const slot = lastScheduledSlot(schedule, now);
  if (!slot || !status.lastRun) return false;
  const good = lastGoodBackup(status);
  if (!good) return true;
  const last = Date.parse(good);
  if (Number.isNaN(last)) return true;
  return last < slot.getTime();
}
