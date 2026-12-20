import { Router, type Request, type Response } from "express";
import fs from "fs";
import { pipeline } from "stream";
import path from "path";
import os from "os";
import multer from "multer";
import SftpClient from "ssh2-sftp-client";
import { computeBackupAudit } from "../services/backupAudit";
import { commandErrorReason } from "../lib/commandError";
import { runCommand } from "../lib/runCommand";
import { MASKED_PASSWORD, mergeSftpConfig } from "../lib/sftpSettings";
import { migrateInventorySuppliers, scrubStoredSensorTokens, normaliseKelvinReadings } from "../lib/dataMigrations";
import {
  type BackupConfig,
  type BackupTarget,
  type SftpConfig,
  DEFAULT_LOCAL_PATH,
  backupFilename,
  getConfig,
  getStatus,
  localBackupDir,
  runBackup,
  runDump,
  saveConfig,
  startScheduler,
} from "../services/backup.js";

const router = Router();

// Stash uploads in tmp; we delete them right after psql finishes.
const restoreUpload = multer({
  storage: multer.diskStorage({
    destination: (_req, _file, cb) => cb(null, os.tmpdir()),
    filename: (_req, _file, cb) => cb(null, `fermentos_restore_${Date.now()}.sql`),
  }),
  limits: { fileSize: 200 * 1024 * 1024 }, // 200 MB cap — pg_dump output for a homelab brew DB is tiny
});

type LocalBackupFile = {
  name: string;
  /** File size in bytes. */
  size: number;
  /** ISO timestamp — file mtime (reliable across filesystems). */
  modifiedAt: string;
  /** ISO timestamp — file birthtime (may equal mtime on some filesystems). */
  createdAt: string;
};

// ── Security helpers ───────────────────────────────────────────────────────

/**
 * Accept only safe, flat filenames: word chars + hyphens, must end in .sql.
 * Rejects path separators, "..", spaces, shell metacharacters, and anything
 * that could escape the configured backup directory.
 */
function isValidBackupFilename(name: string): boolean {
  return /^[\w-]+\.sql$/.test(name);
}

/**
 * Resolve a filename to an absolute path within the configured local backup
 * directory and verify the result hasn't escaped via symlinks or tricks.
 * Returns null if the path is invalid or doesn't exist.
 */
function resolveLocalBackupPath(dir: string, filename: string): string | null {
  const resolved = path.resolve(path.join(dir, filename));
  const base = path.resolve(dir);
  // Must stay strictly inside the directory (path.sep prevents base == full).
  if (!resolved.startsWith(base + path.sep)) return null;
  return resolved;
}

/**
 * Validate a :filename param and resolve it to an existing file in the local
 * backup directory. On failure the error response has already been sent and
 * this returns null.
 */
async function resolveExistingLocalBackup(filename: string, res: Response): Promise<string | null> {
  if (!isValidBackupFilename(filename)) {
    res.status(400).json({ error: "Invalid filename" });
    return null;
  }

  const cfg = await getConfig();
  const full = resolveLocalBackupPath(localBackupDir(cfg), filename);
  if (!full) {
    res.status(400).json({ error: "Invalid path" });
    return null;
  }
  if (!fs.existsSync(full)) {
    res.status(404).json({ error: "File not found" });
    return null;
  }
  return full;
}

/**
 * Send a file as an attachment without letting a read error take the server
 * down: an unhandled 'error' on a bare createReadStream().pipe(res) is an
 * uncaught exception. The file is opened first, so a file that vanished or
 * can't be read gets a proper error response before any headers go out.
 * `cleanup` runs once the response is done, failed or aborted.
 */
async function streamDownload(
  req: Request,
  res: Response,
  file: string,
  downloadName: string,
  cleanup?: () => void,
): Promise<void> {
  let fh: fs.promises.FileHandle;
  try {
    fh = await fs.promises.open(file, "r");
  } catch (err) {
    cleanup?.();
    if ((err as NodeJS.ErrnoException).code === "ENOENT") {
      res.status(404).json({ error: "File not found" });
    } else {
      req.log.error({ err, file }, "Couldn't open backup file for download");
      res.status(500).json({ error: "Couldn't read the backup file" });
    }
    return;
  }
  res.setHeader("Content-Disposition", `attachment; filename="${downloadName}"`);
  res.setHeader("Content-Type", "application/sql");
  pipeline(fh.createReadStream(), res, (err) => {
    if (err) req.log.warn({ err, file }, "Backup download did not finish");
    cleanup?.();
  });
}

