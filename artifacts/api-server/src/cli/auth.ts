/**
 * Recovery for web UI sign-in, run on the host when nobody can sign in:
 *
 *   node --env-file=.env artifacts/api-server/dist/auth-cli.mjs <command>     (install dir)
 *   docker compose exec app node artifacts/api-server/dist/auth-cli.mjs <command>
 *
 * Talks to the database directly, so it works with the app stopped or running.
 */
import { eq, asc } from "drizzle-orm";
import { db, pool, usersTable } from "@workspace/db";
import { deleteUserSessions, setSignInRequired, isSignInRequired } from "../services/userSessions";
import { hashPassword, normalizeUsername, randomPassword } from "../lib/passwords";

const USAGE = `Usage: auth-cli <command>

  status                    Whether sign-in is on, and the accounts
  disable-sign-in           Turn sign-in off; accounts are kept
  reset-password <username> Give an account a new random password and sign it out everywhere
  add-user <username>       Add an account with a random password
`;

async function run(args: string[]): Promise<number> {
  const [command, rawName] = args;
  switch (command) {
    case "status": {
      const users = await db.select({ username: usersTable.username }).from(usersTable).orderBy(asc(usersTable.id));
      console.log(`Sign-in is ${(await isSignInRequired()) ? "on" : "off"}.`);
      console.log(users.length ? `Accounts: ${users.map((u) => u.username).join(", ")}` : "No accounts.");
      return 0;
    }
    case "disable-sign-in": {
      await setSignInRequired(false);
      console.log("Sign-in is off. The web UI is open again; accounts are kept.");
      return 0;
    }
    case "reset-password":
    case "add-user": {
      const username = normalizeUsername(rawName);
      if (!username) {
        console.error(`Give a username: auth-cli ${command} <username>`);
        return 2;
      }
      const password = randomPassword();
      const passwordHash = await hashPassword(password);
      if (command === "add-user") {
        const [taken] = await db.select({ id: usersTable.id }).from(usersTable).where(eq(usersTable.username, username));
        if (taken) {
          console.error(`There is already an account called ${username}. Use reset-password.`);
          return 1;
        }
        await db.insert(usersTable).values({ username, passwordHash });
        console.log(`Added ${username}. Password: ${password}`);
      } else {
        const [user] = await db.update(usersTable).set({ passwordHash }).where(eq(usersTable.username, username)).returning({ id: usersTable.id });
        if (!user) {
          console.error(`No account called ${username}. Run "status" to list them.`);
          return 1;
        }
        await deleteUserSessions(user.id);
        console.log(`New password for ${username}: ${password}`);
      }
      console.log("Change it after signing in: Settings → System → Integrations → Accounts.");
      return 0;
    }
    default:
      console.error(USAGE);
      return command ? 2 : 0;
  }
}

run(process.argv.slice(2))
  .then((code) => { process.exitCode = code; })
  .catch((err: unknown) => {
    console.error(err instanceof Error ? err.message : err);
    process.exitCode = 1;
  })
  .finally(() => pool.end());
