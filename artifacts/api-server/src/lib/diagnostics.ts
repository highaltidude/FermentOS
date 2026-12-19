/**
 * The text of the troubleshooting export (Settings → Updates → Error log).
 * Import-free so it can be unit tested; services/errorLog.ts gathers the data.
 * Everything here has already been scrubbed of passwords, tokens and keys.
 */

export interface DiagnosticsEntry {
  at: Date;
  level: string;
  message: string;
  context: Record<string, unknown> | null;
}

export interface DiagnosticsData {
  generatedAt: Date;
  version: { version: string | null; hash: string; branch: string; message: string | null; date: string | null };
  runtime: { node: string; install: "Docker" | "bare metal"; os: string; processUptimeSec: number };
  system: {
    hostUptimeSec: number | null;
    memory: string | null;
    disk: string | null;
    cpuTempC: number | null;
    loadAvg: string | null;
  } | null;
  database: { reachable: boolean; version: string | null; size: string | null; error: string | null };
  setup: Record<string, string | number | boolean | null>;
  entries: DiagnosticsEntry[];
  /** Warnings and errors lost because too many arrived while the database was unreachable. */
  dropped: number;
}

const pad = (n: number) => String(n).padStart(2, "0");

/** 2026-12-18 10:28:04, in the server's local time. */
export function formatStamp(d: Date): string {
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}`;
}

/** fermentos-diagnostics-20261218-1028.txt */
export function diagnosticsFileName(d: Date): string {
  return `fermentos-diagnostics-${d.getFullYear()}${pad(d.getMonth() + 1)}${pad(d.getDate())}-${pad(d.getHours())}${pad(d.getMinutes())}.txt`;
}

export function formatDuration(sec: number): string {
  const d = Math.floor(sec / 86400);
  const h = Math.floor((sec % 86400) / 3600);
  const m = Math.floor((sec % 3600) / 60);
  return d > 0 ? `${d}d ${h}h ${m}m` : h > 0 ? `${h}h ${m}m` : `${m}m`;
}

function indent(text: string, by = "    "): string {
  return text
    .split("\n")
    .map((l) => by + l)
    .join("\n");
}

/** The context under an entry: the stack on its own, then everything else as JSON. */
function formatContext(context: Record<string, unknown>): string {
  const parts: string[] = [];
  const rest: Record<string, unknown> = {};
  for (const [k, v] of Object.entries(context)) {
    const stack = (v as { stack?: unknown } | null)?.stack;
    if (v && typeof v === "object" && typeof stack === "string") {
      parts.push(stack);
      // The stack already holds the type and message; keep anything else (a code, a cause).
      const others = Object.fromEntries(
        Object.entries(v as Record<string, unknown>).filter(([key]) => !["stack", "message", "type"].includes(key)),
      );
      if (Object.keys(others).length > 0) rest[k] = others;
    } else {
      rest[k] = v;
    }
  }
  if (Object.keys(rest).length > 0) parts.unshift(JSON.stringify(rest, null, 2));
  return parts.join("\n");
}

function section(title: string, rows: [string, unknown][]): string {
  const width = Math.max(...rows.map(([k]) => k.length));
  const body = rows.map(([k, v]) => `${k.padEnd(width)}  ${v === null || v === undefined || v === "" ? "unknown" : String(v)}`);
  return `== ${title} ==\n${body.join("\n")}`;
}

export function formatDiagnostics(data: DiagnosticsData): string {
  const out: string[] = [];
  out.push(
    "FermentOS diagnostics",
    `Generated ${formatStamp(data.generatedAt)} (server time)`,
    "Passwords, tokens, keys and cookies have been removed. Device names and addresses can still appear in error messages; read it through before posting it publicly.",
    "",
  );
  out.push(
    section("Version", [
      ["Version", data.version.version],
      ["Commit", data.version.hash],
      ["Branch", data.version.branch],
      ["Commit date", data.version.date],
      ["Commit message", data.version.message],
    ]),
    "",
  );
  out.push(
    section("Runtime", [
      ["Install", data.runtime.install],
      ["Node.js", data.runtime.node],
      ["OS", data.runtime.os],
      ["App uptime", formatDuration(data.runtime.processUptimeSec)],
    ]),
    "",
  );
  out.push(
    data.system
      ? section("System", [
          ["Host uptime", data.system.hostUptimeSec === null ? null : formatDuration(data.system.hostUptimeSec)],
          ["Load average", data.system.loadAvg],
          ["Memory", data.system.memory],
          ["Disk", data.system.disk],
          ["CPU temperature", data.system.cpuTempC === null ? null : `${data.system.cpuTempC.toFixed(1)} °C`],
        ])
      : "== System ==\nCouldn't read system stats",
    "",
  );
  out.push(
    section("Database", [
      ["Reachable", data.database.reachable ? "yes" : `no${data.database.error ? ` (${data.database.error})` : ""}`],
      ["PostgreSQL", data.database.version],
      ["Size", data.database.size],
    ]),
    "",
  );
  out.push(section("Setup", Object.entries(data.setup)), "");

  const errors = data.entries.filter((e) => e.level !== "warn").length;
  out.push(
    `== Errors and warnings, last 30 days (${errors} error${errors === 1 ? "" : "s"}, ${data.entries.length - errors} warning${data.entries.length - errors === 1 ? "" : "s"}, newest first) ==`,
  );
  if (data.dropped > 0) out.push(`${data.dropped} more were lost while the database was unreachable.`);
  if (data.entries.length === 0) out.push("None.");
  for (const e of data.entries) {
    out.push(`${formatStamp(e.at)}  ${e.level.toUpperCase().padEnd(5)}  ${e.message}`);
    if (e.context && Object.keys(e.context).length > 0) out.push(indent(formatContext(e.context)));
  }
  return `${out.join("\n")}\n`;
}