// ── Restore helper (shared by upload-restore and local-file-restore) ───────

/** The last few KB of a file, for checking how a dump ends. */
function readTail(filePath: string, bytes = 4096): string {
  try {
    const fd = fs.openSync(filePath, "r");
    try {
      const size = fs.fstatSync(fd).size;
      const len = Math.min(bytes, size);
      const buf = Buffer.alloc(len);
      fs.readSync(fd, buf, 0, len, size - len);
      return buf.toString("utf8");
    } finally {
      fs.closeSync(fd);
    }
  } catch {
    return "";
  }
}

class RestoreBusyError extends Error {
  constructor() {
    super("A restore is already running. Wait for it to finish.");
  }
}

// psql and push no longer block the event loop, so a second restore request
// can now arrive while one is replaying.
let restoreRunning = false;

// Empties the database before the replay. On PostgreSQL 14 and older the
// public schema belongs to postgres, not to the app's user, which may not drop
// it; there, everything the app's user owns is dropped instead. Keep in step
// with the same block in restore.sh.
const WIPE_SQL = `DO $$
DECLARE owner oid := (SELECT nspowner FROM pg_namespace WHERE nspname = 'public');
BEGIN
  IF owner IS NULL THEN
    CREATE SCHEMA public;
  ELSIF pg_has_role(owner, 'MEMBER') THEN
    DROP SCHEMA public CASCADE;
    CREATE SCHEMA public;
    GRANT ALL ON SCHEMA public TO PUBLIC;
  ELSE
    EXECUTE format('DROP OWNED BY %I', current_user);
  END IF;
END $$;`;
const PSQL_TIMEOUT_MS = 30 * 60_000;
const PUSH_TIMEOUT_MS = 5 * 60_000;

async function runRestoreFromFile(filePath: string): Promise<{ message: string }> {
  if (restoreRunning) throw new RestoreBusyError();
  restoreRunning = true;
  try {
    return await applyRestore(filePath);
  } finally {
    restoreRunning = false;
  }
}

async function applyRestore(filePath: string): Promise<{ message: string }> {
  const dbUrl = process.env.DATABASE_URL;
  if (!dbUrl) throw new Error("DATABASE_URL not set on server");

  let head = "";
  try {
    const fd = fs.openSync(filePath, "r");
    const buf = Buffer.alloc(512);
    fs.readSync(fd, buf, 0, 512, 0);
    fs.closeSync(fd);
    head = buf.toString("utf8");
  } catch { /* ignore — file unreadable issues surface at psql */ }
  if (head.startsWith("PGDMP")) {
    throw new Error(
      "This looks like a custom-format pg_dump. Use a plain SQL dump " +
      "(the file produced by 'Download SQL Dump' or 'Save Local').",
    );
  }

  // A cut-off file is the one failure the transaction below cannot catch:
  // psql silently drops an unfinished last statement at end of file and exits
  // 0, which would commit a half-restored database. pg_dump always writes this
  // marker at the very end of a plain dump (only the \unrestrict line follows
  // it), so its absence means the file is truncated or not a pg_dump at all.
  if (!readTail(filePath).includes("-- PostgreSQL database dump complete")) {
    throw new Error(
      "This file is not a complete pg_dump — it may have been cut off during " +
      "download or upload. Nothing was changed.",
    );
  }

  // Step 1: wipe and replay in one transaction. A plain pg_dump creates every
  // table itself, so nothing may recreate them between the wipe and the replay
  // (running drizzle push there made every restore fail on "already exists").
  // -1 wraps both the -c and the -f in a single BEGIN/COMMIT, so a dump that
  // fails part-way rolls back and leaves the current database untouched — the
  // same guarantee restore.sh gives.
  try {
    await runCommand(
      "psql",
      ["-d", dbUrl, "-v", "ON_ERROR_STOP=1", "-1", "-c", WIPE_SQL, "-f", filePath],
      { timeoutMs: PSQL_TIMEOUT_MS },
    );
  } catch (err) {
    throw new Error(`The backup could not be applied, so nothing was changed. ${commandErrorReason(err)}`);
  }

  // Step 2: bring a backup from an older release up to this release's schema.
  // Plain push only adds: with no TTY it skips anything that would lose data
  // (see lib/dataMigrations.ts), so a backup from a newer release is left as
  // it is rather than trimmed. The data is already restored at this point, so
  // a failure here is reported, not thrown — the next start runs push again.
  try {
    await runCommand("pnpm", ["--filter", "@workspace/db", "run", "push"], { timeoutMs: PUSH_TIMEOUT_MS });
  } catch {
    return {
      message:
        "Database restored, but updating it to this version's schema failed. " +
        "Restart FermentOS to retry.",
    };
  }

  // Step 3: data moves push can't make. Without this, a backup from before
  // ingredient supplier lists would show no suppliers until the next restart,
  // one from before #277 would bring back stored iSpindel tokens, and one from
  // before #279 would bring back Kelvin readings.
  try {
    await migrateInventorySuppliers();
    await scrubStoredSensorTokens();
    await normaliseKelvinReadings();
  } catch {
    return {
      message:
        "Database restored, but updating it to this version's schema failed. " +
        "Restart FermentOS to retry.",
    };
  }

  return { message: "Database restored. Restart the app for a fully clean state." };
}

