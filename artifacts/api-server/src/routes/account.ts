import { Router, type Request, type Response } from "express";
import { eq } from "drizzle-orm";
import { db, usersTable } from "@workspace/db";
import { ChangePasswordBody, LoginBody } from "@workspace/api-zod";
import { signedInUser } from "../middlewares/apiAuth";
import {
  createSession,
  deleteSession,
  deleteUserSessions,
  isSignInRequired,
} from "../services/userSessions";
import { LoginThrottle } from "../lib/loginThrottle";
import { burnPasswordCheck, hashPassword, normalizeUsername, passwordProblem, verifyPassword } from "../lib/passwords";
import {
  readCookie,
  SESSION_COOKIE,
  SESSION_MAX_AGE_SECONDS,
  sessionCookieHeader,
} from "../lib/sessionCookie";

// Signing in and out of the web UI, and changing your own password. Mounted
// under /auth; login, logout and me are open (see authExemptions.ts).
const router = Router();
const throttle = new LoginThrottle();

/**
 * Whether the browser reached us over HTTPS, directly or through the bundled
 * Caddy, so the cookie can be marked Secure. A forged header only makes the
 * cookie stricter, so it needs no proxy trust.
 */
function overHttps(req: Request): boolean {
  if (req.secure) return true;
  const proto = req.headers["x-forwarded-proto"];
  const first = (Array.isArray(proto) ? proto[0] : proto)?.split(",")[0]?.trim();
  return first === "https";
}

function setSessionCookie(req: Request, res: Response, token: string): void {
  res.setHeader("Set-Cookie", sessionCookieHeader(token, { secure: overHttps(req), maxAgeSeconds: SESSION_MAX_AGE_SECONDS }));
}

function clearSessionCookie(req: Request, res: Response): void {
  res.setHeader("Set-Cookie", sessionCookieHeader("", { secure: overHttps(req), maxAgeSeconds: 0 }));
}

const userColumns = {
  id: usersTable.id,
  username: usersTable.username,
  createdAt: usersTable.createdAt,
  lastLoginAt: usersTable.lastLoginAt,
};

async function publicUser(id: number) {
  const [user] = await db.select(userColumns).from(usersTable).where(eq(usersTable.id, id));
  return user ?? null;
}

router.get("/me", async (_req, res) => {
  const signed = signedInUser(res);
  return res.json({
    signInRequired: await isSignInRequired(),
    user: signed ? await publicUser(signed.id) : null,
  });
});

router.post("/login", async (req, res) => {
  const body = LoginBody.safeParse(req.body);
  if (!body.success || !body.data.username.trim() || !body.data.password) {
    return res.status(400).json({ error: "Enter a username and password" });
  }
  // An unusable username can't match an account, but still counts against
  // the throttle and costs a hash, like any other wrong guess.
  const username = normalizeUsername(body.data.username) ?? body.data.username.trim().toLowerCase();
  // req.ip is the browser's address even behind the bundled Caddy (see
  // lib/trustedProxy.ts); the socket's would be Caddy's, shared by everyone.
  const ip = req.ip ?? req.socket.remoteAddress ?? "unknown";

  const wait = throttle.attempt(ip, username);
  if (wait > 0) {
    const seconds = Math.ceil(wait / 1000);
    res.setHeader("Retry-After", String(seconds));
    return res.status(429).json({ error: `Too many failed attempts. Try again in ${seconds} second${seconds === 1 ? "" : "s"}.` });
  }

  const [user] = await db.select().from(usersTable).where(eq(usersTable.username, username));
  const ok = user
    ? await verifyPassword(body.data.password, user.passwordHash)
    : (await burnPasswordCheck(body.data.password), false);
  if (!user || !ok) {
    // Already counted by attempt().
    req.log.warn({ username, ip }, "Failed sign-in");
    return res.status(401).json({ error: "Wrong username or password" });
  }

  throttle.succeed(ip, username);
  setSessionCookie(req, res, await createSession(user.id, req.headers["user-agent"]));
  req.log.info({ username }, "Signed in");
  return res.json({ signInRequired: await isSignInRequired(), user: await publicUser(user.id) });
});

router.post("/logout", async (req, res) => {
  const token = readCookie(req.headers.cookie, SESSION_COOKIE);
  if (token) await deleteSession(token);
  clearSessionCookie(req, res);
  return res.status(204).send();
});

router.post("/logout-everywhere", async (req, res) => {
  const signed = signedInUser(res);
  if (!signed) return res.status(401).json({ error: "Not signed in" });
  await deleteUserSessions(signed.id);
  clearSessionCookie(req, res);
  return res.status(204).send();
});

router.put("/password", async (req, res) => {
  const signed = signedInUser(res);
  if (!signed) return res.status(401).json({ error: "Not signed in" });
  const body = ChangePasswordBody.safeParse(req.body);
  const problem = passwordProblem(req.body?.newPassword);
  if (problem) return res.status(400).json({ error: problem });
  if (!body.success) return res.status(400).json({ error: "Invalid request body" });

  const [user] = await db.select().from(usersTable).where(eq(usersTable.id, signed.id));
  if (!user || !(await verifyPassword(body.data.currentPassword, user.passwordHash))) {
    return res.status(400).json({ error: "Your current password is wrong" });
  }
  await db.update(usersTable).set({ passwordHash: await hashPassword(body.data.newPassword) }).where(eq(usersTable.id, user.id));
  // Anyone else who knew the old password is signed out; this browser stays in.
  await deleteUserSessions(user.id, signed.sessionId);
  return res.status(204).send();
});

export default router;
