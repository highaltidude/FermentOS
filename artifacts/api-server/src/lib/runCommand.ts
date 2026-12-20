import { execFile } from "child_process";
import { promisify } from "util";

const execFileAsync = promisify(execFile);

/**
 * Run a command without blocking the event loop, as execSync did for pg_dump
 * and psql: on a Pi that froze flows, the device poller and every request for
 * as long as the command took. No shell, so a URL or path is passed as a plain
 * argument. A failure rejects with an error carrying `stderr`, which
 * commandErrorReason() reads.
 */
export async function runCommand(
  file: string,
  args: string[],
  opts: { timeoutMs: number; env?: NodeJS.ProcessEnv },
): Promise<void> {
  await execFileAsync(file, args, {
    timeout: opts.timeoutMs,
    env: opts.env ?? process.env,
    // psql echoes a tag for every statement in a dump.
    maxBuffer: 16 * 1024 * 1024,
  });
}