// ── Routes ─────────────────────────────────────────────────────────────────

router.get("/backup/config", async (req, res) => {
  const cfg = await getConfig();
  const status = await getStatus();
  const masked = { ...cfg, sftp: { ...cfg.sftp, password: cfg.sftp.password ? MASKED_PASSWORD : "" } };
  return res.json({ config: masked, status });
});

router.put("/backup/config", async (req, res) => {
  const body = req.body as Partial<BackupConfig & { sftp: Partial<SftpConfig> & { password?: string } }>;
  const current = await getConfig();
  const newSftp: Partial<SftpConfig> = mergeSftpConfig(current.sftp, body.sftp);
  // Clamp retentionDays into 0..60 (0 = keep forever).
  let retention = body.retentionDays ?? current.retentionDays ?? 0;
  if (typeof retention !== "number" || !Number.isFinite(retention)) retention = 0;
  retention = Math.max(0, Math.min(60, Math.floor(retention)));

  const newCfg: BackupConfig = {
    sftp: newSftp,
    schedule: body.schedule ?? current.schedule ?? "none",
    localPath: (body.localPath ?? current.localPath ?? DEFAULT_LOCAL_PATH).trim() || DEFAULT_LOCAL_PATH,
    retentionDays: retention,
    backupBeforeUpdate: body.backupBeforeUpdate ?? current.backupBeforeUpdate ?? "none",
  };
  await saveConfig(newCfg);
  startScheduler(newCfg.schedule);
  return res.json({ ok: true });
});

// Tests the details in the request body's `sftp`, if any, over the saved ones,
// so the form can be checked before it is saved.
router.post("/backup/test", async (req, res) => {
  const cfg = await getConfig();
  const sftp = mergeSftpConfig(cfg.sftp, (req.body as { sftp?: Partial<SftpConfig> } | undefined)?.sftp);
  const client = new SftpClient();
  try {
    await client.connect({
      host: sftp.host,
      port: sftp.port,
      username: sftp.username,
      password: sftp.password,
    });
    const list = await client.list(sftp.remotePath || "/");
    await client.end();
    return res.json({ ok: true, message: `Connected — ${list.length} item(s) at remote path` });
  } catch (err) {
    try { await client.end(); } catch { /* ignore */ }
    return res.json({ ok: false, message: err instanceof Error ? err.message : String(err) });
  }
});

router.post("/backup/run", async (req, res) => {
  const target: BackupTarget = req.body?.target === "local" ? "local" : "sftp";
  const result = await runBackup(target);
  return res.status(result.ok ? 200 : 500).json(result);
});

/**
 * Restore from an uploaded pg_dump SQL file.
 * Destructive: wipes the public schema then replays the dump in one transaction.
 */
router.post("/backup/restore", restoreUpload.single("backup"), async (req, res) => {
  if (!req.file) return res.status(400).json({ error: "No backup file uploaded (expected field 'backup')" });

  if (!process.env.DATABASE_URL) {
    try { fs.unlinkSync(req.file.path); } catch { /* ignore */ }
    return res.status(500).json({ error: "DATABASE_URL not set on server" });
  }

  try {
    const result = await runRestoreFromFile(req.file.path);
    req.log.info({ size: req.file.size }, "Database restored from uploaded dump");
    return res.json({ ok: true, message: result.message });
  } catch (err) {
    if (err instanceof RestoreBusyError) return res.status(409).json({ error: err.message });
    const msg = err instanceof Error ? err.message : String(err);
    req.log.error({ err }, "Restore failed");
    return res.status(500).json({ error: `Restore failed: ${msg}` });
  } finally {
    try { fs.unlinkSync(req.file.path); } catch { /* ignore */ }
  }
});

