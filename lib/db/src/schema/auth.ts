import { pgTable, serial, text, timestamp, integer, index } from "drizzle-orm/pg-core";

export const apiTokensTable = pgTable("api_tokens", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  tokenHash: text("token_hash").notNull().unique(),
  prefix: text("prefix").notNull(),
  scope: text("scope").$type<"read" | "write">().notNull().default("write"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  lastUsedAt: timestamp("last_used_at", { withTimezone: true }),
});

export type ApiToken = typeof apiTokensTable.$inferSelect;

// People who can sign in to the web UI when sign-in is turned on. Every
// account has the same access. Usernames are stored lowercased so sign-in
// doesn't depend on case.
export const usersTable = pgTable("users", {
  id: serial("id").primaryKey(),
  username: text("username").notNull().unique(),
  // scrypt, self-describing: scrypt$N$r$p$salt$hash (see lib/passwords.ts).
  passwordHash: text("password_hash").notNull(),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  lastLoginAt: timestamp("last_login_at", { withTimezone: true }),
});

export type User = typeof usersTable.$inferSelect;

// One row per signed-in browser. The cookie holds a random value; only its
// sha256 is stored, so a leaked database or backup can't be replayed.
export const userSessionsTable = pgTable(
  "user_sessions",
  {
    id: serial("id").primaryKey(),
    tokenHash: text("token_hash").notNull().unique(),
    userId: integer("user_id").notNull().references(() => usersTable.id, { onDelete: "cascade" }),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
    lastSeenAt: timestamp("last_seen_at", { withTimezone: true }).notNull().defaultNow(),
    expiresAt: timestamp("expires_at", { withTimezone: true }).notNull(),
    userAgent: text("user_agent"),
  },
  (t) => [index("user_sessions_user_id_idx").on(t.userId)],
);

export type UserSession = typeof userSessionsTable.$inferSelect;
