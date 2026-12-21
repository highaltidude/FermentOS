import { Router } from "express";
import { eq, desc, asc, sql } from "drizzle-orm";
import { db, apiTokensTable, usersTable } from "@workspace/db";
import { CreateUserBody, ResetUserPasswordBody, SetApiAuthRequiredBody, SetSignInRequiredBody } from "@workspace/api-zod";
import {
  isAuthRequired,
  setAuthRequired,
  generateToken,
  signedInUser,
} from "../middlewares/apiAuth";
import { deleteUserSessions, isSignInRequired, setSignInRequired } from "../services/userSessions";
import { hashPassword, normalizeUsername, passwordProblem } from "../lib/passwords";
import { parseIdParam } from "../lib/http";

const router = Router();

// Every token column except the hash, which never leaves the server.
const tokenColumns = {
  id: apiTokensTable.id,
  name: apiTokensTable.name,
  prefix: apiTokensTable.prefix,
  scope: apiTokensTable.scope,
  createdAt: apiTokensTable.createdAt,
  lastUsedAt: apiTokensTable.lastUsedAt,
};

// GET /api/admin/auth/status
router.get("/status", async (_req, res) => {
  const [required, signInRequired] = await Promise.all([isAuthRequired(), isSignInRequired()]);
  const tokens = await db
    .select(tokenColumns)
    .from(apiTokensTable)
    .orderBy(desc(apiTokensTable.createdAt));
  res.json({ required, signInRequired, tokenCount: tokens.length, tokens });
});

// PUT /api/admin/auth/status   { required: boolean }
router.put("/status", async (req, res): Promise<void> => {
  // Boolean("false") is true, so a string would have done the opposite.
  const body = SetApiAuthRequiredBody.safeParse(req.body);
  if (!body.success) {
    res.status(400).json({ error: "required must be true or false" });
    return;
  }
  const { required } = body.data;
  if (required) {
    // Without sign-in the web UI has no credential, so lockdown could only
    // trust browser headers, which any program can fake.
    if (!(await isSignInRequired())) {
      res.status(400).json({
        error: "Turn on sign-in first. Without it, programs on your network could get past the lock.",
      });
      return;
    }
    const existing = await db.select({ id: apiTokensTable.id }).from(apiTokensTable).limit(1);
    if (existing.length === 0) {
      res.status(400).json({
        error: "Create at least one API token before enabling lockdown.",
      });
      return;
    }
  }
  await setAuthRequired(required);
  res.json({ required });
});

// POST /api/admin/auth/tokens   { name: string }
router.post("/tokens", async (req, res): Promise<void> => {
  const name = typeof req.body?.name === "string" ? req.body.name.trim() : "";
  if (!name) { res.status(400).json({ error: "Token name is required" }); return; }
  if (name.length > 80) { res.status(400).json({ error: "Name too long" }); return; }

  const rawScope = req.body?.scope;
  const scope: "read" | "write" = rawScope === "read" || rawScope === "write" ? rawScope : "write";

  const { token, prefix, hash } = generateToken();
  const [row] = await db
    .insert(apiTokensTable)
    .values({ name, prefix, tokenHash: hash, scope })
    .returning(tokenColumns);

  // Plaintext token is returned exactly once.
  res.status(201).json({ ...row, token });
});

// DELETE /api/admin/auth/tokens/:id
router.delete("/tokens/:id", async (req, res): Promise<void> => {
  const id = Number(req.params.id);
  if (!id) { res.status(400).json({ error: "Invalid id" }); return; }

  await db.delete(apiTokensTable).where(eq(apiTokensTable.id, id));

  // If no tokens remain, automatically disable lockdown so the user isn't
  // permanently locked out from external clients with no way back in.
  const remaining = await db.select({ id: apiTokensTable.id }).from(apiTokensTable).limit(1);
  if (remaining.length === 0 && (await isAuthRequired())) {
    await setAuthRequired(false);
  }

  res.status(204).send();
});

// ── Web UI accounts and sign-in ─────────────────────────────────────────────

/** Any fixed number, so concurrent account removals queue behind each other. */
const ACCOUNT_REMOVAL_LOCK = 276_001;

