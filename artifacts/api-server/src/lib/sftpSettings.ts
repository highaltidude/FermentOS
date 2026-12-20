import type { SftpConfig } from "../services/backup";

/** What GET /backup/config shows in place of a stored SFTP password. */
export const MASKED_PASSWORD = "••••••••";

/**
 * The SFTP settings a request means: each field it names replaces the stored
 * one, and a blank or masked password keeps the stored password, since the
 * form only ever sees the mask.
 */
export function mergeSftpConfig(stored: Partial<SftpConfig>, body: Partial<SftpConfig> | undefined): SftpConfig {
  return {
    host: body?.host ?? stored.host ?? "",
    port: body?.port ?? stored.port ?? 22,
    username: body?.username ?? stored.username ?? "",
    remotePath: body?.remotePath ?? stored.remotePath ?? "",
    prefix: body?.prefix ?? stored.prefix ?? "fermentos",
    password: body?.password && body.password !== MASKED_PASSWORD ? body.password : stored.password ?? "",
  };
}
