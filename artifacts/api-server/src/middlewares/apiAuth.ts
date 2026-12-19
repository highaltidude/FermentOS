import type { Request, Response, NextFunction } from "express";
import crypto from "crypto";
import { eq } from "drizzle-orm";
import { db, apiTokensTable } from "@workspace/db";
import { getConfigValue, setConfigValue } from "../services/appConfig";
import { isAlwaysAllowed, needsWriteScope } from "./authExemptions";
import { isSignInRequired, userForSession, type SignedInUser } from "../services/userSessions";
import { readCookie, SESSION_COOKIE } from "../lib/sessionCookie";

/** The account a request is signed in as, set by apiAuth; undefined otherwise. */
export function signedInUser(res: Response): SignedInUser | undefined {
  return res.locals.user as SignedInUser | undefined;
}

const AUTH_REQUIRED_KEY = "api_auth_required";

let cachedRequired: boolean | null = null;
let cacheExpiresAt = 0;
const CACHE_TTL_MS = 5_000;

export async function isAuthRequired(): Promise<boolean> {
  const now = Date.now();
  if (cachedRequired !== null && now < cacheExpiresAt) return cachedRequired;
  cachedRequired = (await getConfigValue(AUTH_REQUIRED_KEY)) === "true";
  cacheExpiresAt = now + CACHE_TTL_MS;
  return cachedRequired;
}

export function invalidateAuthCache(): void {
  cachedRequired = null;
  cacheExpiresAt = 0;
}

export async function setAuthRequired(value: boolean): Promise<void> {
  await setConfigValue(AUTH_REQUIRED_KEY, value ? "true" : "false");
  invalidateAuthCache();
}

export function hashToken(token: string): string {
  return crypto.createHash("sha256").update(token).digest("hex");
}

export function generateToken(): { token: string; prefix: string; hash: string } {
  // 32 random bytes -> ~43 char base64url string. Prefix "bm_" for readability.
  const raw = crypto.randomBytes(32).toString("base64url");
  const token = `bm_${raw}`;
  return { token, prefix: token.slice(0, 10), hash: hashToken(token) };
}

function isSameOriginRequest(req: Request): boolean {
  // Only reached in one legacy state: token lockdown on with web sign-in off,
  // which installs could set up before lockdown required sign-in. The web UI
  // has no credential then, so it's recognised by the headers a browser
  // sends. That keeps other websites out, but any program on the network can
  // send the same headers, so this is not a lock; the API Access panel says
  // so and asks for sign-in to be turned on. Kept only so those installs
  // aren't shut out of their own UI.
  const host = req.headers.host;
  if (!host) return false;

  // "same-site" would include another app on another port of this host.
  const secFetchSite = req.headers["sec-fetch-site"];
  if (secFetchSite === "same-origin") return true;
  if (typeof secFetchSite === "string" && secFetchSite !== "none") return false;

  const checkUrl = (raw: string | undefined): boolean => {
    if (!raw) return false;
    try {
      const u = new URL(raw);
      return u.host === host;
    } catch {
      return false;
    }
  };

  const origin = req.headers.origin;
  if (typeof origin === "string" && origin !== "null") return checkUrl(origin);
  return checkUrl(req.headers.referer);
}

function extractBearer(req: Request): string | null {
  const header = req.headers.authorization;
  if (typeof header !== "string") return null;
  const match = header.match(/^Bearer\s+(.+)$/i);
  return match ? match[1].trim() : null;
}

export async function apiAuth(req: Request, res: Response, next: NextFunction): Promise<void> {
  // A signed-in browser is known on every request, exempt ones included, so
  // the sign-in endpoints can tell who is asking.
  const cookie = readCookie(req.headers.cookie, SESSION_COOKIE);
  if (cookie) {
    try {
      const user = await userForSession(cookie);
      if (user) res.locals.user = user;
    } catch (err) {
      req.log?.error({ err }, "apiAuth: session lookup failed");
    }
  }

  // Device, polling, recovery and sign-in endpoints that must work without a token.
  if (isAlwaysAllowed(req.method, req.path)) return next();
  if (res.locals.user) return next();

  let required: boolean;
  let signIn: boolean;
  try {
    [required, signIn] = await Promise.all([isAuthRequired(), isSignInRequired()]);
  } catch (err) {
    // Failing open matches how a config read error was always handled, but
    // not once sign-in is on: that would hand the whole app to anyone.
    req.log?.error({ err }, "apiAuth: failed to read config");
    res.status(503).json({ error: "Auth check failed" });
    return;
  }

  if (!required && !signIn) return next();

  const token = extractBearer(req);
  if (token) {
    try {
      const hash = hashToken(token);
      const [row] = await db
        .select()
        .from(apiTokensTable)
        .where(eq(apiTokensTable.tokenHash, hash));
      if (row) {
        // Best-effort update of lastUsedAt (don't await to keep the request fast).
        db.update(apiTokensTable)
          .set({ lastUsedAt: new Date() })
          .where(eq(apiTokensTable.id, row.id))
          .catch(() => {});
        (req as any).tokenScope = row.scope;
        const WRITE_METHODS = ["POST", "PUT", "PATCH", "DELETE"];
        if (WRITE_METHODS.includes(req.method) && row.scope === "read") {
          res.status(403).json({ error: "Token scope insufficient — write access required" });
          return;
        }
        if (row.scope === "read" && needsWriteScope(req.method, req.path)) {
          res.status(403).json({ error: "This needs a write token: it returns the whole database or a stored secret" });
          return;
        }
        return next();
      }
    } catch (err) {
      req.log?.error({ err }, "apiAuth: token lookup failed");
      res.status(500).json({ error: "Auth check failed" });
      return;
    }
  }

  // With sign-in on, the browser has to be signed in: being on the same
  // host as the app no longer counts.
  if (signIn) {
    res.status(401).json({ error: "Sign in required", signIn: true });
    return;
  }

  if (isSameOriginRequest(req)) return next();

  res.status(401).json({ error: "API token required" });
}
