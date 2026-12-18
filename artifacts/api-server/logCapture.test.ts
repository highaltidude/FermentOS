import { describe, expect, it } from "vitest";
import { createLogCapture, MAX_CONTEXT_CHARS, parseLogLine, scrub } from "./src/lib/logCapture.js";
import { formatDiagnostics, diagnosticsFileName, type DiagnosticsData } from "./src/lib/diagnostics.js";

const line = (o: Record<string, unknown>) => JSON.stringify({ time: Date.UTC(2026, 11, 18, 10, 28, 4), pid: 7, hostname: "pi", ...o });

describe("parseLogLine", () => {
  it("ignores info and debug lines", () => {
    expect(parseLogLine(line({ level: 30, msg: "Server listening" }))).toBeNull();
    expect(parseLogLine(line({ level: 20, msg: "debug" }))).toBeNull();
  });

  it("keeps warnings, errors and fatals", () => {
    expect(parseLogLine(line({ level: 40, msg: "w" }))?.level).toBe("warn");
    expect(parseLogLine(line({ level: 50, msg: "e" }))?.level).toBe("error");
    expect(parseLogLine(line({ level: 60, msg: "f" }))?.level).toBe("fatal");
  });

  it("separates the context from pino's own fields", () => {
    const e = parseLogLine(line({ level: 50, msg: "Flow could not switch relay", deviceId: 3, reason: "timeout" }))!;
    expect(e.message).toBe("Flow could not switch relay");
    expect(e.at.toISOString()).toBe("2026-12-18T10:28:04.000Z");
    expect(e.context).toEqual({ deviceId: 3, reason: "timeout" });
  });

  it("has no context when only a message was logged", () => {
    expect(parseLogLine(line({ level: 40, msg: "just this" }))?.context).toBeNull();
  });

  it("uses the error's message when there's no msg", () => {
    expect(parseLogLine(line({ level: 50, err: { type: "Error", message: "boom", stack: "Error: boom" } }))?.message).toBe("boom");
  });

  it("skips lines marked noCapture", () => {
    expect(parseLogLine(line({ level: 40, msg: "Couldn't save the error log", noCapture: true }))).toBeNull();
  });

  it("ignores lines that aren't JSON", () => {
    expect(parseLogLine("not json")).toBeNull();
  });

  it("shortens long strings and caps the context size", () => {
    const e = parseLogLine(line({ level: 50, msg: "big", stack: "x".repeat(10_000) }))!;
    expect((e.context!.stack as string).length).toBeLessThan(4100);
    const many = Object.fromEntries(Array.from({ length: 40 }, (_, i) => [`k${i}`, "y".repeat(1000)]));
    const big = parseLogLine(line({ level: 50, msg: "bigger", ...many }))!;
    expect(big.context!.truncated).toBe(true);
    expect((big.context!.json as string).length).toBe(MAX_CONTEXT_CHARS);
  });

  it("scrubs secrets from the message and context", () => {
    const e = parseLogLine(
      line({ level: 50, msg: "SFTP to sftp://brewer:hunter2@nas.local failed", sftp: { host: "nas", password: "hunter2" } }),
    )!;
    expect(e.message).toBe("SFTP to sftp://brewer:[redacted]@nas.local failed");
    expect(JSON.stringify(e.context)).not.toContain("hunter2");
  });
});

describe("scrub", () => {
  it("redacts secret-looking keys at any depth", () => {
    const out = scrub({
      password: "a",
      apiKey: "b",
      sftpPassword: "c",
      nested: { Authorization: "Bearer d", list: [{ psk: "e", token: "f" }] },
      privateKey: "g",
      cookie: "h",
      clientSecret: "i",
    });
    const json = JSON.stringify(out);
    for (const s of ['"a"', '"b"', '"c"', "Bearer d", '"e"', '"f"', '"g"', '"h"', '"i"']) expect(json).not.toContain(s);
  });

  it("removes credentials in URLs and auth headers inside text", () => {
    expect(scrub("mqtt://user:pa55@broker:1883")).toBe("mqtt://user:[redacted]@broker:1883");
    expect(scrub("sent Authorization: Bearer abc.def-ghi")).toBe("sent Authorization: Bearer [redacted]");
  });

  it("leaves ordinary values alone", () => {
    const value = { deviceKey: "ispindel-1", host: "192.168.1.20", passed: true, compass: "n", count: 3, message: "Couldn't reach Fridge" };
    expect(scrub(value)).toEqual(value);
  });

  it("keeps an empty secret empty, so it's clear none was set", () => {
    expect(scrub({ password: "" })).toEqual({ password: "" });
  });
});