router.get("/backup/download", async (req, res) => {
  let tmpFile: string | null = null;
  try {
    tmpFile = await runDump();
    const dump = tmpFile;
    await streamDownload(req, res, dump, backupFilename("fermentos"), () => {
      try { fs.unlinkSync(dump); } catch { /* ignore */ }
    });
    return;
  } catch (err) {
    if (tmpFile) try { fs.unlinkSync(tmpFile); } catch { /* ignore */ }
    return res.status(500).json({ error: err instanceof Error ? err.message : String(err) });
  }
});

// ── Local backup file browser ───────────────────────────────────────────────

/**
 * GET /backup/local-files
 * Lists all .sql files in the configured local backup directory with metadata.
 */
router.get("/backup/local-files", async (req, res) => {
  const cfg = await getConfig();
  const dir = localBackupDir(cfg);

  if (!fs.existsSync(dir)) {
    return res.json({ files: [] as LocalBackupFile[], dir });
  }

  try {
    const files: LocalBackupFile[] = fs
      .readdirSync(dir)
      .filter((name) => name.endsWith(".sql"))
      .flatMap((name) => {
        try {
          const stat = fs.statSync(path.join(dir, name));
          return [{
            name,
            size: stat.size,
            modifiedAt: stat.mtime.toISOString(),
            createdAt: stat.birthtime.toISOString(),
          }] satisfies LocalBackupFile[];
        } catch { return []; }
      })
      .sort((a, b) => new Date(b.modifiedAt).getTime() - new Date(a.modifiedAt).getTime());

    return res.json({ files, dir });
  } catch (err) {
    return res.status(500).json({ error: err instanceof Error ? err.message : String(err) });
  }
});

/**
 * GET /backup/local-files/:filename/download
 * Stream an existing local backup file as an attachment.
 */
router.get("/backup/local-files/:filename/download", async (req, res) => {
  const { filename } = req.params;
  const full = await resolveExistingLocalBackup(filename, res);
  if (!full) return;

  await streamDownload(req, res, full, filename);
  return;
});

/**
 * DELETE /backup/local-files/:filename
 * Permanently remove a local backup file.
 */
router.delete("/backup/local-files/:filename", async (req, res) => {
  const { filename } = req.params;
  const full = await resolveExistingLocalBackup(filename, res);
  if (!full) return;

  try {
    fs.unlinkSync(full);
    req.log.info({ filename }, "Local backup deleted");
    return res.json({ ok: true, name: filename });
  } catch (err) {
    return res.status(500).json({ error: err instanceof Error ? err.message : String(err) });
  }
});

/**
 * POST /backup/local-files/:filename/restore
 * Restore the database from a local backup file (same logic as upload restore).
 * Destructive: drops the public schema and replays the dump in one transaction.
 */
router.post("/backup/local-files/:filename/restore", async (req, res) => {
  const { filename } = req.params;
  const full = await resolveExistingLocalBackup(filename, res);
  if (!full) return;

  try {
    const result = await runRestoreFromFile(full);
    req.log.info({ filename }, "Database restored from local backup file");
    return res.json({ ok: true, message: result.message });
  } catch (err) {
    if (err instanceof RestoreBusyError) return res.status(409).json({ error: err.message });
    const msg = err instanceof Error ? err.message : String(err);
    req.log.error({ err, filename }, "Local file restore failed");
    return res.status(500).json({ error: `Restore failed: ${msg}` });
  }
});

// ── Backup audit ───────────────────────────────────────────────────────────

/**
 * GET /backup/audit
 * Compares actual PostgreSQL tables against BACKUP_REGISTRY + EXCLUDED_TABLES
 * and returns a coverage report. A coveragePercent of 100 means every table
 * in the database is either explicitly backed up or intentionally excluded.
 */
router.get("/backup/audit", async (req, res) => {
  try {
    const audit = await computeBackupAudit();
    res.setHeader("Cache-Control", "no-store");
    return res.json(audit);
  } catch (err) {
    req.log.error({ err }, "Backup audit failed");
    return res.status(500).json({ error: err instanceof Error ? err.message : String(err) });
  }
});

export default router;
