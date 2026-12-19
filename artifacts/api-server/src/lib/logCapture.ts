/**
 * Keeps the server log's warnings and errors so Settings → Updates can show
 * them and export them for troubleshooting. Import-free so it can be unit
 * tested; lib/logger.ts feeds it every log line, and services/errorLog.ts
 * moves what it holds into the database.
 *
 * Secrets are scrubbed here, before an entry is kept anywhere.
 */

export type CapturedLevel = "warn" | "error" | "fatal";

export interface CapturedEntry {
  at: Date;
  level: CapturedLevel;
  message: string;
  context: Record<string, unknown> | null;
}

const LEVELS: Record<number, CapturedLevel> = { 40: "warn", 50: "error", 60: "fatal" };
/** pino's own fields, which say nothing about the problem. */
const BOOKKEEPING = new Set(["level", "time", "pid", "hostname", "msg", "noCapture"]);
const MAX_STRING = 4000;
export const MAX_CONTEXT_CHARS = 8192;

// ── Scrubbing ───────────────────────────────────────────────────────────────

const SECRET_KEY = /passw(or)?d|passphrase|^pass$|secret|token|api[-_]?key|authori[sz]ation|cookie|private[-_]?key|^psk$|credential/i;
const URL_CREDENTIALS = /\b([a-z][a-z0-9+.-]*:\/\/[^\s:/@]+):[^\s@/]+@/gi;
const BEARER = /\b(bearer)\s+[a-z0-9._~+/=-]+/gi;

/** Remove passwords, tokens and keys from a log value, however deeply nested. */
export function scrub(value: unknown, depth = 0): unknown {
  if (typeof value === "string") {
    return value.replace(URL_CREDENTIALS, "$1:[redacted]@").replace(BEARER, "$1 [redacted]");
  }
  if (value === null || typeof value !== "object") return value;
  if (depth > 8) return "[nested too deep]";
  if (Array.isArray(value)) return value.map((v) => scrub(v, depth + 1));
  const out: Record<string, unknown> = {};
  for (const [k, v] of Object.entries(value as Record<string, unknown>)) {
    out[k] = SECRET_KEY.test(k) && v !== null && v !== undefined && v !== "" ? "[redacted]" : scrub(v, depth + 1);
  }
  return out;
}

function shortenStrings(value: unknown): unknown {
  if (typeof value === "string") {
    return value.length > MAX_STRING ? `${value.slice(0, MAX_STRING)}… [${value.length - MAX_STRING} more characters]` : value;
  }
  if (value === null || typeof value !== "object") return value;
  if (Array.isArray(value)) return value.map(shortenStrings);
  return Object.fromEntries(Object.entries(value as Record<string, unknown>).map(([k, v]) => [k, shortenStrings(v)]));
}

// ── Parsing a log line ──────────────────────────────────────────────────────

/** The entry a pino JSON line becomes, or null if it isn't a warning or worse, or asks not to be kept. */
export function parseLogLine(line: string): CapturedEntry | null {
  let obj: Record<string, unknown>;
  try {
    obj = JSON.parse(line) as Record<string, unknown>;
  } catch {
    return null;
  }
  const level = LEVELS[obj.level as number] ?? (typeof obj.level === "number" && obj.level > 60 ? "fatal" : undefined);
  if (!level || obj.noCapture === true) return null;

  const rest: Record<string, unknown> = {};
  for (const [k, v] of Object.entries(obj)) if (!BOOKKEEPING.has(k)) rest[k] = v;

  const errMessage = ["err", "error", "e"]
    .map((k) => (rest[k] as { message?: unknown } | undefined)?.message)
    .find((m): m is string => typeof m === "string" && m.length > 0);
  const raw = typeof obj.msg === "string" && obj.msg.length > 0 ? obj.msg : (errMessage ?? "(no message)");
  const message = (scrub(raw) as string).slice(0, 1000);

  let context: Record<string, unknown> | null = null;
  if (Object.keys(rest).length > 0) {
    context = shortenStrings(scrub(rest)) as Record<string, unknown>;
    const json = JSON.stringify(context);
    if (json.length > MAX_CONTEXT_CHARS) context = { truncated: true, json: json.slice(0, MAX_CONTEXT_CHARS) };
  }
  const at = typeof obj.time === "number" ? new Date(obj.time) : new Date();
  return { at, level, message, context };
}

// ── The queue ───────────────────────────────────────────────────────────────

export interface LogCapture {
  /** Feed one log line (pino calls this for every line at warn or above). */
  write(line: string): void;
  /** Take everything waiting, oldest first. */
  drain(): CapturedEntry[];
  /** Put entries back at the front, after a failed write to the database. */
  requeue(entries: CapturedEntry[]): void;
  /** What's waiting, without taking it. */
  pending(): readonly CapturedEntry[];
  /** How many entries were dropped because the queue was full. */
  dropped(): number;
}

export function createLogCapture(max = 1000): LogCapture {
  let queue: CapturedEntry[] = [];
  let dropped = 0;
  const trim = () => {
    if (queue.length > max) {
      dropped += queue.length - max;
      queue = queue.slice(queue.length - max);
    }
  };
  return {
    write(line) {
      for (const part of line.split("\n")) {
        if (!part) continue;
        const entry = parseLogLine(part);
        if (entry) queue.push(entry);
      }
      trim();
    },
    drain() {
      const out = queue;
      queue = [];
      return out;
    },
    requeue(entries) {
      queue = [...entries, ...queue];
      trim();
    },
    pending: () => queue,
    dropped: () => dropped,
  };
}
