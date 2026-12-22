import { apiErrorMessage } from "@/lib/inventoryShortage";

// Base path the app is served under, for links and commands built by hand.
// Generated API calls get it from setBaseUrl in main.tsx.
export const BASE = import.meta.env.BASE_URL;

// Where devices that only speak plain HTTP (iSpindel, Home Assistant's REST
// sensor) should send requests. Over HTTP that is simply this page's host and
// port. Over HTTPS the optional Caddy front keeps /api/* on plain HTTP port 80.
export function plainHttpHost(): { host: string; port: string } {
  const { protocol, hostname, port } = window.location;
  return { host: hostname, port: protocol === "http:" && port ? port : "80" };
}

export function plainHttpOrigin(): string {
  const { host, port } = plainHttpHost();
  return `http://${host}${port === "80" ? "" : `:${port}`}`;
}

export type BackupBeforeUpdate = "none" | "sftp" | "local";

export type { VersionInfo } from "@workspace/api-client-react";

/** The server's error message from a failed generated API call, else the error's own text. */
export function errorText(err: unknown): string {
  return apiErrorMessage(err) ?? (err instanceof Error ? err.message : String(err));
}

// Hard cap on how long either poller will wait for the service to come back
// before surfacing an actionable error. Real restarts complete in <15s on a
// Pi 4; if we're past 120s the systemctl restart almost certainly failed
// silently (missing sudoers entry, build failure, etc.).
export const RESTART_TIMEOUT_MS = 120_000;
