import { and, eq, gt, lt, ne } from "drizzle-orm";
import { db, usersTable, userSessionsTable } from "@workspace/db";
import { getConfigValue, setConfigValue } from "./appConfig";
import {
  hashSessionToken,
  needsTouch,
  newSessionToken,
  sessionExpiry,
} from "../lib/sessionCookie";

const SIGN_IN_KEY = "ui_sign_in_required";

let cachedRequired: boolean | null = null;
let cacheExpiresAt = 0;
const CACHE_TTL_MS = 5_000;

/** Whether the web UI needs a signed-in account. Off unless turned on. */
export async function isSignInRequired(): Promise<boolean> {
  const now = Date.now();
  if (cachedRequired !== null && now < cacheExpiresAt) return cachedRequired;
  cachedRequired = (await getConfigValue(SIGN_IN_KEY)) === "true";
  cacheExpiresAt = now + CACHE_TTL_MS;
  return cachedRequired;
}

export async function setSignInRequired(value: boolean): Promise<void> {
  await setConfigValue(SIGN_IN_KEY, value ? "true" : "false");
  cachedRequired = null;
  cacheExpiresAt = 0;
}

export type SignedInUser = { id: number; username: string; sessionId: number };

/** Start a session for a user; returns the cookie value. */
export async function createSession(userId: number, userAgent: string | undefined): Promise<string> {
  const { token, hash } = newSessionToken();
  const now = new Date();
  await db.insert(userSessionsTable).values({
    tokenHash: hash,
    userId,
    createdAt: now,
    lastSeenAt: now,
    expiresAt: sessionExpiry(now),
    userAgent: userAgent?.slice(0, 300) ?? null,
  });
  await db.update(usersTable).set({ lastLoginAt: now }).where(eq(usersTable.id, userId));
  return token;
}

/**
 * The account a cookie value signs in as, or null for an unknown or expired
 * session. Pushes the expiry forward while the session is in use.
 */
export async function userForSession(token: string): Promise<SignedInUser | null> {
  const now = new Date();
  const [row] = await db
    .select({
      sessionId: userSessionsTable.id,
      lastSeenAt: userSessionsTable.lastSeenAt,
      id: usersTable.id,
      username: usersTable.username,
    })
    .from(userSessionsTable)
    .innerJoin(usersTable, eq(usersTable.id, userSessionsTable.userId))
    .where(and(eq(userSessionsTable.tokenHash, hashSessionToken(token)), gt(userSessionsTable.expiresAt, now)));
  if (!row) return null;

  if (needsTouch(row.lastSeenAt, now)) {
    // Best effort: a failed touch only means the session expires a little sooner.
    db.update(userSessionsTable)
      .set({ lastSeenAt: now, expiresAt: sessionExpiry(now) })
      .where(eq(userSessionsTable.id, row.sessionId))
      .catch(() => {});
  }
  return { id: row.id, username: row.username, sessionId: row.sessionId };
}

export async function deleteSession(token: string): Promise<void> {
  await db.delete(userSessionsTable).where(eq(userSessionsTable.tokenHash, hashSessionToken(token)));
}

/** Sign a user out everywhere, or everywhere but one session. */
export async function deleteUserSessions(userId: number, exceptSessionId?: number): Promise<number> {
  const rows = await db
    .delete(userSessionsTable)
    .where(exceptSessionId == null
      ? eq(userSessionsTable.userId, userId)
      : and(eq(userSessionsTable.userId, userId), ne(userSessionsTable.id, exceptSessionId)))
    .returning({ id: userSessionsTable.id });
  return rows.length;
}

/** Drop sessions past their expiry. Run nightly. */
export async function pruneExpiredSessions(): Promise<{ deleted: number }> {
  const rows = await db
    .delete(userSessionsTable)
    .where(lt(userSessionsTable.expiresAt, new Date()))
    .returning({ id: userSessionsTable.id });
  return { deleted: rows.length };
}
