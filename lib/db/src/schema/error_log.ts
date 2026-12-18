import { index, jsonb, pgTable, serial, text, timestamp } from "drizzle-orm/pg-core";

// Warnings and errors from the server's log, kept so Settings → Updates can
// show them and export them for troubleshooting. Secrets are scrubbed before a
// row is written. Pruned nightly: 30 days, at most 5,000 rows.
export const errorLogTable = pgTable(
  "error_log",
  {
    id: serial("id").primaryKey(),
    at: timestamp("at", { withTimezone: true }).notNull(),
    level: text("level", { enum: ["warn", "error", "fatal"] }).notNull(),
    message: text("message").notNull(),
    context: jsonb("context").$type<Record<string, unknown>>(),
  },
  (t) => [index("error_log_at_idx").on(t.at)],
);

export type ErrorLogRow = typeof errorLogTable.$inferSelect;