const userColumns = {
  id: usersTable.id,
  username: usersTable.username,
  createdAt: usersTable.createdAt,
  lastLoginAt: usersTable.lastLoginAt,
};

// GET /api/admin/auth/users
router.get("/users", async (_req, res) => {
  res.json(await db.select(userColumns).from(usersTable).orderBy(asc(usersTable.createdAt), asc(usersTable.id)));
});

// POST /api/admin/auth/users   { username, password }
router.post("/users", async (req, res): Promise<void> => {
  const problem = passwordProblem(req.body?.password);
  if (problem) { res.status(400).json({ error: problem }); return; }
  const body = CreateUserBody.safeParse(req.body);
  const username = body.success ? normalizeUsername(body.data.username) : null;
  if (!body.success || !username) {
    res.status(400).json({ error: "Usernames are up to 40 letters, digits, dots, dashes or underscores" });
    return;
  }
  const [taken] = await db.select({ id: usersTable.id }).from(usersTable).where(eq(usersTable.username, username));
  if (taken) { res.status(409).json({ error: `There is already an account called ${username}` }); return; }

  const [row] = await db
    .insert(usersTable)
    .values({ username, passwordHash: await hashPassword(body.data.password) })
    .returning(userColumns);
  req.log.info({ username }, "Account added");
  res.status(201).json(row);
});

// DELETE /api/admin/auth/users/:id
router.delete("/users/:id", async (req, res): Promise<void> => {
  const id = parseIdParam(req, res);
  if (id === undefined) return;
  // One removal at a time: two at once (two tabs, a script) would each see
  // the other account still there and could leave sign-in on with none.
  const lastAccount = await db.transaction(async (tx) => {
    await tx.execute(sql`SELECT pg_advisory_xact_lock(${ACCOUNT_REMOVAL_LOCK})`);
    if (await isSignInRequired()) {
      const users = await tx.select({ id: usersTable.id }).from(usersTable).limit(2);
      if (users.length === 1 && users[0]!.id === id) return true;
    }
    // Its sessions go with it (cascade).
    await tx.delete(usersTable).where(eq(usersTable.id, id));
    return false;
  });
  if (lastAccount) {
    res.status(400).json({ error: "This is the only account. Turn sign-in off before removing it." });
    return;
  }
  res.status(204).send();
});

// PUT /api/admin/auth/users/:id/password   { password }
router.put("/users/:id/password", async (req, res): Promise<void> => {
  const id = parseIdParam(req, res);
  if (id === undefined) return;
  const problem = passwordProblem(req.body?.password);
  if (problem) { res.status(400).json({ error: problem }); return; }
  const body = ResetUserPasswordBody.safeParse(req.body);
  if (!body.success) { res.status(400).json({ error: "Invalid request body" }); return; }

  const [row] = await db
    .update(usersTable)
    .set({ passwordHash: await hashPassword(body.data.password) })
    .where(eq(usersTable.id, id))
    .returning({ id: usersTable.id });
  if (!row) { res.status(404).json({ error: "No such account" }); return; }
  // Signed out everywhere, except this browser when it is resetting its own.
  const signed = signedInUser(res);
  await deleteUserSessions(id, signed?.id === id ? signed.sessionId : undefined);
  res.status(204).send();
});

// PUT /api/admin/auth/sign-in   { required }
router.put("/sign-in", async (req, res): Promise<void> => {
  const body = SetSignInRequiredBody.safeParse(req.body);
  if (!body.success) { res.status(400).json({ error: "Invalid request body" }); return; }
  if (body.data.required) {
    const [anyUser] = await db.select({ id: usersTable.id }).from(usersTable).limit(1);
    if (!anyUser) { res.status(400).json({ error: "Add an account before turning sign-in on." }); return; }
    // Only a signed-in browser can turn it on, so whoever does is never shut out.
    if (!signedInUser(res)) {
      res.status(400).json({ error: "Sign in with one of the accounts before turning sign-in on." });
      return;
    }
  }
  await setSignInRequired(body.data.required);
  req.log.info({ required: body.data.required }, "Web UI sign-in changed");
  res.json({ required: body.data.required });
});

export default router;
