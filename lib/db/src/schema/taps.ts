import { pgTable, serial, text, integer, date, timestamp } from "drizzle-orm/pg-core";
import { brewSessionsTable } from "./brew_sessions";

/**
 * The faucets on a kegerator, in the order of the real handles. A tap holds
 * at most one packaged batch and a batch sits on at most one tap; a null
 * batch is an empty tap. Deleting the batch empties its tap.
 */
export const tapsTable = pgTable("taps", {
  id: serial("id").primaryKey(),
  // 1…N, packed: removing a tap moves the ones after it up.
  position: integer("position").notNull().unique(),
  label: text("label"),
  brewSessionId: integer("brew_session_id")
    .unique()
    .references(() => brewSessionsTable.id, { onDelete: "set null" }),
  tappedAt: date("tapped_at"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
});

export type Tap = typeof tapsTable.$inferSelect;