describe("createLogCapture", () => {
  it("queues entries oldest first and drains them", () => {
    const c = createLogCapture();
    c.write(line({ level: 40, msg: "one" }) + "\n" + line({ level: 30, msg: "info" }) + "\n");
    c.write(line({ level: 50, msg: "two" }));
    expect(c.drain().map((e) => e.message)).toEqual(["one", "two"]);
    expect(c.drain()).toEqual([]);
  });

  it("keeps the newest when full, and counts what it dropped", () => {
    const c = createLogCapture(3);
    for (let i = 1; i <= 5; i++) c.write(line({ level: 40, msg: `m${i}` }));
    expect(c.pending().map((e) => e.message)).toEqual(["m3", "m4", "m5"]);
    expect(c.dropped()).toBe(2);
  });

  it("puts entries back in front after a failed save", () => {
    const c = createLogCapture();
    c.write(line({ level: 40, msg: "a" }));
    const batch = c.drain();
    c.write(line({ level: 40, msg: "b" }));
    c.requeue(batch);
    expect(c.pending().map((e) => e.message)).toEqual(["a", "b"]);
  });
});

describe("formatDiagnostics", () => {
  const data: DiagnosticsData = {
    generatedAt: new Date(2026, 11, 18, 10, 28, 4),
    version: { version: "1.21.0-beta2", hash: "be5d252", branch: "beta", message: "fix(flows): …", date: null },
    runtime: { node: "v24.16.0", install: "Docker", os: "Linux 6.6 (arm64)", processUptimeSec: 3 * 3600 + 120 },
    system: { hostUptimeSec: 2 * 86400, loadAvg: "0.10 0.20 0.30", memory: "900 of 4000 MB used (22%)", disk: null, cpuTempC: 48.25 },
    database: { reachable: true, version: "PostgreSQL 16.4", size: "12 MB", error: null },
    setup: { "Sign-in": "on", Recipes: 12, HTTPS: null },
    entries: [
      {
        at: new Date(2026, 11, 18, 10, 20, 0),
        level: "error",
        message: "Schedule flow run failed",
        context: { flowId: 4, err: { type: "Error", message: "Couldn't reach Pump", stack: "Error: Couldn't reach Pump\n    at step (flowEngine.ts:530)" } },
      },
      { at: new Date(2026, 11, 18, 9, 0, 0), level: "warn", message: "Probe stale", context: null },
    ],
    dropped: 2,
  };
  const text = formatDiagnostics(data);

  it("has every section", () => {
    for (const h of ["== Version ==", "== Runtime ==", "== System ==", "== Database ==", "== Setup ==", "== Errors and warnings"]) {
      expect(text).toContain(h);
    }
  });

  it("lists entries one per line, with the stack and other context indented beneath", () => {
    expect(text).toContain("2026-12-18 10:20:00  ERROR  Schedule flow run failed");
    expect(text).toContain("    Error: Couldn't reach Pump\n        at step (flowEngine.ts:530)");
    expect(text).toContain('    "flowId": 4');
    expect(text).toContain("2026-12-18 09:00:00  WARN   Probe stale");
    expect(text).toContain("(1 error, 1 warning, newest first)");
    expect(text).toContain("2 more were lost");
  });

  it("formats durations, temperatures and unknowns", () => {
    expect(text).toMatch(/App uptime\s+3h 2m/);
    expect(text).toMatch(/Host uptime\s+2d 0h 0m/);
    expect(text).toMatch(/CPU temperature\s+48\.3 °C/);
    expect(text).toMatch(/Disk\s+unknown/);
    expect(text).toMatch(/HTTPS\s+unknown/);
  });

  it("says when there's nothing logged", () => {
    expect(formatDiagnostics({ ...data, entries: [], dropped: 0 })).toContain("None.");
  });

  it("names the file by date and time", () => {
    expect(diagnosticsFileName(new Date(2026, 11, 18, 10, 28))).toBe("fermentos-diagnostics-20261218-1028.txt");
  });
});
